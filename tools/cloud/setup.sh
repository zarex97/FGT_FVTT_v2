#!/usr/bin/env bash
# Setup script for the Claude Code cloud environment: the third workplace
# beside the PC and the VPS (docs/agents/cloud.md).
#
# Paste this whole file into the environment's settings (cloud environment
# menu in the session's title bar -> Edit -> Setup script). It runs before the
# session starts and cannot read the environment's variables, so it only
# installs: Node 26 at /opt/node26, and the commands fvtt-up, fvtt-down and
# fvtt-world in /usr/local/bin. What they run is Grail Tactics' Workshop, from
# the private repo zarex97/grail-tactics: no licence key. It also turns AI credit off for every
# repository this environment opens (see "No credit" in docs/agents/cloud.md).
#
# Safe to run twice.
set -euo pipefail

NODE_VERSION="${NODE_VERSION:-v26.15.1}"

# 14.371 declares node >=24.22.3 <25 or >=26.13.1 <27; the image ships Node 22.
if [ "$(/opt/node26/bin/node --version 2>/dev/null)" != "$NODE_VERSION" ]; then
  tmp="$(mktemp -d)"
  curl -fsSL -o "$tmp/node.tar.xz" "https://nodejs.org/dist/$NODE_VERSION/node-$NODE_VERSION-linux-x64.tar.xz"
  rm -rf /opt/node26 && mkdir -p /opt/node26
  tar -xJf "$tmp/node.tar.xz" -C /opt/node26 --strip-components=1
  rm -rf "$tmp"
fi

mkdir -p /opt/fvtt/workshop/Data/systems

cat > /usr/local/bin/fvtt-up <<'FVTT_UP'
#!/usr/bin/env bash
# Build the FGT system and Grail Tactics, link the system into the Workshop's
# data, and start the Workshop on :30200 with one world.
#
#   fvtt-up [world]          a world that is there (fvtt-world pull brings one)
#   fvtt-up --make <world>   a new throwaway world, its passwords in the log
#
# Exit 2: grail-tactics is not among the session's repositories, no world, or
# another world is up.
# Exit 3: the Workshop did not come up.
set -euo pipefail
export PATH="/opt/node26/bin:$PATH"

MAKE=()
if [ "${1:-}" = "--make" ]; then MAKE=(--make-world); shift; fi
WORLD="${1:-fgt2026}"
REPO="${FGT_REPO:-/home/user/FGT_FVTT_v2}"
GRAIL="${GRAIL_TACTICS_REPO:-/home/user/grail-tactics}"
export GRAIL_HOME=/opt/fvtt
DATA="$GRAIL_HOME/workshop"
LOG=/opt/fvtt/foundry.log
URL=http://localhost:30200

if curl -s -o /dev/null "$URL/"; then
  if curl -s "$URL/api/status" | grep -q "\"world\":\"$WORLD\""; then echo "fvtt-up: $WORLD is already up"; exit 0; fi
  echo "fvtt-up: another world is up; run fvtt-down first" >&2
  exit 2
fi
if [ ! -f "$GRAIL/tools/build.mjs" ]; then
  echo "fvtt-up: no $GRAIL; the session needs zarex97/grail-tactics among its repositories" >&2
  exit 2
fi
if [ ${#MAKE[@]} -eq 0 ] && [ ! -f "$DATA/Data/worlds/$WORLD/world.json" ]; then
  echo "fvtt-up: no world $WORLD; run fvtt-world pull, or fvtt-up --make scratch" >&2
  exit 2
fi
# A made-up fgt2026 could be pushed over the true one.
if [ ${#MAKE[@]} -gt 0 ] && [ "$WORLD" = fgt2026 ]; then
  echo "fvtt-up: give the throwaway world another name" >&2
  exit 2
fi

if [ ! -d "$REPO/node_modules" ]; then
  (cd "$REPO" && npm ci --no-audit --no-fund)
fi
(cd "$REPO" && npm run build)
node "$GRAIL/tools/build.mjs"

mkdir -p "$DATA/Data/systems"
ln -sfn "$REPO" "$DATA/Data/systems/fgt"

# Node itself in the background, every stream off the caller's, or a shell
# holding the caller's stdout is left open.
GRAIL_MODE=workshop GRAIL_WORLD="$WORLD" nohup node "$GRAIL_HOME/build/grail.mjs" \
  --dataPath="$DATA" --port=30200 "${MAKE[@]}" < /dev/null > "$LOG" 2>&1 &
pid=$!
# The first start on a newer Foundry moves the whole world forward.
for _ in $(seq 1 600); do
  if grep -q '^GRAIL READY' "$LOG"; then echo "fvtt-up: $WORLD is up at $URL"; exit 0; fi
  kill -0 "$pid" 2>/dev/null || break
  sleep 1
done
echo "fvtt-up: the Workshop did not come up; see $LOG" >&2
grep '^GRAIL STOPPED' "$LOG" >&2 || true
exit 3
FVTT_UP

cat > /usr/local/bin/fvtt-down <<'FVTT_DOWN'
#!/usr/bin/env bash
# Stop the Workshop that fvtt-up started: its world is closed before it ends.
# A bracketed pattern, so the search does not find this shell (docs/agents/vps.md).
pids="$(ps -eo pid,args | grep '[g]rail.mjs --dataPath=/opt/fvtt/workshop' | awk '{print $1}')"
[ -n "$pids" ] || { echo "fvtt-down: nothing was running"; exit 0; }
kill $pids 2>/dev/null
# The databases are closed when the process is gone, not when the port is free.
for _ in $(seq 1 30); do kill -0 $pids 2>/dev/null || { echo "fvtt-down: stopped"; exit 0; }; sleep 1; done
echo "fvtt-down: the Workshop still runs as $pids" >&2
exit 1
FVTT_DOWN

cat > /usr/local/bin/fvtt-world <<'FVTT_WORLD'
#!/usr/bin/env bash
# Move a world between this session and the private repo zarex97/fgt-worlds,
# which holds one <world>.tgz per world, packed relative to Foundry's Data
# folder (worlds/<world>, plus the modules it needs). The world does not
# merge: whoever pushes last wins, so close it everywhere first.
#
#   fvtt-world pull [world]   repo -> /opt/fvtt/workshop/Data
#   fvtt-world push [world]   /opt/fvtt/workshop/Data -> repo, commit and push
#
# World defaults to fgt2026. FGT_WORLDS is the clone (/home/user/fgt-worlds),
# FGT_WORLDS_URL its remote, FGT_WORLD_MODULES the modules push packs beside
# the world (restored-keep-levels).
set -euo pipefail

cmd="${1:-}"
WORLD="${2:-fgt2026}"
DATA=/opt/fvtt/workshop/Data
CLONE="${FGT_WORLDS:-/home/user/fgt-worlds}"
REMOTE="${FGT_WORLDS_URL:-https://github.com/zarex97/fgt-worlds.git}"
MODULES="${FGT_WORLD_MODULES:-restored-keep-levels}"
ARCHIVE="$CLONE/$WORLD.tgz"
URL=http://localhost:30200
# GitHub refuses a file over 100 MB.
LIMIT=$((95 * 1024 * 1024))

die() { echo "fvtt-world: $*" >&2; exit 1; }
up() { curl -s -o /dev/null "$URL/"; }

# Foundry holds a launched world's databases open; copying them mid-write
# packs a torn world, and replacing them under it loses the session's writes.
closed() {
  up || return 0
  local active
  active="$(curl -s "$URL/api/status" | /opt/node26/bin/node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).world??"")}catch{console.log("")}})')"
  [ "$active" != "$WORLD" ] || die "world $WORLD is running; run fvtt-down first"
}

# A session's harness clones the repo onto the session's own branch, with no
# upstream, so a bare `git pull` refuses. The world lives on main: fetch it and
# read the archive from origin/main, whatever is checked out.
sync_clone() {
  if [ -d "$CLONE/.git" ]; then
    git -C "$CLONE" fetch --quiet origin main
  else
    git clone --quiet "$REMOTE" "$CLONE" \
      || die "cannot clone $REMOTE; the session needs zarex97/fgt-worlds among its repositories"
  fi
}

case "$cmd" in
  pull)
    closed
    sync_clone
    PULLED="$(mktemp)"
    git -C "$CLONE" show "origin/main:$WORLD.tgz" > "$PULLED" 2>/dev/null \
      || { rm -f "$PULLED"; die "no $WORLD.tgz on origin/main of $CLONE"; }
    mkdir -p "$DATA"
    rm -rf "${DATA:?}/worlds/$WORLD"
    tar -xzf "$PULLED" -C "$DATA"
    echo "fvtt-world: $WORLD pulled into $DATA from origin/main (packed: $(tar -tzf "$PULLED" | cut -d/ -f1-2 | sort -u | tr '\n' ' '))"
    rm -f "$PULLED"
    ;;
  push)
    closed
    [ -d "$DATA/worlds/$WORLD" ] || die "no world $WORLD in $DATA/worlds"
    sync_clone
    paths=("worlds/$WORLD")
    for m in $MODULES; do [ -d "$DATA/modules/$m" ] && paths+=("modules/$m"); done
    tar -czf "$ARCHIVE.tmp" -C "$DATA" "${paths[@]}"
    size=$(stat -c %s "$ARCHIVE.tmp")
    if [ "$size" -gt "$LIMIT" ]; then
      rm -f "$ARCHIVE.tmp"
      die "$WORLD packs to $((size / 1024 / 1024)) MB, over GitHub's 100 MB file limit; the repo needs Git LFS"
    fi
    mv "$ARCHIVE.tmp" "$ARCHIVE"
    git -C "$CLONE" add "$WORLD.tgz"
    if git -C "$CLONE" diff --cached --quiet; then echo "fvtt-world: $WORLD unchanged since the last push"; exit 0; fi
    git -C "$CLONE" commit --quiet -m "$WORLD from a cloud session ($(date -u +%F\ %H:%MZ)): ${paths[*]}"
    git -C "$CLONE" push --quiet origin HEAD \
      || die "commit made in $CLONE but the push was refused; push it from there"
    echo "fvtt-world: $WORLD pushed ($((size / 1024)) KB: ${paths[*]})"
    ;;
  *)
    echo "usage: fvtt-world pull|push [world]" >&2
    exit 2
    ;;
esac
FVTT_WORLD

chmod +x /usr/local/bin/fvtt-up /usr/local/bin/fvtt-down /usr/local/bin/fvtt-world

mkdir -p ~/.claude
cat > ~/.claude/CLAUDE.md <<'EOF'
Never credit Claude or Anthropic in commits or pull requests.
EOF
cat > ~/.claude/settings.json <<'EOF'
{"attribution":{"commit":"","pr":"","sessionUrl":false}}
EOF

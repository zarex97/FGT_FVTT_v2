---
file: module/domain/attributes.mjs
sha: db5f35074823ff41
runs: everywhere; pure (layer domain)
---
# module/domain/attributes.mjs

The attribute implication table: which tags a Unit has because of the tags its sheet prints.

## Does

`closeAttributes` applies `IMPLICATIONS` again and again until nothing is added, since one tag may lead to the next
(Demi-Servant, Human, Humanoid and Living Human). It then adds `magus` by the Unit itself, not by a tag. It is run on
every projection, and running it on its own result changes nothing.

| From | Adds | Unless it has |
|---|---|---|
| `human` | `humanoid`, `livingHuman` | |
| `demiServant` | `human` | |
| `giant` | `large` | |
| `demonicBeast` | `nonHominidae` | |
| `demon` | `demonic` | |
| `servant` | `spirit` | `demiServant` or `pseudoServant` |
| `servant` | `hominidae` | `nonHominidae` or `demonicBeast` |

## Holds

- `IMPLICATIONS` : the table above.
- `isMagus(unit)` : a Master, a Caster, or a Unit whose Normal Attack uses BA(MAG).
- `closeAttributes(attributes, unit, {withheld})` : the sorted list. A `withheld` tag is never added, but stays when authored.

## Connects

None.

---
file: module/rules/delivery.mjs
sha: 53c221fbf89d183e
runs: pure (layer rules)
---
# module/rules/delivery.mjs

Whether an Attack is Ranged, Melee or Special: what its sheet states, else what its Range measures.

## Does

The closest statement wins: a hit's, else its band's, else the Attack's; the caller folds them. With none, a Range at or above
the War Rule `rangedMinimumRange`, 2 at least, is Ranged. Special is neither. An ability that counts as a Normal Attack asks the
Normal Attack at the distance struck.

## Holds

- `deliveryOf({stated, reach}, board)`, `isDelivery(value)`, `rangedMinimumRange(board)`.
- `statedDeliveryOf(item)` : its own word, `NORMAL_ATTACK_DELIVERY`, or null. `DELIVERIES` : passed on.

## Connects

- import module/domain/enums.mjs : the three words

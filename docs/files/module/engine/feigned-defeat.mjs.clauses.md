# File Clauses: module/engine/feigned-defeat.mjs

- F1 @ `offerFeignedDefeat` : A hit that leaves her standing is not offered.
  - has `total < currentHealth(defender)) return null`
- F2 @ `stageFeignedDefeat` : The false card goes only to those deceived.
  - has `{ whisper: deceived, feigned: true }`

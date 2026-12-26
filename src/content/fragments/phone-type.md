`phone` reads the `tel:` links and the visible text of the element, and returns a list of numbers in international format, without duplicates. It returns `null` when it finds none.

Set `selector` to the part of the page to read, such as `body`.

Without `country`, it finds only the numbers written with a `+`. To find local numbers too, pass `country` with a two-letter code, or a list of up to 5 codes in order of priority:

| Text | `'phone'` | `['phone', { country: 'US' }]` |
|------|-----------|--------------------------------|
| `+34 912 345 678` | `+34912345678` | `+34912345678` |
| `(617) 542-5942` | not found | `+16175425942` |
| `6175425942` | not found | not found |

A local number without separators, such as `6175425942`, is skipped in text, because an order number looks the same. With `country`, a `tel:` link to it is read.

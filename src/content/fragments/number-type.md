`number` returns the first number in the text, without the currency or the thousands separators. It reads US and European formats:

| Text | Value |
|------|-------|
| `19,99 €` | `19.99` |
| `1.234,56 €` | `1234.56` |
| `1 234,56 €` | `1234.56` |
| `$1,234` | `1234` |
| `4.5 out of 5` | `4.5` |

`1,234` and `1.234` are ambiguous, because each can be a thousand or a decimal. `number` reads the first as a thousand and the second as a decimal:

| Text | Value |
|------|-------|
| `1,234` | `1234` |
| `1.234` | `1.234` |

So `1.299 €`, a European price without cents, returns `1.299`. When a store writes prices that way, use the `price` type, which reads it as `1299`. Keep `number` for a price with three decimals, such as a price per unit: `$1.250` returns `1.25`, and `price` reads it as `1250`.

A text without a number, such as `Free`, returns `null`.

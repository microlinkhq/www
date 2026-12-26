`number` returns the first number in the text, without the currency or the thousands separators. It reads US and European formats:

| Text | Value |
|------|-------|
| `19,99 €` | `19.99` |
| `1.234,56 €` | `1234.56` |
| `1 234,56 €` | `1234.56` |
| `$1,234` | `1234` |
| `4.5 out of 5` | `4.5` |

A text like `1,234` or `1.234` is ambiguous, because the separator can mark thousands or decimals. The comma is read as a thousands separator, and the dot as a decimal point:

| Text | Value |
|------|-------|
| `1,234` | `1234` |
| `1.234` | `1.234` |

So `1.299 €`, a European price without cents, returns `1.299`. When a store writes prices that way, read the price from its structured data instead, such as the `content` attribute of `[itemprop=price]`.

A text without a number, such as `Free`, returns `null`.

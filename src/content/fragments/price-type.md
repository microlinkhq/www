`price` returns the amount as a number, the currency as an ISO code, and the symbol as the page writes it:

| Text | `amount` | `currency` | `symbol` |
|------|----------|------------|----------|
| `£51.77` | `51.77` | `GBP` | `£` |
| `1.234,56 €` | `1234.56` | `EUR` | `€` |
| `1.299 €` | `1299` | `EUR` | `€` |
| `EUR 15` | `15` | `EUR` | `null` |
| `US$20` | `20` | `USD` | `US$` |
| `$20` | `20` | `null` | `$` |

Shop prices rarely have three decimals, so `price` reads `1.299` as a thousand. For a price per unit such as `$1.250`, use `number`, which returns `1.25`. You do not need it when the text says the price is per liter, gallon or kWh: `price` reads `1.459 €/l` as `1.459`.

Several countries use `$`, so a bare `$` has `currency: null`. The same goes for `¥` and `kr`.

The text must have exactly one price. Two different prices (`$20 $15`), a range (`$10 - $20`), a number without a currency (`20`) and a text without a price (`Free`) return `null`.

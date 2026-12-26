When a value does not fit `price`, `enum`, `range` or `pattern`, the rule gives `null`, so in a list of rules the next one gets its turn.

This store shows one price on most products, and the old price next to the new one on a sale. The first rule reads the whole price. On a sale that text is `$12.00 $10.00`, which is not one price, so the second rule reads the sale price:

---
name: check
description: Check a single reported number against a saved GenEuclidean benchmark. Use for verifying a table value or its displayed rounding.
---

# Check a number

In GenEuclidean Studio, enter `/check` followed by an optional value, select the dataset and metric, and press Check value.

1. Read `web/src/lib/experimentEvidence.json` from a local checkout. Select the `casf` or `lp` object. Accept only `pearson_r`, `wrong`, `simple`, `spearman_rho`, `rmse` or `mae`.
2. Require one signed or unsigned decimal number using a period and no units. Reject text, percentages, multiple numbers and missing fields. Never evaluate an expression.
3. Report an exact match when the numbers are equal. If the input has two or three decimal places, also test whether the saved value rounds to that number. Label that result as rounded. Otherwise report the discrepancy.
4. Include the dataset, metric, both values and the original file in `sources.scores`. A matching value verifies only that entry. It cannot validate a scientific conclusion.

Keep the comparison local and read-only.

---
name: compare
description: Compare matched and control correlations on one saved GenEuclidean benchmark. Use for questions about the size or uncertainty of a change.
---

# Compare scores

In GenEuclidean Studio, open Ask, enter `/compare` and select the dataset and control. Choose Compare scores.

For a local checkout, read `web/src/lib/experimentEvidence.json` from the project root. Select the `casf` or `lp` object. Keep every value in the comparison on that object.

1. Read the sample count and the matched Pearson correlation from `n` and `pearson_r`.
2. Use `wrong` with `vsWrong` for reassigned pockets or `simple` with `vsSimple` for the two-feature baseline.
3. Check that all fields are finite, the correlations are in range, and the paired interval is ordered. Compare matched minus control to the recorded `delta_r` with a tolerance of 0.00016 for rounding. Stop on a missing or inconsistent pair.
4. Report both scores, the paired difference and the 95% interval from `ci95_low` and `ci95_high`. Credit the file named by `sources.scores`. Describe the result as a correlation on the selected benchmark.

Keep this task read-only. No model or network is required once the skill and saved data are available.

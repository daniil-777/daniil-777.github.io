---
name: talk
description: Draft a short spoken explanation of a saved GenEuclidean comparison. Use when preparing a demo with traceable figures and an estimated speaking time.
---

# Draft a talk track

In GenEuclidean Studio, enter `/talk`, select the dataset and control, then choose Write script.

1. In a local checkout, read `web/src/lib/experimentEvidence.json`. Use either `casf` or `lp`. Compare `pearson_r` against `wrong` or `simple` in that same object.
2. Check the associated `vsWrong` or `vsSimple` paired result. Stop if any field is missing, the bounds are reversed or the recorded difference disagrees with the displayed scores beyond 0.00016.
3. Open with a plain-language question. Name the dataset and sample size. Say what correlation measures, quote both recorded scores and close with the limits of this comparison. Avoid causal or clinical claims.
4. Estimate seconds as the number of whitespace-separated words times 60 divided by 140. Label the estimate and allow extra time for decimals. Keep the script separate from the source note and include the file named by `sources.scores` in the saved output.

This is a read-only presentation task. Only the user decides whether to share a script.

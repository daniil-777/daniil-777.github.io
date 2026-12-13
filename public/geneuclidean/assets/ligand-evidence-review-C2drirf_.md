# What a molecular generation report can establish

*GenEuclidean Studio · Evidence review · 13 December 2026*

## Abstract

**The strongest headline is the most specific result the evidence supports.** A report can establish how often a generator returns a readable structure, how closely a model predicts a measured property on a named test set, or how well a simulation reproduces observed exposure. Each question has a different denominator and a different source of uncertainty. Combining them into a single “drug quality” score obscures the weakest evidence. This review recommends a short report organized around the claim, the comparison, and the remaining uncertainty. Clinical benefit and safety require evidence about people.

## A decision table for scientific claims

| Evidence available | Defensible statement | Essential qualification |
|---|---|---|
| Output from a structure parser | A stated fraction of outputs passed the parser | Name the parser, version and denominator |
| A computational score or predicted property | A named model produced this estimate | Identify the endpoint, units, model version and external performance, if known |
| An experimental observation | A named source measured this endpoint | State the material, measurement context, uncertainty and source |
| A pharmacokinetic simulation | The model estimated exposure under stated assumptions | Separate predictions from observations and disclose the population represented |
| A clinical study | The study reported this outcome in this population | Give the comparator, follow-up period, effect estimate, uncertainty and relevant harms |

The categories can coexist. A record may have a measured laboratory property, a simulated exposure curve and no human outcome data. Marking the final field **unavailable** preserves that distinction.

## What generator benchmarks actually measure

The [MOSES study](https://www.frontiersin.org/journals/pharmacology/articles/10.3389/fphar.2020.565644/full) and [reference implementation](https://github.com/molecularsets/moses) illustrate why metric names need definitions. Validity concerns whether a structure passes a specified parser. Uniqueness depends on how many valid outputs were considered. Novelty describes the fraction of distinct valid structures absent from a named training set. An absence from that set cannot establish scientific novelty, patent status or biological activity.

Consider a **hypothetical** report with one output per request and all valid outputs included in the uniqueness calculation.

| Observation | Conditional result | Share of all requests |
|---|---:|---:|
| Passed the parser | 800 / 1,000 = 80% | 80% |
| Distinct among valid outputs | 600 / 800 = 75% | 60% |
| Distinct and absent from the training set | 540 / 600 = 90% | 54% |

Both 90% and 54% describe the same 540 structures. A reader judging the overall run needs the second figure as well as the first. Where requests can return multiple structures or none, report requests and returned structures separately.

**Diversity and similarity to a reference set** address different questions. MOSES reports within-set diversity, nearest-neighbor similarity, fragment and scaffold distributions and Fréchet ChemNet Distance. These describe a collection. They cannot certify an individual structure. A [2025 evaluation study](https://link.springer.com/article/10.1186/s13321-025-01108-y) showed how changing the sample size can change comparisons. For a handful of candidates, show exact counts and avoid a population-level claim about the generator.

**Practical feasibility** needs a separate row. [Gao and Coley](https://pubmed.ncbi.nlm.nih.gov/32250616/) found that favorable benchmark results could coexist with serious concerns about whether proposed structures could be made. Their assessment was computational. A heuristic, a proposed route and a documented preparation with verified identity carry different evidentiary weight. A parser establishes only that it can interpret a representation.

Three-dimensional claims require separate evidence. The [PoseBusters paper](https://pubmed.ncbi.nlm.nih.gov/38425520/) documented physically implausible poses even when positional error appeared favorable. Its [software repository](https://github.com/maabuu/posebusters) describes plausibility checks. A pose passing them still has no measured binding result. Likewise, [CASF-2016](https://pubmed.ncbi.nlm.nih.gov/30481020/) evaluated 25 scoring functions on 285 complexes and found different performance across pose recognition, affinity estimation, ranking and screening. Success on one task gives limited evidence about the others.

Two recent generator benchmarks reinforce this caution. [MolGenBench](https://www.nature.com/articles/s41467-026-78105-8) compared 17 methods and reported weaker generalization to unseen proteins despite improvements in some geometric measures. [HEDGEHOG](https://pubmed.ncbi.nlm.nih.gov/42993781/) assessed 22 generators in three runs of 1,000 requested attempts each. In that single case study, none of the standard metrics showed a statistically significant association with the number passing the final computational checks after multiple-testing correction. The result concerns those checks. It leaves experimental performance unresolved.

## How credible is a comparison?

The [NeurIPS 2022 PMO benchmark](https://proceedings.neurips.cc/paper_files/paper/2022/hash/8644353f7d307baaf29bc1e56fe8e0ec-Abstract-Datasets_and_Benchmarks.html) compared 25 algorithms on 23 tasks. Most newer methods failed to outperform predecessors when each had a budget of 10,000 scoring queries. A comparison should disclose the evaluation budget, baseline, number of independent runs, variation across runs and failed attempts. A best result alone hides the number of opportunities each method had to obtain it.

Independence matters as much as sample size. [Graber and colleagues](https://www.nature.com/articles/s42256-025-01124-5) documented inflated affinity-prediction performance when training and benchmark data overlapped. Across more than 150 model and task combinations, [BOOM at NeurIPS 2025](https://proceedings.neurips.cc/paper_files/paper/2025/hash/b94263f7f98c9766ea9a09761ddd88ee-Abstract-Datasets_and_Benchmarks_Track.html) reported that even the strongest property predictor averaged three times as much error outside the training distribution. That ratio belongs to this benchmark. It cannot be applied as a correction factor to another model.

A useful caption identifies the dataset version, what was held out, whether close relatives cross the split, and whether the test results influenced model selection. If training data are undisclosed, label overlap **unknown**. Reserve “prospective” for predictions recorded before outcomes became available.

[CACHE Challenge #1](https://pubmed.ncbi.nlm.nih.gov/39499532/) illustrates what prospective evidence adds. Across 23 teams, the organizers reported 1,955 first-round predictions and 73 initial measurements meeting the study’s binding criterion. Following a second round, seven chemical series had support from two independent measurement methods. Dividing seven by 1,955 would mix series with individual compounds and combine different rounds. The results describe one particularly difficult case.

## Predictions, simulations and measured outcomes

**ADMET predictions** estimate specific properties related to absorption, distribution, metabolism, excretion or toxicity. The [ADMET-AI paper](https://academic.oup.com/bioinformatics/article/40/7/btae416/7698030) and [release notes](https://github.com/swansonk14/admet_ai/releases) illustrate a reproducibility issue. Version two changed both the model and the training data. A model name alone cannot identify the source of a prediction.

The [OpenADMET–ExpansionRx blind challenge](https://openadmet.org/blindchallenges/) covered nine endpoints. In a subsequent [organizer analysis](https://openadmet.ghost.io/zero-shot-expansiorx-admet-predictions/), only four endpoints were suitable for comparison across at least some tools. The authors reported negative R² for all three models evaluated without project-specific training on one permeability endpoint. The analysis also identified ambiguity in units and endpoint definitions. This is a retrospective organizer report with differing data access across methods. It supports caution about transfer to a new dataset, with limited grounds for ranking entire platforms.

Keep every estimate attached to its original endpoint, unit, transformation and direction. [ChEMBL’s documentation](https://chembl.gitbook.io/chembl-interface-documentation/frequently-asked-questions/chembl-data-questions) describes pChEMBL as a negative logarithm of a molar measurement and regards its eligible endpoints as roughly comparable. Preserve the original endpoint even on a shared scale. A unitless score cannot acquire concentration units or a probability interpretation simply through relabeling.

**Pharmacokinetics (PK)** describes exposure over time. A statistical prediction of a PK parameter and a physiologically based pharmacokinetic (PBPK) simulation answer different questions. The [PKSmart study](https://link.springer.com/article/10.1186/s13321-025-01066-5) reported external R² of 0.39 for steady-state volume of distribution in 51 compounds and 0.46 for clearance in 302 compounds. Those endpoint-specific results cannot be interpreted as percentages of correct individual predictions. [PK-Sim](https://github.com/Open-Systems-Pharmacology/PK-Sim) represents whole-body physiology in a model. Its simulated concentration curve depends on assumptions and input values.

A [2026 comparison of 40 compounds](https://pubmed.ncbi.nlm.nih.gov/42418317/) drew standard PBPK estimates from prospective reports and evaluated two alternatives retrospectively. Standard PBPK estimates fell within a factor of two of the observed value for 65% of total exposure predictions (AUC to infinity) and 63% of peak plasma concentration predictions (Cmax). Even this tolerance allows a prediction anywhere from half to twice the observed value. An [October correction](https://pubs.acs.org/mpohbp/article/doi/10.1021/acs.molpharmaceut.6c01013/5459773/Correction-to-Predicting-First-in-Human) revised two fold-error statistics while preserving these percentages.

**Clinical outcomes** concern how people feel, function or survive. The [FDA’s explanation of surrogate endpoints](https://www.fda.gov/drugs/development-resources/surrogate-endpoint-resources-drug-and-biologic-development) describes the evidence needed to interpret a substitute endpoint in a particular context. A measured blood concentration demonstrates exposure. That observation alone cannot demonstrate symptomatic improvement or establish safety.

One example is the [randomized phase 2a rentosertib study in Nature Medicine](https://pubmed.ncbi.nlm.nih.gov/40461817/). The 71 participants were followed over 12 weeks of treatment. The primary outcome was the proportion experiencing a treatment-emergent adverse event. Pharmacokinetic and lung-function outcomes were secondary. The trial illustrates how an AI-designed compound can be assessed in people while leaving long-term benefits and uncommon harms uncertain. Its findings do not validate any Studio candidate.

## Visualizations that expose uncertainty

1. **Counts at each stage.** Use aligned horizontal bars with a common starting denominator. Print raw counts and conditional percentages. Distinguish failed checks, missing values and unassessed records. Show individual runs alongside their summary.
2. **Predicted versus observed values.** Give each endpoint its own panel with equal axis scales, an identity line, paired sample count, excluded count, mean absolute error in the plotted units and signed bias. Show rank correlation separately when ordering matters.
3. **Interval coverage.** Plot stated coverage against observed coverage on held-out records. Label the number covered, total evaluated and typical interval width. In a [six-target calibration study](https://pubmed.ncbi.nlm.nih.gov/42679554/), coverage approached the nominal 90% overall after calibration, yet averaged 82.3% in the quarter least similar to training data. Aggregate calibration can hide a subgroup shortfall.
4. **Exposure over time.** Distinguish simulated lines from measured points. Name the population, time and concentration units, and explain whether shading represents population variation, uncertainty in the estimated mean or a prediction interval for an individual.

Run-to-run spread describes repeatability. A confidence interval for a mean describes uncertainty in a group estimate. A [prediction interval](https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/predlimi.htm) can describe the range expected for a new observation. Each needs its own label and supporting data.

For a binary outcome, use a [probability calibration plot](https://proceedings.mlr.press/v70/guo17a.html). Among records assigned a probability near 0.8, how often did the defined event occur? Show the observed event count and group size beside each point. Without relevant observed outcomes, label probability calibration **unverified**.

Report the event prevalence, precision–recall curve and ROC area for discrimination, plus the Brier score and calibration curve for probability quality. A useful report includes uncertainty intervals, sample counts and a baseline alongside each metric. [BMJ's validation guidance](https://www.bmj.com/content/384/bmj-2023-074820) explains why performance on new data matters.

## What Studio now checks

The **Ligand feasibility review** is a local record audit. It separates final training output, bundled generator draws and the displayed shortlist when those sources are available. A fallback list is explicitly labeled. The standalone generator tracks attempts before duplicate removal and keeps manually added entries separate.

The [RDKit.js](https://github.com/rdkit/rdkit-js) parser runs in a browser worker. The bar partitions all entries into distinct canonical strings, repeats, rejected strings, blanks and unchecked records. The parser accepts one token per row, up to 4,096 characters after trimming. Missing or non-text entries, oversized inputs and parser errors remain unchecked. A failed worker can be retried. Missing inputs and oversized records need correction at the source.

| Measure | Denominator | Meaning in the six-row example |
|---|---|---|
| Parsed | All recorded rows, including blanks | 4/6 or 66.7% |
| Distinct among parsed | Parsed rows, including repeats | 3/4 or 75% |
| Distinct across the batch | All recorded rows | 3/6 or 50% |

An incomplete batch retains counts and withholds structure rates. A batch with no parsed rows has no distinct-among-parsed rate. Distinctness depends on the parser's representation and version. Novelty requires a reference set.

**Score coverage** counts rows with finite numeric values in the inclusive range from 0 to 1 for each field. Null and absent values are missing. Wrong types and out-of-range values are invalid. A repeat counts as a separate row. The review also counts scores on parsed rows, so a score supplied alongside a blank can be distinguished from one associated with a readable structure. Filter flags come from the original records. A missing flag is unassessed.

**Export contract.** The JSON schema is now `geneuclidean.ligand-review.v2`. It retains the original count fields and adds `mode`, `interrupted`, per-batch status, unchecked reasons, `distinctOfTotal`, score breakdowns and filter counts. Both the six-row example and the bundled campaign demo set `example` to true. Use `mode` to distinguish them. An export includes every batch, omitting molecule strings, project identifiers and notes. External studies provide context in this brief. Their percentages do not appear in the batch charts.

Keep the existing Human Twin scenarios separate from newly generated rows. They have their own inputs. Reusing their curves for an unrelated structure would imply evidence the app lacks. The first investment beyond this release should be traceable, independently validated reference data with endpoint definitions, units and provenance. With no matched observations, a polished confidence gauge or a simulated human silhouette would be misleading.

## Scope and limits

This targeted review covers primary studies, conference proceedings, software documentation, a challenge organizer’s analysis and US guidance available by 13 December 2026. It is a narrative synthesis. The studies use different datasets and outcomes, so their numbers cannot be pooled into a Studio performance estimate. No Studio run or patient data were evaluated.

The FDA [announced final ICH M15 guidance in June 2026](https://www.federalregister.gov/documents/2026/06/03/2026-11112/m15-general-principles-for-model-informed-drug-development-international-council-for-harmonisation). Its [assessment framework](https://www.fda.gov/media/184747/download) links model evaluation to the question, intended use, influence on a decision and consequences of error. The FDA also assesses the acceptability of [PBPK evidence](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/physiologically-based-pharmacokinetic-analyses-format-and-content-guidance-industry) case by case. These principles inform the reporting recommendations here. They confer no regulatory status on a particular tool or result.

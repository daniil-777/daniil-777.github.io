const n=`{
  "cells": [
    {
      "cell_type": "markdown",
      "id": "ge-colab-intro",
      "metadata": {},
      "source": [
        "# GenEuclidean Autonomous Campaign \\u2014 Google Colab GPU Runner\\n",
        "**Campaign:** \`Tourette Syndrome Selective CSTC Ligand Discovery (DRD1, VMAT2)\` (\`plan_8516d956\`)\\n",
        "**Primary Target(s):** \`DRD1, VMAT2\` | **Anti-Target(s):** \`DRD2\`\\n",
        "**Property Profile:** \`cns_mpo_v2\` | **Decision Confidence:** \`95.4%\`\\n",
        "\\n",
        "The compact runner trains on seed and bundled molecules with synthetic pockets. Validation measures held-out token loss. Candidate scores use descriptor heuristics.\\n",
        "\\n",
        "### Proposed experiment\\n",
        "- **Datasets:** \`tourette_cstc_circuit_v53, custom_uploaded_lab_assay, admet_calibrated_cns_suite, chembl_human_cns_12t, pdbbind_casf2016_3d\`\\n",
        "- **3D \`SE(3)\` Pocket Encoder:** \`dense_painn_se3\` (96.5/100)\\n",
        "- **Generative Decoder:** \`pocket_chemical_lm\` (96.0/100)\\n",
        "- **Experiment Stages:** \`exp_curate_and_featurize, exp_pocket_sft_alignment, exp_contrastive_selectivity, exp_admet_applicability_audit, exp_3d_conformer_biophysics, exp_makeability_mmp_rescue, exp_tourette_exposure_wetlab_qc\`"
      ]
    },
    {
      "cell_type": "markdown",
      "id": "ge-colab-step1-md",
      "metadata": {},
      "source": [
        "## 1. Environment & GPU Setup"
      ]
    },
    {
      "cell_type": "code",
      "execution_count": null,
      "id": "ge-colab-step1-code",
      "metadata": {},
      "outputs": [],
      "source": [
        "import os\\n",
        "import subprocess\\n",
        "import sys\\n",
        "from pathlib import Path\\n",
        "\\n",
        "if not Path(\\"src/geneuclidean\\").is_dir():\\n",
        "    if not Path(\\"geneuclidean\\").is_dir():\\n",
        "        ref = os.environ.get(\\"GENEUCLIDEAN_REF\\", \\"main\\")\\n",
        "        cmd = [\\"git\\", \\"clone\\", \\"--depth\\", \\"1\\", \\"--branch\\", ref, 'https://github.com/daniil-777/geneuclidean.git', \\"geneuclidean\\"]\\n",
        "        subprocess.run(cmd, check=True)\\n",
        "    os.chdir(\\"geneuclidean\\")\\n",
        "\\n",
        "subprocess.run(\\n",
        "    [sys.executable, \\"-m\\", \\"pip\\", \\"install\\", \\"-q\\", \\"-e\\", \\".\\", \\"pypdf>=5.0\\", \\"reportlab>=4.2\\"],\\n",
        "    check=True,\\n",
        ")\\n",
        "\\n",
        "import torch\\n",
        "sys.path.insert(0, str(Path(\\"src\\").resolve()))\\n",
        "import geneuclidean as ge\\n",
        "from geneuclidean.agents.orchestrator import TrainingEpochPoint\\n",
        "\\n",
        "if \\"validation_loss\\" not in TrainingEpochPoint.__dataclass_fields__:\\n",
        "    raise RuntimeError(\\n",
        "        \\"This checkout predates Studio training measurements. Open the checkout used \\"\\n",
        "        \\"to export this notebook or select its published branch with GENEUCLIDEAN_REF.\\"\\n",
        "    )\\n",
        "\\n",
        "device = (\\n",
        "    \\"cuda\\"\\n",
        "    if torch.cuda.is_available()\\n",
        "    else \\"cpu\\"\\n",
        ")\\n",
        "print(f\\"GenEuclidean {ge.__version__} ready on device={device}\\")\\n"
      ]
    },
    {
      "cell_type": "markdown",
      "id": "ge-colab-step2-md",
      "metadata": {},
      "source": [
        "## 2. Reconstruct Reconciled Lab Wishes & Decision Layer Plan"
      ]
    },
    {
      "cell_type": "code",
      "execution_count": null,
      "id": "ge-colab-step2-code",
      "metadata": {},
      "outputs": [],
      "source": [
        "import json\\n",
        "from geneuclidean.docintel.schemas import ExperimentDecisionPlan\\n",
        "\\n",
        "PLAN_PAYLOAD = json.loads('{\\\\n  \\"plan_id\\": \\"plan_8516d956\\",\\\\n  \\"created_utc\\": \\"2026-11-30T17:09:31Z\\",\\\\n  \\"wishes\\": {\\\\n    \\"campaign_title\\": \\"Tourette Syndrome Selective CSTC Ligand Discovery (DRD1, VMAT2)\\",\\\\n    \\"therapeutic_area\\": \\"tourette_cns\\",\\\\n    \\"primary_targets\\": [\\\\n      \\"DRD1\\",\\\\n      \\"VMAT2\\"\\\\n    ],\\\\n    \\"secondary_targets\\": [],\\\\n    \\"anti_targets\\": [\\\\n      \\"DRD2\\"\\\\n    ],\\\\n    \\"seed_smiles\\": [\\\\n      \\"CN[IH]CCN\\",\\\\n      \\"CN1CCc2cccc(C(=O)N3CCC(O)CC3)c2C1\\",\\\\n      \\"CN1CCN(C(=O)c2ccc3ccccc3n2)CC1\\",\\\\n      \\"CN1CCc2cccc(C(=O)N3CCC(O)CC3)c2C1\\",\\\\n      \\"COc1cc2c(cc1OC)C1CC(=O)C(CC(C)C)CN1CC2\\",\\\\n      \\"CN1CCN(C(=O)c2ccc3ccccc3n2)CC1\\"\\\\n    ],\\\\n    \\"avoid_motifs\\": [\\\\n      \\"Lipophilic hERG-liable tertiary amines\\",\\\\n      \\"Dicyclohexylurea (DCU) and high-melting urea sinks\\"\\\\n    ],\\\\n    \\"required_pharmacophores\\": [\\\\n      \\"Protonated physiological pH 7.4 basic amine salt bridge (Asp3.32 / Glu312)\\",\\\\n      \\"Conformationally restricted bicyclic aminergic core\\"\\\\n    ],\\\\n    \\"property_profile\\": \\"cns_mpo_v2\\",\\\\n    \\"numeric_bounds\\": {\\\\n      \\"cns_mpo_min\\": 5.0,\\\\n      \\"mw_max\\": 380.0,\\\\n      \\"tpsa_max\\": 75.0,\\\\n      \\"clogp_max\\": 3.2,\\\\n      \\"hbd_max\\": 2.0,\\\\n      \\"sa_max\\": 3.2,\\\\n      \\"herg_prob_max\\": 0.15,\\\\n      \\"bbb_prob_min\\": 0.85,\\\\n      \\"pgp_prob_max\\": 0.35,\\\\n      \\"ki_nm_target\\": 15.0,\\\\n      \\"ddg_selectivity_target\\": -1.0\\\\n    },\\\\n    \\"preferred_runtime\\": \\"local\\",\\\\n    \\"synthesis_wishes\\": [\\\\n      \\"Prioritize 1-step SMIRKS makeable building-block couplings (SA <= 3.2)\\",\\\\n      \\"Verify microplate/robotic protocol safety interlock (GHS + volume)\\"\\\\n    ],\\\\n    \\"lab_notes_bullets\\": [\\\\n      \\"Eliminate haloperidol/pimozide-like D2 motor EPS & QT cardiotoxicity liabilities\\",\\\\n      \\"Pharmacophore: Protonated physiological pH 7.4 basic amine salt bridge (Asp3.32 / Glu312)\\",\\\\n      \\"Avoid: Lipophilic hERG-liable tertiary amines\\",\\\\n      \\"Prioritize 1-step SMIRKS makeable building-block couplings (SA <= 3.2)\\",\\\\n      \\"Enforce blood-brain barrier (BBB) penetration and unbound brain exposure\\",\\\\n      \\"Avoid: Dicyclohexylurea (DCU) and high-melting urea sinks\\",\\\\n      \\"Verify microplate/robotic protocol safety interlock (GHS + volume)\\"\\\\n    ],\\\\n    \\"conflict_resolutions\\": [\\\\n      \\"cns_mpo_min: raised from 4.6 (tourette_drd1_selective_protocol_brief.pdf) to 5 (user_prompt)\\",\\\\n      \\"mw_max: tightened from 460 (tourette_drd1_selective_protocol_brief.pdf) to 380 (user_prompt)\\",\\\\n      \\"herg_prob_max: tightened from 0.22 (tourette_drd1_selective_protocol_brief.pdf) to 0.15 (user_prompt)\\",\\\\n      \\"tpsa_max: tightened from 85 (tourette_drd1_selective_protocol_brief.pdf) to 75 (user_prompt)\\",\\\\n      \\"bbb_prob_min: raised from 0.8 (tourette_drd1_selective_protocol_brief.pdf) to 0.85 (user_prompt)\\"\\\\n    ],\\\\n    \\"narrative_summary\\": \\"Synthesized from 4 laboratory artifact(s) + scientist prompt: targeting DRD1, VMAT2, sparing DRD2 under profile \\\\'cns_mpo_v2\\\\' (6 validated seed scaffold(s), 5 cross-note adjustment(s)).\\",\\\\n    \\"user_prompt\\": \\"Design brain-penetrant, orally bioavailable small-molecule antagonists targeting human Dopamine D1 receptor DRD1 (PDB 9LLG, engaging canonical Asp103 salt bridge) for Tourette Syndrome sensorimotor tic suppression while strictly avoiding off-target DRD2 blockade (PDB 6CM4) to prevent extrapyramidal symptoms (EPS) and tardive dyskinesia. Enforce Pfizer CNS MPO v2 >= 5.0, MW <= 380 Da, TPSA <= 75 A^2, cLogP <= 3.2, P(BBB+) >= 0.85, P(hERG) <= 0.15, and 1-step synthetic makeability (SA <= 3.2). Seed SAR around benzazepine/quinoxaline piperazines: SMILES: CN1CCN(C(=O)c2ccc3ccccc3n2)CC1\\"\\\\n  },\\\\n  \\"datasets\\": [\\\\n    {\\\\n      \\"choice_id\\": \\"tourette_cstc_circuit_v53\\",\\\\n      \\"label\\": \\"Tourette CSTC & Basal-Ganglia 15-Target 3D Atlas (Zero-Leakage)\\",\\\\n      \\"category\\": \\"dataset\\",\\\\n      \\"score\\": 97.5,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Directly covers Homo sapiens cryo-EM pockets DRD1 (9LLG), VMAT2 (8T69), HRH3 (7F61), PDE10A (5SJX), ADRA2A (7EJ8), and GABRA5 with DRD2-promiscuous dual binders decontaminated.\\",\\\\n      \\"metrics\\": {\\\\n        \\"complexes\\": 17,\\\\n        \\"actives\\": 6420,\\\\n        \\"murcko_leakage\\": 0\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"tourette\\",\\\\n        \\"cns\\",\\\\n        \\"3d_pockets\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"custom_uploaded_lab_assay\\",\\\\n      \\"label\\": \\"Uploaded Lab Notes Seed Scaffolds & Custom Bioassay Actives\\",\\\\n      \\"category\\": \\"dataset\\",\\\\n      \\"score\\": 96.5,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Incorporates 6 RDKit-verified seed/reference SMILES extracted directly from uploaded laboratory notes for local SAR conditioning.\\",\\\\n      \\"metrics\\": {\\\\n        \\"seed_count\\": 6\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"lab_custom\\",\\\\n        \\"sar\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"admet_calibrated_cns_suite\\",\\\\n      \\"label\\": \\"Calibrated ADMET & Avoid-ome Suite (B3DB BBB + TDC hERG_Karim + P-gp)\\",\\\\n      \\"category\\": \\"dataset\\",\\\\n      \\"score\\": 96.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Enforces calibrated 5-fold scaffold-CV BBB (AUC 0.915), hERG QT safety (AUC 0.853), P-gp efflux (AUC 0.927), and ECFP4 Applicability-Domain damping.\\",\\\\n      \\"metrics\\": {\\\\n        \\"bbb_n\\": 7802,\\\\n        \\"herg_n\\": 13268,\\\\n        \\"pgp_n\\": 1212,\\\\n        \\"ece_max\\": 0.03\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"admet\\",\\\\n        \\"safety\\",\\\\n        \\"bbb\\",\\\\n        \\"herg\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"chembl_human_cns_12t\\",\\\\n      \\"label\\": \\"ChEMBL v34 Human CNS 12-Target Bemis-Murcko Scaffold Split\\",\\\\n      \\"category\\": \\"dataset\\",\\\\n      \\"score\\": 94.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Provides pChEMBL >= 6.5 human single-protein actives across 12 neuropsychiatric receptors to teach authentic aminergic pharmacophores.\\",\\\\n      \\"metrics\\": {\\\\n        \\"targets\\": 12,\\\\n        \\"compounds\\": 28400,\\\\n        \\"split\\": \\"80/10/10 Murcko\\"\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"cns\\",\\\\n        \\"chembl\\",\\\\n        \\"selectivity\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"pdbbind_casf2016_3d\\",\\\\n      \\"label\\": \\"LP-PDBBind & CASF-2016 Verified 3D Protein-Ligand Complexes\\",\\\\n      \\"category\\": \\"dataset\\",\\\\n      \\"score\\": 84.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Anchors universal 3D SE(3) non-covalent interaction geometry (H-bonds, salt bridges, pi-stacking) and prevents catastrophic forgetting during fine-tuning.\\",\\\\n      \\"metrics\\": {\\\\n        \\"complexes\\": 4463,\\\\n        \\"casf_core\\": 285,\\\\n        \\"replay_ratio\\": 0.15\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"3d_physics\\",\\\\n        \\"general_sbdd\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"zinc250k_druglike_prior\\",\\\\n      \\"label\\": \\"ZINC-250k Clean Lead-Like Chemical Grammar Prior\\",\\\\n      \\"category\\": \\"dataset\\",\\\\n      \\"score\\": 83.0,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Supplies synthetically accessible, PAINS-filtered lead-like valence and ring statistics (MW 250-420 Da) for high validity (>99%) decoding.\\",\\\\n      \\"metrics\\": {\\\\n        \\"molecules\\": 249455,\\\\n        \\"pains_free\\": true\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"prior\\",\\\\n        \\"synthesizability\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"kinase_oncology_davis_chembl\\",\\\\n      \\"label\\": \\"Human Kinase ATP-Hinge & Selectivity Pairs (Davis + ChEMBL)\\",\\\\n      \\"category\\": \\"dataset\\",\\\\n      \\"score\\": 34.0,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Curated kinase hinge-binder scaffolds with paired Kd selectivity matrices and escape-from-flatland Fsp3 >= 0.20 enrichment.\\",\\\\n      \\"metrics\\": {\\\\n        \\"kinases\\": 72,\\\\n        \\"pairs\\": 25000\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"oncology\\",\\\\n        \\"kinase\\"\\\\n      ]\\\\n    }\\\\n  ],\\\\n  \\"encoders\\": [\\\\n    {\\\\n      \\"choice_id\\": \\"dense_painn_se3\\",\\\\n      \\"label\\": \\"DensePaiNN-SE3 (Chiral Equivariant Message Passing)\\",\\\\n      \\"category\\": \\"encoder\\",\\\\n      \\"score\\": 96.5,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Verified CASF-2016 r = 0.746 and 1.51x Apple Metal speedup with strict SO(3) equivariance (<= 8.1e-5) and 7.12x <4.5 A CNS orthosteric anchor enrichment.\\",\\\\n      \\"metrics\\": {\\\\n        \\"casf_r\\": 0.746,\\\\n        \\"mps_speedup\\": \\"1.51x\\",\\\\n        \\"params_m\\": 1.18\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"se3\\",\\\\n        \\"chiral\\",\\\\n        \\"flagship\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"subpocket_vn_jepa\\",\\\\n      \\"label\\": \\"SubPocketVN-JEPA (Vector-Neuron Sub-Pocket Selectivity Encoder)\\",\\\\n      \\"category\\": \\"encoder\\",\\\\n      \\"score\\": 94.5,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"1.84x fastest 3D encoder; captures subtle micro-pocket steric divergences (e.g., DRD1 Lys81/Leu190 vs DRD2 Val91/Ile184) for subtype selectivity.\\",\\\\n      \\"metrics\\": {\\\\n        \\"mps_speedup\\": \\"1.84x\\",\\\\n        \\"clip_r5\\": 0.302,\\\\n        \\"params_m\\": 0.94\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"se3\\",\\\\n        \\"selectivity\\",\\\\n        \\"fast\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"atomgs_se3\\",\\\\n      \\"label\\": \\"AtomGS-SE3 (Anisotropic 3D Gaussian Splatting & ROCS Overlap)\\",\\\\n      \\"category\\": \\"encoder\\",\\\\n      \\"score\\": 92.5,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"3.10 ms analytical 3D Gaussian shape/electrostatic overlap; ideal when scaffold-hopping from seed SMILES extracted out of bench notes.\\",\\\\n      \\"metrics\\": {\\\\n        \\"rocs_ms\\": 3.1,\\\\n        \\"params_m\\": 1.05\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"se3\\",\\\\n        \\"shape_hop\\",\\\\n        \\"gaussian\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"cartformer_se3\\",\\\\n      \\"label\\": \\"CartFormer-SE3 (Rank-2 Irreps Geometric Attention)\\",\\\\n      \\"category\\": \\"encoder\\",\\\\n      \\"score\\": 89.5,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Rank-2 symmetric traceless irreps capture pi-stacking and hinge H-bond directionality with <= 4.8e-5 SE(3) invariance precision.\\",\\\\n      \\"metrics\\": {\\\\n        \\"se3_err\\": 4.8e-05,\\\\n        \\"tensor_rank\\": 2,\\\\n        \\"params_m\\": 1.42\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"se3\\",\\\\n        \\"irreps\\",\\\\n        \\"attention\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"frame_ipa_se3\\",\\\\n      \\"label\\": \\"FrameIPA-SE3 (Rigid-Frame Invariant Point Attention)\\",\\\\n      \\"category\\": \\"encoder\\",\\\\n      \\"score\\": 83.5,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Local residue/atom rigid SE(3) frames tailored for direct 3D coordinate flow matching and NanoFold3 induced-fit complex generation.\\",\\\\n      \\"metrics\\": {\\\\n        \\"frames\\": \\"SE(3) rigid\\",\\\\n        \\"params_m\\": 1.65\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"se3\\",\\\\n        \\"3d_coords\\",\\\\n        \\"ipa\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"egnn\\",\\\\n      \\"label\\": \\"EGNN (Lightweight E(n)-Equivariant Graph Network)\\",\\\\n      \\"category\\": \\"encoder\\",\\\\n      \\"score\\": 79.0,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Fast scalar+coordinate message passing baseline for rapid CPU ablations.\\",\\\\n      \\"metrics\\": {\\\\n        \\"params_m\\": 0.62,\\\\n        \\"cpu_friendly\\": true\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"baseline\\",\\\\n        \\"lightweight\\"\\\\n      ]\\\\n    }\\\\n  ],\\\\n  \\"decoders\\": [\\\\n    {\\\\n      \\"choice_id\\": \\"pocket_chemical_lm\\",\\\\n      \\"label\\": \\"PocketConditionedChemicalLM (RoPE + GQA + Valence Grammar Mask + CFG)\\",\\\\n      \\"category\\": \\"decoder\\",\\\\n      \\"score\\": 96.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Pure-float32 pocket cross-attention transformer with stateful SMILES valence grammar masking (~99.5% validity), contrastive anti-target steering, and fast end-to-end local training on Apple Silicon MPS, CUDA, or CPU.\\",\\\\n      \\"metrics\\": {\\\\n        \\"validity\\": \\"99.5%\\",\\\\n        \\"runtime\\": \\"Local MPS/CUDA/CPU + Colab\\",\\\\n        \\"params_m\\": 2.4\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"local_e2e\\",\\\\n        \\"grammar_mask\\",\\\\n        \\"contrastive_cfg\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"chemlm_small\\",\\\\n      \\"label\\": \\"ChemLM-Small (27.5M Flamingo Gate + Fourier PropertyConditioner)\\",\\\\n      \\"category\\": \\"decoder\\",\\\\n      \\"score\\": 89.0,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Compute-optimal parameter scale per >30,000-run scaling study (arXiv:2508.13408v3) combining gated 3D pocket cross-attention with explicit continuous MPO/hERG/MW Fourier conditioning.\\",\\\\n      \\"metrics\\": {\\\\n        \\"params_m\\": 27.45,\\\\n        \\"conditioning\\": \\"Flamingo + Fourier\\"\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"scaling_optimal\\",\\\\n        \\"property_conditioned\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"gpmolformer_lora_dpo\\",\\\\n      \\"label\\": \\"GP-MoLFormer-Uniq + Perceiver Bridge + AD-Damped CNS-RPO-DPO LoRA\\",\\\\n      \\"category\\": \\"decoder\\",\\\\n      \\"score\\": 87.5,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"1.1B-SMILES chemical foundation prior with 19.9 MB LoRA adapters; slashes P(hERG) -71% and P(P-gp) -76% while retaining 50% CNS basic amines.\\",\\\\n      \\"metrics\\": {\\\\n        \\"lora_mb\\": 19.9,\\\\n        \\"cns_safe_lift\\": \\"5.0x\\",\\\\n        \\"runtime\\": \\"Colab GPU recommended\\"\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"foundation_lora\\",\\\\n        \\"dpo\\",\\\\n        \\"colab_gpu\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"nanofold3_al_hybrid\\",\\\\n      \\"label\\": \\"NanoFold3 Co-Folding + TanimotoGP Conformal Active Learning DMTA\\",\\\\n      \\"category\\": \\"decoder\\",\\\\n      \\"score\\": 83.0,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Pairs SimpleFold + FlowMatching induced-fit complex prediction (3.33 A Kabsch RMSD) with calibrated Kriging-Believer TanimotoGP batch acquisition.\\",\\\\n      \\"metrics\\": {\\\\n        \\"rmsd_test\\": 3.33,\\\\n        \\"uq_coverage\\": \\"90% conformal\\"\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"cofolding\\",\\\\n        \\"active_learning\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"pocket_flow3d\\",\\\\n      \\"label\\": \\"PocketFlow3DDecoder (Continuous SE(3) All-Atom Flow Matching)\\",\\\\n      \\"category\\": \\"decoder\\",\\\\n      \\"score\\": 81.5,\\\\n      \\"selected\\": false,\\\\n      \\"rationale\\": \\"Generates 3D ligand Cartesian coordinates and bond orders directly inside the binding pocket with Kabsch-aligned equivariant vector fields.\\",\\\\n      \\"metrics\\": {\\\\n        \\"mode\\": \\"3D Flow Matching\\",\\\\n        \\"pose_native\\": true\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"3d_direct\\",\\\\n        \\"flow_matching\\"\\\\n      ]\\\\n    }\\\\n  ],\\\\n  \\"experiments\\": [\\\\n    {\\\\n      \\"choice_id\\": \\"exp_curate_and_featurize\\",\\\\n      \\"label\\": \\"Gate 0: 3D Pocket Featurization & Murcko-Disjoint Dataset Curation\\",\\\\n      \\"category\\": \\"experiment\\",\\\\n      \\"score\\": 99.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Loads target 3D pocket coordinates, strips HETATM artifacts, and prepares scaffold-deduplicated training actives.\\",\\\\n      \\"metrics\\": {\\\\n        \\"gate\\": 0,\\\\n        \\"mandatory\\": true\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"curation\\",\\\\n        \\"3d_pocket\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"exp_pocket_sft_alignment\\",\\\\n      \\"label\\": \\"Stage 1: Pocket-Conditioned Neural Training & Property Alignment\\",\\\\n      \\"category\\": \\"experiment\\",\\\\n      \\"score\\": 97.5,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Trains SE(3) encoder + chemical decoder with valence grammar masking and multi-objective reward weighting.\\",\\\\n      \\"metrics\\": {\\\\n        \\"stage\\": 1,\\\\n        \\"loss\\": \\"CE + Property/Selectivity Alignment\\"\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"training\\",\\\\n        \\"neural\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"exp_contrastive_selectivity\\",\\\\n      \\"label\\": \\"Stage 2: Contrastive Target vs. Anti-Target Steering (z_on - alpha*z_off)\\",\\\\n      \\"category\\": \\"experiment\\",\\\\n      \\"score\\": 96.5,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Steers latent pocket conditioning toward DRD1, VMAT2 while repelling DRD2.\\",\\\\n      \\"metrics\\": {\\\\n        \\"anti_targets\\": [\\\\n          \\"DRD2\\"\\\\n        ],\\\\n        \\"enabled_by_default\\": true\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"selectivity\\",\\\\n        \\"steering\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"exp_admet_applicability_audit\\",\\\\n      \\"label\\": \\"Stage 3: Calibrated ADMET (BBB/hERG/P-gp), MPO & Applicability-Domain Gate\\",\\\\n      \\"category\\": \\"experiment\\",\\\\n      \\"score\\": 97.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Evaluates \\\\'cns_mpo_v2\\\\', calibrated BBB/hERG/P-gp risks, PAINS hygiene, and ECFP4 AD_sim >= 0.30.\\",\\\\n      \\"metrics\\": {\\\\n        \\"profile\\": \\"cns_mpo_v2\\",\\\\n        \\"ad_min\\": 0.3\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"admet\\",\\\\n        \\"mpo\\",\\\\n        \\"safety\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"exp_3d_conformer_biophysics\\",\\\\n      \\"label\\": \\"Stage 4: 3D ETKDGv3/MMFF94s Strain, Pharmacophore & Pocket Compatibility\\",\\\\n      \\"category\\": \\"experiment\\",\\\\n      \\"score\\": 93.5,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Embeds 3D conformers at physiological pH 7.4, measures MMFF torsional strain, 3D shape descriptors, and anchor compatibility.\\",\\\\n      \\"metrics\\": {\\\\n        \\"embedder\\": \\"ETKDGv3 + MMFF94s\\",\\\\n        \\"ph\\": 7.4\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"3d_physics\\",\\\\n        \\"conformers\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"exp_makeability_mmp_rescue\\",\\\\n      \\"label\\": \\"Stage 5: 16-Reaction 1-Step Makeability & Avoid-ome Bioisosteric MMP Rescue\\",\\\\n      \\"category\\": \\"experiment\\",\\\\n      \\"score\\": 92.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Audits 1-step synthetic routes and automatically rescues hERG/lipophilicity outliers via matched molecular pair transforms.\\",\\\\n      \\"metrics\\": {\\\\n        \\"reactions\\": 16,\\\\n        \\"mmp_rescue\\": true\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"synthesis\\",\\\\n        \\"leadopt\\"\\\\n      ]\\\\n    },\\\\n    {\\\\n      \\"choice_id\\": \\"exp_tourette_exposure_wetlab_qc\\",\\\\n      \\"label\\": \\"Stage 6: Brain Exposure Estimate & Wet-Lab Microplate Safety Interlock\\",\\\\n      \\"category\\": \\"experiment\\",\\\\n      \\"score\\": 90.0,\\\\n      \\"selected\\": true,\\\\n      \\"rationale\\": \\"Estimates unbound brain partition Kp,uu / receptor occupancy window and verifies 96-well assay protocol GHS safety.\\",\\\\n      \\"metrics\\": {\\\\n        \\"plate_format\\": 96,\\\\n        \\"safety_gate\\": \\"GHS + SBS volume\\"\\\\n      },\\\\n      \\"tags\\": [\\\\n        \\"translational\\",\\\\n        \\"wetlab\\"\\\\n      ]\\\\n    }\\\\n  ],\\\\n  \\"hyperparameters\\": {\\\\n    \\"runtime_mode\\": \\"local\\",\\\\n    \\"epochs\\": 6,\\\\n    \\"learning_rate\\": 0.0008,\\\\n    \\"batch_size\\": 16,\\\\n    \\"n_candidates\\": 20,\\\\n    \\"max_agent_rounds\\": 3,\\\\n    \\"temperature\\": 0.84,\\\\n    \\"cfg_scale\\": 1.35,\\\\n    \\"contrastive_alpha\\": 0.55,\\\\n    \\"min_ad_sim\\": 0.3,\\\\n    \\"seed\\": 42\\\\n  },\\\\n  \\"overall_confidence\\": 0.954,\\\\n  \\"executive_rationale\\": \\"Decision Layer selected 5 dataset(s) led by \\\\'Tourette CSTC & Basal-Ganglia 15-Target 3D Atlas (Zero-Leakage)\\\\', paired 3D encoder \\\\'dense_painn_se3\\\\' (96.5/100) with decoder \\\\'pocket_chemical_lm\\\\' (96.0/100), and scheduled 7 verification stages for DRD1, VMAT2 (sparing DRD2).\\",\\\\n  \\"selected_summary\\": {\\\\n    \\"datasets\\": [\\\\n      \\"tourette_cstc_circuit_v53\\",\\\\n      \\"custom_uploaded_lab_assay\\",\\\\n      \\"admet_calibrated_cns_suite\\",\\\\n      \\"chembl_human_cns_12t\\",\\\\n      \\"pdbbind_casf2016_3d\\"\\\\n    ],\\\\n    \\"encoder\\": \\"dense_painn_se3\\",\\\\n    \\"decoder\\": \\"pocket_chemical_lm\\",\\\\n    \\"experiments\\": [\\\\n      \\"exp_curate_and_featurize\\",\\\\n      \\"exp_pocket_sft_alignment\\",\\\\n      \\"exp_contrastive_selectivity\\",\\\\n      \\"exp_admet_applicability_audit\\",\\\\n      \\"exp_3d_conformer_biophysics\\",\\\\n      \\"exp_makeability_mmp_rescue\\",\\\\n      \\"exp_tourette_exposure_wetlab_qc\\"\\\\n    ]\\\\n  }\\\\n}')\\n",
        "plan = ExperimentDecisionPlan.from_dict(PLAN_PAYLOAD)\\n",
        "print(\\"Loaded Campaign Plan:\\", plan.plan_id)\\n",
        "print(\\"Executive Rationale :\\", plan.executive_rationale)\\n",
        "print(\\"Numeric Bounds      :\\", plan.wishes.numeric_bounds)\\n"
      ]
    },
    {
      "cell_type": "markdown",
      "id": "ge-colab-step3-md",
      "metadata": {},
      "source": [
        "## 3. Execute Autonomous 5-Agent Training, Steering & PDF Report Generation"
      ]
    },
    {
      "cell_type": "code",
      "execution_count": null,
      "id": "ge-colab-step3-code",
      "metadata": {},
      "outputs": [],
      "source": [
        "from pathlib import Path\\n",
        "from geneuclidean.agents.orchestrator import AutonomousExperimentOrchestrator\\n",
        "from geneuclidean.agents.pdf_report import generate_campaign_pdf_report\\n",
        "\\n",
        "plan.hyperparameters[\\"runtime_mode\\"] = \\"colab\\"\\n",
        "\\n",
        "orchestrator = AutonomousExperimentOrchestrator()\\n",
        "result = orchestrator.run_from_plan(plan)\\n",
        "\\n",
        "out_dir = Path(\\"results/autonomous_campaigns\\") / result.campaign_id\\n",
        "out_dir.mkdir(parents=True, exist_ok=True)\\n",
        "\\n",
        "json_path = out_dir / \\"campaign_result.json\\"\\n",
        "json_path.write_text(json.dumps(result.to_dict(), indent=2) + \\"\\\\n\\", encoding=\\"utf-8\\")\\n",
        "\\n",
        "pdf_path = out_dir / f\\"{result.campaign_id}_Executive_Report.pdf\\"\\n",
        "generate_campaign_pdf_report(result, out_path=pdf_path)\\n",
        "\\n",
        "training = next(log.metrics for log in result.agent_logs if log.agent_id == \\"agent_3_trainer\\")\\n",
        "print(\\"Optimizer steps:\\", training[\\"optimizer_steps\\"])\\n",
        "print(\\"Final training / held-out token NLL:\\", training[\\"final_loss\\"], training[\\"validation_loss\\"])\\n",
        "print(f\\"Ranked {len(result.top_ligands)} computational candidates.\\")\\n",
        "print(f\\"Saved JSON       : {json_path}\\")\\n",
        "print(f\\"Saved PDF Report : {pdf_path}\\")\\n",
        "for idx, lig in enumerate(result.top_ligands[:8], start=1):\\n",
        "    print(\\n",
        "        f\\"  #{idx:02d} {lig.ligand_id} | {lig.target_id} | MPO={lig.cns_mpo_v2:.2f} | \\"\\n",
        "        f\\"BBB={lig.bbb_prob:.2f} | hERG={lig.herg_prob:.2f} | {lig.smiles}\\"\\n",
        "    )\\n"
      ]
    },
    {
      "cell_type": "markdown",
      "id": "ge-colab-step4-md",
      "metadata": {},
      "source": [
        "## 4. Package Checksummed Bundle for Local Studio Import"
      ]
    },
    {
      "cell_type": "code",
      "execution_count": null,
      "id": "ge-colab-step4-code",
      "metadata": {},
      "outputs": [],
      "source": [
        "import hashlib\\n",
        "import tarfile\\n",
        "import time\\n",
        "\\n",
        "ts = time.strftime(\\"%Y%m%d_%H%M%S\\", time.gmtime())\\n",
        "bundle_name = f\\"geneuclidean_colab_bundle_{ts}.tar.gz\\"\\n",
        "rel_files = [\\n",
        "    json_path.as_posix(),\\n",
        "    pdf_path.as_posix(),\\n",
        "]\\n",
        "manifest = {\\n",
        "    \\"schema\\": \\"geneuclidean.colab_bundle.v1\\",\\n",
        "    \\"created_utc\\": ts,\\n",
        "    \\"campaign_id\\": result.campaign_id,\\n",
        "    \\"files\\": [\\n",
        "        {\\n",
        "            \\"path\\": p,\\n",
        "            \\"sha256\\": hashlib.sha256(Path(p).read_bytes()).hexdigest(),\\n",
        "            \\"size_bytes\\": Path(p).stat().st_size,\\n",
        "        }\\n",
        "        for p in rel_files\\n",
        "    ],\\n",
        "}\\n",
        "manifest_bytes = (json.dumps(manifest, indent=2) + \\"\\\\n\\").encode(\\"utf-8\\")\\n",
        "manifest_tmp = out_dir / \\"manifest.json\\"\\n",
        "manifest_tmp.write_bytes(manifest_bytes)\\n",
        "\\n",
        "with tarfile.open(bundle_name, \\"w:gz\\") as tf:\\n",
        "    tf.add(manifest_tmp, arcname=\\"manifest.json\\")\\n",
        "    for p in rel_files:\\n",
        "        tf.add(p, arcname=p)\\n",
        "\\n",
        "print(f\\"Packaged SHA256-verified Colab archive: {bundle_name}\\")\\n"
      ]
    }
  ],
  "metadata": {
    "accelerator": "GPU",
    "colab": {
      "name": "GenEuclidean_plan_8516d956_Autonomous_Colab.ipynb",
      "provenance": []
    },
    "kernelspec": {
      "display_name": "Python 3",
      "language": "python",
      "name": "python3"
    },
    "language_info": {
      "name": "python",
      "version": "3.12.0"
    }
  },
  "nbformat": 4,
  "nbformat_minor": 5
}
`;export{n as default};

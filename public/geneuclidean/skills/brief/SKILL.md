---
name: brief
description: Assemble a cited brief from one saved GenEuclidean topic or a captured assistant answer. Use to preserve the full result, qualifications and supporting excerpts together.
---

# Build a brief

In GenEuclidean Studio, enter `/brief`, select the latest answer or a published question and choose Build brief.

1. Capture the selected answer once. For a local checkout, use a topic ID from `EXPERIMENT_INDEX` with `savedAnswer` in `web/src/lib/experimentKnowledge.ts`. Never recreate a previous answer by searching the question again.
2. Require a supported answer with at least one source, each containing a title, detail and path. If unavailable, stop and ask for a supported study question.
3. Retain the complete answer and its limitations. Use its canonical topic title when available. Omit private question text, drafts and files.
4. Count distinct source files. List the supporting passages in their supplied order with their paths, including multiple excerpts from the same file. Let the reader review them.

Use only the captured evidence and its references. Do not infer missing citations.

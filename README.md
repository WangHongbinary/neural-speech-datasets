# Neural Speech Datasets

An author-maintained dataset directory accompanying **Decoding Speech from Neural Signals: A Methodological Review**, by Hongbin Wang, Yuxin Cai, Yuan Zeng, Tianwang Jia, Ziwei Wang, and Dongrui Wu, *IEEE Reviews in Biomedical Engineering* (2026).

[Read the review](https://doi.org/10.1109/RBME.2026.3757445) · [Browse the catalog](https://wanghongbinary.github.io/neural-speech-datasets/) · [中文上手与维护指南](docs/GITHUB_GUIDE.zh-CN.md)

The initial catalog contains **78 datasets: 52 direct access and 26 upon request**. All original Table V fields and 60 dataset resource URLs are retained, with related-paper DOI links added for navigation. Access categories are taken from the review; the presence of a landing-page link does not imply unrestricted access.

## Two versions

| Version | Purpose | Data | Permanent reference |
| --- | --- | --- | --- |
| Publication snapshot | Reproduce the review's dataset table | [`data/paper-2026/`](data/paper-2026/) | Git tag `paper-2026` |
| Maintained catalog | Add datasets and record corrections over time | [`data/current/`](data/current/) | `main`; cite a commit for a specific revision |

Both versions are available in the website's version selector. The snapshot was prepared from the final accepted source on **2026-12-10**. Table values, order, resource URLs, and duration calculation flags are preserved. DOI links to related papers are companion-resource additions. This is a metadata snapshot of the review, not an archived copy of the datasets themselves.

The [`provenance record`](data/provenance.json) identifies source file hashes and enrichment rules. Snapshot file hashes are checked by the build script. Do not modify the snapshot directory or move/reuse its Git tag after publication; record later changes in the maintained catalog.

## Update the catalog

1. Edit [`data/current/datasets.csv`](data/current/datasets.csv). Keep existing `id` values stable.
2. Update the `updated` date in [`data/current/info.json`](data/current/info.json).
3. Add an entry to [`CHANGELOG.md`](CHANGELOG.md), including sources for factual/link corrections.
4. Build and validate:

   ```sh
   python scripts/build.py
   python scripts/build.py --check
   node --test tests/catalog.test.mjs
   ```

5. Commit and push **both CSV and generated JSON** with the change notes.

Python 3.10+ is sufficient for the build; it uses only the standard library. Node 20+ runs the optional local tests. GitHub Actions performs validation on pushes and pull requests. The site is static and needs no package installation, API keys, backend, or external fonts.

The editable CSV includes dataset name/year, modality, participants, condition, language, speech task, stimuli, duration, access category, resource URL, and related-paper metadata. See the [data dictionary](docs/DATA_DICTIONARY.md). If adding new modality, task, or language codes, update the glossary and validator together.

## Preview and host

From the repository root, run:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:8000/). Opening `index.html` directly from the file manager will not load its JSON in most browsers.

For GitHub Pages, use a public repository and select **Settings → Pages → Deploy from a branch → main → /(root)**. The site uses relative asset/data paths, including when hosted under a project path. The catalog link above becomes available after Pages is enabled and its deployment succeeds.

## Contribute and cite

Please use [Issues](https://github.com/WangHongbinary/neural-speech-datasets/issues) to suggest a dataset, update an access URL, or report an error. Provide the dataset's paper/DOI, access page, and evidence for metadata changes. A pull request should edit the maintained catalog and changelog only, unless it also improves the website or tooling.

When using a dataset, **cite its original paper** and follow its provider's terms. Cite the review when referring to its taxonomy or dataset synthesis:

> H. Wang, Y. Cai, Y. Zeng, T. Jia, Z. Wang, and D. Wu, “Decoding Speech from Neural Signals: A Methodological Review,” *IEEE Reviews in Biomedical Engineering*, 2026, doi: [10.1109/RBME.2026.3757445](https://doi.org/10.1109/RBME.2026.3757445).

Machine-readable citation metadata is provided in [`CITATION.cff`](CITATION.cff). For reproducible use of the directory, include `paper-2026` or the exact commit used.

## Scope and license

This repository hosts dataset metadata and links. It does not redistribute the publisher's paper PDF or original datasets. The MIT license covers the website code and utilities created for this repository. It does not grant rights to third-party datasets, papers, or other linked materials; their original licenses and access conditions apply.

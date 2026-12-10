# Catalog data dictionary

Edit `data/current/datasets.csv`, then run `python scripts/build.py`. The generated JSON powers the website. CSV strings with commas must be quoted; use UTF-8 encoding. The paper snapshot preserves the final accepted Table V, with paper DOI metadata added for navigation.

| Field | Meaning / format |
| --- | --- |
| `id` | Stable unique identifier; existing records use the manuscript's citation keys. Do not rename it when changing a label. |
| `name` | Dataset label as used in Table V, or a documented name for a later addition. |
| `year` | Dataset year shown in the table; this can differ from `paper_year`. |
| `modality` | Comma-separated recording codes, e.g. `"EEG, MEG"`. |
| `participants` | Positive integer; number of participants. |
| `condition` | Participant condition as reported in the review; `None` is retained as a table value. |
| `language` | Comma-separated language codes. |
| `task` | Comma-separated speech task codes. |
| `stimuli` | Description/counts of stimuli from the table. Visible under “Stimuli & citation”. |
| `duration` | Text such as `31 h`; empty means not reported (the original `/`). |
| `duration_calculated` | `true` for durations calculated from reported information (the original dagger); otherwise `false`. |
| `access` | `direct` or `request`. This is separate from whether a resource URL exists. |
| `resource_url` | Dataset/landing-page URL. May be empty for upon-request entries; must be HTTP(S) when supplied. |
| `paper_title` | Title of the related dataset paper. |
| `paper_authors` | Authors in the source BibTeX's `Family, Given and …` format. |
| `paper_year` | Year of the related paper in the final accepted bibliography. |
| `paper_venue` | Journal or conference. |
| `paper_doi` | Bare DOI, e.g. `10.1038/s41597-023-02752-5`; leave empty when no DOI exists. |
| `paper_url` | `https://doi.org/` + DOI, or an authoritative publication page when there is no DOI. |
| `notes` | Optional maintenance notes; include evidence/URLs in the changelog for corrections. |

Access categories reflect the review or a documented later change. A landing page can exist for an upon-request dataset. Do not reclassify it solely because a URL resolves. An access classification is not a redistribution license.

All original field strings are retained in CSV/JSON except for TeX-to-Unicode formatting and empty unreported durations. The JSON stores years and participants as numbers, and the calculated-duration flag as a boolean.

## Codes

- Modalities: EEG, MEG, ECoG, SEEG, MEA, μECoG, fMRI, fNIRS.
- Tasks: OS overt speech; AS attempted speech; MS mouthed speech; IA imagined articulation; IS inner speech; SP speech perception.
- Languages: AR Arabic; DE German; EN English; ES Spanish; FR French; NL Dutch; RU Russian; ZH Chinese.
- ALS: amyotrophic lateral sclerosis.

To introduce a new code in the maintained catalog, extend the corresponding allowed set in `scripts/build.py` and the `labels` glossary in `assets/app.mjs`.

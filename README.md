# Kinship · Relatedness and fish establishment

**[Open Kinship](https://saya-ashen.github.io/ecoaire/)** · [Compare studies](https://saya-ashen.github.io/ecoaire/?dimension=O#compare) · [Check the Swedish records](https://saya-ashen.github.io/ecoaire/#records)

Kinship compares three studies of freshwater fish that test Darwin’s naturalization hypothesis: introduced species should establish more readily among distant relatives. In Swedish lakes, Xu et al. (2022) found the opposite on average. Using a subset of the same records, Zhang et al. (2026) found that the direction depended on lake conditions.

[![Zhang et al. (2026), Fig. 3B in Kinship. Predicted establishment falls with phylogenetic distance in small species pools and rises in large ones.](docs/desktop.png)](https://saya-ashen.github.io/ecoaire/)

**Try the plot.** At the distance shown above, predicted establishment is about **57% in small species pools and 27% in large ones** (10th and 90th percentiles). Move the guide to the right with the mouse or arrow keys and the ranking reverses. [Switch to community completeness](https://saya-ashen.github.io/ecoaire/?gradient=completeness) to compare lakes where few or many of the potential residents are present.

<details>
<summary>More screenshots</summary>

- Explorer: [Ancestry and traits](docs/distances.png) · [Direct tests only](docs/direct.png) · [Global occurrence](docs/origins.png)
- Evidence: [Study comparison](docs/comparison.png) · [Swedish records](docs/records.png)
- Layouts: [Mobile](docs/mobile.png) · [Laptop](docs/laptop.png) · [Linked plots on a wide screen](docs/wide.png)

</details>

## Three studies, two outcomes

| Study | Sample and outcome | Finding |
| --- | --- | --- |
| [Xu et al. (2022)](https://saya-ashen.github.io/ecoaire/?study=2022) | Establishment after 965 introductions in 673 Swedish lakes | Fish established more often when they were closely related to native fish but differed in body form. |
| [Zhang et al. (2026)](https://saya-ashen.github.io/ecoaire/?study=2026) | Establishment after 748 introductions in 516 Swedish lakes | The fitted curves favour distant relatives in large species pools or less complete communities, and close relatives at the opposite extremes. |
| [Xu et al. (2024)](https://saya-ashen.github.io/ecoaire/?study=2024) | Occurrence in 3,008 river basins worldwide | Both exotic and translocated fish occurred more often alongside close relatives. |

**Changing the measure.** In Xu et al. (2022), the coefficient for mean phylogenetic distance was −0.41 (95% credible interval −0.64 to −0.19). For [distance to the nearest relative](https://saya-ashen.github.io/ecoaire/?study=2022&distance=nearest), it was −0.12 (−0.35 to 0.10). The second interval spans zero, leaving the direction uncertain.

**Changing the question.** A fish missing from a river basin may never have arrived. That makes the global study indirect evidence for establishment after introduction. [Compare the two Xu papers](https://saya-ashen.github.io/ecoaire/?pair=2022-2024&dimension=E#compare) and select an evidence cell to see the authors’ conclusion, the source passage and Kinship’s interpretation.

## The Swedish records

The [two Swedish analyses](https://saya-ashen.github.io/ecoaire/?pair=2022-2026&dimension=C#compare) share records, so they are **not independent replications**. Both the sample and the model changed. The comparison cannot isolate the effect of either change.

Zhang et al. [describe a minimum of three resident species](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#s6). Line 245 of the [archived R script](https://doi.org/10.6084/m9.figshare.28369766.v12) uses `Species_richness > 3`. Applying each rule to the same 965 records gives different samples:

| Resident species at introduction | Introductions | Distinct lakes |
| --- | ---: | ---: |
| At least three, as described | 865 | 605 |
| More than three, as coded | 748 | 516 |

The stricter rule excludes **117 introductions but only 89 lakes**. Those introductions span 104 lakes, 15 of which still contribute other records. The code reproduces the published sample size. Determining whether the cutoff changes the fitted slopes would require refitting the model.

## Method

The [expert workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Darwins_naturalisation.xlsx) for Darwin’s naturalization hypothesis in [Hi Knowledge](https://v2020.hi-knowledge.org/invasion-biology/) suggested two comparisons. In *Relevant papers*, rows 45 and 46 both count species in the same genus but use different outcomes. Rows 45 and 53 share an outcome label but measure relatedness differently. The three newer freshwater studies were selected to explore these distinctions. The workbook’s verdicts apply only to its own entries.

Each [study record](data/studies.ts) links the **hypothesis**, **operationalization**, **context** and **evidence** (H/O/C/E) to a passage, table or figure. Reported results and interpretations occupy separate fields. A change from mean to nearest distance can also change the proposed mechanism if the closest relative is assumed to be the main competitor. Neither ancestry nor body form measures competition directly.

For documented introductions, a positive association between phylogenetic distance and establishment supports Darwin’s prediction; a negative one contradicts it. Kinship classifies estimates whose credible intervals span zero as neutral. For Zhang et al., the interaction tests whether the slope changes across lake conditions. The individual curves show direction, without separate significance tests at each percentile.

## Publications and sources

- **Xu et al. (2022), Global Change Biology.** [Exotic fishes that are phylogenetically close but functionally distant to native fishes are more likely to establish](https://doi.org/10.1111/gcb.16360). [§2.4](https://pmc.ncbi.nlm.nih.gov/articles/PMC9543100/#gcb16360-sec-0006), [§2.6.1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9543100/#gcb16360-sec-0009), [Figs. 3–4](https://pmc.ncbi.nlm.nih.gov/articles/PMC9543100/#gcb16360-fig-0003). Two supplements each contain a Table S1: [mean](https://pmc-oa-opendata.s3.amazonaws.com/PMC9543100.1/GCB-28-5683-s002.pdf) and [nearest](https://pmc-oa-opendata.s3.amazonaws.com/PMC9543100.1/GCB-28-5683-s001.pdf). The authors report a significant mean trait effect; its lower bound rounds to 0.00.
- **Xu et al. (2024), Nature Communications.** [Global freshwater fish invasion linked to the presence of closely related species](https://doi.org/10.1038/s41467-024-45736-8). [Methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC10869807/#Par24), [Figs. 3–4](https://pmc.ncbi.nlm.nih.gov/articles/PMC10869807/#Fig3), [Tables S1–S2](https://pmc-oa-opendata.s3.amazonaws.com/PMC10869807.1/41467_2024_45736_MOESM1_ESM.pdf#page=10). Kinship retains both counts for exotic fish: 61,039 across the six regional panels and 61,090 in Methods.
- **Zhang et al. (2026), PNAS.** [Dark diversity framework reconciles Darwin’s naturalization conundrum for freshwater fish invasions](https://doi.org/10.1073/pnas.2604929123). [Resident assemblage](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#s7), [pool and completeness](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#s8), [Fig. 3A–C](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#fig03), [SI Tables S1–S3, pp. 20–22](https://pmc-oa-opendata.s3.amazonaws.com/PMC13273314.1/pnas.2604929123.sapp.pdf#page=20).

## Run locally

From the repository root with Bun 1.4.5:

```sh
bun install --frozen-lockfile
bun run dev
```

For a production preview, run `bun run build` followed by `bun run preview`. The static site bundles the data, fonts and illustrations.

`bun run check` runs formatting, evidence and extraction tests, type checking, a production build and browser tests. It also requires Node.js 22, Python 3 and Chrome. Set `CHROME_PATH` for a nonstandard installation.

[GitHub Actions](.github/workflows/deploy.yml) runs these checks on pushes and pull requests. On `main`, a successful push or manual run deploys the tested `dist/` to GitHub Pages. Pull requests never deploy.

## Code and data

| Location | Contents |
| --- | --- |
| [data/](data/) | [Reported estimates](data/evidence.ts), [expert examples](data/workbook.ts), [pairwise comparisons](data/comparisons.ts) and [derived values](data/derived.json) |
| [src/domain/](src/domain/) | [Evidence classification](src/domain/assessment.ts), [regional tests](src/domain/occurrence.ts) and [source links](src/domain/evidence.ts) |
| [src/components/](src/components/) | Interactive views connected by [App.tsx](src/App.tsx) and [shareable URL state](src/lib/view.ts) |
| [scripts/derive.py](scripts/derive.py) | Curve sampling and Swedish record counts |
| [tests/](tests/) | Evidence, extraction and browser tests |
| [docs/](docs/) | Screenshots and editable FigCraft files for the [interface](docs/workbench.figcraft) and [illustrations](docs/kinship.figcraft) |

[Download the data](https://saya-ashen.github.io/ecoaire/#sources) for all three papers, regardless of the current filters. The [JSON export](src/lib/export.ts) includes model records, assessments and comparisons. The CSV indexes the 12 H/O/C/E notes.

<details>
<summary>Reproduce the 130 plotted values and Swedish record counts</summary>

Run from the repository root with Python 3, Poppler (`pdftocairo` 26.11.0), `curl`, `sha256sum` and `cmp`. The script verifies the Figshare input hashes and reads the R script as text.

```sh
work=$(mktemp -d ./kinship-check.XXXXXX)
curl -fLsS https://pmc-oa-opendata.s3.amazonaws.com/PMC13273314.1/PMC13273314.1.pdf -o "$work/z.pdf"
curl -fLsS https://ndownloader.figshare.com/files/56541098 -o "$work/fish.csv"
curl -fLsS https://ndownloader.figshare.com/files/63687153 -o "$work/z.R"
echo "5be1e48c6a2bd90cf32090e63ade2bee569677ca8f93cb3868ee33584d4648c6  $work/z.pdf" | sha256sum -c -
pdftocairo -f 4 -l 4 -svg "$work/z.pdf" "$work/z.svg"
python3 scripts/derive.py "$work/z.svg" "$work/fish.csv" "$work/z.R" > "$work/check.json"
cmp "$work/check.json" data/derived.json
```

A silent `cmp` means the files match. The script maps PDF coordinates to probabilities using the axis ticks in Fig. 3B–C. It samples 13 mean phylogenetic distances (0.30–0.90) on each of five curves per panel, interpolating between adjacent vertices. The stored values are approximate, rounded to three decimals. Different SVG encoders may change the path structure.

The record check starts with the archived 965 introductions, filters events and then counts distinct `Lake_ID` values. It does not reconstruct the earlier selection from 1,157 events.

[Fig. S8, p. 9](https://pmc-oa-opendata.s3.amazonaws.com/PMC13273314.1/pnas.2604929123.sapp.pdf#page=9) describes the first introduction per lake. Lines 1074–1076 of `01_Species-level_analysis_plot.R` keep only groups of size one by `Lake_name`. Among the 748 filtered rows, 516 names occur and 368 occur just once. This [comparison of selection rules](https://saya-ashen.github.io/ecoaire/#fig-s8) uses the CSV before the R joins; it does not identify the fitted sample.

</details>

## License

Kinship’s original code is available under the [MIT License](LICENSE). The [Tabs component](src/components/ui/tabs.tsx) is adapted from [shadcn/ui](https://github.com/shadcn-ui/ui) (Copyright (c) 2023 shadcn, MIT).

The license does not extend to third-party publications, research data or figures. See [Publications and sources](#publications-and-sources) for the original materials.

## AI Usage Disclosure

- **Tool and model:** Pi coding agent with a GPT model.
- **Scope:** I used the assistant for literature review and data analysis, interface design, coding, testing and documentation.
- **Review and verification:** I selected the research focus and reviewed alternative interface designs. Automated tests cover evidence classification, data extraction and browser interactions. The Swedish sample counts and plotted values were reproduced from the published files.

I take responsibility for the final implementation and the scientific interpretations presented in Kinship.

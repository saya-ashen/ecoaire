# Kinship · Relatedness and fish establishment

**[Open Kinship on GitHub Pages](https://saya-ashen.github.io/ecoaire/)**

Darwin’s naturalization hypothesis predicts that introduced fish establish more readily among distant relatives. **The Swedish evidence argues against a universal advantage.** One model favours close relatives on average; another, using a subset of the same records, finds that the fitted direction changes with lake conditions. Global occurrence cannot resolve establishment after arrival: a missing fish may never have reached the basin.

## Explore the evidence

1. **Explorer → Zhang 2026.** Drag the guide or use the arrow keys to compare predicted establishment at the same mean phylogenetic distance (MPD). Compare **Pool size** with **Completeness**. On wide screens both plots share one MPD setting; on smaller screens switch between them. The slope reverses at opposite ends of the two gradients. **View plotted values** lists all five percentiles. **View evidence** checks whether the interaction persists with nearest distance or a phylogenetic model.
2. **Xu 2022 → Nearest.** Both nearest-distance intervals span zero. **Direct tests only** keeps ancestry, hides traits and explains why **Xu 2024** is indirect. Clear the filter to explore global coefficients and regional tests in six realms.
3. **Compare studies.** Select any pair or all three. Open a matrix cell for the paper’s claim, its source and our interpretation. Select **Measures** and open **Comparison rule** to see when changing a metric also changes the claim.
4. **Source notes.** Compare the Swedish richness cutoffs and check how the script selects records for Fig. S8. Below the downloads, follow a **Hi Knowledge** example into a paired comparison.

The URL retains selections for sharing and back/forward navigation. Use arrow keys within a tab group or selector and Escape to close an evidence panel. The page needs no API or login. Only source links leave the app.

![Published predictions compared across small and large species pools](docs/desktop.png)

[Laptop](docs/laptop.png) · [Linked plots](docs/wide.png) · [Ancestry and traits](docs/distances.png) · [Fish origins](docs/origins.png) · [Nearest-distance result](docs/direct.png) · [Study comparison](docs/comparison.png) · [Swedish record check](docs/records.png) · [Mobile view](docs/mobile.png)

## Method

**Selection.** The [Hi Knowledge](https://v2020.hi-knowledge.org/invasion-biology/) hypothesis is Darwin’s naturalization (DN). In the [expert workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Darwins_naturalisation.xlsx), *Relevant papers* rows 45 and 46 share a congener count (F) but differ in outcome (G); rows 45 and 53 share an outcome label but differ in measure. Rows 45–46 include marine as well as freshwater records (AF). Expert verdicts (E) apply only to those rows. We chose three newer freshwater fish studies for their contrasting tests, not as a systematic sample.

**Extraction.** Each study has a hypothesis (H), operationalization (O), context (C) and evidence (E) record, with a figure or passage and a separate interpretation. Coefficients and intervals come from the tables below. Regional directions, sample counts and P values come from the individual panels. The fish drawings are conceptual, not identified species or a measured tree.

**Comparison.** Mean versus nearest distance changes the summary of ancestry. If the claim specifically concerns the closest competitor, it changes the proposed mechanism too. We distinguish changes in the outcome, reference community and predicted conditions from changes in measurement. Preadaptation predicts a close-relative advantage through shared tolerances; ancestry alone cannot identify the mechanism.

**Decision rule.** For known introductions, a positive association between phylogenetic distance and establishment supports the prediction; a negative association contradicts it. A coefficient whose credible interval spans zero is inconclusive (neutral), not proof of no effect. Trait distance addresses a related mechanism. Basin occurrence is indirect evidence because arrival is unknown. A conditional slope is classified by direction, without treating it as separately significant. Results are not pooled or counted as votes.

**Limits.** The Swedish analyses share records. Both model and sample changed, so the comparison cannot isolate either change. Stocking preferences could also affect establishment. The associations do not demonstrate competition. The record check reproduces sample counts, not fitted models.

## Publications and extraction points

- **Xu et al. (2022), Global Change Biology.** [Exotic fishes that are phylogenetically close but functionally distant to native fishes are more likely to establish](https://doi.org/10.1111/gcb.16360). [§2.4 · distances](https://pmc.ncbi.nlm.nih.gov/articles/PMC9543100/#gcb16360-sec-0006), [§2.6.1 and Figs. 3–4](https://pmc.ncbi.nlm.nih.gov/articles/PMC9543100/#gcb16360-sec-0009). The two supplements each have a Table S1 on page 1: [mean](https://pmc-oa-opendata.s3.amazonaws.com/PMC9543100.1/GCB-28-5683-s002.pdf) and [nearest](https://pmc-oa-opendata.s3.amazonaws.com/PMC9543100.1/GCB-28-5683-s001.pdf). The authors report a significant mean trait effect; the rounded lower bound is 0.00.
- **Xu et al. (2024), Nature Communications.** [Global freshwater fish invasion linked to the presence of closely related species](https://doi.org/10.1038/s41467-024-45736-8). [Methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC10869807/#Par24), [Figs. 3–4](https://pmc.ncbi.nlm.nih.gov/articles/PMC10869807/#Fig3), [Tables S1–S2](https://pmc-oa-opendata.s3.amazonaws.com/PMC10869807.1/41467_2024_45736_MOESM1_ESM.pdf#page=10). The six exotic panel counts total 61,039; Methods reports 61,090. Both are retained. The regional GLMM tests and global Bayesian sensitivity estimates are different analyses.
- **Zhang et al. (2026), PNAS.** [Dark diversity framework reconciles Darwin’s naturalization conundrum for freshwater fish invasions](https://doi.org/10.1073/pnas.2604929123). [Data Collection](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#s6), [resident assemblage](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#s7), [pool and completeness](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#s8), [Fig. 3A–C](https://pmc.ncbi.nlm.nih.gov/articles/PMC13273314/#fig03), [SI Tables S1–S3, pp. 20–22](https://pmc-oa-opendata.s3.amazonaws.com/PMC13273314.1/pnas.2604929123.sapp.pdf#page=20), [Figshare v12](https://doi.org/10.6084/m9.figshare.28369766.v12). `Species_richness > 3` in the archived script retains 748 introductions, versus 865 under the text’s `≥ 3`.

## Run and verify

Use Bun 1.4.5 from the repository root. The static build includes Inter, illustrations and all extracted data. No external data service is needed.

```sh
bun install --frozen-lockfile
bun run build
bun run preview
```

For development use `bun run dev`. For a full check, install Node.js 22, Python 3 and Chrome, then run `bun run check`. Set `CHROME_PATH` if Chrome is outside the standard location. The [checks workflow](.github/workflows/check.yml) runs the same command on pushes and pull requests. [Pages deployment](.github/workflows/deploy.yml) is manual.

| Check | What it verifies |
| --- | --- |
| `bun run format:check` and `bun run typecheck` | Formatting and strict TypeScript checks, including indexed access and the Bun tests. The build also runs the type checks. |
| `bun test` | Evidence classifications, uncertainty, panel assignments, sampled curves, comparison records, exports and URL round trips. |
| `bun run test:python` | Offline examples of filtering before counting lakes, Fig. S8 selection, file rejection and SVG interpolation. The separate reproduction below uses the actual publication files. |
| `bun run test:browser` after building | Independent Chrome scenarios under `/ecoaire/`: keyboard, touch, filters, navigation, dialogs, table state, downloads and layout. The desktop checks cover three studies at eight sizes. Append `--screenshots` to refresh `docs/`. |

## Code and data guide

- **What was extracted?** [Studies](data/studies.ts) contains each paper’s H/O/C/E notes, citation and source anchors. [Quantitative evidence](data/evidence.ts) holds the reported estimates and source files. The [expert examples](data/workbook.ts) and [pairwise readings](data/comparisons.ts) are separate from those measurements.
- **How was it interpreted?** [Assessment](src/domain/assessment.ts) distinguishes the sign of an estimate from what its interval supports. [Occurrence](src/domain/occurrence.ts) preserves the regional P-value notation and figure panels. [Evidence records](src/domain/evidence.ts) attach article and supplement links to the notes used by the comparison and downloads.
- **What can I reuse?** [Exports](src/lib/export.ts) include every paper regardless of filters. The JSON has `studies[].assessments`, DOI-keyed `modelRecords` and `comparisons[pair][dimension]` with labelled explanations. The CSV is a flat index of the 12 H/O/C/E notes, not a table of model estimates.
- **Where is interaction handled?** [App.tsx](src/App.tsx) connects [URL state](src/lib/view.ts) to [React views](src/components). [The stylesheet entry point](src/index.css) fixes the order of shared rules, views and responsive overrides.
- **Design files.** The [interface layouts](docs/workbench.figcraft) and [original illustrations](docs/kinship.figcraft) are editable in FigCraft.

Tests check internal consistency and behavior, not whether remote links remain live or whether the papers warrant our interpretation.

<details>
<summary>Reproduce the 130 plotted values and the Swedish record check</summary>

The optional extraction uses Python 3 and Poppler (`pdftocairo` 26.11.0). Run from the repository root. The script checks the Figshare input hashes and reads the R code as text. It never executes the downloaded script.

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

[derive.py](scripts/derive.py) uses the PDF axis ticks to map vector coordinates to probabilities. It samples 13 MPD positions (0.30–0.90) on each of five published curves per panel, interpolating only between adjacent vertices of that curve. The [stored values](data/derived.json) are rounded to three decimals for reproducibility, not a claim of statistical precision. The paper does not supply pointwise intervals on these curves. Different SVG encoders may change path structure.

The script filters introduction events, then counts distinct `Lake_ID` values. The 117 events at exactly three species span 104 lakes. Under the stricter cutoff, 15 still contribute other events and 89 drop out. The script does not reconstruct the earlier selection from 1,157 to 965 events.

[Fig. S8, p. 9](https://pmc-oa-opendata.s3.amazonaws.com/PMC13273314.1/pnas.2604929123.sapp.pdf#page=9) describes the first introduction per lake. Lines 1074–1076 of `01_Species-level_analysis_plot.R` group by `Lake_name` and keep only groups of size one. On the 748 filtered CSV rows there are 516 distinct names, 368 occurring once. These counts illustrate the difference between rules before the R joins; they do not identify the fitted sample or reproduce Fig. S8.

</details>

## AI assistance

OpenAI’s coding assistant in Pi assisted with literature discovery, workbook and paper reading, numerical extraction, interpretation, original FigCraft artwork and layouts, implementation, tests, browser checks and documentation. The interface distinguishes reported findings from interpretations and links to the underlying sources for independent review.

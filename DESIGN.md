# Kinship — Scientific Workbench

**Approved direction: D1 Sound.** Use the D1 desktop and mobile flows in the FigCraft workbench as the visual reference. This document defines the target, not the current implementation. The goal is to compare three freshwater fish studies and trace each finding to its source.

## Reading and navigation

Keep the publication masthead and the analysis workspace distinct. Readers choose a study on the left, inspect its figure in the center and read the result on the right. They should never have to follow a diagram to switch papers.

- **Masthead:** a heavy navy rule above the uppercase KINSHIP wordmark. Use the favicon’s K in blue with a white eye, aligned to the cap height of the navy letters that follow. Set *Freshwater ecology* in italic serif. Right-align Explorer, Compare studies and Source notes above a fine rule. Underline the active destination in blue.
- **Study rail:** keep all three studies in a stable order. Make the entire row, including the arrow and sample description, one target. Mark selection with a blue left edge, pale blue fill and bold citation. Place the direct-test filter directly beneath the list, followed by Darwin’s prediction and the shared-records note.
- **Workspace:** lead with the research subject, citation and sample. A small blue engraved fish may occupy the right margin of the heading. Keep the measure selector directly above the chart. The chart is for examining evidence, not primary navigation.
- **Result panel:** use a pale surface with a blue top rule. Identify the figure, selected distance and units before reporting estimates. Separate the interpretation from the numbers. Link directly to the published figure; the shared-records note leads to the sample check instead.
- **Comparison and sources:** give the comparison matrix the full content width. Align studies by hypothesis, measure, context and evidence. Put sample reconstruction beside the exact article, data and code locators. A provenance diagram can explain a relationship, but must not be the only way to act on it.

## Color

Blue is the only interface accent. **Do not use green, teal or purple** for branding, states, links, illustrations or charts. Use the following semantic roles consistently, including visited links and keyboard focus.

| Role | Value | Use |
| --- | --- | --- |
| Canvas | `#FFFFFF` | Page, chart background, text on primary actions |
| Ink | `#111F34` | Headings, body, masthead rules, axis emphasis |
| Secondary ink | `#4E5E74` | Captions, metadata, axis labels |
| Primary | `#184EC0` | Links, selected controls, focus, primary series |
| Selected surface | `#E0EAFD` | Active study row |
| Quiet surface | `#F2F5F9` | Inspector and inactive options |
| Rule | `#C7D2E0` | Dividers and grid lines, never text |
| Intermediate series | `#8295AF` | Secondary curves with direct labels |
| Comparison series | `#A64D05` | Contrasting data only, never a second action color |
| Annotation | `#FFD961` | A small marker behind navy text or beside a note |
| Engraving | `#7BA6E9`, `#ECF2FF` | Fish shading and light washes |

Use flat surfaces, square corners and thin rules. Avoid gradients, floating cards, shadows and decorative badges. Do not encode a scientific verdict as a color.

## Typography and layout

- Use Inter for controls and prose. Desktop reference: wordmark 47 px Black with tight tracking, main heading 40 px semibold, section headings 20–23 px, prose 15–17 px. Reserve Liberation Serif italic (24 px) for the masthead descriptor. Use Liberation Mono (12–14 px) for compact labels, ticks and source locators. Use tabular figures for comparisons.
- Use a 1920 × 980 browser viewport as the desktop reference: about 80 px outer margins, 280 px study rail, 976 px figure, 416 px inspector and 44 px gutters. At 1440 px keep about 40 px margins. Adapt vertical spacing separately: at 1366 × 668 the axes, interpretation, filter and source action should still be visible before scrolling.
- From 137.5rem (2200 CSS px at the default font size), show the two plates, both fish origins or both lake conditions side by side. Keep shared axes and link both prediction guides to a single MPD. Returning to one plot restores the selected condition.
- At narrower widths, move the inspector below the chart before the plot becomes cramped. At 390 px use 20 px margins, a 33 px wordmark and a 31 px heading. Drop the descriptor and decorative fish. Keep Compare and Sources in the top bar, study selection above the figure, and values directly below it. Stack comparisons by study without losing measure or source labels.
- Favor targets at least 44 px tall. Preserve visible keyboard focus, a non-color selected state and a reading order that matches the visual order. No hover-only evidence or page-wide horizontal scrolling.

## Scientific graphics

For the conditional model, use a solid blue line with circles for the 10th percentile and a dashed ochre line with squares for the 90th. Label the intervening curves directly. Keep the same encoding when switching between pool size and completeness. The guide and result panel must refer to the same distance. Label digitized values as approximate; the curves represent percentiles, not confidence bounds.

For coefficients, align the estimate and credible interval with a visible zero reference and printed values. Distinguish occurrence from establishment after a known introduction. Show when studies reuse records. Preserve the difference between a reported result and Kinship’s interpretation; never reduce the three studies to a vote.

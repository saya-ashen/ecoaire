import { comparisons, criteria, synthesis } from '../../data/comparisons'
import {
  studies,
  source,
  xu2022 as lake,
  xu2024 as basin,
  zhang2026 as conditional,
} from '../../data/studies'
import { workbook, examples, workbookLinks } from '../../data/workbook'
import {
  archive,
  audit,
  figure3,
  globalModels,
  interactions,
  recordsUrl,
  richness,
  scriptUrl,
  sensitivity,
  supplements,
} from '../../data/evidence'
import { curve, distances } from '../domain/assessment'
import { regional } from '../domain/occurrence'
import { studyRecord } from '../domain/evidence'

export const extraction = {
  question: 'Do introduced fish establish more readily among distant relatives?',
  expertExamples: {
    workbook,
    sha256: '2bf3eb8b33f987310f5df8fd0d98c7768582d29f5d096f7afaf03db73b1ae10d',
    sheet: 'Relevant papers',
    columns: 'A–B: citation, E: assessment, F: measure, G: outcome, AF: habitat',
    examples,
    editorialComparisons: workbookLinks,
  },
  criteria,
  synthesis,
  comparisons,
  studies: studies.map(studyRecord),
  modelRecords: {
    [lake.doi]: {
      population: '965 introductions in 673 Swedish lakes',
      outcome: lake.outcome,
      model:
        'Bayesian hierarchical; standardized predictors; posterior means and 95% credible intervals. Alignment for ancestry only; 0.00 is the printed trait lower bound.',
      distances,
      waicSource: source(lake, 'gcb16360-sec-0009'),
    },
    [basin.doi]: {
      population: 'Species–basin pairs across 3,008 river basins',
      outcome: basin.outcome,
      global: {
        model:
          'Bayesian phylogenetic mixed; separate predictors; posterior means and 95% credible intervals',
        globalModels,
        url: supplements.global,
        nSource: source(basin, 'Par24'),
      },
      regional: {
        model: 'Binomial GLMM; unadjusted panel P values as printed, threshold 0.05',
        exotic: regional('exotic'),
        translocated: regional('translocated'),
        url: source(basin, 'Fig4'),
      },
    },
    [conditional.doi]: {
      population: '748 introductions in 516 Swedish lakes',
      outcome: conditional.outcome,
      model:
        'One binomial logit mixed model with both MPD interactions. Pool size is reflected-log transformed and completeness standardized. Richness is a separate model.',
      interactions,
      sensitivity,
      richness,
      url: supplements.interactions,
      predictions: {
        ...figure3,
        inference:
          'Fitted directions only. No separate slope tests or pointwise intervals in Fig. 3B/C.',
        directionalReadings: (['pool', 'completeness'] as const).flatMap((gradient) =>
          figure3.quantiles.map((quantile) => ({
            gradient,
            quantile,
            alignment: curve(gradient, quantile).alignment,
          })),
        ),
        source: source(conditional, 'fig03'),
        method:
          'Approximate plotted probabilities digitized from Fig. 3B/C, rows ordered by quantiles, columns by MPD. Not raw observations or a model refit.',
      },
      audit: {
        ...audit,
        archive,
        methods: source(conditional, 's6'),
        field: 'Species_richness',
        unit: 'Introduction record; distinct lakes counted by Lake_ID',
        s8RuleCheck:
          'Counts of Lake_name groups after filtering CSV rows to richness > 3, not the joined model input or a verified Fig. S8 sample size.',
        scriptUrl,
        recordsUrl,
        data: 'Fish introductions.csv',
        script: '01_Species-level_analysis_plot.R',
      },
    },
  },
}

// CSV is the flat H/O/C/E index; nested model records stay intact in JSON.
export function notesCsv() {
  const rows = [
    [
      'doi',
      'study',
      'dimension',
      'heading',
      'report',
      'interpretation',
      'locator',
      'source',
      'robustness',
      'related_sources',
    ],
    ...extraction.studies.flatMap((s) =>
      s.notes.map((n) => [
        s.doi,
        s.citation,
        n.key,
        n.heading,
        n.report,
        n.reading,
        n.locator,
        n.url,
        'robustness' in n ? n.robustness : '',
        n.related.map(({ label, url }) => `${label}: ${url}`).join('; '),
      ]),
    ),
  ]
  return (
    rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n') +
    '\r\n'
  )
}

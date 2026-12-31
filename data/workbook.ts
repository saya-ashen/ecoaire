import { xu2022 as lake, xu2024 as basin, zhang2026 as conditional } from './studies'

export const workbook =
  'https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Darwins_naturalisation.xlsx'

export const examples = [
  {
    row: 45,
    citation: 'Ricciardi & Atkinson 2004',
    habitat: 'Freshwater/Marine',
    measure: 'Number of species in the same genus',
    outcome: 'Expert judgement: Invasive',
    assessment: 'Supported',
  },
  {
    row: 46,
    habitat: 'Freshwater/Marine',
    citation: 'Ricciardi & Mottiar 2006',
    measure: 'Number of species in the same genus',
    outcome: 'Invasion Status from Database: Established',
    assessment: 'Questioned',
  },
  {
    row: 53,
    habitat: 'Freshwater',
    citation: 'Strecker & Olden 2014',
    measure: 'MPD',
    outcome: 'Expert judgement: Invasive',
    assessment: 'Undecided',
  },
]
export const workbookLinks = [
  {
    rows: [45, 46],
    field: 'outcome',
    pair: '2022-2024',
    studies: [lake.doi, basin.doi],
    heading: 'Same measure, different outcomes',
    reading:
      'Both rows count congeners. An expert rating of invasiveness differs from recorded establishment. Likewise, Xu 2022 observes establishment after introduction; Xu 2024 observes presence, even where arrival history is unknown.',
  },
  {
    rows: [45, 53],
    field: 'measure',
    pair: '2022-2026',
    studies: [lake.doi, conditional.doi],
    heading: 'Same outcome label, different measures',
    reading:
      'Both rows use an expert rating, but row 53 replaces the congener count with mean phylogenetic distance. Xu 2022 and Zhang 2026 both use that mean, yet only Zhang asks how its slope varies with the lake.',
  },
] as const

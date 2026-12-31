import { xu2022 as lake, xu2024 as basin, zhang2026 as conditional } from './studies'
export { audit, figure3 } from './derived.json'

const pdf = (pmc: string, file: string, page: number) =>
  `https://pmc-oa-opendata.s3.amazonaws.com/PMC${pmc}.1/${file}.pdf#page=${page}`

export const distanceModels = {
  mean: {
    label: 'Mean',
    waic: 1158.1,
    locator: 'Table S1 · mean distances, p. 1',
    url: pdf(lake.pmc, 'GCB-28-5683-s002', 1),
    estimates: [
      { term: 'MPD', dimension: 'Ancestry', estimate: -0.41, lower: -0.64, upper: -0.19 },
      { term: 'MFD', dimension: 'Traits', estimate: 0.33, lower: 0, upper: 0.67 },
    ],
  },
  nearest: {
    label: 'Nearest',
    waic: 1168.8,
    locator: 'Section 2 · Table S1, p. 1',
    url: pdf(lake.pmc, 'GCB-28-5683-s001', 1),
    estimates: [
      { term: 'MNTD', dimension: 'Ancestry', estimate: -0.12, lower: -0.35, upper: 0.1 },
      { term: 'MNFD', dimension: 'Traits', estimate: -0.24, lower: -0.54, upper: 0.06 },
    ],
  },
}

// Reported P values in Fig. 4, in the authors’ MPD, MNTD order.
export type Group = 'exotic' | 'translocated'
type Panel = { n: number; p: [mpd: string, mntd: string] }
export const realms = [
  {
    panel: 'a',
    name: 'Palearctic',
    exotic: { n: 14196, p: ['<2e−16', '<2e−16'] },
    translocated: { n: 8080, p: ['0.02', '3.82e−11'] },
  },
  {
    panel: 'b',
    name: 'Afrotropic',
    exotic: { n: 1722, p: ['0.406', '0.089'] },
    translocated: { n: 356, p: ['0.47', '0.002'] },
  },
  {
    panel: 'c',
    name: 'Neotropic',
    exotic: { n: 6277, p: ['0.009', '3.37e−07'] },
    translocated: { n: 4134, p: ['0.243', '4.08e−06'] },
  },
  {
    panel: 'd',
    name: 'Australasia',
    exotic: { n: 15391, p: ['4.57e−07', '1e−04'] },
    translocated: { n: 7998, p: ['0.516', '2e−04'] },
  },
  {
    panel: 'e',
    name: 'Indo-Malay',
    exotic: { n: 4388, p: ['0.018', '<2e−16'] },
    translocated: { n: 1869, p: ['0.584', '0.003'] },
  },
  {
    panel: 'f',
    name: 'Nearctic',
    exotic: { n: 19065, p: ['<2e−16', '<2e−16'] },
    translocated: { n: 40514, p: ['5.09e−12', '<2e−16'] },
  },
] satisfies (Record<Group, Panel> & { panel: string; name: string })[]
export const globalModels = {
  exotic: {
    n: 61090,
    label: 'Exotic',
    description: 'Introduced from another country.',
    estimates: [
      { term: 'MPD', estimate: -6.78, lower: -7.6, upper: -5.96 },
      { term: 'MNTD', estimate: -5.37, lower: -5.82, upper: -4.91 },
    ],
  },
  translocated: {
    n: 62951,
    label: 'Translocated',
    description: 'Native to another basin within the country.',
    estimates: [
      { term: 'MPD', estimate: -4.96, lower: -6.27, upper: -3.64 },
      { term: 'MNTD', estimate: -4.5, lower: -5.11, upper: -3.9 },
    ],
  },
}

export const interactions = {
  pool: {
    label: 'Pool size',
    panel: 'B',
    estimate: 10.02,
    se: 4.033,
    p: 0.013,
    description:
      'The species pool includes resident species and those estimated to be suitable but absent.',
  },
  completeness: {
    label: 'Completeness',
    panel: 'C',
    estimate: -3.892,
    se: 1.35,
    p: 0.004,
    description:
      'Completeness is the log ratio of observed to suitable but absent species. A higher value means fewer gaps relative to residents.',
  },
}
export type Gradient = keyof typeof interactions
export const richness = { label: 'Observed richness', estimate: -1.305, se: 1.128, p: 0.247 }
export const archive = 'https://doi.org/10.6084/m9.figshare.28369766.v12'
export const recordsUrl = 'https://ndownloader.figshare.com/files/56541098'
export const scriptUrl = 'https://ndownloader.figshare.com/files/63687153'
const zhangSI = (page: number) => pdf(conditional.pmc, 'pnas.2604929123.sapp', page)
export const supplements = {
  global: pdf(basin.pmc, '41467_2024_45736_MOESM1_ESM', 10),
  area: pdf(basin.pmc, '41467_2024_45736_MOESM1_ESM', 11),
  interactions: zhangSI(20),
}

// Alternative analyses of the same records, not independent replications.
export const sensitivity = {
  phylogenetic: {
    locator: 'Table S2 · p. 21',
    url: zhangSI(21),
    model: 'Bayesian MPD model with phylogenetic covariance',
    statistic: 'Posterior mean and 95% credible interval',
    pool: { estimate: 9.933, lower: 2.398, upper: 17.49 },
    completeness: { estimate: -3.914, lower: -6.484, upper: -1.345 },
  },
  nearest: {
    locator: 'Table S3A · p. 22',
    url: zhangSI(22),
    model: 'Binomial mixed model with nearest relative distance (PNND)',
    pool: { estimate: 8.005, se: 2.565, p: 0.002 },
    completeness: { estimate: -1.859, se: 0.704, p: 0.008 },
  },
  serial: {
    locator: 'Fig. S8A–B · p. 9',
    url: zhangSI(9),
    report:
      'The authors describe one first introduction per lake. Both panels show positive interactions with pool size and negative interactions with completeness.',
    script: scriptUrl,
    reading:
      'The archived script groups by lake name and keeps groups of size one. It does not select the earliest record from each group. We cannot verify which sample produced the figure.',
  },
}

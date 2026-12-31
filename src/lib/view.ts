import { figure3, type Gradient, type Group } from '../../data/evidence'
import { studies, keys, type Dimension, type Study } from '../../data/studies'
import { comparisons, type Pair } from '../../data/comparisons'

export type View = {
  plate: 'ancestry' | 'shape'
  study: Study['year']
  direct: boolean
  distance: 'mean' | 'nearest'
  group: Group
  gradient: Gradient
  percentile: number
  values: 'closed' | Gradient | 'both'
  mpd: number
  dimension: Dimension
  pair: Pair
  cutoff: 'text' | 'code'
}

const options = {
  plate: ['ancestry', 'shape'],
  study: ['2026', '2022', '2024'],
  distance: ['mean', 'nearest'],
  group: ['exotic', 'translocated'],
  gradient: ['pool', 'completeness'],
  values: ['closed', 'pool', 'completeness', 'both'],
  dimension: keys,
  pair: Object.keys(comparisons) as Pair[],
  cutoff: ['code', 'text'],
} as const

export function readView(search: string): View {
  const params = new URLSearchParams(search)
  const match = <T extends string>(key: string, choices: readonly T[]) => {
    const fallback = choices[0]
    if (fallback === undefined) throw new Error(`No choices for ${key}`)
    return choices.find((v) => v === params.get(key)) ?? fallback
  }
  const q = Number(params.get('percentile'))
  const percentile = figure3.quantiles.includes(q) ? q : 90
  const gradient = match('gradient', options.gradient)
  // Older shared links implied an open table from a non-default percentile.
  const values =
    !params.has('values') && percentile !== 90 ? gradient : match('values', options.values)
  const mpd = Number(params.get('mpd'))
  return {
    plate: match('plate', options.plate),
    study: match('study', options.study),
    direct: params.get('direct') === 'true',
    distance: match('distance', options.distance),
    group: match('group', options.group),
    gradient,
    percentile,
    values,
    mpd: figure3.mpd.includes(mpd) ? mpd : 0.6,
    dimension: match('dimension', keys),
    pair: match('pair', options.pair),
    cutoff: match('cutoff', options.cutoff),
  }
}
const defaults = readView('')
export function viewUrl(view: View, url: URL) {
  const target = new URL(url)
  for (const key of Object.keys(defaults) as (keyof View)[]) {
    if (view[key] === defaults[key] && !(key === 'values' && view.percentile !== 90))
      target.searchParams.delete(key)
    else target.searchParams.set(key, String(view[key]))
  }
  return target
}
export function selectedStudies(pair: View['pair']) {
  return studies.filter((s) => pair === 'all' || pair.split('-').includes(s.year))
}
export type Update = (changes: Partial<View>) => void
export type Controls = { view: View; update: Update }

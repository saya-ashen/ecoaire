import { distanceModels, figure3, interactions, type Gradient } from '../../data/evidence'
import { source, type Finding, type Study } from '../../data/studies'

type Interval = { lower: number; upper: number }

// Use this rule only for ancestry after a documented introduction. A printed
// endpoint of 0.00 does not tell us on which side the unrounded bound falls.
export function ancestryVerdict({ lower, upper }: Interval) {
  if (!Number.isFinite(lower) || !Number.isFinite(upper) || lower > upper)
    throw new RangeError('Invalid credible interval')
  if (lower > 0) return 'Supports prediction'
  if (upper < 0) return 'Contradicts prediction'
  if (lower === 0 || upper === 0) return 'Unresolved at reported precision'
  return 'Neutral'
}

function distanceModel(model: keyof typeof distanceModels) {
  const record = distanceModels[model]
  const ancestry = record.estimates.find((row) => row.dimension === 'Ancestry')
  if (!ancestry) throw new Error(`Missing ancestry estimate: ${model}`)
  const alignment = ancestryVerdict(ancestry)
  const reading = {
    'Supports prediction': 'Distant relatives established more often, as predicted.',
    'Contradicts prediction': 'Close relatives established more often, contrary to the prediction.',
    'Unresolved at reported precision':
      'The reported interval touches zero. The printed precision cannot resolve the direction.',
    Neutral: `The ${model} ancestry interval spans zero, so the result is neutral.`,
  }[alignment]
  return { ...record, alignment, reading }
}

export const distances = { mean: distanceModel('mean'), nearest: distanceModel('nearest') }

// The published lines are monotone. Reject a new shape rather than describe a
// flat or turning curve as a single slope. This is not a pointwise test.
function readCurve(gradient: Gradient, quantile: number) {
  const values = figure3[gradient][figure3.quantiles.indexOf(quantile)]
  if (!values) throw new RangeError('Not a published quantile')
  const start = values[0]
  const end = values.at(-1)
  if (start === undefined || end === undefined || values.length !== figure3.mpd.length)
    throw new RangeError('Expected a probability at each MPD sample')
  const rising = start < end
  let previous = rising ? -1 : 2
  for (const v of values) {
    if (!(v >= 0 && v <= 1) || (rising ? v <= previous : v >= previous))
      throw new RangeError('Expected monotone probabilities')
    previous = v
  }
  const at = (index: number) => {
    const value = values[index]
    if (value === undefined) throw new RangeError('Not a sampled MPD index')
    return value
  }
  return {
    values,
    start,
    end,
    at,
    quantile,
    rising,
    direction: rising ? 'farther' : 'closer',
    alignment: rising ? 'Direction matches prediction' : 'Direction opposes prediction',
  }
}

// Validate the ten published lines once, not on every slider movement or table cell.
const curves = {
  pool: figure3.quantiles.map((q) => readCurve('pool', q)),
  completeness: figure3.quantiles.map((q) => readCurve('completeness', q)),
}
export function curve(gradient: Gradient, quantile: number) {
  const line = curves[gradient].find((line) => line.quantile === quantile)
  if (!line) throw new RangeError('Not a published quantile')
  return line
}

// The prose describes only the two displayed endpoints, never a threshold.
export function directionSummary(gradient: Gradient, paired: boolean) {
  const favoured = (key: Gradient) => {
    const low = curve(key, 10).rising
    const high = curve(key, 90).rising
    if (low === high) return null
    return low ? '10th' : '90th'
  }
  const pool = favoured('pool')
  const completeness = favoured('completeness')
  if (!pool || !completeness) throw new Error('The published endpoint reversal is missing')
  if (paired)
    return `At the ${pool} pool percentile or ${completeness} completeness percentile, the fitted curves favour distant relatives. At the opposite ends, they favour close relatives.`
  const distant = gradient === 'pool' ? pool : completeness
  const close = distant === '10th' ? '90th' : '10th'
  return `The fitted curve favours distant relatives at the ${distant} percentile and close relatives at the ${close}.`
}

export function assess(study: Study, finding: Finding) {
  switch (finding.kind) {
    case 'occurrence':
      // Absence can mean no arrival. It is neither a failed introduction nor a null effect.
      return { ...finding, alignment: 'Indirect evidence', url: source(study, finding.anchor) }
    case 'curve': {
      const { direction, alignment } = curve(finding.gradient, finding.percentile)
      const anchor = study.E.anchor
      return {
        ...finding,
        direction,
        alignment,
        anchor,
        figure: `Fig. 3${interactions[finding.gradient].panel}`,
        url: source(study, anchor),
      }
    }
    case 'distance': {
      const model = distances[finding.model]
      const trait = finding.basis === 'traits'
      const term = model.estimates.find((row) => row.dimension === (trait ? 'Traits' : 'Ancestry'))
      if (!term) throw new Error(`Missing estimate for ${finding.label}`)
      return {
        ...finding,
        term: term.term,
        estimate: term.estimate,
        lower: term.lower,
        upper: term.upper,
        direction: term.estimate < 0 ? 'closer' : term.estimate > 0 ? 'farther' : 'flat',
        alignment: trait ? 'Functional analogy' : model.alignment,
        figure: finding.figure ?? model.locator,
        url: finding.anchor ? source(study, finding.anchor) : model.url,
        table: model.url,
      }
    }
  }
}

export function selectFindings(study: Study, gradient: Gradient, directOnly: boolean) {
  return study.findings.filter((item) => {
    if (item.kind === 'curve' && item.gradient !== gradient) return false
    return !directOnly || (study.outcome === 'establishment' && item.basis === 'ancestry')
  })
}

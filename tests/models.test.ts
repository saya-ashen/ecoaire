import { expect, test } from 'bun:test'
import {
  archive,
  audit,
  scriptUrl,
  figure3,
  globalModels,
  interactions,
  sensitivity,
  richness,
} from '../data/evidence'
import { belowThreshold, regional } from '../src/domain/occurrence'
import { keys, xu2022, zhang2026 } from '../data/studies'
import { curve, distances } from '../src/domain/assessment'
import { extraction, notesCsv } from '../src/lib/export'
import { comparisons, type Pair } from '../data/comparisons'
import { readView, selectedStudies, viewUrl } from '../src/lib/view'

// The rounded bound in the mean model is not a licence to invent extra precision.
test('Xu 2022: two different Table S1 files, including the neutral nearest test', () => {
  expect(distances.mean.url).toContain('s002.pdf#page=1')
  expect(distances.nearest.url).toContain('s001.pdf#page=1')
  expect(distances.mean.estimates.map((e) => [e.term, e.estimate, e.lower, e.upper])).toEqual([
    ['MPD', -0.41, -0.64, -0.19],
    ['MFD', 0.33, 0, 0.67],
  ])
  expect(distances.nearest.alignment).toBe('Neutral')
  expect(distances.nearest.estimates.every((e) => e.lower < 0 && e.upper > 0)).toBe(true)
  expect(distances.mean.waic).toBeLessThan(distances.nearest.waic)
})

test('reported P bounds retain the inequality and reject ambiguous or invalid inputs', () => {
  expect(belowThreshold('0.05')).toBe(false)
  expect(belowThreshold('<0.05')).toBe(true)
  expect(belowThreshold('2e−05')).toBe(true)
  for (const printed of ['<0.1', '1.1', '', 'P = ?', '-1'])
    expect(() => belowThreshold(printed)).toThrow(RangeError)
})

test('Xu 2024: retain both denominators and preserve the upward non-significant fit', () => {
  const t = regional('translocated'),
    e = regional('exotic')
  expect(t.reduce((sum, row) => sum + row.n, 0)).toBe(globalModels.translocated.n)
  expect(e.reduce((sum, row) => sum + row.n, 0)).toBe(61039)
  expect(globalModels.exotic.n).toBe(61090)
  expect(t.filter((row) => row.tests[0]?.significant)).toHaveLength(2)
  expect(
    t.every((row) => row.tests[1]?.significant && row.tests[1].direction === 'decreasing'),
  ).toBe(true)
  expect(t[3]?.tests[0]).toMatchObject({
    locator: 'Fig. 4d(iii)',
    p: '0.516',
    direction: 'increasing',
    significant: false,
  })
  expect(e[0]?.tests[0]).toMatchObject({ locator: 'Fig. 4a(i)', p: '<2e−16', significant: true })
  expect(e[1]?.tests.map((s) => s.significant)).toEqual([false, false])
})

test('Zhang 2026: only the published quantiles, with separate directions for the two panels', () => {
  expect(figure3.quantiles).toEqual([10, 30, 50, 70, 90])
  expect(figure3.mpd).toHaveLength(13)
  expect(() => curve('pool', 75)).toThrow(RangeError)
  for (const key of ['pool', 'completeness'] as const) {
    const lines = figure3.quantiles.map((q) => curve(key, q))
    expect(lines.map((line) => line.rising)).toEqual(
      key === 'pool' ? [false, false, false, false, true] : [true, false, false, false, false],
    )
    for (const line of lines) {
      expect(line.values).toHaveLength(figure3.mpd.length)
      expect(line.values.every((p) => p >= 0 && p <= 1)).toBe(true)
      expect(
        line.values.slice(1).every((p, i) => (line.rising ? p > line.at(i) : p < line.at(i))),
      ).toBe(true)
    }
  }
  expect(curve('pool', 90).values[0]).toBe(0.047)
  expect(curve('pool', 90).values.at(-1)).toBe(0.725)
  expect(interactions.pool.estimate).toBeGreaterThan(0)
  expect(interactions.completeness.estimate).toBeLessThan(0)
  expect(richness.p).toBe(0.247)
})

test('the archived code, not the threshold in the text, reproduces the reported sample', () => {
  expect(audit.all.events).toBe(965)
  expect(audit.atLeastThree.events - audit.aboveThree.events).toBe(117)
  expect(audit.exactlyThree).toEqual({ lakes: 104, alsoRetained: 15, lost: 89 })
  expect(audit.atLeastThree.lakes - audit.aboveThree.lakes).toBe(audit.exactlyThree.lost)
  expect(audit.s8).toEqual({ firstLine: 1074, lastLine: 1076, lakeNames: 516, singletons: 368 })
  expect(audit.aboveThree).toEqual({ events: 748, lakes: 516, species: 22, successes: 337 })
})

test('Zhang: sensitivity estimates test interactions, percentile readings give directions only', () => {
  const study = extraction.studies.find((s) => s.doi === zhang2026.doi)
  expect(study?.assessments).toHaveLength(4)
  if (!study) throw new Error('Missing conditional study')
  expect(sensitivity.phylogenetic.pool).toEqual({ estimate: 9.933, lower: 2.398, upper: 17.49 })
  expect(sensitivity.phylogenetic.completeness).toEqual({
    estimate: -3.914,
    lower: -6.484,
    upper: -1.345,
  })
  expect(sensitivity.nearest.pool.p).toBe(0.002)
  expect(sensitivity.nearest.completeness.p).toBe(0.008)
  expect(sensitivity.serial.url).toEndWith('#page=9')
  for (const item of study.assessments) {
    if (item.kind !== 'curve') throw new Error('Expected a conditional prediction')
    const line = curve(item.gradient, item.percentile)
    expect(item.alignment).toBe(line.alignment)
    expect(item.alignment).toStartWith('Direction ')
    expect(item.direction === 'farther').toBe(line.rising)
  }
})

test('workbook examples hold one field fixed without inheriting expert verdicts', () => {
  const { examples, editorialComparisons } = extraction.expertExamples
  expect(examples.map((item) => item.row)).toEqual([45, 46, 53])
  for (const { rows, field, studies, pair } of editorialComparisons) {
    const [a, b] = rows.map((row) => examples.find((e) => e.row === row))
    if (!a || !b) throw new Error(`Missing expert row: ${rows}`)
    expect(a.measure === b.measure).toBe(field === 'outcome')
    expect(a.outcome === b.outcome).toBe(field === 'measure')
    expect(selectedStudies(pair).map((study) => study.doi)).toEqual([...studies])
  }
  expect(Object.keys(extraction.criteria)).toEqual(keys)
})

test('download index keeps paper, panel, uncertainty and interpretation together', () => {
  const csv = notesCsv()
  expect(csv.trim().split('\r\n')).toHaveLength(13)
  for (const study of extraction.studies) {
    expect(study.notes.map((n) => n.key)).toEqual(['H', 'O', 'C', 'E'])
    expect(Object.keys(extraction.modelRecords)).toContain(study.doi)
    for (const note of study.notes) {
      expect(note.url.startsWith(study.url + '#')).toBe(true)
      expect(csv).toContain(note.url)
      for (const ref of note.related ?? []) {
        if (ref.url.includes('.pdf#page=')) {
          expect(note.key).toBe('E')
          const pmc = new URL(study.url).pathname.split('/').filter(Boolean).at(-1)
          expect(ref.url).toContain(`/${pmc}.1/`)
        } else if (ref.url === archive || ref.url === scriptUrl) {
          expect(study.doi).toBe(zhang2026.doi)
          expect(note.key).toBe('C')
        } else expect(ref.url.startsWith(study.url + '#')).toBe(true)
        expect(csv).toContain(`${ref.label}: ${ref.url}`)
      }
      expect(csv).toContain(note.reading)
    }
    expect(csv).toContain(study.notes.find((n) => n.key === 'E')!.report)
  }
})

test('exported context cites the archive and script; nearest ancestry points to its own supplement', () => {
  const context = notesCsv()
    .split('\r\n')
    .find((row) => row.startsWith(`"${zhang2026.doi}"`) && row.includes('","C","'))
  expect(context).toContain(archive)
  expect(context).toContain(scriptUrl)
  const nearest = extraction.studies
    .find((s) => s.doi === xu2022.doi)
    ?.assessments.find((a) => a.kind === 'distance' && a.model === 'nearest')
  expect(nearest).toMatchObject({ term: 'MNTD', alignment: 'Neutral', url: distances.nearest.url })
})

test('every comparison retains its specified papers across the four dimensions', () => {
  for (const pair of Object.keys(comparisons) as Pair[]) {
    expect(selectedStudies(pair).map((s) => String(s.year))).toEqual(
      pair === 'all' ? ['2022', '2024', '2026'] : pair.split('-'),
    )
    for (const key of keys) {
      const readings = comparisons[pair][key]
      expect(readings).toHaveLength(2)
      expect(readings.every(({ label, explanation }) => label && explanation)).toBe(true)
    }
  }
})

test('an explicit table selection survives default percentiles and older shared links', () => {
  expect(readView('?gradient=completeness&percentile=30').values).toBe('completeness')
  for (const values of ['pool', 'completeness', 'both', 'closed'] as const) {
    for (const percentile of [10, 90]) {
      const view = { ...readView(''), values, percentile }
      const target = viewUrl(view, new URL('https://example.org/ecoaire/'))
      expect(readView(target.search)).toEqual(view)
    }
  }
})

test('URL round-trips the exploration, preserving unrelated parameters and rejecting unknown options', () => {
  const url = new URL('https://example.org/ecoaire/?lang=en#compare')
  const view = readView(
    '?plate=shape&study=2022&distance=nearest&gradient=completeness&mpd=0.65&percentile=10&group=translocated&direct=true&pair=2022-2026&dimension=O&cutoff=text',
  )
  expect(view.mpd).toBe(0.65)
  expect(readView('').mpd).toBe(0.6)
  const target = viewUrl(view, url)
  expect(readView(target.search)).toEqual(view)
  expect(viewUrl(readView(''), target).href).toBe(url.href)
  expect(
    readView('?pair=2024-2022&study=2025&direct=1&percentile=80&mpd=0.62&dimension=X'),
  ).toEqual(readView(''))
})

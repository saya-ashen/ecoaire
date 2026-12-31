import { expect, test } from 'bun:test'
import { keys, source, studies, xu2022, xu2024, zhang2026 } from '../data/studies'
import { ancestryVerdict, assess, curve, selectFindings } from '../src/domain/assessment'
import { studyRecord } from '../src/domain/evidence'

test('each H/O/C/E record has a passage or figure in its own paper', () => {
  expect(new Set(studies.map((s) => s.doi)).size).toBe(3)
  for (const study of studies) {
    for (const key of keys) {
      const note = study[key]
      expect(note.locator).toBeTruthy()
      expect(source(study, note.anchor)).toMatch(/\/#\w+/)
    }
  }
})

test('distance definitions link to the correct methods rather than adjacent sections', () => {
  expect(xu2022.O.anchor).toBe('gcb16360-sec-0006')
  expect(xu2022.O.related?.map(([, id]) => id)).toContain('gcb16360-sec-0005')
  expect(zhang2026.O.anchor).toBe('s7')
  expect(zhang2026.O.related?.map(([, id]) => id)).toContain('s8')
})

test('distinguish a resolved direction, a crossing, and a zero printed at an endpoint', () => {
  expect(ancestryVerdict({ lower: 0.01, upper: 1 })).toBe('Supports prediction')
  expect(ancestryVerdict({ lower: -1, upper: -0.01 })).toBe('Contradicts prediction')
  expect(ancestryVerdict({ lower: -1, upper: 0.01 })).toBe('Neutral')
  for (const interval of [
    { lower: 0, upper: 1 },
    { lower: -1, upper: 0 },
  ])
    expect(ancestryVerdict(interval)).toBe('Unresolved at reported precision')
  expect(() => ancestryVerdict({ lower: 1, upper: 0 })).toThrow(RangeError)
  expect(() => ancestryVerdict({ lower: NaN, upper: 1 })).toThrow(RangeError)
})

test('direct tests keep neutral ancestry but not a favourable trait contrast', () => {
  expect(studyRecord(xu2022).assessments.map((item) => item.alignment)).toEqual([
    'Contradicts prediction',
    'Functional analogy',
    'Neutral',
  ])
  expect(selectFindings(xu2022, 'pool', true).map((item) => item.label)).toEqual([
    'Mean branch distance',
    'Nearest relative',
  ])
})

test('a basin absence is not a documented failed introduction', () => {
  expect(studyRecord(xu2024).assessments.map((item) => item.alignment)).toEqual([
    'Indirect evidence',
  ])
  expect(selectFindings(xu2024, 'pool', true)).toEqual([])
  expect(selectFindings(xu2024, 'pool', false)).toHaveLength(1)
})

test('pool size and completeness have opposite moderating directions', () => {
  for (const [gradient, labels, figure] of [
    ['pool', ['Small pool', 'Large pool'], 'Fig. 3B'],
    ['completeness', ['High completeness', 'Low completeness'], 'Fig. 3C'],
  ] as const) {
    const pair = selectFindings(zhang2026, gradient, true).map((item) => assess(zhang2026, item))
    expect(pair.map((item) => item.label)).toEqual([...labels])
    expect(pair.map((item) => item.figure)).toEqual([figure, figure])
    expect(pair.map((item) => item.alignment)).toEqual([
      'Direction opposes prediction',
      'Direction matches prediction',
    ])
  }
  expect(() => curve('pool', 10).at(-1)).toThrow(RangeError)
  expect(() => curve('pool', 10).at(13)).toThrow(RangeError)
})

test('the same direction can describe different findings; identity is not the sign', () => {
  for (const study of studies) {
    expect(new Set(study.findings.map((item) => item.label)).size).toBe(study.findings.length)
  }
  expect(
    studyRecord(xu2022).assessments.filter((item) => item.direction === 'closer'),
  ).toHaveLength(2)
})

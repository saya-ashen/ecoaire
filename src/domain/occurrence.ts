import { realms, type Group } from '../../data/evidence'

// Preserve the printed inequality. A bound above the cutoff does not tell us
// which side of the cutoff the exact value is on.
export function belowThreshold(printed: string) {
  const match = /^(<?)(\d+(?:\.\d+)?(?:e[−-]\d+)?)$/.exec(printed)
  if (!match) throw new RangeError(`Unrecognised P value: ${printed}`)
  const bound = Number(printed.replace('<', '').replace('−', '-'))
  if (bound > 1 || (match[1] && (bound > 0.05 || bound === 0)))
    throw new RangeError(`Invalid or inconclusive P bound: ${printed}`)
  return match[1] ? bound <= 0.05 : bound < 0.05
}

const panels = {
  exotic: { MPD: 'i', MNTD: 'ii' },
  translocated: { MPD: 'iii', MNTD: 'iv' },
}

export function regional(group: Group) {
  return realms.map((row) => {
    const { n, p } = row[group]
    const [MPD, MNTD] = p
    const reported = { MPD, MNTD }
    const tests = (['MPD', 'MNTD'] as const).map((term) => ({
      term,
      p: reported[term],
      // Fig. 4d(iii) is the only ascending regional curve. It is not significant.
      direction:
        row.panel === 'd' && group === 'translocated' && term === 'MPD'
          ? 'increasing'
          : 'decreasing',
      significant: belowThreshold(reported[term]),
      locator: `Fig. 4${row.panel}(${panels[group][term]})`,
    }))
    return { name: row.name, panel: row.panel, n, p, tests }
  })
}

import { useSyncExternalStore } from 'react'
import { ArrowRight } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Controls, View } from '@/lib/view'
import { studies } from '../../data/studies'
import { selectFindings } from '@/domain/assessment'
import { Distances } from './Distances'
import { Occurrence } from './Occurrence'
import { Predictions } from './Predictions'

const descriptions = {
  '2022': {
    title: 'Mean vs. nearest',
    sample: '965 introductions',
    context: '673 lakes',
    explanation: 'Ancestry and traits measure different kinds of similarity.',
  },
  '2024': {
    title: 'Global occurrence',
    sample: '3,008 basins',
    context: 'Global models',
    explanation: 'Basin occurrence is indirect evidence of establishment.',
  },
  '2026': {
    title: 'Lake conditions',
    sample: '748 introductions',
    context: '516 lakes',
    explanation:
      'A rising line fits this prediction. A falling line favours close relatives instead.',
  },
}

// Mount the second figure only when both plots can retain readable scales.
const wide = window.matchMedia('(min-width: 137.5rem)')
function subscribe(notify: () => void) {
  wide.addEventListener('change', notify)
  return () => wide.removeEventListener('change', notify)
}
export type ExplorerControls = Controls & { paired: boolean }

export function Findings({ view, update }: Controls) {
  const paired = useSyncExternalStore(subscribe, () => wide.matches)
  const controls = { view, update, paired }
  const changeStudy = (study: string) => update({ study: study as View['study'] })
  const explanation = descriptions[view.study].explanation
  return (
    <Tabs
      className="workbench"
      orientation="vertical"
      value={view.study}
      onValueChange={changeStudy}
    >
      <div className="rail">
        <div className="eyebrow">Studies &nbsp; / &nbsp; 03</div>
        <TabsList aria-label="Study findings">
          {studies.map(({ citation, year }) => (
            <TabsTrigger key={year} value={year}>
              <strong>{citation}</strong>
              <ArrowRight aria-hidden />
              <span>{descriptions[year].title}</span>
              <small>{descriptions[year].sample}</small>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <p className="mobile-prediction">
        <strong>Darwin’s prediction:</strong> Introduced fish establish more readily among distant
        relatives.
      </p>
      <div className="mobile-picker eyebrow">
        <select
          aria-label="Choose study"
          value={view.study}
          onChange={(e) => changeStudy(e.target.value)}
        >
          {studies.map((s) => (
            <option key={s.year} value={s.year}>
              {s.citation}
            </option>
          ))}
        </select>
        <span>/</span>
        {view.study === '2024' ? 'Indirect test' : 'Direct test'}
      </div>
      <label className="direct-filter">
        <input
          type="checkbox"
          checked={view.direct}
          onChange={(e) => update({ direct: e.target.checked })}
        />
        Direct tests only
      </label>
      {studies.map((study) => {
        const { year, citation } = study
        const { sample, context } = descriptions[year]
        const basin = study.outcome === 'occurrence'
        const rows = selectFindings(study, view.gradient, view.direct)
        return (
          <TabsContent key={year} value={year}>
            <div className="subject">
              <div>
                <h1>
                  {basin ? 'Occurrence in river basins' : 'Fish establishment in Swedish lakes'}
                </h1>
                <p>
                  <span>{citation}</span>
                  <span>{basin ? context : sample}</span>
                  <span>{basin ? sample : context}</span>
                </p>
              </div>
              <img src="./engraving.svg" width="302" height="83" alt="" />
            </div>
            {view.direct && !basin && (
              <p role="status" className="filter-state">
                Direct tests only: ancestry after documented introduction.{' '}
                <button className="action" onClick={() => update({ direct: false })}>
                  Show all findings
                </button>
              </p>
            )}
            {year === '2022' && (
              <Distances
                {...controls}
                includeTraits={rows.some((item) => item.basis === 'traits')}
              />
            )}
            {basin && <Occurrence {...controls} excluded={!rows.length} />}
            {year === '2026' && <Predictions {...controls} />}
          </TabsContent>
        )
      })}
      <aside className="context">
        <h2 className="eyebrow">Darwin’s naturalization hypothesis</h2>
        <strong>Distant relatives are expected to establish more readily.</strong>
        <p>{explanation}</p>
        <div className="shared">
          <h2 className="eyebrow">Shared records</h2>
          <p>Two papers use the same Swedish introduction records.</p>
          <a className="action" href="#records">
            Trace the sample <ArrowRight size={22} aria-hidden />
          </a>
        </div>
      </aside>
    </Tabs>
  )
}

import { useRef } from 'react'
import { globalModels, supplements, type Group } from '../../data/evidence'
import { regional } from '@/domain/occurrence'
import { source, xu2024 as study } from '../../data/studies'
import { selectedStudies } from '@/lib/view'
import type { ExplorerControls } from './Findings'
import { Coefficients, Estimates } from './Coefficients'
import { Choice, Cite, Trace, Limitation, formatEstimate } from './Controls'

function PValue({ p }: { p: string }) {
  const [base, exponent] = p.split('e−')
  if (!exponent) return p
  return (
    <>
      {base}×10<sup>−{Number(exponent)}</sup>
    </>
  )
}

const origins: Group[] = ['exotic', 'translocated']

export function Occurrence({
  view,
  update,
  paired,
  excluded,
}: ExplorerControls & { excluded: boolean }) {
  const restoreFocus = useRef(false)
  const { group } = view
  const groups = paired ? origins : [group]
  const model = globalModels[group]
  const comparison = new URL('#compare', window.location.href)
  if (!selectedStudies(view.pair).includes(study)) comparison.searchParams.delete('pair')
  if (excluded)
    return (
      <div className="excluded">
        <div className="eyebrow">Excluded from direct tests</div>
        <h3>Absence does not establish failure</h3>
        <p>
          A basin without a recorded fish may never have received it. This study measures
          occurrence, so it cannot distinguish failure after introduction from lack of arrival.
        </p>
        <div className="flex flex-wrap gap-5">
          <button
            type="button"
            className="action"
            onClick={() => {
              restoreFocus.current = true
              update({ direct: false })
            }}
          >
            Turn off the filter and show occurrence results
          </button>
          <Cite href={source(study, 'Par24')}>Methods · presence and absence</Cite>
        </div>
      </div>
    )
  return (
    <div className="analysis coefficients">
      <div className="visuals">
        <div className="plot-heading">
          <h2>Global occurrence</h2>
          {!paired && (
            <Choice
              label="Origin of fish"
              value={group}
              options={[
                ['exotic', 'Exotic'],
                ['translocated', 'Translocated'],
              ]}
              onChange={(group) => update({ group })}
            />
          )}
        </div>
        <div data-paired={paired}>
          {groups.map((origin) => (
            <div key={origin}>
              {paired && <h3>{globalModels[origin].label} fish</h3>}
              <Coefficients
                rows={globalModels[origin].estimates}
                ticks={[-8, -6, -4, -2, 0]}
                caption="MPD: mean phylogenetic distance. MNTD: nearest distance. Separate models."
              />
            </div>
          ))}
        </div>
      </div>
      <aside className="inspector">
        <div className="eyebrow">Global models / Table S1</div>
        <div aria-live="polite" aria-atomic="true">
          <h2>{paired ? 'Two origins' : `${model.label} fish`}</h2>
          {paired ? (
            <dl>
              {groups.map((origin) => {
                const { label, estimates } = globalModels[origin]
                return (
                  <div key={origin}>
                    <dt>{label} fish / MPD and MNTD</dt>
                    <dd className="low">
                      {estimates.map((row) => (
                        <span key={row.term}>{formatEstimate(row.estimate)}</span>
                      ))}
                    </dd>
                  </div>
                )
              })}
            </dl>
          ) : (
            <Estimates rows={model.estimates} />
          )}
        </div>
        <div className="reading">
          <h3
            tabIndex={-1}
            ref={(heading) => {
              if (heading && restoreFocus.current) {
                restoreFocus.current = false
                heading.focus()
              }
            }}
          >
            <mark>Indirect evidence</mark>
          </h3>
          <p>
            Fish occurred more often near close relatives. Absence may mean the fish never arrived.
          </p>
          <p className="qualification">Occurrence does not establish success after arrival.</p>
        </div>
        <div className="inspector-actions">
          {groups.map((origin) => (
            <ModelTrace key={origin} group={origin} paired={paired} comparison={comparison.href} />
          ))}
          <Cite primary href={supplements.global}>
            Open Table S1 · SI p. 10
          </Cite>
        </div>
      </aside>
      <div className="support" data-paired={paired}>
        {groups.map((origin) => (
          <Regional key={origin} group={origin} paired={paired} />
        ))}
      </div>
    </div>
  )
}

function ModelTrace({
  group,
  paired,
  comparison,
}: {
  group: Group
  paired: boolean
  comparison: string
}) {
  const model = globalModels[group]
  const total = regional(group).reduce((n, row) => n + row.n, 0)
  return (
    <Trace
      label={paired ? `View evidence · ${model.label}` : undefined}
      title={`${model.label} fish`}
      study={study.citation}
    >
      <p>
        {model.description} Methods reports {model.n.toLocaleString('en-US')} records.
      </p>
      <Cite href={source(study, 'Fig4')}>Fig. 4 · regional models</Cite>
      <Cite href={supplements.global}>Table S1 · global estimates, PDF p. 10</Cite>
      <h4>Global sensitivity analysis</h4>
      <p>
        Separate Bayesian phylogenetic mixed models for mean and nearest distance. These estimates
        are from Table S1, not the regional tests in Fig. 4.
      </p>
      {model.estimates.map((row) => (
        <p className="stat" key={row.term}>
          {row.term} · posterior mean
          <br />
          {formatEstimate(row.estimate)} [{formatEstimate(row.lower)}, {formatEstimate(row.upper)}]
          · 95% credible interval
        </p>
      ))}
      <h4>Regional models</h4>
      <p>
        Binomial mixed models account for species and basins nested in countries. The regional
        panels sum to {total.toLocaleString('en-US')} records.
        {total !== model.n &&
          ` Methods reports ${model.n.toLocaleString('en-US')}, a difference of ${model.n - total}. The two counts are retained as printed.`}
      </p>
      <h4>Interpretation</h4>
      <p>
        Occurrence declines with distance globally. This contradicts a distant-relative advantage
        for occurrence, but says less about success after arrival. A difference in P values is not a
        test of the difference between slopes.
      </p>
      <Limitation study={study} />
      <Cite href={source(study, 'Par24')}>Methods · record counts</Cite>
      <Cite href={source(study, 'Fig3')}>Fig. 3 · global models</Cite>
      <Cite href={supplements.area}>Basin area adjustment · Table S2, p. 11</Cite>
      <a href={comparison} className="action">
        Compare studies →
      </a>
    </Trace>
  )
}

function Regional({ group, paired }: { group: Group; paired: boolean }) {
  const rows = regional(group)
  const exotic = group === 'exotic'
  const model = globalModels[group]
  return (
    <figure className="regional">
      <div className="plot-heading">
        <h3>{paired ? `${model.label} fish` : 'Regional models'}</h3>
        <Cite href={source(study, 'Fig4')}>Fig. 4a–f {exotic ? '(i–ii)' : '(iii–iv)'}</Cite>
      </div>
      <table>
        <caption className="sr-only">
          {model.label} fish · Occurrence as phylogenetic distance increases · reported P values
        </caption>
        <thead>
          <tr>
            <th>Realm / n</th>
            <th>Mean · P</th>
            <th>Nearest · P</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.panel}>
              <th scope="row">
                {row.name}
                <span className="sample">n = {row.n.toLocaleString('en-US')}</span>
              </th>
              {row.tests.map((test) => (
                <td
                  key={test.term}
                  className={test.significant ? 'low font-bold' : 'text-muted-foreground'}
                >
                  <span aria-hidden>{test.direction === 'decreasing' ? '↓' : '↑'} </span>
                  <span className="sr-only">
                    {test.locator} · {test.direction}, P{' '}
                  </span>
                  <PValue p={test.p} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="mt-3">
        ↓ Decreasing · ↑ Increasing · <strong>Bold: P &lt; 0.05</strong>. Arrows show fitted
        directions, not effect sizes.
        <p>
          {model.label} fish · {model.description} {model.n.toLocaleString('en-US')} records in
          Methods.
        </p>
        <p>
          {exotic
            ? 'Neither measure gives a clear signal in the Afrotropic realm.'
            : 'In four realms the mean-distance test is inconclusive. The nearest-distance slope is negative in all six, each with P below 0.05.'}
        </p>
      </figcaption>
    </figure>
  )
}

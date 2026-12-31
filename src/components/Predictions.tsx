import { useId } from 'react'
import { curve, directionSummary } from '@/domain/assessment'
import {
  figure3,
  interactions,
  richness,
  sensitivity,
  supplements,
  type Gradient,
} from '../../data/evidence'
import { source, zhang2026 as study } from '../../data/studies'
import type { ExplorerControls } from './Findings'
import { Choice, Cite, Trace, Limitation } from './Controls'

const percent = (value: number) => `${(value * 100).toFixed(1)}%`
const { mpd, quantiles } = figure3
const last = mpd.length - 1
const x = (i: number) => `${(100 * i) / last}%`
const y = (v: number) => `${100 * (1 - v)}%`
const options = quantiles.map((q) => [q, `${q}th`] as const)

// Keep endpoint labels in curve order when the short-screen plot compresses.
// Only the label positions move; the samples and guide retain their exact scale.
function endpointLabels(gradient: Gradient) {
  const endpoints = quantiles
    .map((q) => ({ q, value: curve(gradient, q).end }))
    .sort((a, b) => b.value - a.value)
  return new Map(
    endpoints.map(({ q }, i) => [
      q,
      `max(${endpoints
        .slice(0, i + 1)
        .map(({ value }, j) => `${y(value)} + ${i - j}rem`)
        .join(', ')})`,
    ]),
  )
}
const positions = { pool: endpointLabels('pool'), completeness: endpointLabels('completeness') }

const gradients: Gradient[] = ['pool', 'completeness']

type PanelProps = ExplorerControls & { gradient: Gradient }

function PredictionPlot({ view, update, gradient, paired }: PanelProps) {
  const hintId = useId()
  const index = mpd.indexOf(view.mpd)
  const lines = quantiles.map((q) => curve(gradient, q))
  const condition = interactions[gradient]
  const pool = gradient === 'pool'
  return (
    <figure className="prediction">
      {paired && (
        <div className="plot-heading">
          <h3>{condition.label}</h3>
          <span className="eyebrow">Fig. 3{condition.panel}</span>
        </div>
      )}
      <div className="legend">
        {!paired && <span className="eyebrow">{condition.label} &nbsp;/&nbsp; percentiles</span>}
        <span className="low">10th · {pool ? 'Small pool' : 'Low'}</span>
        <span className="high">90th · {pool ? 'Large pool' : 'High'}</span>
      </div>
      <div className="graph">
        <div className="y-title">
          Predicted establishment probability
          <span id={hintId}>Drag the guide or use the arrow keys</span>
        </div>
        <div className="plot">
          <div
            role="img"
            aria-label={lines
              .map(
                (line) =>
                  `${line.quantile}th percentile: ${percent(line.start)} to ${percent(line.end)} as MPD increases from 0.30 to 0.90.`,
              )
              .join(' ')}
          >
            {[0, 25, 50, 75, 100].map((tick) => (
              <span key={tick} className="y-tick" style={{ bottom: `${tick}%` }}>
                <span>{tick}%</span>
              </span>
            ))}
            {mpd.map((value, i) => (
              <span
                key={value}
                className="x-tick"
                data-major={i % 2 === 0}
                data-end={i === 0 || i === last}
                style={{ left: x(i) }}
              >
                {i % 2 === 0 && Math.abs(i - index) > 1 && <span>{value.toFixed(1)}</span>}
              </span>
            ))}
            <span className="guide" style={{ left: x(index) }}>
              <span>{view.mpd.toFixed(2)}</span>
            </span>
            {lines.map(({ values, quantile, at }) => {
              const outer = quantile === 10 || quantile === 90
              return (
                <div
                  key={quantile}
                  className={outer ? (quantile === 10 ? 'low' : 'high') : 'intermediate'}
                >
                  <svg
                    className="absolute inset-0 size-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <polyline
                      fill="none"
                      stroke="currentColor"
                      vectorEffect="non-scaling-stroke"
                      strokeWidth={outer ? 3.3 : 1.5}
                      strokeDasharray={quantile === 90 ? '9 5' : undefined}
                      points={values
                        .map((v, i) => `${(100 * i) / last},${100 * (1 - v)}`)
                        .join(' ')}
                    />
                  </svg>
                  {outer &&
                    Array.from(new Set([0, index, last])).map((i) => (
                      <span
                        key={i}
                        className="marker"
                        data-guide={index === i}
                        style={{ left: x(i), top: y(at(i)) }}
                      />
                    ))}
                  <span className="end-label" style={{ top: positions[gradient].get(quantile) }}>
                    {quantile}th
                  </span>
                </div>
              )
            })}
          </div>
          {/* One native range spans the data rectangle. Indices snap to digitized samples only. */}
          <input
            type="range"
            aria-label={`Mean phylogenetic distance · ${condition.label}`}
            aria-describedby={hintId}
            min={0}
            max={last}
            value={index}
            aria-valuetext={`MPD ${view.mpd.toFixed(2)}, 10th percentile ${percent(curve(gradient, 10).at(index))}, 90th percentile ${percent(curve(gradient, 90).at(index))}`}
            onChange={(e) => {
              const value = mpd[e.target.valueAsNumber]
              if (value !== undefined) update({ mpd: value })
            }}
          />
        </div>
        <div className="x-title">
          Mean phylogenetic distance <span>(MPD)</span>
        </div>
      </div>
      {paired && <Interaction gradient={gradient} />}
    </figure>
  )
}

function Interaction({ gradient }: { gradient: Gradient }) {
  const condition = interactions[gradient]
  return (
    <div className="interaction">
      <strong>MPD × {condition.label.toLowerCase()}</strong>
      <span>β = {String(condition.estimate).replace('-', '−')}</span>
      <span>P = {condition.p}</span>
    </div>
  )
}

export function Predictions(controls: ExplorerControls) {
  const { view, update, paired } = controls
  const panels = paired ? gradients : [view.gradient]
  const pool = view.gradient === 'pool'
  const labels = pool ? ['Small pool', 'Large pool'] : ['Low completeness', 'High completeness']
  const index = mpd.indexOf(view.mpd)
  const figure = paired ? '3B–C' : `3${interactions[view.gradient].panel}`
  return (
    <div className="analysis conditional">
      <div className="visuals">
        <div className="plot-heading">
          <h2>Distance by lake condition</h2>
          {paired ? (
            <span className="eyebrow">One model / MPD {view.mpd.toFixed(2)}</span>
          ) : (
            <Choice
              label="Lake condition"
              value={view.gradient}
              options={[
                ['pool', 'Pool size'],
                ['completeness', 'Completeness'],
              ]}
              onChange={(gradient) => update({ gradient })}
            />
          )}
        </div>
        <div data-paired={paired}>
          {panels.map((gradient) => (
            <PredictionPlot key={gradient} {...controls} gradient={gradient} />
          ))}
        </div>
      </div>
      <aside className="inspector">
        <div className="eyebrow">Predicted success / Fig. {figure}</div>
        <div aria-live="polite" aria-atomic="true">
          <h2>At MPD {view.mpd.toFixed(2)}</h2>
          <dl>
            {paired
              ? panels.map((gradient) => (
                  <div key={gradient}>
                    <dt>{interactions[gradient].label} / 10th and 90th</dt>
                    <dd>
                      <span className="low">≈ {percent(curve(gradient, 10).at(index))}</span>
                      <span className="high">≈ {percent(curve(gradient, 90).at(index))}</span>
                    </dd>
                  </div>
                ))
              : [10, 90].map((q, i) => (
                  <div key={q}>
                    <dt>
                      {q}th percentile <span> &nbsp; / &nbsp; {labels[i]}</span>
                    </dt>
                    <dd className={i ? 'high' : 'low'}>
                      ≈ {percent(curve(view.gradient, q).at(index))}
                    </dd>
                  </div>
                ))}
          </dl>
        </div>
        <div className="reading">
          <h3>
            <mark>Direction</mark>
          </h3>
          <p>{directionSummary(view.gradient, paired)}</p>
          <p className="qualification">
            The interactions test changes in slope, not the slope at each percentile.
          </p>
        </div>
        <Cite primary href={source(study, 'fig03')}>
          Open published figure
        </Cite>
      </aside>
      <div className="support">
        <p>
          Fig. {figure} · Approximate predictions. Lines show percentiles, not confidence limits.
        </p>
        {!paired && <Interaction gradient={view.gradient} />}
        <div data-paired={paired}>
          {panels.map((gradient) => (
            <Model key={gradient} {...controls} gradient={gradient} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Model({ view, update, gradient, paired }: PanelProps) {
  const { percentile, values } = view
  const open = values === 'both' || values === gradient
  const other = gradient === 'pool' ? 'completeness' : 'pool'
  function toggleTable(visible: boolean) {
    if (visible === open) return
    const keepOther = values === other || values === 'both'
    if (visible) update({ values: keepOther ? 'both' : gradient })
    else update({ values: keepOther ? other : 'closed' })
  }
  const condition = interactions[gradient]
  const selected = curve(gradient, percentile)
  const { nearest, phylogenetic, serial } = sensitivity
  const posterior = phylogenetic[gradient]
  const pnnd = nearest[gradient]
  const index = mpd.indexOf(view.mpd)
  const evidence = (
    <Trace
      label={paired ? `View evidence · Fig. 3${condition.panel}` : undefined}
      title={`Distance × ${condition.label.toLowerCase()}`}
      study={study.citation}
    >
      <p>{condition.description}</p>
      <p>The interaction tests whether slopes vary, not whether one slope differs from zero.</p>
      <Cite href={source(study, 'fig03')}>Fig. 3A, 3{condition.panel} · model predictions</Cite>
      <Cite href={supplements.interactions}>SI Table S1 A–B · PDF p. 20</Cite>
      <h4>Reported model</h4>
      <p>
        Binomial mixed model with lake and introduced species as random effects. Both interactions
        enter together. The authors used a rank-preserving reflected log for pool size and
        standardised completeness.
      </p>
      <p className="stat">
        MPD × {condition.label.toLowerCase()}
        <br />
        Estimate {condition.estimate.toFixed(3)} · SE {condition.se.toFixed(3)} · P = {condition.p}
      </p>
      <h4>Interpretation</h4>
      <p>
        The five percentiles are examples along a continuous gradient, not thresholds. The paper
        plots predictions without uncertainty bands.
      </p>
      <h4>Robustness of the {condition.label.toLowerCase()} interaction</h4>
      <p>
        Both alternatives retain the {condition.estimate > 0 ? 'positive' : 'negative'} sign. They
        reuse the Swedish records, so these are checks on the model, not new replications.
      </p>
      <p>
        {phylogenetic.model}: posterior mean {posterior.estimate.toFixed(3)}, 95% credible interval
        [{posterior.lower.toFixed(3)}, {posterior.upper.toFixed(3)}].
      </p>
      <Cite href={phylogenetic.url}>{phylogenetic.locator}</Cite>
      <p>
        {nearest.model}: estimate {pnnd.estimate}, SE {pnnd.se}, P = {pnnd.p}.
      </p>
      <Cite href={nearest.url}>{nearest.locator}</Cite>
      <h4>Repeated introductions</h4>
      <p>{serial.report}</p>
      <p>{serial.reading}</p>
      <Cite href={serial.url}>{serial.locator}</Cite>
      <a className="action" href="#fig-s8">
        Check the two selection rules →
      </a>
      <h4>Alternative measure</h4>
      <p>
        When observed richness replaces the two conditions, the interaction is inconclusive
        (estimate {richness.estimate}, SE {richness.se}, P = {richness.p}). Counting residents alone
        misses species that could live there.
      </p>
      <Limitation study={study} />
      <Cite href={source(study, 's9')}>Statistical analyses</Cite>
    </Trace>
  )
  return (
    <div className="model">
      <details open={open} onToggle={(event) => toggleTable(event.currentTarget.open)}>
        <summary>View plotted values{paired && ` · Fig. 3${condition.panel}`}</summary>
        <Choice
          label={`${condition.label} percentile`}
          value={percentile}
          options={options}
          onChange={(percentile) => update({ percentile })}
        />
        <p aria-live="polite">
          At the {percentile}th percentile, predicted establishment{' '}
          {selected.rising ? 'rises' : 'falls'} from {percent(selected.start)} to{' '}
          {percent(selected.end)}. {selected.alignment}. No separate slope test is reported.
        </p>
        <table>
          <caption>Approximate probability by {condition.label.toLowerCase()} percentile</caption>
          <thead>
            <tr>
              <th>MPD</th>
              {quantiles.map((q) => (
                <th key={q}>{q}th</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mpd.map((value, i) => (
              <tr key={value} aria-current={index === i}>
                <th scope="row">{value.toFixed(2)}</th>
                {quantiles.map((q) => (
                  <td key={q} className={q === percentile ? 'selected-value' : undefined}>
                    {percent(curve(gradient, q).at(i))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      {evidence}
    </div>
  )
}

import { formatEstimate } from './Controls'

type Estimate = { term: string; dimension?: string; estimate: number; lower: number; upper: number }

export function Estimates({ rows }: { rows: Estimate[] }) {
  return (
    <dl>
      {rows.map(({ term, dimension, estimate, lower, upper }) => (
        <div key={term}>
          <dt>
            {dimension ?? (term === 'MPD' ? 'Mean distance' : 'Nearest distance')} · {term}
          </dt>
          <dd className="low">
            {estimate > 0 && '+'}
            {formatEstimate(estimate)}{' '}
            <small>
              [{formatEstimate(lower)}, {formatEstimate(upper)}]
            </small>
          </dd>
        </div>
      ))}
    </dl>
  )
}

// Numeric labels stay in the document flow; only the interval scales with its axis.
export function Coefficients({
  rows,
  ticks,
  caption,
  emphasized,
}: {
  rows: Estimate[]
  ticks: [number, number, ...number[]]
  caption: string
  emphasized?: Estimate[]
}) {
  const minimum = Math.min(...ticks)
  const maximum = Math.max(...ticks)
  const position = (value: number) => `${(100 * (value - minimum)) / (maximum - minimum)}%`
  return (
    <figure className="forest">
      <figcaption>Posterior means and 95% credible intervals</figcaption>
      <div className="intervals">
        <div className="scale" aria-hidden>
          {ticks.map((tick) => (
            <span data-zero={tick === 0} key={tick} style={{ left: position(tick) }}>
              <span>{String(tick).replace('-', '−')}</span>
            </span>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.term} className="estimate" data-emphasized={emphasized?.includes(row)}>
            <strong>{row.term}</strong>
            <div className="interval" aria-hidden>
              <span
                style={{
                  left: position(row.lower),
                  width: `calc(${position(row.upper)} - ${position(row.lower)})`,
                }}
              />
              <i style={{ left: position(row.estimate) }} />
            </div>
            <span>
              {formatEstimate(row.estimate)} [{formatEstimate(row.lower)},{' '}
              {formatEstimate(row.upper)}]
            </span>
          </div>
        ))}
      </div>
      <p>{caption}</p>
    </figure>
  )
}

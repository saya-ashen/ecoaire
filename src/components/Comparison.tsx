import { ArrowRight } from 'lucide-react'
import { selectedStudies, type Controls } from '@/lib/view'
import { dimensions, keys, source, type Dimension, type Study } from '../../data/studies'
import { comparisons, criteria, synthesis, type Pair } from '../../data/comparisons'
import { noteRecord } from '@/domain/evidence'
import { assess } from '@/domain/assessment'
import { Choice, Cite, Trace } from './Controls'

// Short readings fit side by side. Every cell opens the full extraction and its locators.
const summaries = {
  '2022': {
    H: 'Close kin may share tolerances; different traits may ease competition.',
    O: 'Mean and nearest distances in ancestry and body traits.',
    C: 'Known introductions across 673 Swedish lakes.',
    E: 'Closer kin did better on average. Nearest distance was inconclusive.',
  },
  '2026': {
    H: 'Lake conditions may reverse the advantage of distant kin.',
    O: 'Mean phylogenetic distance × pool size or completeness.',
    C: 'A subset of Xu’s 2022 records, covering 516 Swedish lakes.',
    E: 'The fitted slope reverses across both gradients. Individual slopes were not tested separately in Fig. 3.',
  },
  '2024': {
    H: 'Relatedness may help explain where non-native fish occur.',
    O: 'Mean or nearest phylogenetic distance to native species.',
    C: 'Species–basin pairs. Absence does not confirm arrival.',
    E: 'Close kin occurred more often in the global models.',
  },
}
const sample = {
  '2022': 'Sweden / 965 introductions',
  '2026': 'Sweden / 748 introductions',
  '2024': 'Global / 3,008 river basins',
}

function Note({ study, dimension }: { study: Study; dimension: Dimension }) {
  const note = noteRecord(study, dimension)
  return (
    <div className="note">
      <span className="mobile-label">{dimensions[dimension]}</span>
      <Trace
        summary={summaries[study.year][dimension]}
        label={`Explain ${dimensions[dimension].toLowerCase()}`}
        title={note.heading}
        study={study.citation}
      >
        <div className="references">
          <Cite href={note.url}>{note.locator}</Cite>
          {note.related.map(({ label, url }) => (
            <Cite key={url} href={url}>
              {label}
            </Cite>
          ))}
        </div>
        <h4>
          {dimension} · {dimensions[dimension]} in the paper
        </h4>
        <p>{note.report}</p>
        {dimension === 'O' && study.year === '2024' && (
          <p>See also Supplementary Fig. S7. The link above opens the methods section.</p>
        )}
        {dimension === 'E' && (
          <>
            <h4>Robustness</h4>
            <p>{study.E.robustness}</p>
          </>
        )}
        <h4>Our interpretation</h4>
        <p>{note.reading}</p>
        {dimension === 'E' && (
          <>
            <dl className="judgments" aria-label="Our reading of the distant-relative prediction">
              {study.findings.map((item) => (
                <div key={item.label}>
                  <dt>
                    {item.label}
                    {item.kind === 'curve' && ` · ${item.percentile}th`}
                  </dt>
                  <dd>{assess(study, item).alignment}</dd>
                </div>
              ))}
            </dl>
            <Cite href={source(study, study.O.anchor)}>How the variables were defined</Cite>
          </>
        )}
      </Trace>
    </div>
  )
}

export function Comparison({ view, update }: Controls) {
  const { pair, dimension } = view
  // Place the two analyses of the Swedish records next to one another.
  const papers = selectedStudies(pair).sort(
    (a, b) => Number(a.year === '2024') - Number(b.year === '2024'),
  )
  const readings = comparisons[pair][dimension]
  const criterion = criteria[dimension]
  return (
    <section className="comparison">
      <div className="section-heading">
        <h1>Compare studies</h1>
        <a className="primary" href="#records">
          Check Swedish records <ArrowRight aria-hidden />
        </a>
      </div>
      <div className="compare-tools">
        <p>Darwin’s naturalization hypothesis &nbsp; / &nbsp; Establishment vs. occurrence</p>
        <select
          aria-label="Papers to compare"
          value={pair}
          onChange={(e) => update({ pair: e.target.value as Pair })}
        >
          {Object.entries(comparisons).map(([id, item]) => (
            <option key={id} value={id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      {view.direct && <p>The explorer’s direct-test filter does not apply to this comparison.</p>}
      <div className="matrix">
        <div className="row-headings">
          <span className="eyebrow">Comparison</span>
          {keys.map((key) => (
            <strong key={key}>{dimensions[key]}</strong>
          ))}
        </div>
        {papers.map((study) => (
          <article key={study.year}>
            <div className="paper-heading">
              <h2>
                <Cite href={source(study)}>{study.citation}</Cite>
              </h2>
              <p>{sample[study.year]}</p>
            </div>
            {keys.map((key) => (
              <Note key={key} study={study} dimension={key} />
            ))}
          </article>
        ))}
      </div>
      <p className="hint">
        Select a cell for the reported finding, source passage and interpretation.
      </p>
      <div className="interpretation">
        <h2>Interpretation</h2>
        <div>
          {pair === 'all' && <p className="mb-4 max-w-[75ch]">{synthesis}</p>}
          <Choice
            label="Comparison dimension"
            value={dimension}
            options={keys.map((k) => [k, dimensions[k]] as const)}
            onChange={(dimension) => update({ dimension })}
          />
          <div className="synthesis" aria-live="polite">
            {readings.map(({ label, explanation }) => (
              <p key={label}>
                <strong>{label}.</strong> {explanation}
              </p>
            ))}
          </div>
          <details className="max-w-[80ch]">
            <summary>Comparison rule · {criterion.label}</summary>
            <p>{criterion.rule}</p>
            <p className="my-3">
              <strong>Example from the three studies.</strong> {criterion.example}
            </p>
            <div className="flex flex-wrap gap-x-5">
              {papers.map((study) => (
                <Cite key={study.doi} href={source(study, study[dimension].anchor)}>
                  {study.citation} · {study[dimension].locator}
                </Cite>
              ))}
            </div>
          </details>
          <a className="action" href="#studies">
            Return to the model <ArrowRight aria-hidden />
          </a>
        </div>
      </div>
    </section>
  )
}

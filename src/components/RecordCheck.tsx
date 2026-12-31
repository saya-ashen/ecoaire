import { ArrowRight } from 'lucide-react'
import { archive, audit, recordsUrl, scriptUrl, sensitivity } from '../../data/evidence'
import { source, xu2022 as lake, zhang2026 as conditional } from '../../data/studies'
import type { Controls } from '@/lib/view'
import { Cite, Trace } from './Controls'

const { exactlyThree, s8 } = audit
const { serial } = sensitivity
const difference = audit.atLeastThree.events - audit.aboveThree.events
const filters = [
  ['text', 'Paper wording', '≥ 3 species', audit.atLeastThree],
  ['code', 'Archived code', '> 3 species', audit.aboveThree],
] as const

export function RecordCheck({ view, update }: Controls) {
  return (
    <section className="records">
      <div className="eyebrow">Zhang et al. 2026 &nbsp; / &nbsp; Data collection</div>
      <h1>The Swedish records</h1>
      <p>
        Xu et al. (2022) analysed {audit.all.events} introductions. Zhang et al. (2026) filtered the
        same records, retaining {audit.aboveThree.events}.
      </p>
      <div className="audit">
        <div className="recount">
          <h2 className="eyebrow">Reconstructed counts</h2>
          <div className="count">
            <strong>{audit.all.events}</strong> introductions &nbsp; / &nbsp; {audit.all.lakes}{' '}
            lakes &nbsp; / &nbsp; {audit.all.species} species
          </div>
          <fieldset>
            <legend className="sr-only">Species richness cutoff</legend>
            {filters.map(([id, title, rule, rows]) => (
              <label key={id}>
                <input
                  className="sr-only"
                  type="radio"
                  name="cutoff"
                  aria-label={`${title}: ${rule}`}
                  checked={view.cutoff === id}
                  onChange={() => update({ cutoff: id })}
                />
                <span className="branch">
                  <strong>{title}</strong>
                  <code>{rule}</code>
                </span>
                <span className="count">
                  <strong>{rows.events}</strong> introductions
                </span>
                <span>
                  {rows.lakes} lakes &nbsp; / &nbsp; {rows.species} species &nbsp; / &nbsp;{' '}
                  {rows.successes} successes
                </span>
              </label>
            ))}
          </fieldset>
          <h3>{difference} introductions differ</h3>
          <p aria-live="polite">
            {view.cutoff === 'code'
              ? 'The code drops introductions with exactly three resident species.'
              : `Including records with exactly three resident species adds ${difference} introductions.`}{' '}
            These events span {exactlyThree.lakes} lakes. Under the stricter rule,{' '}
            {exactlyThree.lost} lakes drop out and {exactlyThree.alsoRetained} still contribute
            other introductions.
          </p>
          <Trace
            label="How we counted records"
            title="Which introductions count"
            study="Sweden · record check"
          >
            <Cite href={archive}>Figshare v12 · data and R script</Cite>
            <h4>Before filtering</h4>
            <p>
              Both papers start with 1,157 introductions. Xu reports 820 lakes from 1685 to 2002;
              Zhang reports 821 from 1658 to 2002. Xu describes persistence of at least 20 years,
              Zhang more than 20. Both also accept reproduction.
            </p>
            <p>
              Those differences in wording do not show whether any outcomes changed. This check
              starts with the 965 rows in the archived file, not the original 1,157.
            </p>
            <h4>Recount in Figshare v12</h4>
            <p>
              Filter <code>Fish introductions.csv</code> on <code>Species_richness</code>. In{' '}
              <code>01_Species-level_analysis_plot.R</code>, line {audit.scriptLine} uses{' '}
              <code>&gt; 3</code>. We count distinct <code>Lake_ID</code> values after filtering
              events. Earlier introductions can change the resident community before the next event.
            </p>
            <p>
              The script reproduces the reported sample size. This does not establish which rule was
              intended or how a different cutoff would change the slopes.
            </p>
            <Cite href={source(lake, lake.C.anchor)}>Xu · §2.1</Cite>
            <Cite href={source(conditional, conditional.C.anchor)}>Zhang · Data Collection</Cite>
            <Cite href={source(conditional, 's7')}>Zhang · resident fish at each introduction</Cite>
          </Trace>
          <details>
            <summary id="fig-s8">Fig. S8 · First introduction or only introduction?</summary>
            <p>{serial.report}</p>
            <p>
              Lines {s8.firstLine}–{s8.lastLine} use <code>group_by(Lake_name)</code> and{' '}
              <code>filter(n() == 1)</code>. {serial.reading}
            </p>
            <p>
              On the {audit.aboveThree.events} CSV rows above three species, taking one record per
              lake name would give {s8.lakeNames} rows. Only {s8.singletons} names occur once. This
              compares selection rules on the CSV before model joins, not fitted results.
            </p>
            <Cite href={serial.url}>{serial.locator}</Cite>
          </details>
        </div>
        <aside className="locators">
          <h2 className="eyebrow">Primary sources</h2>
          <div>
            <Cite href={source(conditional, conditional.C.anchor)}>Article · Methods</Cite>
            <p>
              Data collection / minimum richness
              <br />
              DOI &nbsp; {conditional.doi}
            </p>
          </div>
          <div>
            <Cite href={archive}>Analysis archive · v12</Cite>
            <Cite href={scriptUrl}>01_Species-level_analysis_plot.R : {audit.scriptLine}</Cite>
            <Cite href={recordsUrl}>Fish introductions.csv</Cite>
          </div>
          <div>
            <Cite href={source(conditional, 'fig03')}>Article · Figure 3</Cite>
            <p>
              Panels B and C / predicted probability
              <br />
              Digitized lines, not raw data.
            </p>
          </div>
          <a className="action" href="#studies">
            Back to the model <ArrowRight aria-hidden />
          </a>
        </aside>
      </div>
    </section>
  )
}

import { distances } from '@/domain/assessment'
import { source, xu2022 as study } from '../../data/studies'
import type { ExplorerControls } from './Findings'
import { Choice, Cite, Trace, Limitation } from './Controls'
import { Coefficients, Estimates } from './Coefficients'
import { Plate } from './Plate'

export function Distances({
  view,
  update,
  paired,
  includeTraits,
}: ExplorerControls & { includeTraits: boolean }) {
  const model = distances[view.distance]
  const mean = view.distance === 'mean'
  const rows = Object.values(distances)
    .flatMap((model) => model.estimates)
    .filter((row) => includeTraits || row.dimension === 'Ancestry')
  return (
    <div className="analysis coefficients">
      <div className="visuals">
        <div className="plot-heading">
          <h2>{includeTraits ? 'Ancestry and body traits' : 'Ancestry after introduction'}</h2>
          <Choice
            label="Distance to native fish"
            value={view.distance}
            options={[
              ['mean', 'Mean'],
              ['nearest', 'Nearest'],
            ]}
            onChange={(distance) => update({ distance })}
          />
        </div>
        <Coefficients
          rows={rows}
          emphasized={model.estimates}
          ticks={[-0.8, -0.4, 0, 0.4, 0.8]}
          caption={
            includeTraits
              ? 'MPD / MFD: mean phylogenetic and functional distances. MNTD / MNFD: nearest distances.'
              : 'MPD: mean phylogenetic distance. MNTD: nearest phylogenetic distance. Trait terms remain in the models.'
          }
        />
      </div>
      <aside className="inspector">
        <div className="eyebrow">Model estimates / Table S1</div>
        <div aria-live="polite" aria-atomic="true">
          <h2>{model.label} distance</h2>
          <Estimates rows={rows.filter((row) => model.estimates.includes(row))} />
        </div>
        <div className="reading" aria-live="polite">
          <h3>
            <mark>Interpretation</mark>
          </h3>
          <p>{model.reading}</p>
          {includeTraits && (
            <p className="qualification">
              {mean
                ? 'Greater trait distance predicted higher success. The lower bound rounds to 0.00.'
                : 'The nearest trait interval also spans zero. Neither interval establishes an advantage.'}
            </p>
          )}
        </div>
        <p className="model-note">
          WAIC · Mean {distances.mean.waic} / Nearest {distances.nearest.waic}
        </p>
        <div className="inspector-actions">
          <Trace title={`${model.label} distances`} study={study.citation}>
            <Cite href={model.url}>{model.locator} · PDF</Cite>
            <h4>Reported model</h4>
            <p>
              Bayesian phylogenetic hierarchical model of establishment. Distances are measured
              between an introduced fish and{' '}
              {mean ? 'all native fish on average' : 'the nearest native fish in each dimension'}.
              Functional distance uses ten morphological traits. Predictors are standardized.
            </p>
            <h4>Interpretation</h4>
            <p>
              The authors preferred the mean model (WAIC {distances.mean.waic}, compared with{' '}
              {distances.nearest.waic} for nearest). Several distance terms change together. This
              comparison cannot isolate one predictor.
            </p>
            {mean && includeTraits && (
              <p>
                The paper calls the trait effect significant. The printed lower bound is 0.00; its
                exact sign cannot be recovered from rounded values.
              </p>
            )}
            <Limitation study={study} />
            <Cite href={source(study, study.O.anchor)}>§2.4 · distance definitions</Cite>
            <Cite href={source(study, 'gcb16360-sec-0009')}>§2.6.1 · model selection</Cite>
            <Cite href={source(study, 'gcb16360-fig-0004')}>Fig. 4 · fitted relationships</Cite>
          </Trace>
          <Cite primary href={model.url}>
            Open Table S1 · {model.label}
          </Cite>
        </div>
      </aside>
      <Plate view={view} update={update} paired={paired && includeTraits} />
    </div>
  )
}

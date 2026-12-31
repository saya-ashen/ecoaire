import { Choice } from './Controls'
import type { ExplorerControls } from './Findings'

const plates = ['ancestry', 'shape'] as const

export function Plate({ view, update, paired }: ExplorerControls) {
  const selected = view.direct ? 'ancestry' : view.plate
  return (
    <div className="support plates" data-paired={paired}>
      {(paired ? plates : [selected]).map((plate) => {
        const tree = plate === 'ancestry'
        return (
          <figure className="plate" key={paired ? plate : 'selected'}>
            <div className="specimens">
              <img
                width="380"
                height="260"
                src={`./${plate}.svg`}
                alt={
                  tree
                    ? 'A branching tree joins the upper two fish before the lowest fish.'
                    : 'Brackets show a slender upper fish and two deep-bodied fish.'
                }
              />
              <span>Native A</span>
              <strong>Introduced</strong>
              <span>Native B</span>
            </div>
            <figcaption>
              <h3>
                {view.direct
                  ? 'Mean vs. nearest relative'
                  : paired
                    ? tree
                      ? 'Shared ancestry'
                      : 'Body depth'
                    : 'Ancestry vs. body shape'}
              </h3>
              <p aria-live="polite">
                Illustration ·{' '}
                {tree
                  ? 'The introduced fish is more closely related to A.'
                  : 'The introduced fish resembles B in body depth.'}
              </p>
              {view.direct && (
                <p>Mean distance includes both A and B. Nearest distance uses only A.</p>
              )}
              {!paired && !view.direct && (
                <Choice
                  label="Illustration"
                  value={view.plate}
                  options={[
                    ['ancestry', 'Ancestry'],
                    ['shape', 'Body shape'],
                  ]}
                  onChange={(plate) => update({ plate })}
                />
              )}
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}

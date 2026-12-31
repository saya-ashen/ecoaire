import { useRef, type ReactNode } from 'react'
import { ArrowUpRight, ArrowRight, X } from 'lucide-react'
import { source, type Study } from '../../data/studies'

export const formatEstimate = (value: number) => value.toFixed(2).replace('-', '−')

export function Limitation({ study }: { study: Study }) {
  return (
    <>
      <h4>Limit noted by the authors</h4>
      <p>{study.limitation.report}</p>
      <Cite href={source(study, study.limitation.anchor)}>Discussion · limitations</Cite>
    </>
  )
}

export function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly (readonly [T, string])[]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="choices">
      <legend className="sr-only">{label}</legend>
      {options.map(([id, text]) => (
        <label key={id}>
          <input
            type="radio"
            name={label}
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
            className="sr-only"
          />
          {text}
        </label>
      ))}
    </fieldset>
  )
}

export function Cite({
  href,
  children,
  primary = false,
}: {
  href: string
  children: ReactNode
  primary?: boolean
}) {
  return (
    <a className={primary ? 'primary' : 'reference'} href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight aria-hidden size={15} />
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  )
}

export function Trace({
  summary,
  label = 'View evidence',
  title,
  study,
  children,
}: {
  summary?: string
  label?: string
  title: string
  study: string
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        className={summary ? 'cell' : 'action'}
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label} · ${study}${summary ? `: ${summary}` : ''}`}
        onClick={() => {
          dialog.current?.showModal()
          dialog.current?.scrollTo(0, 0)
        }}
      >
        {summary || label} <ArrowRight size={17} aria-hidden />
      </button>
      <dialog aria-label={`${study} · ${title}`} ref={dialog}>
        <div className="trace-bar">
          <span className="eyebrow">{study}</span>
          <form method="dialog">
            <button className="action">
              Close <X size={17} aria-hidden />
            </button>
          </form>
        </div>
        <h3>{title}</h3>
        {children}
      </dialog>
    </>
  )
}

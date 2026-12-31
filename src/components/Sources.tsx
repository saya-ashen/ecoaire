import { useState } from 'react'
import { ArrowUp, Download } from 'lucide-react'
import { examples, workbook, workbookLinks } from '../../data/workbook'
import { studies, source } from '../../data/studies'
import { extraction, notesCsv } from '@/lib/export'
import { readView, viewUrl } from '@/lib/view'
import { Cite } from './Controls'

function download(format: 'json' | 'csv') {
  const csv = format === 'csv'
  const contents = csv ? notesCsv() : JSON.stringify(extraction, null, 2) + '\n'
  const url = URL.createObjectURL(
    new Blob([contents], { type: csv ? 'text/csv;charset=utf-8' : 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `kinship-${csv ? 'notes' : 'evidence'}.${format}`
  try {
    link.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

export function Sources() {
  const url = new URL(window.location.href)
  url.hash = 'compare'
  const view = readView(url.search)
  const [status, setStatus] = useState('')
  function startDownload(format: 'json' | 'csv') {
    const name = format.toUpperCase()
    try {
      download(format)
      setStatus(`${name} download requested. Check your browser’s downloads.`)
    } catch {
      setStatus(`Could not start the ${name} download. Select ${name} again to retry.`)
    }
  }
  return (
    <section className="sources">
      <h2>Sources &amp; data</h2>
      <div className="spread mt-7">
        <ol>
          {studies.map((study) => (
            <li className="paper" key={study.doi}>
              <Cite href={source(study)}>{study.citation}</Cite> <span> · {study.journal}</span>
              <p>{study.title}</p>
            </li>
          ))}
        </ol>
        <div>
          <h3 className="subhead">Download the study data</h3>
          <div className="flex flex-wrap gap-x-6 mt-2">
            <button className="action" type="button" onClick={() => startDownload('json')}>
              <Download aria-hidden size={16} /> All evidence · JSON
            </button>
            <button className="action" type="button" onClick={() => startDownload('csv')}>
              <Download aria-hidden size={16} /> Comparison notes · CSV
            </button>
          </div>
          <p role="status" className="text-sm empty:m-0">
            {status}
          </p>
          <details className="mt-5 border-t pt-4">
            <summary>Hi Knowledge · Compare expert annotations</summary>
            <p>
              Three fish records illustrate the difference between the measure of relatedness
              (column F) and the definition of invasion success (G). The verdicts (E) belong to
              those rows only.
            </p>
            <dl>
              {examples.map((item) => (
                <div key={item.row} className="example">
                  <dt>
                    Row {item.row} · {item.citation} · {item.habitat}
                  </dt>
                  <dd>
                    {item.measure} → {item.outcome} <strong>· {item.assessment}</strong>
                  </dd>
                </div>
              ))}
            </dl>
            <Cite href={workbook}>Relevant papers · Excel workbook</Cite>
            <h3 className="subhead mt-5">Our comparison with the newer studies</h3>
            <dl>
              {workbookLinks.map((link) => (
                <div key={link.field} className="example">
                  <dt>
                    Rows {link.rows.join(' and ')} · {link.heading}
                  </dt>
                  <dd>
                    {link.reading}
                    <a
                      className="action"
                      href={viewUrl({ ...view, pair: link.pair, dimension: 'O' }, url).href}
                    >
                      Compare {link.pair.replace('-', ' and ')} measures →
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-sm">
              These examples differ in other ways too. They cannot establish why the experts
              assigned different verdicts.
            </p>
          </details>
        </div>
      </div>
      <footer>
        <button
          type="button"
          className="action"
          onClick={() => {
            document.querySelector<HTMLElement>('.brand')?.focus()
            window.scrollTo(0, 0)
          }}
        >
          Back to top <ArrowUp aria-hidden size={16} />
        </button>
      </footer>
    </section>
  )
}

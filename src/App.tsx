import { useEffect, useState } from 'react'
import { Comparison } from './components/Comparison'
import { Findings } from './components/Findings'
import { RecordCheck } from './components/RecordCheck'
import { Sources } from './components/Sources'
import { readView, viewUrl, type Update } from './lib/view'

function destination(hash: string) {
  if (hash === '#compare') return 'compare'
  if (['#records', '#fig-s8', '#sources'].includes(hash)) return 'sources'
  return 'studies'
}

export default function App() {
  const [view, setView] = useState(() => readView(location.search))
  const [hash, setHash] = useState(location.hash)
  const page = destination(hash)
  useEffect(() => {
    const restore = () => {
      // A dialog describes its invoking selection, not the next history entry.
      document.querySelector<HTMLDialogElement>('dialog:modal')?.close()
      setHash(location.hash)
      setView(readView(location.search))
    }
    window.addEventListener('popstate', restore)
    window.addEventListener('hashchange', restore)
    return () => {
      window.removeEventListener('popstate', restore)
      window.removeEventListener('hashchange', restore)
    }
  }, [])
  useEffect(() => {
    document.title = `${{ studies: 'Fish relatedness', compare: 'Compare studies', sources: 'Source notes' }[page]} · Kinship`
    const summary = hash === '#fig-s8' ? document.getElementById('fig-s8') : null
    const rules = summary?.closest('details')
    if (summary && rules) {
      rules.open = true
      summary.focus()
      rules.scrollIntoView({ block: 'center' })
    } else window.scrollTo(0, 0)
  }, [page, hash])

  const update: Update = (changes) => {
    const next = { ...view, ...changes }
    const url = viewUrl(next, new URL(location.href))
    if (url.href === location.href) return
    // Continuous chart inspection should not add a history entry per sample.
    if ('study' in changes || 'dimension' in changes || 'pair' in changes)
      history.pushState(null, '', url)
    else history.replaceState(null, '', url)
    setView(next)
  }
  return (
    <div className="page">
      <a
        className="skip"
        href="#content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        Skip to content
      </a>
      <header className="masthead">
        <a className="brand" aria-label="Kinship explorer" href="#studies">
          <svg aria-hidden="true" viewBox="0 0 12 12" fill="currentColor">
            <path d="M0 0H3V5H3.75L8.25 0H12L6.7 6L12 12H8.25L3.75 7H3V12H0Z" />
            <circle cx="6.32" cy="4.16" r="0.83" fill="white" />
          </svg>
          <span>inship</span>
        </a>
        <span className="descriptor">Freshwater ecology</span>
        <nav aria-label="Main">
          <a href="#studies" aria-current={page === 'studies' ? 'page' : undefined}>
            Explorer
          </a>
          <a href="#compare" aria-current={page === 'compare' ? 'page' : undefined}>
            Compare<span> studies</span>
          </a>
          <a href="#sources" aria-current={page === 'sources' ? 'page' : undefined}>
            <span>Source notes</span>
            <span className="compact">Sources</span>
          </a>
        </nav>
      </header>
      <main id="content" tabIndex={-1}>
        {page === 'studies' && <Findings view={view} update={update} />}
        {page === 'compare' && <Comparison view={view} update={update} />}
        {page === 'sources' && (
          <>
            <RecordCheck view={view} update={update} />
            <Sources />
          </>
        )}
      </main>
    </div>
  )
}

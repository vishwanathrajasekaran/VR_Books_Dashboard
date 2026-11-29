import React, { useState, useRef, useEffect } from 'react'
import { toDateKey, formatDateKey } from '../utils/dates'

const FALLBACK = 'https://placehold.co/200x300/1a1e2a/5a6075?text=No+Cover'

// Current page and last logged date for one book, taken from the reading log
function readingState(book, log) {
  const entries = log
    .filter(l => l.book === book.title)
    .map(l => ({ ...l, key: toDateKey(l.dateStr) || '' }))
    // Newest first; if two entries share a date, the higher page wins
    .sort((a, b) => b.key.localeCompare(a.key) || b.bookmark - a.bookmark)

  const latestBookmark = entries.find(l => l.bookmark > 0)
  let page = latestBookmark ? latestBookmark.bookmark : book.readPages
  if (book.totalPages > 0) page = Math.min(page, book.totalPages)

  const percent = book.totalPages > 0 ? Math.min(100, Math.round((page / book.totalPages) * 100)) : 0
  const last = entries[0]
  const lastLogged = last ? (formatDateKey(last.key) || last.dateStr) : ''

  return { page, percent, lastLogged }
}

function CurrentCard({ book, log, onClick, tabbable }) {
  const [failed, setFailed] = useState(false)
  const { page, percent, lastLogged } = readingState(book, log)

  return (
    <button
      type="button"
      className="glass-card current-card"
      onClick={() => onClick(book)}
      tabIndex={tabbable ? 0 : -1}
    >
      <img
        className="current-cover"
        src={failed || !book.cover ? FALLBACK : book.cover}
        alt=""
        onError={() => setFailed(true)}
      />
      <span className="current-info">
        <span className="current-title">{book.title}</span>
        {book.author && <span className="current-author">by {book.author}</span>}
        <span
          className="current-progress"
          role="progressbar"
          aria-label="Reading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span style={{ width: `${percent}%` }} />
        </span>
        <span className="current-numbers">
          <strong>{percent}%</strong>
          <span>{book.totalPages > 0 ? `page ${page} of ${book.totalPages}` : `page ${page} (total not set)`}</span>
        </span>
        <span className="current-last">{lastLogged ? `Last logged ${lastLogged}` : 'Not logged yet'}</span>
      </span>
    </button>
  )
}

export default function CurrentlyReading({ books, log, onSelect }) {
  const [index, setIndex] = useState(0)
  const trackRef  = useRef(null)
  const targetRef = useRef(null) // slide we are scrolling to after an arrow, dot or key press
  const indexRef  = useRef(0)
  const count  = books.length
  const active = Math.min(index, Math.max(count - 1, 0))
  indexRef.current = active

  // Keep the current slide aligned when the width changes (rotation, resize)
  useEffect(() => {
    const track = trackRef.current
    if (!track || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => {
      targetRef.current = null
      track.scrollLeft = indexRef.current * track.clientWidth
    })
    observer.observe(track)
    return () => observer.disconnect()
  }, [count])

  if (count === 0) return null
  const isCarousel = count > 1

  function goTo(i) {
    const next = Math.max(0, Math.min(count - 1, i))
    const track = trackRef.current
    if (!track || next === active) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    targetRef.current = next
    setIndex(next)
    track.scrollTo({ left: next * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  function handleScroll() {
    const track = trackRef.current
    if (!track || !track.clientWidth) return
    const position = track.scrollLeft / track.clientWidth
    if (targetRef.current !== null) {
      if (Math.abs(position - targetRef.current) < 0.02) targetRef.current = null
      return
    }
    setIndex(Math.round(position))
  }

  // A manual swipe or wheel takes over from a programmatic scroll
  const releaseTarget = () => { targetRef.current = null }

  function handleKeyDown(e) {
    const next = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: count - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    // Move focus to the carousel so it is not left on a card that scrolls out of view
    if (e.target.classList.contains('current-card')) e.currentTarget.focus()
    goTo(next)
  }

  return (
    <section
      className="current-section"
      aria-label="Currently reading"
      aria-roledescription={isCarousel ? 'carousel' : undefined}
      tabIndex={isCarousel ? 0 : undefined}
      onKeyDown={isCarousel ? handleKeyDown : undefined}
    >
      <div className="current-header">
        <h2>Currently Reading</h2>
        {isCarousel && (
          <div className="current-arrows">
            <button type="button" className="glass-control current-arrow" aria-label="Previous book"
              aria-disabled={active === 0} onClick={() => goTo(active - 1)}>‹</button>
            <button type="button" className="glass-control current-arrow" aria-label="Next book"
              aria-disabled={active === count - 1} onClick={() => goTo(active + 1)}>›</button>
          </div>
        )}
      </div>

      <div
        className="current-track"
        ref={trackRef}
        onScroll={handleScroll}
        onPointerDown={releaseTarget}
        onTouchStart={releaseTarget}
        onWheel={releaseTarget}
      >
        {books.map((book, i) => (
          <div
            className="current-slide"
            key={book.title + i}
            role={isCarousel ? 'group' : undefined}
            aria-label={isCarousel ? `${i + 1} of ${count}` : undefined}
            aria-hidden={isCarousel && i !== active ? true : undefined}
          >
            <CurrentCard book={book} log={log} onClick={onSelect} tabbable={i === active} />
          </div>
        ))}
      </div>

      {isCarousel && (
        <div className="current-dots">
          {books.map((book, i) => (
            <button
              type="button"
              key={book.title + i}
              className={`current-dot ${i === active ? 'is-active' : ''}`}
              aria-label={`Show ${book.title}`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      )}
    </section>
  )
}

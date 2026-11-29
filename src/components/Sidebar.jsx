import React from 'react'

const ABOUT_URL = 'https://www.vishwanathrajasekaran.in'

function ItemContent({ icon, label, shortLabel = label, count }) {
  return (
    <>
      <span className="nav-icon" aria-hidden="true">{icon}</span>
      <span className="nav-label">{label}</span>
      <span className="nav-short">{shortLabel}</span>
      {count !== undefined && <span className="nav-count">{count}</span>}
    </>
  )
}

export default function Sidebar({
  tabs, activeTab, counts, bookCount, logCount, theme,
  onTabChange, onLog, onToggleTheme, onRefresh, onInstall,
}) {
  const themeLabel = theme === 'dark' ? 'Light mode' : 'Dark mode'

  return (
    <aside className="glass-header app-sidebar">
      <div className="brand-lockup">
        <img src="/icons/icon-96.png" alt="VR Books" />
        <div className="brand-text">
          <h1>VR Books</h1>
          <div>{bookCount} books · {logCount} logs</div>
        </div>
      </div>

      <button type="button" className="ambient-button nav-item nav-log" onClick={onLog} title="Log today's reading">
        <ItemContent icon="📝" label="Log Today" shortLabel="Today" />
      </button>

      <nav className="nav-group" aria-label="Sections">
        {tabs.map(t => (
          <button
            type="button"
            key={t.id}
            className={`nav-item ${activeTab === t.id ? 'is-active' : ''}`}
            aria-current={activeTab === t.id ? 'page' : undefined}
            title={t.label}
            onClick={() => onTabChange(t.id)}
          >
            <ItemContent icon={t.icon} label={t.label} count={counts[t.id]} />
          </button>
        ))}
      </nav>

      <div className="nav-group nav-actions">
        <button type="button" className="nav-item" onClick={onToggleTheme} title={themeLabel}>
          <ItemContent icon={theme === 'dark' ? '☀️' : '🌙'} label={themeLabel} shortLabel="Theme" />
        </button>
        <button type="button" className="nav-item" onClick={onRefresh} title="Refresh data">
          <ItemContent icon="↻" label="Refresh" />
        </button>
        {onInstall && (
          <button type="button" className="nav-item nav-install" onClick={onInstall} title="Install app">
            <ItemContent icon="📲" label="Install app" shortLabel="Install" />
          </button>
        )}
      </div>

      <a className="nav-item nav-about" href={ABOUT_URL} target="_blank" rel="noopener noreferrer" title="About Us">
        <ItemContent icon="👤" label="About Me" shortLabel="About" />
      </a>
    </aside>
  )
}

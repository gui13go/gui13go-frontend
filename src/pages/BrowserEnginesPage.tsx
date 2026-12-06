import { useState, useMemo, useEffect, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  ExternalLink,
  X,
  Cpu,
  Globe,
  Compass,
  Code2,
  GitBranch,
  Layers,
  CheckCircle2,
} from 'lucide-react'
import {
  BROWSER_ENGINES_LIST,
  WEB_BROWSERS_LIST,
  SEARCH_ENGINES_LIST,
  type EngineStatus,
} from '../data/browserEnginesData'
import './TestsPage.css'

type ActiveTab = 'engines' | 'browsers' | 'search'

const STATUS_FILTERS: ('All' | EngineStatus)[] = [
  'All',
  'Dominant',
  'Active',
  'Emerging',
  'Independent',
  'Historical',
]

export function BrowserEnginesPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('engines')
  const [selectedStatus, setSelectedStatus] = useState<'All' | EngineStatus>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')

  useEffect(() => {
    document.title = 'Browser Engines | Gallery'
  }, [])

  const filteredEngines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return BROWSER_ENGINES_LIST.filter((e) => {
      if (selectedStatus !== 'All' && e.status !== selectedStatus) return false
      if (!q) return true
      return (
        e.name.toLowerCase().includes(q) ||
        e.maintainer.toLowerCase().includes(q) ||
        e.jsEngine.toLowerCase().includes(q) ||
        e.language.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.notableBrowsers.some((b) => b.toLowerCase().includes(q))
      )
    })
  }, [selectedStatus, searchQuery])

  const filteredBrowsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return WEB_BROWSERS_LIST
    return WEB_BROWSERS_LIST.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.engine.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.specialFeatures.toLowerCase().includes(q)
    )
  }, [searchQuery])

  const filteredSearchEngines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return SEARCH_ENGINES_LIST
    return SEARCH_ENGINES_LIST.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.specialFeatures.toLowerCase().includes(q)
    )
  }, [searchQuery])

  return (
    <div className="tests-page">
      {/* Header */}
      <header className="gallery-header" style={{ marginBottom: '22px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery/">Gallery</Link>
          <span>/</span>
          <span>Browser Engines</span>
        </div>

        <div className="tests-hero">
          <div className="tests-hero-text">
            <div className="tests-tags">
              <span className="tests-tag tests-tag--blue">Rendering Engines</span>
              <span className="tests-tag tests-tag--emerald">Web Browsers</span>
              <span className="tests-tag tests-tag--violet">Search Engines</span>
            </div>
            <h1 className="gallery-title">Browser Engines & Web Ecosystem</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              Understand the rendering engines powering the modern web—from Blink, WebKit, and
              Gecko to Rust-based Servo and Ladybird—alongside the browsers and search engines
              built around them.
            </p>
          </div>
        </div>
      </header>

      {/* Toolbar: Tabs + Search + Sub-filters */}
      <section className="tests-toolbar" aria-label="Filter web engines">
        <div className="gallery-nav-pills tests-pills" style={{ marginBottom: '16px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('engines')}
            className={`gallery-pill tests-pill-btn ${activeTab === 'engines' ? 'active' : ''}`}
            style={{ gap: '6px' }}
          >
            <Cpu size={14} />
            Browser Engines ({BROWSER_ENGINES_LIST.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('browsers')}
            className={`gallery-pill tests-pill-btn ${activeTab === 'browsers' ? 'active' : ''}`}
            style={{ gap: '6px' }}
          >
            <Globe size={14} />
            Web Browsers ({WEB_BROWSERS_LIST.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`gallery-pill tests-pill-btn ${activeTab === 'search' ? 'active' : ''}`}
            style={{ gap: '6px' }}
          >
            <Compass size={14} />
            Search Engines ({SEARCH_ENGINES_LIST.length})
          </button>
        </div>

        <div className="tests-search-row" style={{ marginBottom: activeTab === 'engines' ? '14px' : 0 }}>
          <div className="tests-search-wrap">
            <Search size={16} className="tests-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'engines'
                  ? 'Search engines, JS runtimes (V8, SpiderMonkey), languages (Rust, C++), or browsers...'
                  : activeTab === 'browsers'
                    ? 'Search browsers, rendering engines, or features...'
                    : 'Search search engines or features...'
              }
              className="tests-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="tests-search-clear"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {activeTab === 'engines' && (
          <div className="gallery-nav-pills tests-pills">
            {STATUS_FILTERS.map((status) => {
              const count =
                status === 'All'
                  ? BROWSER_ENGINES_LIST.length
                  : BROWSER_ENGINES_LIST.filter((e) => e.status === status).length
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSelectedStatus(status)}
                  className={`gallery-pill tests-pill-btn ${
                    selectedStatus === status ? 'active' : ''
                  }`}
                >
                  {status} ({count})
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* TAB 1: BROWSER ENGINES */}
      {activeTab === 'engines' && (
        <div className="tests-list">
          {filteredEngines.map((engine) => (
            <article
              key={engine.id}
              className="test-card"
              style={{ '--card-accent': engine.accent } as CSSProperties}
            >
              <div className="test-card-header">
                <div>
                  <span
                    className="test-phase-badge"
                    style={{
                      backgroundColor: `${engine.accent}20`,
                      color: engine.accent,
                      border: `1px solid ${engine.accent}45`,
                    }}
                  >
                    {engine.status} · Est. {engine.year}
                  </span>
                  <h2 className="test-card-title">{engine.name}</h2>
                  <p className="test-card-subtitle">{engine.maintainer}</p>
                </div>

                <a
                  href={engine.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="test-review-btn"
                  style={{ textDecoration: 'none' }}
                >
                  Official Site
                  <ExternalLink size={13} />
                </a>
              </div>

              <p className="test-desc">{engine.description}</p>

              <div className="test-details-grid">
                <div className="test-detail-box">
                  <div className="test-detail-label">
                    <Code2 size={14} style={{ color: engine.accent }} />
                    Technical Stack
                  </div>
                  <ul className="test-usage-list">
                    <li>
                      <strong>Language:</strong> {engine.language}
                    </li>
                    <li>
                      <strong>JS Engine:</strong> {engine.jsEngine}
                    </li>
                    <li>
                      <strong>Lineage:</strong> {engine.lineage}
                    </li>
                  </ul>
                </div>

                <div className="test-detail-box">
                  <div className="test-detail-label">
                    <Layers size={14} style={{ color: engine.accent }} />
                    Key Highlights
                  </div>
                  <ul className="test-usage-list">
                    {engine.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="test-footer">
                <div className="test-tools-row">
                  <GitBranch size={14} style={{ color: '#38bdf8', marginRight: 2 }} />
                  {engine.notableBrowsers.map((b) => (
                    <span key={b} className="test-tool-chip">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: WEB BROWSERS */}
      {activeTab === 'browsers' && (
        <div className="tests-list">
          {filteredBrowsers.map((browser) => (
            <article
              key={browser.name}
              className="test-card"
              style={{ '--card-accent': browser.accent } as CSSProperties}
            >
              <div className="test-card-header">
                <div>
                  <span
                    className="test-phase-badge"
                    style={{
                      backgroundColor: `${browser.accent}20`,
                      color: browser.accent,
                      border: `1px solid ${browser.accent}45`,
                    }}
                  >
                    Engine: {browser.engine}
                  </span>
                  <h2 className="test-card-title">{browser.name}</h2>
                </div>

                <a
                  href={browser.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="test-review-btn"
                  style={{ textDecoration: 'none' }}
                >
                  Visit
                  <ExternalLink size={13} />
                </a>
              </div>

              <p className="test-desc">{browser.description}</p>

              <div className="test-footer">
                <div className="test-tools-row">
                  {browser.benefits.map((b) => (
                    <span key={b} className="test-tool-chip">
                      {b}
                    </span>
                  ))}
                </div>
                <div className="test-keywords-row">
                  <CheckCircle2 size={14} style={{ color: browser.accent }} />
                  <span style={{ fontSize: '0.82rem', color: 'var(--secondary, #94a3b8)' }}>
                    {browser.specialFeatures}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 3: SEARCH ENGINES */}
      {activeTab === 'search' && (
        <div className="tests-list">
          {filteredSearchEngines.map((se) => (
            <article
              key={se.name}
              className="test-card"
              style={{ '--card-accent': se.accent } as CSSProperties}
            >
              <div className="test-card-header">
                <div>
                  <h2 className="test-card-title">{se.name}</h2>
                </div>

                <a
                  href={se.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="test-review-btn"
                  style={{ textDecoration: 'none' }}
                >
                  Visit
                  <ExternalLink size={13} />
                </a>
              </div>

              <p className="test-desc">{se.description}</p>

              <div className="test-footer">
                <div className="test-tools-row">
                  {se.benefits.map((b) => (
                    <span key={b} className="test-tool-chip">
                      {b}
                    </span>
                  ))}
                </div>
                <div className="test-keywords-row">
                  <CheckCircle2 size={14} style={{ color: se.accent }} />
                  <span style={{ fontSize: '0.82rem', color: 'var(--secondary, #94a3b8)' }}>
                    {se.specialFeatures}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}


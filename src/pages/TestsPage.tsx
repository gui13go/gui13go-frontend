import { useState, useMemo, useEffect, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Shuffle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  X,
  Wrench,
  Target,
  Workflow,
  Clock,
} from 'lucide-react'
import { SOFTWARE_TESTS_LIST, type TestingPhaseGroup } from '../data/testsData'
import './TestsPage.css'

const STORAGE_KEY = 'gui13go_software_tests_reviewed_v1'

const PHASE_GROUPS: TestingPhaseGroup[] = [
  'Development',
  'QA & Staging',
  'Pre-Release',
  'Continuous',
]

export function TestsPage() {
  const [selectedPhase, setSelectedPhase] = useState<'All' | TestingPhaseGroup>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [studyMode, setStudyMode] = useState<boolean>(false)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const [reviewedIds, setReviewedIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    document.title = 'Software Testing | Gallery'
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewedIds))
    } catch {
      // Ignore storage errors
    }
  }, [reviewedIds])

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return SOFTWARE_TESTS_LIST.filter((item) => {
      if (selectedPhase !== 'All' && item.phaseGroup !== selectedPhase) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.howUsed.toLowerCase().includes(q) ||
        item.phase.toLowerCase().includes(q) ||
        item.tools.some((t) => t.toLowerCase().includes(q)) ||
        item.keywords.some((k) => k.toLowerCase().includes(q)) ||
        item.usage.some((u) => u.toLowerCase().includes(q))
      )
    })
  }, [selectedPhase, searchQuery])

  const reviewedCount = useMemo(
    () => SOFTWARE_TESTS_LIST.filter((t) => reviewedIds[t.id]).length,
    [reviewedIds]
  )

  const progressPct = Math.round((reviewedCount / SOFTWARE_TESTS_LIST.length) * 100)

  const toggleReviewed = (id: string) => {
    setReviewedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleToggleStudyMode = () => {
    setStudyMode((prev) => {
      const next = !prev
      if (next) setRevealedIds({})
      return next
    })
  }

  const handlePickRandom = () => {
    const pool = filteredTests.length > 0 ? filteredTests : SOFTWARE_TESTS_LIST
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setHighlightedId(pick.id)
    const el = document.getElementById(`test-${pick.id}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <div className="tests-page">
      {/* Header */}
      <header className="gallery-header" style={{ marginBottom: '22px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery/">Gallery</Link>
          <span>/</span>
          <span>Software Testing</span>
        </div>

        <div className="tests-hero">
          <div className="tests-hero-text">
            <div className="tests-tags">
              <span className="tests-tag tests-tag--emerald">Quality Assurance</span>
              <span className="tests-tag tests-tag--blue">Engineering</span>
              <span className="tests-tag tests-tag--violet">Reliability</span>
            </div>
            <h1 className="gallery-title">Software Testing Guide</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              Discover the core engineering strategies, tools, and philosophies dedicated to
              guaranteeing robust, high-performance, and secure software ecosystems.
            </p>
          </div>

          <div className="tests-hero-actions">
            <button
              type="button"
              onClick={handleToggleStudyMode}
              className={`tests-action-btn tests-action-btn--secondary ${studyMode ? 'active' : ''}`}
            >
              {studyMode ? <Eye size={16} /> : <EyeOff size={16} />}
              {studyMode ? 'Exit Quiz Mode' : 'Quiz Mode'}
            </button>
            <button
              type="button"
              onClick={handlePickRandom}
              className="tests-action-btn tests-action-btn--primary"
            >
              <Shuffle size={16} />
              Pick Random
            </button>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <section className="tests-toolbar" aria-label="Filter testing methodologies">
        <div className="tests-search-row">
          <div className="tests-search-wrap">
            <Search size={16} className="tests-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search methodologies, tools (Playwright, k6, Jest...), or keywords..."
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

        <div className="tests-progress-row">
          <div className="tests-progress-track" aria-label={`Reviewed ${progressPct}%`}>
            <div className="tests-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="tests-stats">
            <span>
              Showing <strong>{filteredTests.length}</strong> of {SOFTWARE_TESTS_LIST.length}
            </span>
            <span>·</span>
            <span>
              Reviewed{' '}
              <strong>
                {reviewedCount}/{SOFTWARE_TESTS_LIST.length} ({progressPct}%)
              </strong>
            </span>
          </div>
        </div>

        <div className="gallery-nav-pills tests-pills">
          <button
            type="button"
            onClick={() => setSelectedPhase('All')}
            className={`gallery-pill tests-pill-btn ${selectedPhase === 'All' ? 'active' : ''}`}
          >
            All Phases ({SOFTWARE_TESTS_LIST.length})
          </button>
          {PHASE_GROUPS.map((group) => {
            const count = SOFTWARE_TESTS_LIST.filter((t) => t.phaseGroup === group).length
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedPhase(group)}
                className={`gallery-pill tests-pill-btn ${selectedPhase === group ? 'active' : ''}`}
              >
                {group} ({count})
              </button>
            )
          })}
        </div>
      </section>

      {/* Methodology Cards */}
      {filteredTests.length === 0 ? (
        <div className="tests-empty">
          <p>No testing methodologies matched your search or filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setSelectedPhase('All')
            }}
            className="tests-action-btn tests-action-btn--primary"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="tests-list">
          {filteredTests.map((item) => {
            const isReviewed = !!reviewedIds[item.id]
            const isHighlighted = highlightedId === item.id
            const isHidden = studyMode && !revealedIds[item.id]

            return (
              <article
                key={item.id}
                id={`test-${item.id}`}
                className={`test-card ${isReviewed ? 'test-card--reviewed' : ''} ${
                  isHighlighted ? 'test-card--highlighted' : ''
                }`}
                style={{ '--card-accent': item.accent } as CSSProperties}
              >
                <div className="test-card-header">
                  <div>
                    <span
                      className="test-phase-badge"
                      style={{
                        backgroundColor: `${item.accent}20`,
                        color: item.accent,
                        border: `1px solid ${item.accent}45`,
                      }}
                    >
                      <Clock size={12} />
                      {item.phase}
                    </span>
                    <h2 className="test-card-title">{item.name}</h2>
                    <p className="test-card-subtitle">{item.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleReviewed(item.id)}
                    className={`test-review-btn ${isReviewed ? 'reviewed' : ''}`}
                  >
                    {isReviewed ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                    {isReviewed ? 'Reviewed' : 'Mark Reviewed'}
                  </button>
                </div>

                {isHidden ? (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleReveal(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        toggleReveal(item.id)
                      }
                    }}
                    className="test-blur-cover"
                  >
                    Recall what {item.name} covers, when it runs, and its tools — click to reveal
                  </div>
                ) : (
                  <>
                    <p className="test-desc">{item.description}</p>

                    <div className="test-details-grid">
                      <div className="test-detail-box">
                        <div className="test-detail-label">
                          <Target size={14} style={{ color: item.accent }} />
                          Key Use Cases
                        </div>
                        <ul className="test-usage-list">
                          {item.usage.map((u) => (
                            <li key={u}>{u}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="test-detail-box">
                        <div className="test-detail-label">
                          <Workflow size={14} style={{ color: item.accent }} />
                          How It&apos;s Used
                        </div>
                        <p className="test-detail-text">{item.howUsed}</p>
                      </div>
                    </div>

                    <div className="test-footer">
                      <div className="test-tools-row">
                        <Wrench size={14} style={{ color: '#38bdf8', marginRight: 2 }} />
                        {item.tools.map((tool) => (
                          <span key={tool} className="test-tool-chip">
                            {tool}
                          </span>
                        ))}
                      </div>

                      <div className="test-keywords-row">
                        {item.keywords.map((kw) => (
                          <span key={kw} className="test-keyword-chip">
                            #{kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}


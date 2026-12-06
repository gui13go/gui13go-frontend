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
  TrendingUp,
  GitBranch,
  ScatterChart,
  Cpu,
  BarChart3,
  Compass,
  Gamepad2,
  AlertTriangle,
  Map,
} from 'lucide-react'
import {
  ALGORITHM_CATEGORIES,
  DECISION_GUIDE,
  type AlgorithmCategory,
  type AlgorithmEntry,
  type AlgorithmLevel,
} from '../data/algorithmsData'
import './AlgorithmsPage.css'

interface FlattenedAlgorithm extends AlgorithmEntry {
  id: string
  category: string
}

const STORAGE_KEY = 'gui13go_algorithms_reviewed_v1'

const CATEGORY_ICONS: Record<AlgorithmCategory['iconName'], typeof TrendingUp> = {
  trending: TrendingUp,
  branch: GitBranch,
  scatter: ScatterChart,
  cpu: Cpu,
  chart: BarChart3,
  compass: Compass,
  gamepad: Gamepad2,
}

export function AlgorithmsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [selectedLevel, setSelectedLevel] = useState<'All' | AlgorithmLevel>('All')
  const [unreviewedOnly, setUnreviewedOnly] = useState<boolean>(false)
  const [showGuide, setShowGuide] = useState<boolean>(false)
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
    document.title = 'Algorithms | Gallery'
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewedIds))
    } catch {
      // Ignore storage errors
    }
  }, [reviewedIds])

  const allAlgorithms = useMemo<FlattenedAlgorithm[]>(() => {
    const list: FlattenedAlgorithm[] = []
    ALGORITHM_CATEGORIES.forEach((section) => {
      section.items.forEach((item, idx) => {
        list.push({
          ...item,
          id: `${section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`,
          category: section.title,
        })
      })
    })
    return list
  }, [])

  const filteredAlgorithms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allAlgorithms.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false
      if (selectedLevel !== 'All' && item.level !== selectedLevel) return false
      if (unreviewedOnly && reviewedIds[item.id]) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.mechanism.toLowerCase().includes(q) ||
        item.whenToUse.toLowerCase().includes(q) ||
        item.pitfall.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [allAlgorithms, selectedCategory, selectedLevel, unreviewedOnly, reviewedIds, searchQuery])

  const reviewedCount = useMemo(
    () => allAlgorithms.filter((a) => reviewedIds[a.id]).length,
    [allAlgorithms, reviewedIds]
  )

  const progressPct = allAlgorithms.length
    ? Math.round((reviewedCount / allAlgorithms.length) * 100)
    : 0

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

  const handleReviewRandom = () => {
    const pool = filteredAlgorithms.length > 0 ? filteredAlgorithms : allAlgorithms
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setHighlightedId(pick.id)
    const el = document.getElementById(`algo-${pick.id}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  const getSectionMeta = (category: string) => {
    return ALGORITHM_CATEGORIES.find((s) => s.title === category) || ALGORITHM_CATEGORIES[0]
  }

  return (
    <div className="algo-page">
      {/* Header */}
      <header className="gallery-header" style={{ marginBottom: '22px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery/">Gallery</Link>
          <span>/</span>
          <span>Algorithms</span>
        </div>

        <div className="algo-hero">
          <div className="algo-hero-text">
            <div className="algo-tags">
              <span className="algo-tag algo-tag--blue">Machine Learning</span>
              <span className="algo-tag algo-tag--violet">Deep Learning</span>
              <span className="algo-tag algo-tag--emerald">Optimization</span>
              <span className="algo-tag algo-tag--amber">Statistics & RL</span>
            </div>
            <h1 className="gallery-title">Algorithms Reference</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              A practical field guide to {allAlgorithms.length} essential ML, deep learning,
              optimization, RL, and statistical algorithms—with core formulas, when to use them,
              common pitfalls, and quiz mode.
            </p>
          </div>

          <div className="algo-hero-actions">
            <button
              type="button"
              onClick={() => setShowGuide((prev) => !prev)}
              className={`algo-action-btn algo-action-btn--secondary ${showGuide ? 'active' : ''}`}
            >
              <Map size={16} />
              Decision Guide
            </button>
            <button
              type="button"
              onClick={handleToggleStudyMode}
              className={`algo-action-btn algo-action-btn--secondary ${studyMode ? 'active' : ''}`}
            >
              {studyMode ? <Eye size={16} /> : <EyeOff size={16} />}
              {studyMode ? 'Exit Quiz Mode' : 'Quiz Mode'}
            </button>
            <button
              type="button"
              onClick={handleReviewRandom}
              className="algo-action-btn algo-action-btn--primary"
            >
              <Shuffle size={16} />
              Pick Random
            </button>
          </div>
        </div>
      </header>

      {/* Collapsible Decision Guide */}
      {showGuide && (
        <section className="algo-guide-box" aria-label="Algorithm selection guide">
          <h2 className="algo-guide-title">
            <Map size={17} color="#60a5fa" />
            Which Algorithm Should I Pick?
          </h2>
          <div className="algo-guide-grid">
            {DECISION_GUIDE.map((rule) => (
              <div key={rule.scenario} className="algo-guide-item">
                <div className="algo-guide-scenario">{rule.scenario}</div>
                <div className="algo-guide-picks">{rule.picks}</div>
                <div className="algo-guide-why">{rule.why}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search & Category Toolbar */}
      <section className="algo-toolbar" aria-label="Filter algorithms">
        <div className="algo-search-row">
          <div className="algo-search-wrap">
            <Search size={16} className="algo-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search algorithms, formulas, use cases, or pitfalls..."
              className="algo-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="algo-search-clear"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="algo-filter-controls">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | AlgorithmLevel)}
              className="algo-level-select"
              aria-label="Filter by difficulty level"
            >
              <option value="All">All Levels</option>
              <option value="Core">Core</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <button
              type="button"
              onClick={() => setUnreviewedOnly((prev) => !prev)}
              className={`algo-unreviewed-toggle ${unreviewedOnly ? 'active' : ''}`}
            >
              {unreviewedOnly ? 'Unreviewed Only ✓' : 'Unreviewed Only'}
            </button>
          </div>
        </div>

        {/* Mastery Progress Bar */}
        <div className="algo-progress-row">
          <div className="algo-progress-track" aria-label={`Reviewed ${progressPct}%`}>
            <div className="algo-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="algo-stats">
            <span>
              Showing <strong>{filteredAlgorithms.length}</strong> of {allAlgorithms.length}
            </span>
            <span>·</span>
            <span>
              Mastery{' '}
              <strong className="reviewed-count">
                {reviewedCount}/{allAlgorithms.length} ({progressPct}%)
              </strong>
            </span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="gallery-nav-pills algo-pills">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`gallery-pill algo-pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
          >
            All ({allAlgorithms.length})
          </button>
          {ALGORITHM_CATEGORIES.map((section) => {
            const Icon = CATEGORY_ICONS[section.iconName]
            const isActive = selectedCategory === section.title
            return (
              <button
                key={section.title}
                type="button"
                onClick={() => setSelectedCategory(section.title)}
                className={`gallery-pill algo-pill-btn ${isActive ? 'active' : ''}`}
              >
                <Icon size={14} style={{ color: isActive ? '#ffffff' : section.color }} />
                {section.title} ({section.items.length})
              </button>
            )
          })}
        </div>
      </section>

      {/* Algorithm Cards */}
      {filteredAlgorithms.length === 0 ? (
        <div className="algo-empty">
          <h3>No matching algorithms found</h3>
          <p>Try adjusting your search query, difficulty level, or category filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('All')
              setSelectedLevel('All')
              setUnreviewedOnly(false)
            }}
            className="algo-action-btn algo-action-btn--primary"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="algo-grid">
          {filteredAlgorithms.map((item) => {
            const meta = getSectionMeta(item.category)
            const Icon = CATEGORY_ICONS[meta.iconName]
            const isReviewed = !!reviewedIds[item.id]
            const isHighlighted = highlightedId === item.id
            const isHidden = studyMode && !revealedIds[item.id]

            return (
              <article
                key={item.id}
                id={`algo-${item.id}`}
                className={`algo-card ${isReviewed ? 'algo-card--reviewed' : ''} ${
                  isHighlighted ? 'algo-card--highlighted' : ''
                }`}
                style={{ '--card-accent': meta.color } as CSSProperties}
              >
                <div>
                  <div className="algo-card-header">
                    <div>
                      <div className="algo-badges-row">
                        <span
                          className="algo-category-badge"
                          style={{
                            backgroundColor: `${meta.color}20`,
                            color: meta.color,
                            border: `1px solid ${meta.color}45`,
                          }}
                        >
                          <Icon size={13} />
                          {item.category}
                        </span>
                        <span className={`algo-level-badge algo-level-badge--${item.level}`}>
                          {item.level}
                        </span>
                      </div>
                      <h2 className="algo-card-title">{item.name}</h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleReviewed(item.id)}
                      className={`algo-review-btn ${isReviewed ? 'reviewed' : ''}`}
                      title={isReviewed ? 'Marked as reviewed' : 'Mark as reviewed'}
                    >
                      {isReviewed ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                      {isReviewed ? 'Reviewed' : 'Mark'}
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
                      className="algo-blur-cover"
                    >
                      Test yourself first — click to reveal definition, formula & pitfalls
                    </div>
                  ) : (
                    <>
                      <p className="algo-desc">{item.description}</p>
                      <div className="algo-mechanism">{item.mechanism}</div>
                    </>
                  )}
                </div>

                {!isHidden && (
                  <div className="algo-notes">
                    <div className="algo-note-row">
                      <Compass
                        size={15}
                        style={{ color: meta.color, flexShrink: 0, marginTop: 2 }}
                      />
                      <p>
                        <strong>When to use: </strong>
                        {item.whenToUse}
                      </p>
                    </div>
                    <div className="algo-note-row">
                      <AlertTriangle
                        size={15}
                        style={{ color: '#f59e0b', flexShrink: 0, marginTop: 2 }}
                      />
                      <p>
                        <strong>Watch out: </strong>
                        {item.pitfall}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

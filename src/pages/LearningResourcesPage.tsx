import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  ExternalLink,
  X,
  Star,
  Copy,
  Check,
  Shuffle,
  LayoutList,
  LayoutGrid,
} from 'lucide-react'
import {
  LEARNING_RESOURCES_LIST,
  type LearningCategory,
} from '../data/learningResourcesData'
import './AIToolsPage.css'

type SortMode = 'curated' | 'name' | 'category'
type ViewMode = 'list' | 'grid'

const SAVED_STORAGE_KEY = 'gui13go_learning_resources_saved_v1'

const CATEGORY_COLORS: Record<LearningCategory, string> = {
  'Coding & CS': '#10B981',
  'Cloud & Data': '#3B82F6',
  'Courses & MOOCs': '#8B5CF6',
  'Math, Science & History': '#06B6D4',
  Languages: '#F59E0B',
  'Music, Arts & Visuals': '#EC4899',
  'Skills & Reference': '#6366F1',
}

const ALL_CATEGORIES: LearningCategory[] = [
  'Coding & CS',
  'Cloud & Data',
  'Courses & MOOCs',
  'Math, Science & History',
  'Languages',
  'Music, Arts & Visuals',
  'Skills & Reference',
]

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function ResourceFavicon({ url, name }: { url: string; name: string }) {
  const [failed, setFailed] = useState(false)
  const domain = extractDomain(url)
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`

  return (
    <div className="aitools-favicon-wrap" aria-hidden="true">
      {failed ? (
        <span>{name.charAt(0).toUpperCase()}</span>
      ) : (
        <img
          src={faviconUrl}
          alt=""
          className="aitools-favicon"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}

export function LearningResourcesPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | LearningCategory>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [sortMode, setSortMode] = useState<SortMode>('curated')
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [savedOnly, setSavedOnly] = useState<boolean>(false)
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const [highlightedUrl, setHighlightedUrl] = useState<string | null>(null)
  const [savedUrls, setSavedUrls] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    document.title = 'Learning Resources | Gallery'
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedUrls))
    } catch {
      // Ignore storage errors
    }
  }, [savedUrls])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    LEARNING_RESOURCES_LIST.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1
    })
    return counts
  }, [])

  const savedCount = useMemo(
    () => LEARNING_RESOURCES_LIST.filter((r) => savedUrls[r.url]).length,
    [savedUrls]
  )

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const indexed = LEARNING_RESOURCES_LIST.map((item, index) => ({
      ...item,
      rank: index + 1,
    }))

    const filtered = indexed.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false
      if (savedOnly && !savedUrls[item.url]) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q)
      )
    })

    if (sortMode === 'name') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    }
    if (sortMode === 'category') {
      return [...filtered].sort(
        (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
      )
    }
    return filtered
  }, [selectedCategory, savedOnly, savedUrls, searchQuery, sortMode])

  const toggleSave = (url: string) => {
    setSavedUrls((prev) => ({ ...prev, [url]: !prev[url] }))
  }

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setTimeout(() => {
        setCopiedUrl((prev) => (prev === url ? null : prev))
      }, 1800)
    } catch {
      // Ignore clipboard errors
    }
  }

  const handleRandomResource = () => {
    const pool =
      filteredResources.length > 0
        ? filteredResources
        : LEARNING_RESOURCES_LIST.map((r, i) => ({ ...r, rank: i + 1 }))
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setHighlightedUrl(pick.url)
    const el = document.getElementById(`learn-rank-${pick.rank}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  return (
    <div className="aitools-page">
      <header className="gallery-header" style={{ marginBottom: '22px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery/">Gallery</Link>
          <span>/</span>
          <span>Learning Resources</span>
        </div>

        <div className="aitools-hero">
          <div className="aitools-hero-text">
            <h1 className="gallery-title">Learning Resources</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              A curated collection of {LEARNING_RESOURCES_LIST.length} free courses, interactive
              simulations, coding tracks, cheat sheets, and self-paced learning platforms.
            </p>
          </div>

          <div className="aitools-hero-actions">
            <button
              type="button"
              onClick={handleRandomResource}
              className="aitools-hero-btn aitools-hero-btn--primary"
            >
              <Shuffle size={15} />
              Pick Something to Learn
            </button>
          </div>
        </div>
      </header>

      {/* Search, Sort, View & Category Filters */}
      <section className="aitools-toolbar" aria-label="Filter learning resources">
        <div className="aitools-controls-row">
          <div className="aitools-search-wrap">
            <Search size={16} className="aitools-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, platforms, topics, or domains..."
              className="aitools-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="aitools-search-clear"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="aitools-sort-select"
            aria-label="Sort learning resources"
          >
            <option value="curated">Sort: Curated Order</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="category">Sort: Category</option>
          </select>

          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`aitools-saved-toggle ${savedOnly ? 'active' : ''}`}
          >
            <Star size={14} fill={savedOnly ? 'currentColor' : 'none'} />
            Saved ({savedCount})
          </button>

          <div className="aitools-view-switch" role="group" aria-label="Layout view">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`aitools-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              title="List view"
              aria-label="List view"
            >
              <LayoutList size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`aitools-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              title="Grid view"
              aria-label="Grid view"
            >
              <LayoutGrid size={15} />
            </button>
          </div>

          <div className="aitools-count">
            Showing <strong>{filteredResources.length}</strong> of {LEARNING_RESOURCES_LIST.length}
          </div>
        </div>

        <div className="gallery-nav-pills aitools-pills">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`gallery-pill aitools-pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
          >
            All ({LEARNING_RESOURCES_LIST.length})
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`gallery-pill aitools-pill-btn ${selectedCategory === cat ? 'active' : ''}`}
            >
              {cat} ({categoryCounts[cat] || 0})
            </button>
          ))}
        </div>
      </section>

      {/* Directory List / Grid */}
      {filteredResources.length === 0 ? (
        <div className="aitools-empty">
          <p>No learning resources matched your search or filter.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('All')
              setSavedOnly(false)
            }}
            className="aitools-reset-btn"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'aitools-grid' : 'aitools-list'}>
          {filteredResources.map((item) => {
            const color = CATEGORY_COLORS[item.category]
            const isSaved = !!savedUrls[item.url]
            const isCopied = copiedUrl === item.url
            const isHighlighted = highlightedUrl === item.url

            return (
              <article
                key={item.url}
                id={`learn-rank-${item.rank}`}
                className={`aitools-item ${isHighlighted ? 'aitools-item--highlighted' : ''}`}
              >
                <div className="aitools-row-left">
                  <div className="aitools-rank-col">
                    <ResourceFavicon url={item.url} name={item.name} />
                    <span className={`aitools-rank ${item.rank <= 10 ? 'aitools-rank--top' : ''}`}>
                      #{item.rank}
                    </span>
                  </div>

                  <div className="aitools-info">
                    <div className="aitools-name-line">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aitools-name-link"
                      >
                        {item.name}
                        <ExternalLink size={13} />
                      </a>
                      <span className="aitools-domain">{extractDomain(item.url)}</span>
                    </div>
                    <p className="aitools-desc">{item.description}</p>
                  </div>
                </div>

                <div className="aitools-row-right">
                  <div className="aitools-right-top">
                    <span
                      className="aitools-cat-badge"
                      style={{
                        backgroundColor: `${color}20`,
                        color,
                        border: `1px solid ${color}45`,
                      }}
                    >
                      {item.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item.url)}
                      className={`aitools-icon-btn ${isCopied ? 'aitools-icon-btn--copied' : ''}`}
                      title={isCopied ? 'Copied URL' : 'Copy link'}
                      aria-label={`Copy link for ${item.name}`}
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSave(item.url)}
                      className={`aitools-icon-btn ${isSaved ? 'aitools-icon-btn--starred' : ''}`}
                      title={isSaved ? 'Remove bookmark' : 'Bookmark resource'}
                      aria-label={`Bookmark ${item.name}`}
                    >
                      <Star size={13} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}


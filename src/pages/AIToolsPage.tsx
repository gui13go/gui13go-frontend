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
import { AI_TOOLS_LIST, type AIToolCategory } from '../data/aiToolsData'
import './AIToolsPage.css'

type SortMode = 'relevance' | 'newest' | 'oldest' | 'name'
type ViewMode = 'list' | 'grid'

const SAVED_STORAGE_KEY = 'gui13go_ai_tools_saved_v1'

const CATEGORY_COLORS: Record<AIToolCategory, string> = {
  'Chatbots & LLMs': '#8B5CF6',
  'Coding & Dev': '#10B981',
  'Image & Design': '#EC4899',
  'Audio, Video & 3D': '#F59E0B',
  'Research & Learning': '#3B82F6',
  'Productivity & Automation': '#06B6D4',
  'Cybersecurity & Agents': '#EF4444',
  'Google Labs & Experiments': '#6366F1',
}

const ALL_CATEGORIES: AIToolCategory[] = [
  'Chatbots & LLMs',
  'Coding & Dev',
  'Image & Design',
  'Audio, Video & 3D',
  'Research & Learning',
  'Productivity & Automation',
  'Cybersecurity & Agents',
  'Google Labs & Experiments',
]

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function ToolFavicon({ url, name }: { url: string; name: string }) {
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

export function AIToolsPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | AIToolCategory>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [sortMode, setSortMode] = useState<SortMode>('relevance')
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
    document.title = 'AI Tools | Gallery'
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
    AI_TOOLS_LIST.forEach((tool) => {
      counts[tool.category] = (counts[tool.category] || 0) + 1
    })
    return counts
  }, [])

  const savedCount = useMemo(
    () => AI_TOOLS_LIST.filter((t) => savedUrls[t.url]).length,
    [savedUrls]
  )

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const indexed = AI_TOOLS_LIST.map((tool, index) => ({
      ...tool,
      rank: index + 1,
    }))

    const filtered = indexed.filter((tool) => {
      if (selectedCategory !== 'All' && tool.category !== selectedCategory) return false
      if (savedOnly && !savedUrls[tool.url]) return false
      if (!q) return true
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        (tool.creator?.toLowerCase().includes(q) ?? false) ||
        tool.url.toLowerCase().includes(q) ||
        tool.created.includes(q)
      )
    })

    if (sortMode === 'newest') {
      return [...filtered].sort((a, b) => Number(b.created) - Number(a.created) || a.rank - b.rank)
    }
    if (sortMode === 'oldest') {
      return [...filtered].sort((a, b) => Number(a.created) - Number(b.created) || a.rank - b.rank)
    }
    if (sortMode === 'name') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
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

  const handleRandomTool = () => {
    const pool = filteredTools.length > 0 ? filteredTools : AI_TOOLS_LIST.map((t, i) => ({ ...t, rank: i + 1 }))
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setHighlightedUrl(pick.url)
    const el = document.getElementById(`tool-rank-${pick.rank}`)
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
          <span>AI Tools</span>
        </div>

        <div className="aitools-hero">
          <div className="aitools-hero-text">
            <h1 className="gallery-title">AI Tools Directory</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              A curated directory of {AI_TOOLS_LIST.length} AI websites, assistants, agents, and
              labs—ordered by relevance with launch years, favicons, and bookmarks.
            </p>
          </div>

          <div className="aitools-hero-actions">
            <button
              type="button"
              onClick={handleRandomTool}
              className="aitools-hero-btn aitools-hero-btn--primary"
            >
              <Shuffle size={15} />
              Surprise Me
            </button>
          </div>
        </div>
      </header>

      {/* Search, Sort, View & Category Filters */}
      <section className="aitools-toolbar" aria-label="Filter AI tools">
        <div className="aitools-controls-row">
          <div className="aitools-search-wrap">
            <Search size={16} className="aitools-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, description, creator, domain, or year..."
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
            aria-label="Sort AI tools"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="name">Sort: Name (A–Z)</option>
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
            Showing <strong>{filteredTools.length}</strong> of {AI_TOOLS_LIST.length}
          </div>
        </div>

        <div className="gallery-nav-pills aitools-pills">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`gallery-pill aitools-pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
          >
            All ({AI_TOOLS_LIST.length})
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
      {filteredTools.length === 0 ? (
        <div className="aitools-empty">
          <p>No AI tools matched your search or filter.</p>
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
          {filteredTools.map((tool) => {
            const color = CATEGORY_COLORS[tool.category]
            const isSaved = !!savedUrls[tool.url]
            const isCopied = copiedUrl === tool.url
            const isHighlighted = highlightedUrl === tool.url

            return (
              <article
                key={tool.url}
                id={`tool-rank-${tool.rank}`}
                className={`aitools-item ${isHighlighted ? 'aitools-item--highlighted' : ''}`}
              >
                <div className="aitools-row-left">
                  <div className="aitools-rank-col">
                    <ToolFavicon url={tool.url} name={tool.name} />
                    <span className={`aitools-rank ${tool.rank <= 10 ? 'aitools-rank--top' : ''}`}>
                      #{tool.rank}
                    </span>
                  </div>

                  <div className="aitools-info">
                    <div className="aitools-name-line">
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aitools-name-link"
                      >
                        {tool.name}
                        <ExternalLink size={13} />
                      </a>
                      <span className="aitools-domain">{extractDomain(tool.url)}</span>
                    </div>
                    <p className="aitools-desc">{tool.description}</p>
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
                      {tool.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(tool.url)}
                      className={`aitools-icon-btn ${isCopied ? 'aitools-icon-btn--copied' : ''}`}
                      title={isCopied ? 'Copied URL' : 'Copy link'}
                      aria-label={`Copy link for ${tool.name}`}
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSave(tool.url)}
                      className={`aitools-icon-btn ${isSaved ? 'aitools-icon-btn--starred' : ''}`}
                      title={isSaved ? 'Remove bookmark' : 'Bookmark tool'}
                      aria-label={`Bookmark ${tool.name}`}
                    >
                      <Star size={13} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="aitools-meta-line">
                    {tool.creator && <span>{tool.creator}</span>}
                    {tool.creator && <span>·</span>}
                    <span className="aitools-year">Est. {tool.created}</span>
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

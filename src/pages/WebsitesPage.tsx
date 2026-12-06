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
import { WEBSITES_LIST, type WebsiteCategory } from '../data/websitesData'
import './AIToolsPage.css'

type SortMode = 'curated' | 'name' | 'category'
type ViewMode = 'list' | 'grid'

const SAVED_STORAGE_KEY = 'gui13go_websites_saved_v1'

const CATEGORY_COLORS: Record<WebsiteCategory, string> = {
  'Learning & Reference': '#8B5CF6',
  'Utilities & Tools': '#F59E0B',
  'Design & Creative': '#EC4899',
  'Maps & Geography': '#10B981',
  'Security & Privacy': '#EF4444',
  'Media & Audio': '#06B6D4',
  'Fun & Discovery': '#3B82F6',
}

const ALL_CATEGORIES: WebsiteCategory[] = [
  'Learning & Reference',
  'Utilities & Tools',
  'Design & Creative',
  'Maps & Geography',
  'Security & Privacy',
  'Media & Audio',
  'Fun & Discovery',
]

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function SiteFavicon({ url, name }: { url: string; name: string }) {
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

export function WebsitesPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | WebsiteCategory>('All')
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
    document.title = 'Websites | Gallery'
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
    WEBSITES_LIST.forEach((site) => {
      counts[site.category] = (counts[site.category] || 0) + 1
    })
    return counts
  }, [])

  const savedCount = useMemo(
    () => WEBSITES_LIST.filter((s) => savedUrls[s.url]).length,
    [savedUrls]
  )

  const filteredSites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const indexed = WEBSITES_LIST.map((site, index) => ({
      ...site,
      rank: index + 1,
    }))

    const filtered = indexed.filter((site) => {
      if (selectedCategory !== 'All' && site.category !== selectedCategory) return false
      if (savedOnly && !savedUrls[site.url]) return false
      if (!q) return true
      return (
        site.name.toLowerCase().includes(q) ||
        site.description.toLowerCase().includes(q) ||
        site.category.toLowerCase().includes(q) ||
        site.url.toLowerCase().includes(q)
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

  const handleRandomSite = () => {
    const pool =
      filteredSites.length > 0
        ? filteredSites
        : WEBSITES_LIST.map((s, i) => ({ ...s, rank: i + 1 }))
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setHighlightedUrl(pick.url)
    const el = document.getElementById(`site-rank-${pick.rank}`)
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
          <span>Websites</span>
        </div>

        <div className="aitools-hero">
          <div className="aitools-hero-text">
            <h1 className="gallery-title">Digital Landmarks & Websites</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              A curated collection of {WEBSITES_LIST.length} essential reference sites, utilities,
              interactive maps, creative tools, and rabbit holes worth remembering.
            </p>
          </div>

          <div className="aitools-hero-actions">
            <button
              type="button"
              onClick={handleRandomSite}
              className="aitools-hero-btn aitools-hero-btn--primary"
            >
              <Shuffle size={15} />
              Surprise Me
            </button>
          </div>
        </div>
      </header>

      {/* Search, Sort, View & Category Filters */}
      <section className="aitools-toolbar" aria-label="Filter websites">
        <div className="aitools-controls-row">
          <div className="aitools-search-wrap">
            <Search size={16} className="aitools-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search websites by name, description, category, or domain..."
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
            aria-label="Sort websites"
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
            Showing <strong>{filteredSites.length}</strong> of {WEBSITES_LIST.length}
          </div>
        </div>

        <div className="gallery-nav-pills aitools-pills">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`gallery-pill aitools-pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
          >
            All ({WEBSITES_LIST.length})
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
      {filteredSites.length === 0 ? (
        <div className="aitools-empty">
          <p>No websites matched your search or filter.</p>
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
          {filteredSites.map((site) => {
            const color = CATEGORY_COLORS[site.category]
            const isSaved = !!savedUrls[site.url]
            const isCopied = copiedUrl === site.url
            const isHighlighted = highlightedUrl === site.url

            return (
              <article
                key={site.url}
                id={`site-rank-${site.rank}`}
                className={`aitools-item ${isHighlighted ? 'aitools-item--highlighted' : ''}`}
              >
                <div className="aitools-row-left">
                  <div className="aitools-rank-col">
                    <SiteFavicon url={site.url} name={site.name} />
                    <span className={`aitools-rank ${site.rank <= 10 ? 'aitools-rank--top' : ''}`}>
                      #{site.rank}
                    </span>
                  </div>

                  <div className="aitools-info">
                    <div className="aitools-name-line">
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aitools-name-link"
                      >
                        {site.name}
                        <ExternalLink size={13} />
                      </a>
                      <span className="aitools-domain">{extractDomain(site.url)}</span>
                    </div>
                    <p className="aitools-desc">{site.description}</p>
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
                      {site.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(site.url)}
                      className={`aitools-icon-btn ${isCopied ? 'aitools-icon-btn--copied' : ''}`}
                      title={isCopied ? 'Copied URL' : 'Copy link'}
                      aria-label={`Copy link for ${site.name}`}
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSave(site.url)}
                      className={`aitools-icon-btn ${isSaved ? 'aitools-icon-btn--starred' : ''}`}
                      title={isSaved ? 'Remove bookmark' : 'Bookmark website'}
                      aria-label={`Bookmark ${site.name}`}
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


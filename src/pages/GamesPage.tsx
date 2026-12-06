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
import { GAMES_LIST, type GameCategory } from '../data/gamesData'
import './AIToolsPage.css'

type SortMode = 'curated' | 'name' | 'category'
type ViewMode = 'list' | 'grid'

const SAVED_STORAGE_KEY = 'gui13go_games_saved_v1'

const CATEGORY_COLORS: Record<GameCategory, string> = {
  'Simulators & Driving': '#3B82F6',
  'Browser & Arcade': '#EC4899',
  'Party & Trivia': '#10B981',
  'Retro & ROMs': '#F59E0B',
  'Game Creation & Learning': '#8B5CF6',
}

const ALL_CATEGORIES: GameCategory[] = [
  'Simulators & Driving',
  'Browser & Arcade',
  'Party & Trivia',
  'Retro & ROMs',
  'Game Creation & Learning',
]

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function GameFavicon({ url, name }: { url: string; name: string }) {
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

export function GamesPage() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | GameCategory>('All')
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
    document.title = 'Games | Gallery'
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
    GAMES_LIST.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1
    })
    return counts
  }, [])

  const savedCount = useMemo(
    () => GAMES_LIST.filter((g) => savedUrls[g.url]).length,
    [savedUrls]
  )

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const indexed = GAMES_LIST.map((item, index) => ({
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

  const handleRandomGame = () => {
    const pool =
      filteredGames.length > 0
        ? filteredGames
        : GAMES_LIST.map((g, i) => ({ ...g, rank: i + 1 }))
    if (pool.length === 0) return
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setHighlightedUrl(pick.url)
    const el = document.getElementById(`game-rank-${pick.rank}`)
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
          <span>Games</span>
        </div>

        <div className="aitools-hero">
          <div className="aitools-hero-text">
            <h1 className="gallery-title">Browser Games & Simulators</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              A curated collection of {GAMES_LIST.length} browser games, flight and driving
              simulators, party platforms, retro archives, and game builders.
            </p>
          </div>

          <div className="aitools-hero-actions">
            <button
              type="button"
              onClick={handleRandomGame}
              className="aitools-hero-btn aitools-hero-btn--primary"
            >
              <Shuffle size={15} />
              Pick a Game
            </button>
          </div>
        </div>
      </header>

      {/* Search, Sort, View & Category Filters */}
      <section className="aitools-toolbar" aria-label="Filter games">
        <div className="aitools-controls-row">
          <div className="aitools-search-wrap">
            <Search size={16} className="aitools-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games, genres, simulators, or domains..."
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
            aria-label="Sort games"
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
            Showing <strong>{filteredGames.length}</strong> of {GAMES_LIST.length}
          </div>
        </div>

        <div className="gallery-nav-pills aitools-pills">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`gallery-pill aitools-pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
          >
            All ({GAMES_LIST.length})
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
      {filteredGames.length === 0 ? (
        <div className="aitools-empty">
          <p>No games matched your search or filter.</p>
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
          {filteredGames.map((game) => {
            const color = CATEGORY_COLORS[game.category]
            const isSaved = !!savedUrls[game.url]
            const isCopied = copiedUrl === game.url
            const isHighlighted = highlightedUrl === game.url

            return (
              <article
                key={game.url}
                id={`game-rank-${game.rank}`}
                className={`aitools-item ${isHighlighted ? 'aitools-item--highlighted' : ''}`}
              >
                <div className="aitools-row-left">
                  <div className="aitools-rank-col">
                    <GameFavicon url={game.url} name={game.name} />
                    <span className="aitools-rank aitools-rank--top">#{game.rank}</span>
                  </div>

                  <div className="aitools-info">
                    <div className="aitools-name-line">
                      <a
                        href={game.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aitools-name-link"
                      >
                        {game.name}
                        <ExternalLink size={13} />
                      </a>
                      <span className="aitools-domain">{extractDomain(game.url)}</span>
                    </div>
                    <p className="aitools-desc">{game.description}</p>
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
                      {game.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(game.url)}
                      className={`aitools-icon-btn ${isCopied ? 'aitools-icon-btn--copied' : ''}`}
                      title={isCopied ? 'Copied URL' : 'Copy link'}
                      aria-label={`Copy link for ${game.name}`}
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSave(game.url)}
                      className={`aitools-icon-btn ${isSaved ? 'aitools-icon-btn--starred' : ''}`}
                      title={isSaved ? 'Remove bookmark' : 'Bookmark game'}
                      aria-label={`Bookmark ${game.name}`}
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


import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Film, Server, Search, X } from 'lucide-react'
import { MEDIA_BASE_URL } from '../config/api'
import { VIDEOS_LIST, type VideoItem } from '../data/mediaGalleryData'
import './AIToolsPage.css'
import './MediaGallery.css'

function VideoCard({ video }: { video: VideoItem }) {
  const [failed, setFailed] = useState(false)
  const src = `${MEDIA_BASE_URL}${video.path}`

  return (
    <article className="media-video-card">
      <div className="media-video-frame">
        {failed ? (
          <div className="media-placeholder">
            <Film size={28} />
            <span>Awaiting backend media file</span>
            <code>{src}</code>
          </div>
        ) : (
          <video
            className="media-video-el"
            controls
            preload="metadata"
            src={src}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <div className="media-card-body">
        <h2 className="media-card-title">{video.title}</h2>
        <p className="media-card-desc">{video.description}</p>
        <div className="media-card-path">{video.path}</div>
      </div>
    </article>
  )
}

export function VideosPage() {
  const [category, setCategory] = useState<'All' | VideoItem['category']>('All')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    document.title = 'Videos | Gallery'
  }, [])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return VIDEOS_LIST.filter((v) => {
      if (category !== 'All' && v.category !== category) return false
      if (!q) return true
      return (
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.path.toLowerCase().includes(q)
      )
    })
  }, [category, searchQuery])

  return (
    <div className="media-page">
      <header className="gallery-header" style={{ marginBottom: '20px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery/">Gallery</Link>
          <span>/</span>
          <span>Videos</span>
        </div>
        <h1 className="gallery-title">Videos</h1>
        <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
          Personal animations, paper-cut experiments, and short clips served from your backend media
          server.
        </p>
      </header>

      <div className="media-backend-banner">
        <Server size={15} color="#38bdf8" />
        <span>
          Streaming from backend media host: <code>{MEDIA_BASE_URL}</code> (configurable via{' '}
          <code>VITE_MEDIA_BASE_URL</code>)
        </span>
      </div>

      <section className="aitools-toolbar" aria-label="Filter videos">
        <div className="aitools-controls-row">
          <div className="aitools-search-wrap">
            <Search size={16} className="aitools-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos..."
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
          <div className="aitools-count">
            Showing <strong>{filtered.length}</strong> of {VIDEOS_LIST.length}
          </div>
        </div>

        <div className="gallery-nav-pills aitools-pills">
          {(['All', 'Paper Animator', 'Animations'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`gallery-pill aitools-pill-btn ${category === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <div className="media-videos-grid">
        {filtered.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </div>
  )
}


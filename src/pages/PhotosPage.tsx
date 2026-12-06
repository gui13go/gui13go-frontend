import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Image as ImageIcon, Server, Search, X } from 'lucide-react'
import { MEDIA_BASE_URL } from '../config/api'
import { PHOTOS_LIST, type PhotoItem } from '../data/mediaGalleryData'
import './AIToolsPage.css'
import './MediaGallery.css'

function PhotoCard({ photo, onSelect }: { photo: PhotoItem; onSelect: () => void }) {
  const [failed, setFailed] = useState(false)
  const src = `${MEDIA_BASE_URL}${photo.path}`

  return (
    <button type="button" className="media-photo-card" onClick={onSelect}>
      <div className="media-photo-frame">
        {failed ? (
          <div className="media-placeholder">
            <ImageIcon size={26} />
            <span>Awaiting backend image</span>
            <code>{photo.path}</code>
          </div>
        ) : (
          <img
            src={src}
            alt={photo.title}
            className="media-photo-img"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <div className="media-photo-meta">
        <h2 className="media-photo-title">{photo.title}</h2>
        <div className="media-photo-sub">
          {photo.tag} · {photo.year}
        </div>
      </div>
    </button>
  )
}

export function PhotosPage() {
  const [category, setCategory] = useState<'All' | PhotoItem['category']>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null)

  useEffect(() => {
    document.title = 'Photos | Gallery'
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhoto(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return PHOTOS_LIST.filter((p) => {
      if (category !== 'All' && p.category !== category) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.year.includes(q) ||
        p.path.toLowerCase().includes(q)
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
          <span>Photos</span>
        </div>
        <h1 className="gallery-title">Photos</h1>
        <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
          Captured moments, AI-generated portraits, and multiverse edits served from your backend
          media server.
        </p>
      </header>

      <div className="media-backend-banner">
        <Server size={15} color="#38bdf8" />
        <span>
          Loading photos from backend media host: <code>{MEDIA_BASE_URL}</code> (configurable via{' '}
          <code>VITE_MEDIA_BASE_URL</code>)
        </span>
      </div>

      <section className="aitools-toolbar" aria-label="Filter photos">
        <div className="aitools-controls-row">
          <div className="aitools-search-wrap">
            <Search size={16} className="aitools-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search photos by title, tag, or year..."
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
            Showing <strong>{filtered.length}</strong> of {PHOTOS_LIST.length}
          </div>
        </div>

        <div className="gallery-nav-pills aitools-pills">
          {(['All', 'AI-generated', 'Captured Moment', 'Multiverse'] as const).map((cat) => (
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

      <div className="media-photos-grid">
        {filtered.map((photo) => (
          <PhotoCard key={photo.id} photo={photo} onSelect={() => setActivePhoto(photo)} />
        ))}
      </div>

      {activePhoto && (
        <div className="media-lightbox" onClick={() => setActivePhoto(null)}>
          <div className="media-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <div className="media-lightbox-top">
              <div>
                <strong>{activePhoto.title}</strong>{' '}
                <span style={{ color: '#94a3b8', fontSize: '0.84rem' }}>
                  — {activePhoto.tag} ({activePhoto.year})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="aitools-icon-btn"
                aria-label="Close preview"
              >
                <X size={15} />
              </button>
            </div>
            <img
              src={`${MEDIA_BASE_URL}${activePhoto.path}`}
              alt={activePhoto.title}
              className="media-lightbox-img"
            />
          </div>
        </div>
      )}
    </div>
  )
}


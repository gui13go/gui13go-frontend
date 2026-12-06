import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Music, Server, Search, X } from 'lucide-react'
import { MEDIA_BASE_URL } from '../config/api'
import { SONGS_LIST } from '../data/mediaGalleryData'
import './AIToolsPage.css'
import './MediaGallery.css'

export function MusicPage() {
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    document.title = 'Music | Gallery'
  }, [])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return SONGS_LIST
    return SONGS_LIST.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.path.toLowerCase().includes(q)
    )
  }, [searchQuery])

  return (
    <div className="media-page">
      <header className="gallery-header" style={{ marginBottom: '20px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/gallery/">Gallery</Link>
          <span>/</span>
          <span>Music</span>
        </div>
        <h1 className="gallery-title">Music</h1>
        <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
          A personal playlist of {SONGS_LIST.length} tracks and remixes streamed from your backend
          media server.
        </p>
      </header>

      <div className="media-backend-banner">
        <Server size={15} color="#38bdf8" />
        <span>
          Streaming audio from backend media host: <code>{MEDIA_BASE_URL}</code> (configurable via{' '}
          <code>VITE_MEDIA_BASE_URL</code>)
        </span>
      </div>

      <section className="aitools-toolbar" aria-label="Filter songs">
        <div className="aitools-controls-row" style={{ marginBottom: 0 }}>
          <div className="aitools-search-wrap">
            <Search size={16} className="aitools-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tracks or artists..."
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
            Showing <strong>{filtered.length}</strong> of {SONGS_LIST.length} tracks
          </div>
        </div>
      </section>

      <div className="media-music-list">
        {filtered.map((song, idx) => (
          <article key={song.id} className="media-song-row">
            <div className="media-song-info">
              <span className="media-song-num">{String(idx + 1).padStart(2, '0')}</span>
              <div className="aitools-favicon-wrap" aria-hidden="true">
                <Music size={16} color="#38bdf8" />
              </div>
              <div>
                <div className="media-song-title">{song.title}</div>
                <div className="media-song-artist">{song.artist}</div>
              </div>
            </div>

            <audio
              className="media-song-audio"
              controls
              preload="none"
              src={`${MEDIA_BASE_URL}${song.path}`}
            />
          </article>
        ))}
      </div>
    </div>
  )
}


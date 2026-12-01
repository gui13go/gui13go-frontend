import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ExternalLink,
  Server,
  ShieldCheck,
  Cpu,
  Activity,
  CheckCircle2,
  XCircle,
  Layers,
  Terminal,
  Copy,
  Check,
  Code2,
  ArrowRight,
} from 'lucide-react'
import { OPEN_WEBUI_URL, DEFAULT_MODEL } from '../config/api'
import { useBackendHealth } from '../hooks/useBackendHealth'
import { useSession } from '../lib/auth-client'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export const OpenWebUIPage: React.FC = () => {
  useDocumentMeta({
    title: 'Open WebUI | Self-Hosted AI Workspace',
    description:
      'Self-hosted multi-model AI workspace running on mss1 via Cloudflare Tunnel with local Ollama inference, RAG pipelines, and persistent chat history.',
  })

  const { isOnline, isOllamaConnected, health, isFetching } = useBackendHealth()
  const { data: session } = useSession()
  const [copied, setCopied] = useState(false)

  const models = health?.models?.filter(Boolean) ?? []
  const hostname = OPEN_WEBUI_URL.replace(/^https?:\/\//, '')

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(OPEN_WEBUI_URL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <main className="main owui-main">
      <style>{`
        .owui-main {
          max-width: 1080px !important;
          margin: 0 auto;
          padding: 24px 20px 72px;
        }
        .owui-hero {
          position: relative;
          overflow: hidden;
          background: var(--entry);
          border: 1px solid var(--theme-border);
          border-radius: 22px;
          padding: 36px;
          margin-bottom: 26px;
          box-shadow: 0 20px 48px rgba(0, 0, 0, 0.16);
        }
        .owui-hero::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #60a5fa 0%, #3b82f6 45%, #8b5cf6 100%);
        }
        .owui-hero-glow {
          position: absolute;
          top: -90px;
          right: -70px;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.16) 0%, rgba(139, 92, 246, 0.08) 45%, transparent 72%);
          pointer-events: none;
        }
        .owui-hero-grid {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: 1fr;
          gap: 32px;
          align-items: center;
        }
        @media (min-width: 860px) {
          .owui-hero-grid {
            grid-template-columns: 1.2fr 0.8fr;
          }
        }
        .owui-status-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-bottom: 18px;
        }
        .owui-live-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 600;
        }
        .owui-live-pill.online {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }
        .owui-live-pill.standby {
          background: var(--tertiary);
          color: var(--secondary);
          border: 1px solid var(--theme-border);
        }
        .owui-pulse-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 8px currentColor;
        }
        .owui-host-chip {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 11px;
          border-radius: 999px;
          font-family: var(--code-font);
          font-size: 0.76rem;
          color: var(--secondary);
          background: var(--tertiary);
          border: 1px solid var(--theme-border);
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .owui-host-chip:hover {
          color: var(--primary);
          border-color: rgba(96, 165, 250, 0.45);
        }
        .owui-hero-heading {
          font-size: clamp(1.6rem, 2.8vw, 2.05rem);
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.2;
          margin: 0 0 12px;
          color: var(--primary);
        }
        .owui-hero-desc {
          font-size: 0.98rem;
          line-height: 1.65;
          color: var(--secondary);
          margin: 0 0 26px;
          max-width: 560px;
        }
        .owui-cta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
        }
        .owui-launch-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 13px 26px;
          border-radius: 12px;
          font-size: 0.96rem;
          font-weight: 700;
          color: #fff !important;
          background: linear-gradient(135deg, #3b82f6 0%, #6366f1 55%, #8b5cf6 100%);
          box-shadow: 0 6px 22px rgba(59, 130, 246, 0.32);
          text-decoration: none !important;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .owui-launch-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(99, 102, 241, 0.45);
        }
        .owui-secondary-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 18px;
          border-radius: 12px;
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--primary);
          background: var(--tertiary);
          border: 1px solid var(--theme-border);
          text-decoration: none !important;
          transition: all 0.2s ease;
        }
        .owui-secondary-btn:hover {
          border-color: rgba(96, 165, 250, 0.45);
          transform: translateY(-2px);
        }
        /* Right Console / Topology Card */
        .owui-console {
          background: var(--theme);
          border: 1px solid var(--theme-border);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
        }
        .owui-console-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 16px;
          background: var(--tertiary);
          border-bottom: 1px solid var(--theme-border);
        }
        .owui-dots {
          display: flex;
          gap: 6px;
        }
        .owui-dots span {
          width: 9px;
          height: 9px;
          border-radius: 50%;
        }
        .owui-console-title {
          font-family: var(--code-font);
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--secondary);
          letter-spacing: 0.03em;
        }
        .owui-console-body {
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .owui-route-flow {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 10px 12px;
          border-radius: 10px;
          background: var(--entry);
          border: 1px solid var(--theme-border);
          font-family: var(--code-font);
          font-size: 0.75rem;
        }
        .owui-route-node {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .owui-route-node strong {
          color: var(--primary);
          font-size: 0.78rem;
        }
        .owui-route-node span {
          color: var(--secondary);
          font-size: 0.68rem;
        }
        .owui-spec-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.85rem;
          padding: 3px 2px;
        }
        .owui-spec-label {
          color: var(--secondary);
        }
        .owui-spec-val {
          font-family: var(--code-font);
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--primary);
        }
        /* Feature Grid */
        .owui-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 18px;
          margin-bottom: 24px;
        }
        .owui-card {
          background: var(--entry);
          border: 1px solid var(--theme-border);
          border-radius: 18px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
        }
        .owui-card:hover {
          transform: translateY(-3px);
          border-color: rgba(96, 165, 250, 0.38);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
        }
        .owui-icon-box {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
        }
        .owui-card h3 {
          font-size: 1.08rem;
          font-weight: 700;
          letter-spacing: -0.015em;
          margin: 0;
          color: var(--primary);
        }
        .owui-card p {
          font-size: 0.9rem;
          line-height: 1.6;
          color: var(--secondary);
          margin: 0;
        }
        /* Models Tray */
        .owui-models-card {
          background: var(--entry);
          border: 1px solid var(--theme-border);
          border-radius: 18px;
          padding: 20px 24px;
        }
        .owui-models-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
          font-size: 0.78rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--secondary);
        }
        .owui-models-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .owui-model-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--code-font);
          font-size: 0.8rem;
          padding: 6px 12px;
          border-radius: 9px;
          background: var(--tertiary);
          color: var(--primary);
          border: 1px solid var(--theme-border);
        }
      `}</style>

      {/* Page Header */}
      <header className="gallery-header" style={{ marginBottom: '26px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link> <span>/</span> <Link to="/tools/">Tools</Link> <span>/</span>{' '}
          <span>Open WebUI</span>
        </div>

        <h1 className="gallery-title">Open WebUI</h1>
        <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
          Private, multi-model AI workstation hosted on <code>mss1</code> via Cloudflare Tunnel—combining
          local Ollama inference, document RAG, and persistent chat sessions.
        </p>
      </header>

      {/* Hero Launch Card */}
      <section className="owui-hero">
        <div className="owui-hero-glow" />

        <div className="owui-hero-grid">
          {/* Left Column: Status + CTA */}
          <div>
            <div className="owui-status-row">
              <span className={`owui-live-pill ${isOnline ? 'online' : 'standby'}`}>
                {isOnline ? (
                  <span className="owui-pulse-dot" />
                ) : isFetching ? (
                  <Activity size={13} />
                ) : (
                  <XCircle size={13} />
                )}
                <span>
                  {isOnline
                    ? 'Inference Node Online'
                    : isFetching
                      ? 'Checking Node...'
                      : 'Node Standby'}
                </span>
              </span>

              <button
                type="button"
                onClick={handleCopyUrl}
                className="owui-host-chip"
                title="Copy Open WebUI URL"
              >
                <span>{hostname}</span>
                {copied ? <Check size={13} style={{ color: '#10b981' }} /> : <Copy size={12} />}
              </button>
            </div>

            <h2 className="owui-hero-heading">Launch Dedicated AI Console</h2>
            <p className="owui-hero-desc">
              Opens directly on <code>{hostname}</code> in a new tab with dedicated session authentication,
              real-time WebSocket token streaming, and full workspace history.
            </p>

            <div className="owui-cta-row">
              <a
                href={OPEN_WEBUI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="owui-launch-btn"
              >
                <span>Launch Open WebUI</span>
                <ExternalLink size={17} />
              </a>

              <Link to="/status/" className="owui-secondary-btn">
                <Activity size={16} style={{ color: 'var(--theme-accent)' }} />
                <span>Cluster Diagnostics</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Edge Topology Console */}
          <div className="owui-console">
            <div className="owui-console-bar">
              <div className="owui-dots">
                <span style={{ background: '#ef4444' }} />
                <span style={{ background: '#f59e0b' }} />
                <span style={{ background: '#10b981' }} />
              </div>
              <span className="owui-console-title">mss1</span>
            </div>

            <div className="owui-console-body">
              <div className="owui-route-flow">
                <div className="owui-route-node">
                  <strong>Cloudflare</strong>
                  <span>TLS 1.3 + WSS</span>
                </div>
                <ArrowRight size={14} style={{ color: 'var(--theme-accent)', flexShrink: 0 }} />
                <div className="owui-route-node">
                  <strong>mss1</strong>
                  <span>Open WebUI</span>
                </div>
                <ArrowRight size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                <div className="owui-route-node">
                  <strong>Ollama</strong>
                  <span>CPU Runtime</span>
                </div>
              </div>

              <div className="owui-spec-row">
                <span className="owui-spec-label">Ollama Daemon</span>
                <span
                  className="owui-spec-val"
                  style={{
                    color: isOllamaConnected ? '#10b981' : 'var(--secondary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  {isOllamaConnected && <CheckCircle2 size={13} />}
                  {isOllamaConnected ? 'Connected' : 'Standby'}
                </span>
              </div>

              <div className="owui-spec-row">
                <span className="owui-spec-label">Primary Model</span>
                <span className="owui-spec-val">{DEFAULT_MODEL}</span>
              </div>

              <div className="owui-spec-row">
                <span className="owui-spec-label">Installed Models</span>
                <span className="owui-spec-val">
                  {models.length > 0 ? `${models.length} models` : 'On-demand'}
                </span>
              </div>

              {session?.user && (
                <div
                  style={{
                    marginTop: '2px',
                    paddingTop: '10px',
                    borderTop: '1px solid var(--theme-border)',
                    fontSize: '0.78rem',
                    color: 'var(--secondary)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span>Portfolio Session</span>
                  <strong style={{ color: 'var(--primary)' }}>{session.user.email}</strong>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Capability Cards */}
      <section className="owui-grid">
        <article className="owui-card">
          <div
            className="owui-icon-box"
            style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#60a5fa' }}
          >
            <Cpu size={20} />
          </div>
          <h3>Multi-Model Arena</h3>
          <p>
            Query single models or run side-by-side parallel evaluations across local Ollama weights with
            custom system prompts and sampling controls.
          </p>
        </article>

        <article className="owui-card">
          <div
            className="owui-icon-box"
            style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#34d399' }}
          >
            <Layers size={20} />
          </div>
          <h3>Document RAG &amp; Memory</h3>
          <p>
            Index PDFs, markdown notes, and codebases into vector collections and reference them inline
            with <code>#</code> workspace tags.
          </p>
        </article>

        <article className="owui-card">
          <div
            className="owui-icon-box"
            style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#fbbf24' }}
          >
            <Code2 size={20} />
          </div>
          <h3>Artifacts &amp; Code Execution</h3>
          <p>
            Render interactive HTML/SVG previews, LaTeX equations, Mermaid diagrams, and execute sandboxed
            code snippets directly in chat.
          </p>
        </article>

        <article className="owui-card">
          <div
            className="owui-icon-box"
            style={{ background: 'rgba(168, 85, 247, 0.12)', color: '#c084fc' }}
          >
            <ShieldCheck size={20} />
          </div>
          <h3>Zero-Trust Tunnel</h3>
          <p>
            Exposed over an outbound-only Cloudflare Tunnel from <code>mss1</code> with isolated RBAC
            accounts and encrypted WebSocket transport.
          </p>
        </article>
      </section>

      {/* Active Models Tray (shown when node reports loaded models) */}
      {models.length > 0 && (
        <section className="owui-models-card">
          <div className="owui-models-header">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <Terminal size={14} style={{ color: 'var(--theme-accent)' }} />
              <span>Models Ready on mss1</span>
            </span>
            <span>{models.length} active</span>
          </div>

          <div className="owui-models-list">
            {models.map((modelName) => (
              <span key={modelName} className="owui-model-pill">
                <Server size={12} style={{ color: 'var(--theme-accent)' }} />
                {modelName}
              </span>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

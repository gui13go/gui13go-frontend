import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Check,
  CheckSquare,
  Clock,
  Copy,
  Eraser,
  GitMerge,
  Globe,
  Info,
  Share2,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import {
  type BestWindow,
  DAYS_COUNT,
  PARTICIPANT_PALETTE,
  type PollState,
  SLOTS_PER_DAY,
  TOTAL_SLOTS,
  createDefaultPoll,
  decodePollFromString,
  encodePollToHash,
  findBestWindows,
  formatDateHeader,
  formatDuration,
  formatRowTimeLabel,
  formatSlotTimeRange,
  formatSummaryText,
  generateId,
  getLocalTimeZone,
  getTimeZoneOptions,
  makeSlotIndex,
  mergePollParticipants,
  parseSlotIndex,
} from '../utils/whenAvailable'
import './WhenAvailablePage.css'

function getInitialPoll(): PollState {
  if (typeof window !== 'undefined') {
    const fromHash = decodePollFromString(window.location.hash)
    if (fromHash) return fromHash
    const fromSearch = decodePollFromString(window.location.search)
    if (fromSearch) return fromSearch
  }
  return createDefaultPoll()
}

function legacyCopyText(text: string): boolean {
  const prev = document.activeElement as HTMLElement | null
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.cssText = 'position:fixed;inset-block-start:0;opacity:0'
  document.body.append(ta)
  ta.select()
  try {
    return document.execCommand('copy')
  } finally {
    ta.remove()
    prev?.focus?.({ preventScroll: true })
  }
}

function getHeatStyle(count: number, total: number): React.CSSProperties {
  if (total === 0 || count === 0) return {}
  if (count === total && total >= 2) {
    return { backgroundColor: '#10b981', color: '#ffffff' }
  }
  const ratio = count / total
  const alpha = 0.16 + ratio * 0.64
  return {
    backgroundColor: `rgba(59, 130, 246, ${alpha.toFixed(2)})`,
    color: ratio >= 0.55 ? '#ffffff' : 'var(--primary)',
  }
}

export const WhenAvailablePage: React.FC = () => {
  useDocumentMeta({
    title: 'When Available | Group Meeting Time Finder',
    description:
      'Enter your name, paint your available hours across the next 7 days (00:00–24:00), and instantly see when everyone is free to meet.',
  })

  const uid = useId()
  const [poll, setPoll] = useState<PollState>(() => getInitialPoll())
  const [activeParticipantId, setActiveParticipantId] = useState<string | null>(() => {
    const initial = getInitialPoll()
    return initial.participants[0]?.id ?? null
  })
  const [nameInput, setNameInput] = useState('')
  const [viewTimeZone, setViewTimeZone] = useState<string>(() => getLocalTimeZone())

  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null)
  const [pinnedSlot, setPinnedSlot] = useState<number | null>(null)
  const [highlightedWindow, setHighlightedWindow] = useState<BestWindow | null>(null)

  const dragModeRef = useRef<'add' | 'remove' | null>(null)
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const mineScrollRef = useRef<HTMLDivElement | null>(null)
  const groupScrollRef = useRef<HTMLDivElement | null>(null)

  const [shareCopyState, setShareCopyState] = useState<{
    status: '' | 'copied' | 'failed'
    message: string
  }>({ status: '', message: '' })
  const [summaryCopyState, setSummaryCopyState] = useState<{
    status: '' | 'copied' | 'failed'
    message: string
  }>({ status: '', message: '' })
  const copyTimersRef = useRef<{ share?: number; summary?: number }>({})
  const lastCopyMsgRef = useRef('')

  const mergeDialogRef = useRef<HTMLDialogElement | null>(null)
  const [mergeInput, setMergeInput] = useState('')
  const [mergeFeedback, setMergeFeedback] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Sync poll -> URL hash
  const shareHash = useMemo(() => encodePollToHash(poll), [poll])
  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return ''
    return `${window.location.origin}${window.location.pathname}#${shareHash}`
  }, [shareHash])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const nextHash = `#${shareHash}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
  }, [shareHash])

  // Auto-scroll both 24h grids to ~08:00 on initial load so daytime hours are immediately visible
  useEffect(() => {
    const offsetPx = 16 * 27 // 16 half-hour slots (08:00) × ~27px row height
    if (mineScrollRef.current) mineScrollRef.current.scrollTop = offsetPx
    if (groupScrollRef.current) groupScrollRef.current.scrollTop = offsetPx
  }, [])

  // Stop drag on pointer release
  useEffect(() => {
    const stopDrag = () => {
      dragModeRef.current = null
    }
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
    return () => {
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
    }
  }, [])

  const { dates, participants } = poll

  const activeParticipant = useMemo(
    () => participants.find((p) => p.id === activeParticipantId) ?? null,
    [participants, activeParticipantId]
  )

  const activeSlotSet = useMemo(
    () => new Set<number>(activeParticipant?.slots ?? []),
    [activeParticipant]
  )

  const slotAvailabilityMap = useMemo(() => {
    const map = new Map<number, string[]>()
    for (const p of participants) {
      for (const s of p.slots) {
        const list = map.get(s)
        if (list) list.push(p.id)
        else map.set(s, [p.id])
      }
    }
    return map
  }, [participants])

  const participantById = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants]
  )

  const bestWindows = useMemo(() => findBestWindows(poll, 8), [poll])
  const timeZoneOptions = useMemo(
    () => getTimeZoneOptions([poll.timeZone, viewTimeZone]),
    [poll.timeZone, viewTimeZone]
  )

  const inspectedSlot = pinnedSlot ?? hoveredSlot

  const performCopy = useCallback(async (text: string, kind: 'share' | 'summary') => {
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      ok = legacyCopyText(text)
    }

    const setState = kind === 'share' ? setShareCopyState : setSummaryCopyState
    window.clearTimeout(copyTimersRef.current[kind])

    let msg = ok ? (kind === 'share' ? 'Link copied!' : 'Summary copied!') : 'Copy failed'
    if (msg === lastCopyMsgRef.current) msg += '\u00A0'
    lastCopyMsgRef.current = msg

    setState({ status: ok ? 'copied' : 'failed', message: msg })
    copyTimersRef.current[kind] = window.setTimeout(() => {
      setState({ status: '', message: '' })
    }, 2200)
  }, [])

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = nameInput.trim()
    if (!trimmed) {
      nameInputRef.current?.focus()
      return
    }

    const existing = participants.find(
      (p) => p.name.trim().toLowerCase() === trimmed.toLowerCase()
    )
    if (existing) {
      setActiveParticipantId(existing.id)
      setNameInput('')
      return
    }

    const created = {
      id: generateId('u'),
      name: trimmed.slice(0, 40),
      color: PARTICIPANT_PALETTE[participants.length % PARTICIPANT_PALETTE.length],
      slots: [] as number[],
    }
    setPoll((prev) => ({ ...prev, participants: [...prev.participants, created] }))
    setActiveParticipantId(created.id)
    setNameInput('')
  }

  const handleRemoveParticipant = (id: string) => {
    setPoll((prev) => ({
      ...prev,
      participants: prev.participants.filter((p) => p.id !== id),
    }))
    if (activeParticipantId === id) {
      const remaining = participants.filter((p) => p.id !== id)
      setActiveParticipantId(remaining[0]?.id ?? null)
    }
  }

  const applySlotChange = useCallback(
    (slotIdx: number, mode: 'add' | 'remove') => {
      if (!activeParticipantId) return
      setPoll((prev) => ({
        ...prev,
        participants: prev.participants.map((p) => {
          if (p.id !== activeParticipantId) return p
          const has = p.slots.includes(slotIdx)
          if (mode === 'add' && has) return p
          if (mode === 'remove' && !has) return p
          const nextSlots =
            mode === 'add'
              ? [...p.slots, slotIdx].sort((a, b) => a - b)
              : p.slots.filter((s) => s !== slotIdx)
          return { ...p, slots: nextSlots }
        }),
      }))
    },
    [activeParticipantId]
  )

  const handleCellPointerDown = (slotIdx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (!activeParticipantId) {
      nameInputRef.current?.focus()
      return
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.preventDefault()
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // Ignore if not captured
    }
    const mode: 'add' | 'remove' = activeSlotSet.has(slotIdx) ? 'remove' : 'add'
    dragModeRef.current = mode
    applySlotChange(slotIdx, mode)
  }

  const handleCellPointerEnter = (slotIdx: number) => {
    if (dragModeRef.current) applySlotChange(slotIdx, dragModeRef.current)
  }

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragModeRef.current || e.pointerType === 'mouse') return
    const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
    const rawIdx = target?.dataset?.mineSlot
    if (rawIdx !== undefined) {
      const idx = Number(rawIdx)
      if (!Number.isNaN(idx)) applySlotChange(idx, dragModeRef.current)
    }
  }

  const handleCellKeyDown = (slotIdx: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (!activeParticipantId) {
        nameInputRef.current?.focus()
        return
      }
      applySlotChange(slotIdx, activeSlotSet.has(slotIdx) ? 'remove' : 'add')
    }
  }

  const handleSelectAllMine = () => {
    if (!activeParticipantId) return
    const allSlots = Array.from({ length: TOTAL_SLOTS }, (_, i) => i)
    setPoll((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === activeParticipantId ? { ...p, slots: allSlots } : p
      ),
    }))
  }

  const handleClearMine = () => {
    if (!activeParticipantId) return
    setPoll((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === activeParticipantId ? { ...p, slots: [] } : p
      ),
    }))
  }

  const handleMergeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const lines = mergeInput
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (lines.length === 0) {
      setMergeFeedback({ type: 'error', text: 'Paste at least one shared poll link.' })
      return
    }

    let current = poll
    let totalAdded = 0
    let totalUpdated = 0
    let incompatible = 0
    let invalid = 0

    for (const line of lines) {
      const decoded = decodePollFromString(line)
      if (!decoded) {
        invalid++
        continue
      }
      const res = mergePollParticipants(current, decoded)
      if (res.incompatible) {
        incompatible++
        continue
      }
      current = res.merged
      totalAdded += res.addedCount
      totalUpdated += res.updatedCount
    }

    if (totalAdded === 0 && totalUpdated === 0) {
      setMergeFeedback({
        type: incompatible > 0 || invalid > 0 ? 'error' : 'success',
        text:
          incompatible > 0
            ? 'That link is for a different 7-day range and cannot be merged.'
            : invalid > 0
              ? 'Could not read a valid link. Paste the full URL including #p=...'
              : 'All responses from those links are already included.',
      })
      return
    }

    setPoll(current)
    if (!activeParticipantId && current.participants[0]) {
      setActiveParticipantId(current.participants[0].id)
    }
    setMergeFeedback({
      type: 'success',
      text: `Merged! Added ${totalAdded} and updated ${totalUpdated}.`,
    })
    setMergeInput('')
  }

  const inspectedDetails = useMemo(() => {
    if (inspectedSlot === null) return null
    const { colIdx, rowIdx } = parseSlotIndex(inspectedSlot)
    const col = formatDateHeader(dates[colIdx])
    const timeRange = formatSlotTimeRange(poll, colIdx, rowIdx, rowIdx + 1, viewTimeZone)
    const availSet = new Set(slotAvailabilityMap.get(inspectedSlot) ?? [])
    return {
      col,
      timeRange,
      available: participants.filter((p) => availSet.has(p.id)),
      unavailable: participants.filter((p) => !availSet.has(p.id)),
    }
  }, [inspectedSlot, dates, poll, viewTimeZone, slotAvailabilityMap, participants])

  return (
    <main className="main wa-main">
      <header className="gallery-header" style={{ marginBottom: '20px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link> <span>/</span> <Link to="/tools/">Tools</Link> <span>/</span>{' '}
          <span>When Available</span>
        </div>
        <h1 className="gallery-title">When Available</h1>
        <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
          Enter your name, paint your free hours across the next 7 days (00:00–24:00), and share the
          link so everyone can find the best time to meet.
        </p>

        <div className="wa-header-bar">
          <div className="wa-action-group">
            <span className="wa-copy-wrap" data-status={shareCopyState.status}>
              <button
                type="button"
                className="wa-btn wa-btn-primary"
                onClick={() => performCopy(shareUrl, 'share')}
              >
                {shareCopyState.status === 'copied' ? <Check size={15} /> : <Share2 size={15} />}
                <span>Copy Share Link</span>
              </button>
              <span className="wa-copy-tip" role="status">
                {shareCopyState.message}
              </span>
            </span>

            <button
              type="button"
              className="wa-btn"
              onClick={() => {
                setMergeFeedback(null)
                setMergeInput('')
                mergeDialogRef.current?.showModal()
              }}
            >
              <GitMerge size={15} />
              <span>Merge Links</span>
            </button>
          </div>

          <div className="wa-tz-box">
            <label htmlFor={`${uid}-tz`}>
              <Globe size={14} />
              <span>Time zone</span>
            </label>
            <select
              id={`${uid}-tz`}
              className="wa-select"
              value={viewTimeZone}
              onChange={(e) => setViewTimeZone(e.target.value)}
            >
              {timeZoneOptions.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Name & Participants */}
      <section className="wa-card" aria-label="Your name and participants">
        <div className="wa-identity-row">
          <form className="wa-join-form" onSubmit={handleJoinSubmit}>
            <label htmlFor={`${uid}-name`} className="visually-hidden">
              Your name
            </label>
            <input
              ref={nameInputRef}
              id={`${uid}-name`}
              name="participantName"
              type="text"
              className="wa-input"
              placeholder="Your name..."
              autoComplete="name"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault()
              }}
            />
            <button type="submit" className="wa-btn wa-btn-primary">
              <UserPlus size={15} />
              <span>Join</span>
            </button>
          </form>
        </div>

        {participants.length > 0 && (
          <div className="wa-participants-list">
            {participants.map((p) => (
              <span
                key={p.id}
                className={`wa-participant-chip ${p.id === activeParticipantId ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className="wa-participant-select-btn"
                  onClick={() => setActiveParticipantId(p.id)}
                >
                  <span className="wa-color-dot" style={{ backgroundColor: p.color }} />
                  <span>{p.name}</span>
                </button>
                <button
                  type="button"
                  className="wa-chip-remove"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => handleRemoveParticipant(p.id)}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* ROW 1: Your Availability */}
      <section className="wa-card" aria-label="Your availability">
        <div className="wa-card-header">
          <div>
            <h2 className="wa-card-title">
              <Calendar size={17} style={{ color: '#10b981' }} />
              <span>
                {activeParticipant ? `${activeParticipant.name}'s Availability` : 'Your Availability'}
              </span>
            </h2>
            <p className="wa-card-subtitle">
              Click or drag across 30-min slots (00:00–24:00) for the next 7 days.
            </p>
          </div>
          {activeParticipant && (
            <div className="wa-action-group">
              <button type="button" className="wa-btn wa-btn-sm" onClick={handleSelectAllMine}>
                <CheckSquare size={13} />
                <span>Select All</span>
              </button>
              <button type="button" className="wa-btn wa-btn-sm" onClick={handleClearMine}>
                <Eraser size={13} />
                <span>Clear Mine</span>
              </button>
            </div>
          )}
        </div>

        {!activeParticipant && (
          <div className="wa-nudge">
            <Info size={15} style={{ color: 'var(--theme-accent)', flexShrink: 0 }} />
            <span>
              Enter your name above and click <strong>Join</strong> to paint your available hours.
            </span>
          </div>
        )}

        <div className="wa-grid-scroll" ref={mineScrollRef}>
          <div
            className="wa-grid-table"
            role="grid"
            aria-label="Paint your available hours"
            onPointerMove={handleGridPointerMove}
          >
            <div className="wa-grid-corner">Time</div>
            {dates.map((iso) => {
              const hdr = formatDateHeader(iso)
              return (
                <div key={iso} className="wa-col-header" role="columnheader">
                  <span className="wa-col-primary">{hdr.primary}</span>
                  <span className="wa-col-secondary">{hdr.secondary}</span>
                </div>
              )
            })}

            {Array.from({ length: SLOTS_PER_DAY }, (_, rowIdx) => {
              const isHalfHour = rowIdx % 2 === 1
              const timeLabel = formatRowTimeLabel(poll, rowIdx, viewTimeZone)
              return (
                <React.Fragment key={rowIdx}>
                  <div
                    className={`wa-row-label ${isHalfHour ? 'half-hour' : ''}`}
                    role="rowheader"
                  >
                    {timeLabel}
                  </div>
                  {Array.from({ length: DAYS_COUNT }, (_, colIdx) => {
                    const slotIdx = makeSlotIndex(colIdx, rowIdx)
                    const isSelected = activeSlotSet.has(slotIdx)
                    const hdr = formatDateHeader(dates[colIdx])
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        role="gridcell"
                        data-mine-slot={slotIdx}
                        aria-pressed={isSelected}
                        aria-label={`${hdr.full} ${timeLabel}, ${isSelected ? 'available' : 'unavailable'}`}
                        className={`wa-cell ${isSelected ? 'mine-selected' : ''} ${
                          !activeParticipant ? 'mine-disabled' : ''
                        } ${!isHalfHour ? 'hour-start' : ''}`}
                        onPointerDown={(e) => handleCellPointerDown(slotIdx, e)}
                        onPointerEnter={() => handleCellPointerEnter(slotIdx)}
                        onKeyDown={(e) => handleCellKeyDown(slotIdx, e)}
                      >
                        {isSelected ? '✓' : ''}
                      </button>
                    )
                  })}
                </React.Fragment>
              )
            })}
          </div>
        </div>
      </section>

      {/* ROW 2: Group Availability */}
      <section className="wa-card" aria-label="Group availability">
        <div className="wa-card-header">
          <div>
            <h2 className="wa-card-title">
              <Users size={17} style={{ color: 'var(--theme-accent)' }} />
              <span>Group Availability ({participants.length})</span>
            </h2>
            <p className="wa-card-subtitle">
              Hover or click any slot to see who is available. Green means everyone is free.
            </p>
          </div>
        </div>

        <div className="wa-grid-scroll" ref={groupScrollRef}>
          <div
            className="wa-grid-table"
            role="grid"
            aria-label="Group availability heatmap"
            onMouseLeave={() => setHoveredSlot(null)}
          >
            <div className="wa-grid-corner">Time</div>
            {dates.map((iso) => {
              const hdr = formatDateHeader(iso)
              return (
                <div key={iso} className="wa-col-header" role="columnheader">
                  <span className="wa-col-primary">{hdr.primary}</span>
                  <span className="wa-col-secondary">{hdr.secondary}</span>
                </div>
              )
            })}

            {Array.from({ length: SLOTS_PER_DAY }, (_, rowIdx) => {
              const isHalfHour = rowIdx % 2 === 1
              const timeLabel = formatRowTimeLabel(poll, rowIdx, viewTimeZone)
              return (
                <React.Fragment key={rowIdx}>
                  <div
                    className={`wa-row-label ${isHalfHour ? 'half-hour' : ''}`}
                    role="rowheader"
                  >
                    {timeLabel}
                  </div>
                  {Array.from({ length: DAYS_COUNT }, (_, colIdx) => {
                    const slotIdx = makeSlotIndex(colIdx, rowIdx)
                    const count = (slotAvailabilityMap.get(slotIdx) ?? []).length
                    const total = participants.length
                    const isEveryone = total >= 2 && count === total
                    const isInspected = inspectedSlot === slotIdx
                    const isWindowHighlighted =
                      highlightedWindow !== null &&
                      highlightedWindow.colIdx === colIdx &&
                      rowIdx >= highlightedWindow.startRow &&
                      rowIdx < highlightedWindow.endRow
                    const hdr = formatDateHeader(dates[colIdx])

                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        role="gridcell"
                        aria-label={`${hdr.full} ${timeLabel}: ${count} of ${total} available`}
                        className={`wa-cell heat-cell ${isEveryone ? 'everyone' : ''} ${
                          isInspected ? 'inspected' : ''
                        } ${isWindowHighlighted ? 'window-highlight' : ''} ${
                          !isHalfHour ? 'hour-start' : ''
                        }`}
                        style={getHeatStyle(count, total)}
                        onMouseEnter={() => setHoveredSlot(slotIdx)}
                        onFocus={() => setHoveredSlot(slotIdx)}
                        onClick={() =>
                          setPinnedSlot((prev) => (prev === slotIdx ? null : slotIdx))
                        }
                      >
                        {count > 0 ? `${count}/${total}` : ''}
                      </button>
                    )
                  })}
                </React.Fragment>
              )
            })}
          </div>
        </div>

        <div className="wa-legend">
          <span className="wa-legend-scale">
            <span>0</span>
            <span className="wa-legend-swatch" style={{ background: 'var(--entry)' }} />
            <span className="wa-legend-swatch" style={{ background: 'rgba(59, 130, 246, 0.3)' }} />
            <span
              className="wa-legend-swatch"
              style={{ background: 'rgba(59, 130, 246, 0.65)' }}
            />
            <span className="wa-legend-swatch" style={{ background: '#10b981' }} />
            <span>Everyone ({participants.length})</span>
          </span>
          {pinnedSlot !== null && (
            <button
              type="button"
              className="wa-btn wa-btn-sm wa-btn-ghost"
              onClick={() => setPinnedSlot(null)}
            >
              Unpin slot
            </button>
          )}
        </div>

        <div className="wa-inspector" aria-live="polite">
          {inspectedDetails ? (
            <>
              <div className="wa-inspector-head">
                <span className="wa-inspector-time">
                  {inspectedDetails.col.full} · {inspectedDetails.timeRange}
                </span>
                <span
                  className={`wa-inspector-badge ${
                    participants.length >= 2 &&
                    inspectedDetails.available.length === participants.length
                      ? 'everyone'
                      : ''
                  }`}
                >
                  {inspectedDetails.available.length} / {participants.length} available
                </span>
              </div>
              <div className="wa-inspector-groups">
                <div className="wa-inspector-col">
                  <h4>Available ({inspectedDetails.available.length})</h4>
                  <div className="wa-mini-pills">
                    {inspectedDetails.available.length === 0 ? (
                      <span style={{ fontSize: '0.78rem', color: 'var(--secondary)' }}>None</span>
                    ) : (
                      inspectedDetails.available.map((p) => (
                        <span key={p.id} className="wa-mini-pill">
                          <span className="wa-color-dot" style={{ backgroundColor: p.color }} />
                          <span>{p.name}</span>
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div className="wa-inspector-col">
                  <h4>Unavailable ({inspectedDetails.unavailable.length})</h4>
                  <div className="wa-mini-pills">
                    {inspectedDetails.unavailable.length === 0 ? (
                      <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>
                        Everyone can make it!
                      </span>
                    ) : (
                      inspectedDetails.unavailable.map((p) => (
                        <span key={p.id} className="wa-mini-pill muted">
                          <span className="wa-color-dot" style={{ backgroundColor: p.color }} />
                          <span>{p.name}</span>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <span style={{ color: 'var(--secondary)', fontSize: '0.84rem' }}>
              Hover or click any slot in Group Availability to see who is free.
            </span>
          )}
        </div>
      </section>

      {/* Best Times Summary */}
      <section className="wa-card" aria-label="Best times to meet">
        <div className="wa-card-header">
          <h2 className="wa-card-title">
            <Sparkles size={17} style={{ color: '#10b981' }} />
            <span>Best Times to Meet</span>
          </h2>
          <span className="wa-copy-wrap" data-status={summaryCopyState.status}>
            <button
              type="button"
              className="wa-btn wa-btn-sm"
              onClick={() =>
                performCopy(formatSummaryText(poll, bestWindows, viewTimeZone, shareUrl), 'summary')
              }
            >
              {summaryCopyState.status === 'copied' ? <Check size={14} /> : <Copy size={14} />}
              <span>Copy Summary</span>
            </button>
            <span className="wa-copy-tip" role="status">
              {summaryCopyState.message}
            </span>
          </span>
        </div>

        {bestWindows.length === 0 ? (
          <div className="wa-empty">
            Add your name and paint your available hours to see the best times to meet.
          </div>
        ) : (
          <div className="wa-best-list">
            {bestWindows.map((w, idx) => {
              const col = formatDateHeader(dates[w.colIdx])
              const timeRange = formatSlotTimeRange(poll, w.colIdx, w.startRow, w.endRow, viewTimeZone)
              return (
                <article
                  key={`${w.colIdx}-${w.startRow}-${w.endRow}`}
                  className={`wa-best-item ${w.isEveryone && participants.length >= 2 ? 'everyone' : ''}`}
                  onMouseEnter={() => setHighlightedWindow(w)}
                  onMouseLeave={() => setHighlightedWindow(null)}
                >
                  <div className="wa-best-top">
                    <div>
                      <h3 className="wa-best-day">{col.full}</h3>
                      <div className="wa-best-time">
                        <Clock size={12} style={{ display: 'inline', marginInlineEnd: '4px' }} />
                        {timeRange} ({formatDuration(w.durationMinutes)})
                      </div>
                    </div>
                    <span className="wa-best-rank">
                      {w.isEveryone && participants.length >= 2
                        ? 'Everyone!'
                        : `#${idx + 1} · ${w.availableIds.length}/${participants.length}`}
                    </span>
                  </div>

                  <div className="wa-mini-pills">
                    {w.availableIds.map((id) => {
                      const p = participantById.get(id)
                      if (!p) return null
                      return (
                        <span key={id} className="wa-mini-pill">
                          <span className="wa-color-dot" style={{ backgroundColor: p.color }} />
                          <span>{p.name}</span>
                        </span>
                      )
                    })}
                    {w.unavailableIds.map((id) => {
                      const p = participantById.get(id)
                      if (!p) return null
                      return (
                        <span key={id} className="wa-mini-pill muted">
                          <span>{p.name}</span>
                        </span>
                      )
                    })}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Merge Links Dialog */}
      <dialog
        ref={mergeDialogRef}
        className="wa-dialog"
        aria-labelledby={`${uid}-merge-title`}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClick={(e) => {
          if (e.target === mergeDialogRef.current) mergeDialogRef.current.close()
        }}
      >
        <form className="wa-dialog-inner" onSubmit={handleMergeSubmit}>
          <div className="wa-dialog-header">
            <h3 id={`${uid}-merge-title`}>
              <GitMerge size={17} style={{ color: 'var(--theme-accent)' }} />
              <span>Merge Shared Links</span>
            </h3>
            <button
              type="button"
              className="wa-btn wa-btn-sm wa-btn-ghost"
              aria-label="Close"
              onClick={() => mergeDialogRef.current?.close()}
            >
              <X size={16} />
            </button>
          </div>
          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--secondary)' }}>
            Paste one or more shared links (one per line) to combine everyone&apos;s hours into this
            grid.
          </p>
          <textarea
            className="wa-textarea"
            aria-label="Shared poll URLs"
            placeholder="https://guilhermeviegas.dev/tools/when-available/#p=..."
            value={mergeInput}
            onChange={(e) => setMergeInput(e.target.value)}
          />
          {mergeFeedback && (
            <div className={`wa-alert ${mergeFeedback.type === 'error' ? 'error' : ''}`} role="status">
              {mergeFeedback.text}
            </div>
          )}
          <div className="wa-dialog-actions">
            <button
              type="button"
              className="wa-btn"
              onClick={() => mergeDialogRef.current?.close()}
            >
              Close
            </button>
            <button type="submit" className="wa-btn wa-btn-primary">
              Merge
            </button>
          </div>
        </form>
      </dialog>
    </main>
  )
}

export default WhenAvailablePage

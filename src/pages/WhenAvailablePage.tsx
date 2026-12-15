import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Check,
  CheckSquare,
  Clock,
  Copy,
  Download,
  Eraser,
  GitMerge,
  Globe,
  Info,
  Plus,
  RotateCcw,
  Settings2,
  Share2,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import {
  type BestWindow,
  PARTICIPANT_PALETTE,
  type PollMode,
  type PollState,
  type SlotStep,
  WEEKDAY_LABELS,
  createDefaultPoll,
  createSamplePoll,
  decodePollFromString,
  encodePollToHash,
  findBestWindows,
  formatColumnHeader,
  formatDuration,
  formatRowTimeLabel,
  formatSlotTimeRange,
  formatSummaryText,
  generateICS,
  generateId,
  getColumnCount,
  getLocalTimeZone,
  getSlotsPerDay,
  getTimeZoneOptions,
  getTotalSlots,
  makeSlotIndex,
  mergePollParticipants,
  parseSlotIndex,
  toISODate,
} from '../utils/whenAvailable'
import './WhenAvailablePage.css'

const STORAGE_KEY = 'gui13go_when_available_recent_v1'

interface SavedPollEntry {
  id: string
  title: string
  updatedAt: number
  hash: string
  participantCount: number
}

function loadRecentPolls(): SavedPollEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.slice(0, 8) : []
  } catch {
    return []
  }
}

function saveRecentPoll(poll: PollState, hash: string): SavedPollEntry[] {
  try {
    const existing = loadRecentPolls().filter((item) => item.id !== poll.config.id)
    const entry: SavedPollEntry = {
      id: poll.config.id,
      title: poll.config.title || 'Untitled Meeting',
      updatedAt: poll.updatedAt,
      hash,
      participantCount: poll.participants.length,
    }
    const next = [entry, ...existing].slice(0, 8)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    return next
  } catch {
    return []
  }
}

function getInitialPoll(): PollState {
  if (typeof window !== 'undefined') {
    const fromHash = decodePollFromString(window.location.hash)
    if (fromHash) return fromHash
    const fromSearch = decodePollFromString(window.location.search)
    if (fromSearch) return fromSearch

    const recent = loadRecentPolls()
    if (recent.length > 0) {
      const restored = decodePollFromString(recent[0].hash)
      if (restored) return restored
    }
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
  const ratio = count / total
  if (count === total && total >= 2) {
    return {
      backgroundColor: '#10b981',
      color: '#ffffff',
    }
  }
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
      'Find the best time for you, your students, and your colleagues to meet. Paint your availability, compare real-time overlaps, and share via link with zero sign-up.',
  })

  const uid = useId()
  const [poll, setPoll] = useState<PollState>(() => getInitialPoll())
  const [storedRecentPolls, setStoredRecentPolls] = useState<SavedPollEntry[]>(() =>
    typeof window !== 'undefined' ? loadRecentPolls() : []
  )
  const [activeParticipantId, setActiveParticipantId] = useState<string | null>(() => {
    const initial = getInitialPoll()
    return initial.participants[0]?.id ?? null
  })
  const [nameInput, setNameInput] = useState('')
  const [viewTimeZone, setViewTimeZone] = useState<string>(() => getLocalTimeZone())
  const [showSetup, setShowSetup] = useState(false)
  const [newDateInput, setNewDateInput] = useState(() => toISODate(new Date()))
  const [minDuration, setMinDuration] = useState<number>(60)
  const [mobileTab, setMobileTab] = useState<'mine' | 'group'>('mine')

  // Slot inspection & window hover highlight
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null)
  const [pinnedSlot, setPinnedSlot] = useState<number | null>(null)
  const [highlightedWindow, setHighlightedWindow] = useState<BestWindow | null>(null)

  // Drag painting state
  const dragModeRef = useRef<'add' | 'remove' | null>(null)
  const nameInputRef = useRef<HTMLInputElement | null>(null)

  // Copy feedback states (with VoiceOver repeat-announcement disambiguation)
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

  // Merge dialog state
  const mergeDialogRef = useRef<HTMLDialogElement | null>(null)
  const [mergeInput, setMergeInput] = useState('')
  const [mergeFeedback, setMergeFeedback] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Sync poll -> URL hash & localStorage
  const shareHash = useMemo(() => encodePollToHash(poll), [poll])
  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return ''
    return `${window.location.origin}${window.location.pathname}#${shareHash}`
  }, [shareHash])

  const recentPolls = useMemo<SavedPollEntry[]>(() => {
    const currentEntry: SavedPollEntry = {
      id: poll.config.id,
      title: poll.config.title || 'Untitled Meeting',
      updatedAt: poll.updatedAt,
      hash: shareHash,
      participantCount: poll.participants.length,
    }
    return [currentEntry, ...storedRecentPolls.filter((item) => item.id !== poll.config.id)].slice(
      0,
      8
    )
  }, [poll, shareHash, storedRecentPolls])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const nextHash = `#${shareHash}`
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
    saveRecentPoll(poll, shareHash)
  }, [poll, shareHash])

  // Stop drag painting on pointerup / pointercancel anywhere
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

  // Derived grid metrics
  const { config, participants } = poll
  const colCount = getColumnCount(config)
  const slotsPerDay = getSlotsPerDay(config)
  const totalSlots = getTotalSlots(config)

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

  const bestWindows = useMemo(
    () => findBestWindows(poll, minDuration, 10),
    [poll, minDuration]
  )

  const timeZoneOptions = useMemo(
    () => getTimeZoneOptions([config.timeZone, viewTimeZone]),
    [config.timeZone, viewTimeZone]
  )

  const inspectedSlot = pinnedSlot ?? hoveredSlot

  // Clipboard helper with accessible live-region feedback
  const performCopy = useCallback(
    async (text: string, kind: 'share' | 'summary') => {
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
      if (msg === lastCopyMsgRef.current) {
        msg += '\u00A0'
      }
      lastCopyMsgRef.current = msg

      setState({ status: ok ? 'copied' : 'failed', message: msg })
      copyTimersRef.current[kind] = window.setTimeout(() => {
        setState({ status: '', message: '' })
      }, 2200)
    },
    []
  )

  // Participant management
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

    const newParticipant = {
      id: generateId('u'),
      name: trimmed.slice(0, 40),
      color: PARTICIPANT_PALETTE[participants.length % PARTICIPANT_PALETTE.length],
      slots: [] as number[],
    }
    setPoll((prev) => ({
      ...prev,
      participants: [...prev.participants, newParticipant],
      updatedAt: Date.now(),
    }))
    setActiveParticipantId(newParticipant.id)
    setNameInput('')
  }

  const handleToggleRequired = (id: string) => {
    setPoll((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === id ? { ...p, required: !p.required } : p
      ),
      updatedAt: Date.now(),
    }))
  }

  const handleRemoveParticipant = (id: string) => {
    setPoll((prev) => {
      const next = prev.participants.filter((p) => p.id !== id)
      return {
        ...prev,
        participants: next,
        updatedAt: Date.now(),
      }
    })
    if (activeParticipantId === id) {
      const remaining = participants.filter((p) => p.id !== id)
      setActiveParticipantId(remaining[0]?.id ?? null)
    }
  }

  // Slot painting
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
        updatedAt: Date.now(),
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
    // Release implicit touch capture so pointermove + elementFromPoint can track smoothly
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
    if (dragModeRef.current) {
      applySlotChange(slotIdx, dragModeRef.current)
    }
  }

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragModeRef.current || e.pointerType === 'mouse') return
    const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null
    const rawIdx = target?.dataset?.mineSlot
    if (rawIdx !== undefined) {
      const idx = Number(rawIdx)
      if (!Number.isNaN(idx)) {
        applySlotChange(idx, dragModeRef.current)
      }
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

  const handleBulkSlots = (action: 'all' | 'clear' | 'invert') => {
    if (!activeParticipantId) return
    setPoll((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => {
        if (p.id !== activeParticipantId) return p
        if (action === 'clear') return { ...p, slots: [] }
        if (action === 'all') {
          return { ...p, slots: Array.from({ length: totalSlots }, (_, i) => i) }
        }
        const current = new Set(p.slots)
        const inverted: number[] = []
        for (let i = 0; i < totalSlots; i++) {
          if (!current.has(i)) inverted.push(i)
        }
        return { ...p, slots: inverted }
      }),
      updatedAt: Date.now(),
    }))
  }

  // Poll config updates (resets slot indices only when grid dimensions change)
  const updateConfig = (updater: (prev: PollState['config']) => PollState['config'], resetSlots = false) => {
    setPoll((prev) => ({
      ...prev,
      config: updater(prev.config),
      participants: resetSlots
        ? prev.participants.map((p) => ({ ...p, slots: [] }))
        : prev.participants,
      updatedAt: Date.now(),
    }))
    if (resetSlots) {
      setPinnedSlot(null)
      setHoveredSlot(null)
    }
  }

  const handleAddDate = () => {
    if (!newDateInput) return
    if (config.dates.includes(newDateInput) || config.dates.length >= 14) return
    updateConfig(
      (c) => ({
        ...c,
        dates: [...c.dates, newDateInput].sort(),
      }),
      true
    )
  }

  const handleRemoveDate = (iso: string) => {
    if (config.dates.length <= 1) return
    updateConfig(
      (c) => ({
        ...c,
        dates: c.dates.filter((d) => d !== iso),
      }),
      true
    )
  }

  const handleToggleWeekday = (dayIdx: number) => {
    const exists = config.weekdays.includes(dayIdx)
    if (exists && config.weekdays.length <= 1) return
    updateConfig(
      (c) => ({
        ...c,
        weekdays: exists
          ? c.weekdays.filter((d) => d !== dayIdx)
          : [...c.weekdays, dayIdx].sort((a, b) => a - b),
      }),
      true
    )
  }

  // Merge links modal
  const openMergeDialog = () => {
    setMergeFeedback(null)
    setMergeInput('')
    mergeDialogRef.current?.showModal()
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
    let invalidCount = 0
    let incompatibleCount = 0

    for (const line of lines) {
      const decoded = decodePollFromString(line)
      if (!decoded) {
        invalidCount++
        continue
      }
      const res = mergePollParticipants(current, decoded)
      if (res.incompatible) {
        incompatibleCount++
        continue
      }
      current = res.merged
      totalAdded += res.addedCount
      totalUpdated += res.updatedCount
    }

    if (totalAdded === 0 && totalUpdated === 0) {
      if (incompatibleCount > 0) {
        setMergeFeedback({
          type: 'error',
          text: 'The pasted link has different dates or hours than this poll and cannot be merged.',
        })
      } else if (invalidCount > 0) {
        setMergeFeedback({
          type: 'error',
          text: 'Could not read a valid When Available link. Make sure you copied the full URL including #p=...',
        })
      } else {
        setMergeFeedback({
          type: 'success',
          text: 'All responses from those links are already included in this poll.',
        })
      }
      return
    }

    setPoll(current)
    if (!activeParticipantId && current.participants[0]) {
      setActiveParticipantId(current.participants[0].id)
    }
    setMergeFeedback({
      type: 'success',
      text: `Merged! Added ${totalAdded} new participant${totalAdded === 1 ? '' : 's'} and updated ${totalUpdated}.`,
    })
    setMergeInput('')
  }

  // Export .ics calendar file
  const handleDownloadICS = (w: BestWindow) => {
    const ics = generateICS(poll, w)
    if (!ics) return
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const slug = (config.title || 'meeting').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)
    a.download = `${slug}.ics`
    document.body.append(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const handleLoadSample = () => {
    setStoredRecentPolls(loadRecentPolls())
    const sample = createSamplePoll()
    setPoll(sample)
    setActiveParticipantId(sample.participants[0].id)
    setPinnedSlot(null)
    setShowSetup(false)
  }

  const handleNewPoll = () => {
    setStoredRecentPolls(loadRecentPolls())
    const fresh = createDefaultPoll()
    setPoll(fresh)
    setActiveParticipantId(null)
    setPinnedSlot(null)
    setShowSetup(true)
  }

  const handleSwitchRecentPoll = (hash: string) => {
    const decoded = decodePollFromString(hash)
    if (!decoded) return
    setStoredRecentPolls(loadRecentPolls())
    setPoll(decoded)
    setActiveParticipantId(decoded.participants[0]?.id ?? null)
    setPinnedSlot(null)
  }

  // Inspector data for currently hovered/pinned heatmap cell
  const inspectedDetails = useMemo(() => {
    if (inspectedSlot === null) return null
    const { colIdx, rowIdx } = parseSlotIndex(inspectedSlot, slotsPerDay)
    const col = formatColumnHeader(config, colIdx)
    const timeRange = formatSlotTimeRange(config, colIdx, rowIdx, rowIdx + 1, viewTimeZone)
    const availIds = slotAvailabilityMap.get(inspectedSlot) ?? []
    const availSet = new Set(availIds)
    const available = participants.filter((p) => availSet.has(p.id))
    const unavailable = participants.filter((p) => !availSet.has(p.id))
    return { col, timeRange, available, unavailable }
  }, [inspectedSlot, slotsPerDay, config, viewTimeZone, slotAvailabilityMap, participants])

  const gridTemplateColumns = `62px repeat(${colCount}, minmax(44px, 1fr))`

  return (
    <main className="main wa-main">
      {/* Page Header */}
      <header className="gallery-header" style={{ marginBottom: '22px' }}>
        <div className="gallery-breadcrumbs">
          <Link to="/">Home</Link> <span>/</span> <Link to="/tools/">Tools</Link> <span>/</span>{' '}
          <span>When Available</span>
        </div>

        <div className="wa-header-top">
          <div>
            <h1 className="gallery-title">{config.title || 'When Available'}</h1>
            <p className="gallery-subtitle" style={{ marginBottom: 0 }}>
              Find the best time for you, your students, and your colleagues to meet. Paint your free
              slots, see live group overlaps, and share via URL—no accounts required.
            </p>
          </div>
        </div>

        {/* Top Action Bar */}
        <div className="wa-action-bar">
          <span className="wa-copy-wrap" data-status={shareCopyState.status}>
            <button
              type="button"
              className="wa-btn wa-btn-primary"
              onClick={() => performCopy(shareUrl, 'share')}
            >
              {shareCopyState.status === 'copied' ? <Check size={16} /> : <Share2 size={16} />}
              <span>Copy Share Link</span>
            </button>
            <span className="wa-copy-tip" role="status">
              {shareCopyState.message}
            </span>
          </span>

          <button type="button" className="wa-btn" onClick={openMergeDialog}>
            <GitMerge size={15} />
            <span>Merge Links</span>
          </button>

          <button
            type="button"
            className={`wa-btn ${showSetup ? 'wa-btn-active' : ''}`}
            aria-expanded={showSetup}
            aria-controls={`${uid}-setup-panel`}
            onClick={() => setShowSetup((v) => !v)}
          >
            <Settings2 size={15} />
            <span>Configure Poll</span>
          </button>

          <button type="button" className="wa-btn" onClick={handleNewPoll}>
            <Plus size={15} />
            <span>New Poll</span>
          </button>

          <button type="button" className="wa-btn wa-btn-ghost" onClick={handleLoadSample}>
            <Sparkles size={15} />
            <span>Load Example</span>
          </button>

          {recentPolls.length > 1 && (
            <select
              aria-label="Switch to a recent poll"
              className="wa-select"
              style={{ width: 'auto', minWidth: '170px', minHeight: '40px', fontSize: '0.84rem' }}
              value={config.id}
              onChange={(e) => {
                const found = recentPolls.find((r) => r.id === e.target.value)
                if (found) handleSwitchRecentPoll(found.hash)
              }}
            >
              {recentPolls.map((item) => (
                <option key={item.id} value={item.id}>
                  Recent: {item.title} ({item.participantCount})
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {/* Collapsible Poll Configuration Panel */}
      {showSetup && (
        <section id={`${uid}-setup-panel`} className="wa-card" aria-label="Poll configuration">
          <div className="wa-card-header">
            <div>
              <h2 className="wa-card-title">
                <Settings2 size={17} style={{ color: 'var(--theme-accent)' }} />
                <span>Meeting Poll Settings</span>
              </h2>
              <p className="wa-card-subtitle">
                Customize the title, dates or recurring weekdays, hours, and base time zone.
              </p>
            </div>
            <button
              type="button"
              className="wa-btn wa-btn-sm"
              onClick={() => setShowSetup(false)}
            >
              Done
            </button>
          </div>

          <div className="wa-setup-grid">
            <div className="wa-field">
              <label htmlFor={`${uid}-title`}>Meeting Title</label>
              <input
                id={`${uid}-title`}
                type="text"
                className="wa-input"
                maxLength={80}
                value={config.title}
                onChange={(e) => updateConfig((c) => ({ ...c, title: e.target.value }))}
                placeholder="e.g., Research Group Sync"
              />
            </div>

            <div className="wa-field">
              <label>Schedule Type</label>
              <div className="wa-segmented" role="group" aria-label="Schedule type">
                <button
                  type="button"
                  aria-pressed={config.mode === 'dates'}
                  onClick={() =>
                    config.mode !== 'dates' &&
                    updateConfig((c) => ({ ...c, mode: 'dates' as PollMode }), true)
                  }
                >
                  Specific Dates
                </button>
                <button
                  type="button"
                  aria-pressed={config.mode === 'weekdays'}
                  onClick={() =>
                    config.mode !== 'weekdays' &&
                    updateConfig((c) => ({ ...c, mode: 'weekdays' as PollMode }), true)
                  }
                >
                  Days of Week
                </button>
              </div>
            </div>

            <div className="wa-field">
              <label htmlFor={`${uid}-start-hour`}>Daily Time Window</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <select
                  id={`${uid}-start-hour`}
                  aria-label="Start hour"
                  className="wa-select"
                  value={config.startHour}
                  onChange={(e) => {
                    const start = Number(e.target.value)
                    updateConfig(
                      (c) => ({
                        ...c,
                        startHour: start,
                        endHour: Math.max(start + 1, c.endHour),
                      }),
                      true
                    )
                  }}
                >
                  {Array.from({ length: 23 }, (_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}:00
                    </option>
                  ))}
                </select>
                <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>to</span>
                <select
                  aria-label="End hour"
                  className="wa-select"
                  value={config.endHour}
                  onChange={(e) => {
                    const end = Number(e.target.value)
                    updateConfig(
                      (c) => ({
                        ...c,
                        endHour: Math.max(c.startHour + 1, end),
                      }),
                      true
                    )
                  }}
                >
                  {Array.from({ length: 24 }, (_, i) => i + 1)
                    .filter((h) => h > config.startHour)
                    .map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="wa-field">
              <label>Slot Granularity</label>
              <div className="wa-segmented" role="group" aria-label="Slot granularity">
                {([30, 60] as SlotStep[]).map((step) => (
                  <button
                    key={step}
                    type="button"
                    aria-pressed={config.stepMinutes === step}
                    onClick={() =>
                      config.stepMinutes !== step &&
                      updateConfig((c) => ({ ...c, stepMinutes: step }), true)
                    }
                  >
                    {step} min
                  </button>
                ))}
              </div>
            </div>

            <div className="wa-field">
              <label htmlFor={`${uid}-base-tz`}>Organizer Base Time Zone</label>
              <select
                id={`${uid}-base-tz`}
                className="wa-select"
                value={config.timeZone}
                onChange={(e) => updateConfig((c) => ({ ...c, timeZone: e.target.value }))}
              >
                {timeZoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates or Weekdays selector */}
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--theme-border)' }}>
            {config.mode === 'dates' ? (
              <div className="wa-field">
                <label htmlFor={`${uid}-add-date`}>Candidate Dates (up to 14 days)</label>
                <div className="wa-date-picker-row">
                  <input
                    id={`${uid}-add-date`}
                    type="date"
                    className="wa-input"
                    style={{ width: 'auto', minWidth: '175px' }}
                    value={newDateInput}
                    onChange={(e) => setNewDateInput(e.target.value)}
                  />
                  <button type="button" className="wa-btn" onClick={handleAddDate}>
                    <Plus size={15} />
                    <span>Add Date</span>
                  </button>
                </div>
                <div className="wa-date-chips">
                  {config.dates.map((iso, idx) => {
                    const hdr = formatColumnHeader(config, idx)
                    return (
                      <span key={iso} className="wa-date-chip">
                        <span>
                          {hdr.primary}, {hdr.secondary}
                        </span>
                        {config.dates.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove ${hdr.full}`}
                            onClick={() => handleRemoveDate(iso)}
                          >
                            <X size={13} />
                          </button>
                        )}
                      </span>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="wa-field">
                <label>Days of the Week</label>
                <div className="wa-day-pills">
                  {WEEKDAY_LABELS.map((label, dayIdx) => (
                    <button
                      key={label}
                      type="button"
                      className="wa-day-pill"
                      aria-pressed={config.weekdays.includes(dayIdx)}
                      onClick={() => handleToggleWeekday(dayIdx)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Participant Identity & Time Zone Bar */}
      <section className="wa-card" aria-label="Participants and time zone">
        <div className="wa-identity-bar">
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
              placeholder="Enter your name (e.g., Guilherme)..."
              autoComplete="name"
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.nativeEvent.isComposing) {
                  e.preventDefault()
                }
              }}
            />
            <button type="submit" className="wa-btn wa-btn-primary">
              <UserPlus size={15} />
              <span>Join &amp; Paint</span>
            </button>
          </form>

          <div className="wa-tz-box">
            <label htmlFor={`${uid}-view-tz`}>
              <Globe size={14} />
              <span>Viewing in</span>
            </label>
            <select
              id={`${uid}-view-tz`}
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

        {/* Participant Chips */}
        <div className="wa-participants-list">
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--secondary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Users size={14} />
            <span>Responses ({participants.length})</span>
          </span>

          {participants.length === 0 ? (
            <span style={{ fontSize: '0.84rem', color: 'var(--secondary)' }}>
              No one yet—enter your name above to start painting when you&apos;re free.
            </span>
          ) : (
            participants.map((p) => {
              const isActive = p.id === activeParticipantId
              return (
                <span
                  key={p.id}
                  className={`wa-participant-chip ${isActive ? 'active' : ''}`}
                >
                  <button
                    type="button"
                    className="wa-participant-select-btn"
                    onClick={() => setActiveParticipantId(p.id)}
                    title={`Edit availability as ${p.name}`}
                  >
                    <span className="wa-color-dot" style={{ backgroundColor: p.color }} />
                    <span>{p.name}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--secondary)' }}>
                      ({p.slots.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`wa-chip-icon-btn ${p.required ? 'required' : ''}`}
                    aria-pressed={Boolean(p.required)}
                    aria-label={
                      p.required
                        ? `Unmark ${p.name} as required attendee`
                        : `Mark ${p.name} as required attendee`
                    }
                    title={
                      p.required
                        ? 'Required attendee (click to make optional)'
                        : 'Mark as required attendee'
                    }
                    onClick={() => handleToggleRequired(p.id)}
                  >
                    <Star size={13} fill={p.required ? 'currentColor' : 'none'} />
                  </button>

                  <button
                    type="button"
                    className="wa-chip-icon-btn danger"
                    aria-label={`Remove ${p.name}`}
                    title={`Remove ${p.name}`}
                    onClick={() => handleRemoveParticipant(p.id)}
                  >
                    <Trash2 size={12} />
                  </button>
                </span>
              )
            })
          )}
        </div>
      </section>

      {/* Mobile Tab Switcher */}
      <div className="wa-mobile-tabs">
        <div className="wa-segmented" style={{ width: '100%' }} role="group" aria-label="Grid view">
          <button
            type="button"
            aria-pressed={mobileTab === 'mine'}
            onClick={() => setMobileTab('mine')}
          >
            My Availability
          </button>
          <button
            type="button"
            aria-pressed={mobileTab === 'group'}
            onClick={() => setMobileTab('group')}
          >
            Group Overlap ({participants.length})
          </button>
        </div>
      </div>

      {/* Main Side-by-Side Availability Grids */}
      <section className="wa-workspace" aria-label="Availability grids">
        {/* LEFT: My Availability Paint Grid */}
        <div
          className={`wa-grid-card ${mobileTab !== 'mine' ? 'wa-panel-hidden-mobile' : ''}`}
        >
          <div className="wa-grid-toolbar">
            <div>
              <h2 className="wa-card-title">
                <Calendar size={17} style={{ color: '#10b981' }} />
                <span>
                  {activeParticipant ? `${activeParticipant.name}'s Availability` : 'My Availability'}
                </span>
              </h2>
              <p className="wa-card-subtitle">
                Click or drag across time slots when you are free to meet.
              </p>
            </div>

            {activeParticipant && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="wa-btn wa-btn-sm"
                  onClick={() => handleBulkSlots('all')}
                  title="Select all time slots"
                >
                  <CheckSquare size={13} />
                  <span>All</span>
                </button>
                <button
                  type="button"
                  className="wa-btn wa-btn-sm"
                  onClick={() => handleBulkSlots('invert')}
                  title="Invert your selection"
                >
                  <RotateCcw size={13} />
                  <span>Invert</span>
                </button>
                <button
                  type="button"
                  className="wa-btn wa-btn-sm"
                  onClick={() => handleBulkSlots('clear')}
                  title="Clear all your selected slots"
                >
                  <Eraser size={13} />
                  <span>Clear</span>
                </button>
              </div>
            )}
          </div>

          {!activeParticipant && (
            <div className="wa-nudge">
              <Info size={15} style={{ color: 'var(--theme-accent)', flexShrink: 0 }} />
              <span>
                Enter your name in the bar above and click <strong>Join &amp; Paint</strong> to mark
                your available times.
              </span>
            </div>
          )}

          <div className="wa-grid-scroll">
            <div
              className="wa-grid-table"
              style={{ gridTemplateColumns }}
              role="grid"
              aria-label="Paint your availability"
              onPointerMove={handleGridPointerMove}
            >
              {/* Header row */}
              <div className="wa-grid-corner">Time</div>
              {Array.from({ length: colCount }, (_, colIdx) => {
                const hdr = formatColumnHeader(config, colIdx)
                return (
                  <div key={colIdx} className="wa-col-header" role="columnheader">
                    <span className="wa-col-primary">{hdr.primary}</span>
                    <span className="wa-col-secondary">{hdr.secondary}</span>
                  </div>
                )
              })}

              {/* Time rows */}
              {Array.from({ length: slotsPerDay }, (_, rowIdx) => {
                const isHalfHour = config.stepMinutes === 30 && rowIdx % 2 === 1
                const timeLabel = formatRowTimeLabel(config, rowIdx, viewTimeZone)
                return (
                  <React.Fragment key={rowIdx}>
                    <div
                      className={`wa-row-label ${isHalfHour ? 'half-hour' : ''}`}
                      role="rowheader"
                    >
                      {timeLabel}
                    </div>
                    {Array.from({ length: colCount }, (_, colIdx) => {
                      const slotIdx = makeSlotIndex(colIdx, rowIdx, slotsPerDay)
                      const isSelected = activeSlotSet.has(slotIdx)
                      const hdr = formatColumnHeader(config, colIdx)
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
        </div>

        {/* RIGHT: Group Overlap Heatmap */}
        <div
          className={`wa-grid-card ${mobileTab !== 'group' ? 'wa-panel-hidden-mobile' : ''}`}
        >
          <div className="wa-grid-toolbar">
            <div>
              <h2 className="wa-card-title">
                <Users size={17} style={{ color: 'var(--theme-accent)' }} />
                <span>Group Availability Heatmap</span>
              </h2>
              <p className="wa-card-subtitle">
                Hover or click any slot to see who is free and who is busy.
              </p>
            </div>
          </div>

          <div className="wa-grid-scroll">
            <div
              className="wa-grid-table"
              style={{ gridTemplateColumns }}
              role="grid"
              aria-label="Group availability heatmap"
              onMouseLeave={() => setHoveredSlot(null)}
            >
              <div className="wa-grid-corner">Time</div>
              {Array.from({ length: colCount }, (_, colIdx) => {
                const hdr = formatColumnHeader(config, colIdx)
                return (
                  <div key={colIdx} className="wa-col-header" role="columnheader">
                    <span className="wa-col-primary">{hdr.primary}</span>
                    <span className="wa-col-secondary">{hdr.secondary}</span>
                  </div>
                )
              })}

              {Array.from({ length: slotsPerDay }, (_, rowIdx) => {
                const isHalfHour = config.stepMinutes === 30 && rowIdx % 2 === 1
                const timeLabel = formatRowTimeLabel(config, rowIdx, viewTimeZone)
                return (
                  <React.Fragment key={rowIdx}>
                    <div
                      className={`wa-row-label ${isHalfHour ? 'half-hour' : ''}`}
                      role="rowheader"
                    >
                      {timeLabel}
                    </div>
                    {Array.from({ length: colCount }, (_, colIdx) => {
                      const slotIdx = makeSlotIndex(colIdx, rowIdx, slotsPerDay)
                      const availIds = slotAvailabilityMap.get(slotIdx) ?? []
                      const count = availIds.length
                      const total = participants.length
                      const isEveryone = total >= 2 && count === total
                      const isInspected = inspectedSlot === slotIdx
                      const isWindowHighlighted =
                        highlightedWindow !== null &&
                        highlightedWindow.colIdx === colIdx &&
                        rowIdx >= highlightedWindow.startRow &&
                        rowIdx < highlightedWindow.endRow
                      const hdr = formatColumnHeader(config, colIdx)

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

          {/* Heatmap Legend */}
          <div className="wa-legend">
            <span className="wa-legend-scale">
              <span>0</span>
              <span className="wa-legend-swatch" style={{ background: 'var(--theme)' }} />
              <span
                className="wa-legend-swatch"
                style={{ background: 'rgba(59, 130, 246, 0.3)' }}
              />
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

          {/* Live Slot Inspector */}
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
                Hover or click any slot in the heatmap above to inspect who is available.
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Best Times Ranked Panel */}
      <section className="wa-card" aria-label="Best meeting times">
        <div className="wa-card-header">
          <div>
            <h2 className="wa-card-title">
              <Sparkles size={18} style={{ color: '#10b981' }} />
              <span>Best Times to Meet</span>
            </h2>
            <p className="wa-card-subtitle">
              Contiguous windows ranked by highest overlap
              {participants.some((p) => p.required)
                ? ' (filtered to include all ★ required attendees)'
                : ''}
              . Hover a card to highlight it on the heatmap.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
            <div
              className="wa-segmented"
              role="group"
              aria-label="Minimum meeting duration"
            >
              {[30, 60, 90, 120]
                .filter((m) => m >= config.stepMinutes)
                .map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    aria-pressed={minDuration === mins}
                    onClick={() => setMinDuration(mins)}
                  >
                    {formatDuration(mins)}
                  </button>
                ))}
            </div>

            <span className="wa-copy-wrap" data-status={summaryCopyState.status}>
              <button
                type="button"
                className="wa-btn wa-btn-sm"
                onClick={() =>
                  performCopy(
                    formatSummaryText(poll, bestWindows, viewTimeZone, shareUrl),
                    'summary'
                  )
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
        </div>

        {bestWindows.length === 0 ? (
          <div className="wa-empty">
            {participants.length === 0
              ? 'Add yourself and paint your available slots to discover the best meeting windows.'
              : `No contiguous ${formatDuration(minDuration)} windows match all constraints yet. Try lowering the minimum duration or adding more availability.`}
          </div>
        ) : (
          <div className="wa-best-list">
            {bestWindows.map((w, idx) => {
              const col = formatColumnHeader(config, w.colIdx)
              const timeRange = formatSlotTimeRange(
                config,
                w.colIdx,
                w.startRow,
                w.endRow,
                viewTimeZone
              )
              const pct = Math.round((w.availableIds.length / Math.max(1, participants.length)) * 100)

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
                        <Clock size={12} style={{ display: 'inline', marginInlineEnd: '5px' }} />
                        {timeRange} ({formatDuration(w.durationMinutes)})
                      </div>
                    </div>
                    <span className="wa-best-rank">
                      {w.isEveryone && participants.length >= 2 ? (
                        <>
                          <Sparkles size={12} />
                          <span>Everyone!</span>
                        </>
                      ) : (
                        <span>
                          #{idx + 1} · {w.availableIds.length}/{participants.length}
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="wa-progress-track" aria-hidden="true">
                    <div className="wa-progress-fill" style={{ width: `${pct}%` }} />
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

                  <div className="wa-best-footer">
                    <span style={{ fontSize: '0.76rem', color: 'var(--secondary)' }}>
                      {pct}% match · {viewTimeZone}
                    </span>
                    {config.mode === 'dates' && (
                      <button
                        type="button"
                        className="wa-btn wa-btn-sm"
                        onClick={() => handleDownloadICS(w)}
                      >
                        <Download size={13} />
                        <span>.ics Invite</span>
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Native Light-Dismiss Dialog for Merging Student/Colleague Links */}
      <dialog
        ref={mergeDialogRef}
        className="wa-dialog"
        aria-labelledby={`${uid}-merge-title`}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClick={(e) => {
          // Backdrop light-dismiss fallback for browsers without closedby="any"
          if (e.target === mergeDialogRef.current) {
            mergeDialogRef.current.close()
          }
        }}
      >
        <form className="wa-dialog-inner" onSubmit={handleMergeSubmit}>
          <div className="wa-dialog-header">
            <h3 id={`${uid}-merge-title`}>
              <GitMerge size={18} style={{ color: 'var(--theme-accent)' }} />
              <span>Merge Colleague &amp; Student Links</span>
            </h3>
            <button
              type="button"
              className="wa-btn wa-btn-sm wa-btn-ghost"
              aria-label="Close merge dialog"
              onClick={() => mergeDialogRef.current?.close()}
            >
              <X size={16} />
            </button>
          </div>

          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--secondary)', lineHeight: 1.55 }}>
            If multiple students or colleagues filled out your original link separately, paste all
            of their returned links below (one per line) to combine everyone&apos;s availability into
            a single heatmap.
          </p>

          <div className="wa-field">
            <label htmlFor={`${uid}-merge-textarea`}>Shared Poll URLs</label>
            <textarea
              id={`${uid}-merge-textarea`}
              className="wa-textarea"
              placeholder={'https://guilhermeviegas.dev/tools/when-available/#p=...\nhttps://guilhermeviegas.dev/tools/when-available/#p=...'}
              value={mergeInput}
              onChange={(e) => setMergeInput(e.target.value)}
            />
          </div>

          {mergeFeedback && (
            <div className={`wa-alert ${mergeFeedback.type}`} role="status">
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
              <GitMerge size={15} />
              <span>Merge Responses</span>
            </button>
          </div>
        </form>
      </dialog>
    </main>
  )
}

export default WhenAvailablePage

/**
 * When Available — Zero-backend collaborative meeting availability engine.
 * Handles bitset-packed URL state encoding, multi-link merging, DST-aware
 * timezone display (Temporal.ZonedDateTime with Intl fallback), maximal
 * contiguous overlap window ranking, and ICS calendar export.
 */

export type PollMode = 'dates' | 'weekdays'
export type SlotStep = 30 | 60

export interface PollConfig {
  id: string
  title: string
  mode: PollMode
  /** ISO YYYY-MM-DD dates when mode === 'dates' */
  dates: string[]
  /** 0 = Mon .. 6 = Sun when mode === 'weekdays' */
  weekdays: number[]
  /** 0..23 */
  startHour: number
  /** 1..24 */
  endHour: number
  stepMinutes: SlotStep
  /** Canonical IANA time zone the poll grid is anchored to */
  timeZone: string
}

export interface Participant {
  id: string
  name: string
  color: string
  required?: boolean
  /** Sorted array of slot indices (colIdx * slotsPerDay + rowIdx) */
  slots: number[]
}

export interface PollState {
  config: PollConfig
  participants: Participant[]
  updatedAt: number
}

export interface BestWindow {
  colIdx: number
  startRow: number
  endRow: number // exclusive
  durationMinutes: number
  availableIds: string[]
  unavailableIds: string[]
  isEveryone: boolean
}

export const PARTICIPANT_PALETTE = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#8b5cf6', // violet
  '#f59e0b', // amber
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#6366f1', // indigo
  '#14b8a6', // teal
  '#ef4444', // rose/red
] as const

export const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
export const WEEKDAY_FULL_LABELS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const

export const COMMON_TIMEZONES = [
  'UTC',
  'America/Sao_Paulo',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Mexico_City',
  'America/Argentina/Buenos_Aires',
  'Europe/London',
  'Europe/Lisbon',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Madrid',
  'Europe/Rome',
  'Europe/Zurich',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Australia/Sydney',
  'Pacific/Auckland',
] as const

export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export function getTimeZoneOptions(extraZones: string[] = []): string[] {
  const set = new Set<string>([getLocalTimeZone(), ...extraZones, ...COMMON_TIMEZONES])
  return Array.from(set).filter(Boolean)
}

export function getSlotsPerDay(config: PollConfig): number {
  const hours = Math.max(1, config.endHour - config.startHour)
  return Math.floor((hours * 60) / config.stepMinutes)
}

export function getColumnCount(config: PollConfig): number {
  return config.mode === 'dates' ? config.dates.length : config.weekdays.length
}

export function getTotalSlots(config: PollConfig): number {
  return getColumnCount(config) * getSlotsPerDay(config)
}

export function makeSlotIndex(colIdx: number, rowIdx: number, slotsPerDay: number): number {
  return colIdx * slotsPerDay + rowIdx
}

export function parseSlotIndex(
  slotIdx: number,
  slotsPerDay: number
): { colIdx: number; rowIdx: number } {
  return {
    colIdx: Math.floor(slotIdx / slotsPerDay),
    rowIdx: slotIdx % slotsPerDay,
  }
}

export function getNextWeekdaysISO(count = 5, startDate = new Date()): string[] {
  const dates: string[] = []
  const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
  while (dates.length < count) {
    const day = cursor.getDay() // 0 Sun .. 6 Sat
    if (day !== 0 && day !== 6) {
      dates.push(toISODate(cursor))
    }
    cursor.setDate(cursor.getDate() + 1)
  }
  return dates
}

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function generateId(prefix = 'p'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function createDefaultPoll(): PollState {
  return {
    config: {
      id: generateId('poll'),
      title: 'Team Sync / Office Hours',
      mode: 'dates',
      dates: getNextWeekdaysISO(5),
      weekdays: [0, 1, 2, 3, 4],
      startHour: 9,
      endHour: 18,
      stepMinutes: 30,
      timeZone: getLocalTimeZone(),
    },
    participants: [],
    updatedAt: Date.now(),
  }
}

export function createSamplePoll(): PollState {
  const dates = getNextWeekdaysISO(5)
  const config: PollConfig = {
    id: generateId('demo'),
    title: 'Research Group Weekly Sync',
    mode: 'dates',
    dates,
    weekdays: [0, 1, 2, 3, 4],
    startHour: 9,
    endHour: 18,
    stepMinutes: 30,
    timeZone: getLocalTimeZone(),
  }
  const spd = getSlotsPerDay(config) // 18 slots/day (9:00..18:00, 30m)

  const range = (col: number, rStart: number, rEnd: number): number[] => {
    const out: number[] = []
    for (let r = rStart; r < rEnd; r++) out.push(makeSlotIndex(col, r, spd))
    return out
  }

  return {
    config,
    participants: [
      {
        id: 'sample_gui',
        name: 'Guilherme',
        color: PARTICIPANT_PALETTE[0],
        required: true,
        slots: [
          ...range(0, 2, 7), // Day 1: 10:00-12:30
          ...range(1, 8, 15), // Day 2: 13:00-16:30
          ...range(2, 2, 8), // Day 3: 10:00-13:00
          ...range(3, 10, 16), // Day 4: 14:00-17:00
          ...range(4, 2, 6), // Day 5: 10:00-12:00
        ],
      },
      {
        id: 'sample_ana',
        name: 'Ana (PhD)',
        color: PARTICIPANT_PALETTE[1],
        slots: [
          ...range(0, 4, 10),
          ...range(1, 10, 16), // overlaps Day 2 14:00-16:30
          ...range(2, 0, 6),
          ...range(3, 10, 14), // overlaps Day 4 14:00-16:00
          ...range(4, 4, 10),
        ],
      },
      {
        id: 'sample_lucas',
        name: 'Lucas (MSc)',
        color: PARTICIPANT_PALETTE[2],
        slots: [
          ...range(0, 2, 6),
          ...range(1, 10, 14), // overlaps Day 2 14:00-16:00
          ...range(2, 4, 12),
          ...range(3, 8, 14), // overlaps Day 4 14:00-16:00
          ...range(4, 0, 5),
        ],
      },
      {
        id: 'sample_mei',
        name: 'Mei (Colleague)',
        color: PARTICIPANT_PALETTE[3],
        slots: [
          ...range(1, 10, 14), // overlaps Day 2 14:00-16:00 (4/4!)
          ...range(2, 4, 8),
          ...range(3, 11, 15), // overlaps Day 4 14:30-16:00 (4/4!)
          ...range(4, 2, 8),
        ],
      },
    ],
    updatedAt: Date.now(),
  }
}

/* ==========================================================================
   DST-Aware Timezone Formatting (Temporal.ZonedDateTime + Intl Fallback)
   ========================================================================== */

interface TemporalLike {
  ZonedDateTime: {
    from: (
      input: string,
      options?: { disambiguation?: 'compatible' | 'reject' }
    ) => {
      withTimeZone: (tz: string) => {
        toLocaleString: (locale: string | undefined, opts: Intl.DateTimeFormatOptions) => string
        epochMilliseconds: number
      }
      toLocaleString: (locale: string | undefined, opts: Intl.DateTimeFormatOptions) => string
      epochMilliseconds: number
    }
  }
}

function getTemporal(): TemporalLike | null {
  const g = globalThis as unknown as { Temporal?: TemporalLike }
  if (g.Temporal && g.Temporal.ZonedDateTime) {
    return g.Temporal
  }
  return null
}

/**
 * Resolves a wall-clock date/time in `sourceTz` to a JS Date (UTC instant),
 * using Temporal.ZonedDateTime when available or an Intl offset calculation fallback.
 */
export function resolveZonedInstant(
  isoDate: string,
  hour: number,
  minute: number,
  sourceTz: string
): Date {
  const hh = String(hour).padStart(2, '0')
  const mm = String(minute).padStart(2, '0')
  const temporal = getTemporal()
  if (temporal) {
    try {
      const zdt = temporal.ZonedDateTime.from(`${isoDate}T${hh}:${mm}[${sourceTz}]`, {
        disambiguation: 'compatible',
      })
      return new Date(zdt.epochMilliseconds)
    } catch {
      // Fall through to Intl fallback
    }
  }

  // Fallback using Intl.DateTimeFormat to find the exact offset at that wall time
  const [y, m, d] = isoDate.split('-').map(Number)
  const utcGuess = new Date(Date.UTC(y, (m || 1) - 1, d || 1, hour, minute, 0))
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: sourceTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(utcGuess)
    const map: Record<string, number> = {}
    for (const p of parts) {
      if (p.type !== 'literal') map[p.type] = Number(p.value)
    }
    const asUtc = Date.UTC(
      map.year,
      (map.month || 1) - 1,
      map.day || 1,
      map.hour === 24 ? 0 : map.hour,
      map.minute || 0,
      0
    )
    const offsetMs = asUtc - utcGuess.getTime()
    return new Date(utcGuess.getTime() - offsetMs)
  } catch {
    return utcGuess
  }
}

export function formatRowTimeLabel(
  config: PollConfig,
  rowIdx: number,
  viewTimeZone: string,
  refIsoDate?: string
): string {
  const totalMinutes = config.startHour * 60 + rowIdx * config.stepMinutes
  const h = Math.floor(totalMinutes / 60) % 24
  const m = totalMinutes % 60
  const dateForConversion =
    refIsoDate || (config.mode === 'dates' && config.dates[0]) || toISODate(new Date())

  const instant = resolveZonedInstant(dateForConversion, h, m, config.timeZone)
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone: viewTimeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(instant)
  } catch {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }
}

export function formatSlotTimeRange(
  config: PollConfig,
  colIdx: number,
  startRow: number,
  endRow: number,
  viewTimeZone: string
): string {
  const refDate = config.mode === 'dates' ? config.dates[colIdx] : toISODate(new Date())
  const startLabel = formatRowTimeLabel(config, startRow, viewTimeZone, refDate)
  const endLabel = formatRowTimeLabel(config, endRow, viewTimeZone, refDate)
  return `${startLabel} – ${endLabel}`
}

export function formatColumnHeader(
  config: PollConfig,
  colIdx: number
): { primary: string; secondary: string; full: string } {
  if (config.mode === 'weekdays') {
    const dayIdx = config.weekdays[colIdx] ?? 0
    return {
      primary: WEEKDAY_LABELS[dayIdx] ?? 'Day',
      secondary: 'Weekly',
      full: WEEKDAY_FULL_LABELS[dayIdx] ?? 'Day',
    }
  }

  const iso = config.dates[colIdx]
  if (!iso) return { primary: '—', secondary: '', full: '—' }
  const [y, m, d] = iso.split('-').map(Number)
  const dateObj = new Date(y, (m || 1) - 1, d || 1)
  const primary = new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(dateObj)
  const secondary = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(
    dateObj
  )
  const full = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(dateObj)
  return { primary, secondary, full }
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}

/* ==========================================================================
   Compact Bitset URL Codec (#p=...) & Multi-Link Merging
   ========================================================================== */

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export function packSlotsBitset(slots: number[], totalSlots: number): string {
  const byteLen = Math.ceil(totalSlots / 8)
  const bytes = new Uint8Array(byteLen)
  for (const idx of slots) {
    if (idx >= 0 && idx < totalSlots) {
      bytes[idx >> 3] |= 1 << (idx & 7)
    }
  }
  return bytesToBase64Url(bytes)
}

export function unpackSlotsBitset(encoded: string, totalSlots: number): number[] {
  if (!encoded) return []
  const bytes = base64UrlToBytes(encoded)
  const slots: number[] = []
  for (let idx = 0; idx < totalSlots; idx++) {
    const byteIdx = idx >> 3
    if (byteIdx < bytes.length && (bytes[byteIdx] & (1 << (idx & 7))) !== 0) {
      slots.push(idx)
    }
  }
  return slots
}

interface CompactPollPayload {
  v: 1
  i: string // id
  t: string // title
  m: 'd' | 'w' // mode
  c: string[] | number[] // dates or weekdays
  s: number // startHour
  e: number // endHour
  p: SlotStep // stepMinutes
  z: string // timeZone
  u: Array<[string, string, string, string, number?]> // [id, name, color, bitset, required?]
}

export function encodePollToHash(poll: PollState): string {
  const totalSlots = getTotalSlots(poll.config)
  const payload: CompactPollPayload = {
    v: 1,
    i: poll.config.id,
    t: poll.config.title,
    m: poll.config.mode === 'dates' ? 'd' : 'w',
    c: poll.config.mode === 'dates' ? poll.config.dates : poll.config.weekdays,
    s: poll.config.startHour,
    e: poll.config.endHour,
    p: poll.config.stepMinutes,
    z: poll.config.timeZone,
    u: poll.participants.map((p) => {
      const tuple: [string, string, string, string, number?] = [
        p.id,
        p.name,
        p.color,
        packSlotsBitset(p.slots, totalSlots),
      ]
      if (p.required) tuple.push(1)
      return tuple
    }),
  }
  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload))
  return `p=${bytesToBase64Url(jsonBytes)}`
}

export function decodePollFromString(rawInput: string): PollState | null {
  try {
    let token = rawInput.trim()
    if (!token) return null

    // Extract `#p=...` or `?p=...` from a full URL if pasted
    const hashMatch = token.match(/[#?&]p=([A-Za-z0-9\-_]+)/)
    if (hashMatch) {
      token = hashMatch[1]
    } else if (token.startsWith('p=')) {
      token = token.slice(2)
    }

    const bytes = base64UrlToBytes(token)
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as CompactPollPayload
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.c)) return null

    const mode: PollMode = parsed.m === 'w' ? 'weekdays' : 'dates'
    const config: PollConfig = {
      id: typeof parsed.i === 'string' && parsed.i ? parsed.i : generateId('poll'),
      title: typeof parsed.t === 'string' && parsed.t ? parsed.t : 'Untitled Meeting',
      mode,
      dates:
        mode === 'dates'
          ? (parsed.c as string[]).filter((d) => typeof d === 'string').slice(0, 14)
          : getNextWeekdaysISO(5),
      weekdays:
        mode === 'weekdays'
          ? (parsed.c as number[]).filter((n) => typeof n === 'number' && n >= 0 && n <= 6)
          : [0, 1, 2, 3, 4],
      startHour: Math.max(0, Math.min(22, Number(parsed.s) || 9)),
      endHour: Math.max(1, Math.min(24, Number(parsed.e) || 18)),
      stepMinutes: parsed.p === 60 ? 60 : 30,
      timeZone: typeof parsed.z === 'string' && parsed.z ? parsed.z : getLocalTimeZone(),
    }

    if (config.endHour <= config.startHour) {
      config.endHour = Math.min(24, config.startHour + 1)
    }

    const totalSlots = getTotalSlots(config)
    const participants: Participant[] = Array.isArray(parsed.u)
      ? parsed.u
          .filter((row) => Array.isArray(row) && typeof row[1] === 'string')
          .map((row, idx) => ({
            id: typeof row[0] === 'string' && row[0] ? row[0] : generateId('u'),
            name: row[1].slice(0, 40),
            color:
              typeof row[2] === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(row[2])
                ? row[2]
                : PARTICIPANT_PALETTE[idx % PARTICIPANT_PALETTE.length],
            slots: unpackSlotsBitset(String(row[3] || ''), totalSlots),
            required: row[4] === 1,
          }))
      : []

    return {
      config,
      participants,
      updatedAt: Date.now(),
    }
  } catch {
    return null
  }
}

export function arePollsCompatible(a: PollConfig, b: PollConfig): boolean {
  if (a.mode !== b.mode) return false
  if (a.startHour !== b.startHour || a.endHour !== b.endHour || a.stepMinutes !== b.stepMinutes) {
    return false
  }
  const colsA = a.mode === 'dates' ? a.dates : a.weekdays
  const colsB = b.mode === 'dates' ? b.dates : b.weekdays
  if (colsA.length !== colsB.length) return false
  return colsA.every((val, i) => val === colsB[i])
}

/**
 * Merges participants from one or more incoming polls into `base`.
 * Matches existing participants by ID or case-insensitive name so updates
 * overwrite cleanly while new students/colleagues are appended.
 */
export function mergePollParticipants(
  base: PollState,
  incoming: PollState
): { merged: PollState; addedCount: number; updatedCount: number; incompatible: boolean } {
  if (!arePollsCompatible(base.config, incoming.config)) {
    return { merged: base, addedCount: 0, updatedCount: 0, incompatible: true }
  }

  const nextParticipants = [...base.participants]
  let addedCount = 0
  let updatedCount = 0

  for (const inc of incoming.participants) {
    const existingIdx = nextParticipants.findIndex(
      (p) => p.id === inc.id || p.name.trim().toLowerCase() === inc.name.trim().toLowerCase()
    )
    if (existingIdx >= 0) {
      // Only count as updated if slot sets differ
      const prev = nextParticipants[existingIdx]
      const sameSlots =
        prev.slots.length === inc.slots.length && prev.slots.every((v, i) => v === inc.slots[i])
      if (!sameSlots) {
        nextParticipants[existingIdx] = {
          ...prev,
          slots: inc.slots,
        }
        updatedCount++
      }
    } else {
      nextParticipants.push({
        ...inc,
        color:
          inc.color || PARTICIPANT_PALETTE[nextParticipants.length % PARTICIPANT_PALETTE.length],
      })
      addedCount++
    }
  }

  return {
    merged: {
      ...base,
      participants: nextParticipants,
      updatedAt: Date.now(),
    },
    addedCount,
    updatedCount,
    incompatible: false,
  }
}

/* ==========================================================================
   Best Meeting Windows Ranking (Maximal Contiguous Overlap Finder)
   ========================================================================== */

export function findBestWindows(
  poll: PollState,
  minDurationMinutes: number,
  maxResults = 10
): BestWindow[] {
  const { config, participants } = poll
  if (participants.length === 0) return []

  const spd = getSlotsPerDay(config)
  const colCount = getColumnCount(config)
  const minSlots = Math.max(1, Math.ceil(minDurationMinutes / config.stepMinutes))

  const requiredIds = participants.filter((p) => p.required).map((p) => p.id)
  const allIds = participants.map((p) => p.id)

  // Pre-build Set<participantId> per slot
  const slotMap = new Map<number, Set<string>>()
  for (const p of participants) {
    for (const slot of p.slots) {
      let set = slotMap.get(slot)
      if (!set) {
        set = new Set<string>()
        slotMap.set(slot, set)
      }
      set.add(p.id)
    }
  }

  const windows: BestWindow[] = []

  for (let colIdx = 0; colIdx < colCount; colIdx++) {
    // For each row, get available set (empty if any required participant is missing)
    const rowSets: Array<Set<string>> = []
    for (let r = 0; r < spd; r++) {
      const s = slotMap.get(makeSlotIndex(colIdx, r, spd))
      if (!s || s.size === 0) {
        rowSets.push(new Set())
        continue
      }
      const hasAllRequired = requiredIds.every((reqId) => s.has(reqId))
      rowSets.push(hasAllRequired ? s : new Set())
    }

    // Enumerate maximal contiguous spans [r1, r2) with non-empty common intersection
    for (let r1 = 0; r1 < spd; r1++) {
      if (rowSets[r1].size === 0) continue

      let common = new Set<string>(rowSets[r1])
      for (let r2 = r1 + 1; r2 <= spd; r2++) {
        if (r2 > r1 + 1) {
          const nextSet = rowSets[r2 - 1]
          const intersected = new Set<string>()
          for (const id of common) {
            if (nextSet.has(id)) intersected.add(id)
          }
          common = intersected
        }
        if (common.size === 0) break

        if (r2 - r1 >= minSlots) {
          // Check left-maximality: could r1 - 1 keep the exact same common set?
          const canExtendLeft =
            r1 > 0 && Array.from(common).every((id) => rowSets[r1 - 1].has(id))
          if (canExtendLeft) continue

          // Check right-maximality: could r2 keep the exact same common set?
          const canExtendRight =
            r2 < spd && Array.from(common).every((id) => rowSets[r2].has(id))
          if (canExtendRight) continue

          const availableIds = allIds.filter((id) => common.has(id))
          const unavailableIds = allIds.filter((id) => !common.has(id))

          windows.push({
            colIdx,
            startRow: r1,
            endRow: r2,
            durationMinutes: (r2 - r1) * config.stepMinutes,
            availableIds,
            unavailableIds,
            isEveryone: availableIds.length === participants.length,
          })
        }
      }
    }
  }

  // Sort: most participants first, then longest duration, then earliest chronologically
  windows.sort((a, b) => {
    if (b.availableIds.length !== a.availableIds.length) {
      return b.availableIds.length - a.availableIds.length
    }
    if (b.durationMinutes !== a.durationMinutes) {
      return b.durationMinutes - a.durationMinutes
    }
    if (a.colIdx !== b.colIdx) return a.colIdx - b.colIdx
    return a.startRow - b.startRow
  })

  return windows.slice(0, maxResults)
}

/* ==========================================================================
   Export Helpers (Summary Text & .ics Calendar Invite)
   ========================================================================== */

export function formatSummaryText(
  poll: PollState,
  windows: BestWindow[],
  viewTimeZone: string,
  shareUrl: string
): string {
  const total = poll.participants.length
  const nameById = new Map(poll.participants.map((p) => [p.id, p.name]))
  const lines: string[] = [
    `📅 ${poll.config.title}`,
    `👥 Responses (${total}): ${poll.participants.map((p) => p.name).join(', ') || 'None yet'}`,
    `🕒 Time zone: ${viewTimeZone}`,
    '',
  ]

  if (windows.length === 0) {
    lines.push('No overlapping time slots yet.')
  } else {
    lines.push('Top available windows:')
    for (const w of windows.slice(0, 5)) {
      const col = formatColumnHeader(poll.config, w.colIdx)
      const timeRange = formatSlotTimeRange(
        poll.config,
        w.colIdx,
        w.startRow,
        w.endRow,
        viewTimeZone
      )
      const tag = w.isEveryone ? '✅ Everyone' : `${w.availableIds.length}/${total}`
      const missing =
        w.unavailableIds.length > 0
          ? ` (missing: ${w.unavailableIds.map((id) => nameById.get(id)).join(', ')})`
          : ''
      lines.push(
        `• ${col.full} · ${timeRange} (${formatDuration(w.durationMinutes)}) — ${tag}${missing}`
      )
    }
  }

  lines.push('', `Add your availability: ${shareUrl}`)
  return lines.join('\n')
}

function toICSUtcStamp(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    d.getUTCFullYear().toString() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    'T' +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    'Z'
  )
}

export function generateICS(poll: PollState, windowItem: BestWindow): string | null {
  if (poll.config.mode !== 'dates') return null
  const isoDate = poll.config.dates[windowItem.colIdx]
  if (!isoDate) return null

  const startMin = poll.config.startHour * 60 + windowItem.startRow * poll.config.stepMinutes
  const endMin = poll.config.startHour * 60 + windowItem.endRow * poll.config.stepMinutes

  const startDate = resolveZonedInstant(
    isoDate,
    Math.floor(startMin / 60),
    startMin % 60,
    poll.config.timeZone
  )
  const endDate = resolveZonedInstant(
    isoDate,
    Math.floor(endMin / 60),
    endMin % 60,
    poll.config.timeZone
  )

  const nameById = new Map(poll.participants.map((p) => [p.id, p.name]))
  const attendees = windowItem.availableIds.map((id) => nameById.get(id)).filter(Boolean)

  const escapeICS = (s: string) =>
    s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gui13go//When Available//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${poll.config.id}-${windowItem.colIdx}-${windowItem.startRow}@guilhermeviegas.dev`,
    `DTSTAMP:${toICSUtcStamp(new Date())}`,
    `DTSTART:${toICSUtcStamp(startDate)}`,
    `DTEND:${toICSUtcStamp(endDate)}`,
    `SUMMARY:${escapeICS(poll.config.title)}`,
    `DESCRIPTION:${escapeICS(`Scheduled via guilhermeviegas.dev/tools/when-available\\nAvailable (${attendees.length}): ${attendees.join(', ')}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

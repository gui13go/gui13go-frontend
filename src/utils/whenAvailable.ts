/**
 * When Available — Minimal collaborative meeting availability engine.
 * Fixed 7-day × 24-hour (00:00–24:00, 30-min slots) schedule with compact
 * bitset URL sharing (#p=...), multi-link merging, and top overlap ranking.
 */

export const DAYS_COUNT = 7
export const START_HOUR = 0
export const END_HOUR = 24
export const STEP_MINUTES = 30
export const SLOTS_PER_DAY = ((END_HOUR - START_HOUR) * 60) / STEP_MINUTES // 48
export const TOTAL_SLOTS = DAYS_COUNT * SLOTS_PER_DAY // 336

export interface PollState {
  /** 7 consecutive ISO YYYY-MM-DD dates */
  dates: string[]
  /** Canonical IANA time zone the poll grid is anchored to */
  timeZone: string
  participants: Participant[]
}

export interface Participant {
  id: string
  name: string
  color: string
  /** Sorted slot indices in [0, TOTAL_SLOTS) */
  slots: number[]
}

export interface BestWindow {
  colIdx: number
  startRow: number
  endRow: number // exclusive (1..48)
  durationMinutes: number
  availableIds: string[]
  unavailableIds: string[]
  isEveryone: boolean
}

export const PARTICIPANT_PALETTE = [
  '#3b82f6',
  '#10b981',
  '#8b5cf6',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#f97316',
  '#6366f1',
  '#14b8a6',
  '#ef4444',
] as const

export const COMMON_TIMEZONES = [
  'UTC',
  'America/Sao_Paulo',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Lisbon',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Australia/Sydney',
] as const

export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export function getTimeZoneOptions(extraZones: string[] = []): string[] {
  return Array.from(new Set([getLocalTimeZone(), ...extraZones, ...COMMON_TIMEZONES])).filter(
    Boolean
  )
}

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function getNext7DaysISO(startDate = new Date()): string[] {
  const dates: string[] = []
  const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
  for (let i = 0; i < DAYS_COUNT; i++) {
    dates.push(toISODate(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return dates
}

export function generateId(prefix = 'u'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function createDefaultPoll(): PollState {
  return {
    dates: getNext7DaysISO(),
    timeZone: getLocalTimeZone(),
    participants: [],
  }
}

export function makeSlotIndex(colIdx: number, rowIdx: number): number {
  return colIdx * SLOTS_PER_DAY + rowIdx
}

export function parseSlotIndex(slotIdx: number): { colIdx: number; rowIdx: number } {
  return {
    colIdx: Math.floor(slotIdx / SLOTS_PER_DAY),
    rowIdx: slotIdx % SLOTS_PER_DAY,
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
    ) => { epochMilliseconds: number }
  }
}

function getTemporal(): TemporalLike | null {
  const g = globalThis as unknown as { Temporal?: TemporalLike }
  return g.Temporal && g.Temporal.ZonedDateTime ? g.Temporal : null
}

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
    return new Date(utcGuess.getTime() - (asUtc - utcGuess.getTime()))
  } catch {
    return utcGuess
  }
}

export function formatRowTimeLabel(
  poll: PollState,
  rowIdx: number,
  viewTimeZone: string,
  refIsoDate?: string
): string {
  if (rowIdx === SLOTS_PER_DAY && poll.timeZone === viewTimeZone) {
    return '24:00'
  }
  const totalMinutes = rowIdx * STEP_MINUTES
  const h = Math.floor(totalMinutes / 60) % 24
  const m = totalMinutes % 60
  const dateStr = refIsoDate || poll.dates[0] || toISODate(new Date())

  if (poll.timeZone === viewTimeZone) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }

  const instant = resolveZonedInstant(dateStr, h, m, poll.timeZone)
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
  poll: PollState,
  colIdx: number,
  startRow: number,
  endRow: number,
  viewTimeZone: string
): string {
  const refDate = poll.dates[colIdx]
  return `${formatRowTimeLabel(poll, startRow, viewTimeZone, refDate)} – ${formatRowTimeLabel(
    poll,
    endRow,
    viewTimeZone,
    refDate
  )}`
}

export function formatDateHeader(iso: string): {
  primary: string
  secondary: string
  full: string
} {
  if (!iso) return { primary: '—', secondary: '', full: '—' }
  const [y, m, d] = iso.split('-').map(Number)
  const dateObj = new Date(y, (m || 1) - 1, d || 1)
  return {
    primary: new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(dateObj),
    secondary: new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(
      dateObj
    ),
    full: new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(dateObj),
  }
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
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function packSlotsBitset(slots: number[]): string {
  const bytes = new Uint8Array(Math.ceil(TOTAL_SLOTS / 8))
  for (const idx of slots) {
    if (idx >= 0 && idx < TOTAL_SLOTS) {
      bytes[idx >> 3] |= 1 << (idx & 7)
    }
  }
  return bytesToBase64Url(bytes)
}

export function unpackSlotsBitset(encoded: string): number[] {
  if (!encoded) return []
  const bytes = base64UrlToBytes(encoded)
  const slots: number[] = []
  for (let idx = 0; idx < TOTAL_SLOTS; idx++) {
    const byteIdx = idx >> 3
    if (byteIdx < bytes.length && (bytes[byteIdx] & (1 << (idx & 7))) !== 0) {
      slots.push(idx)
    }
  }
  return slots
}

interface CompactPayloadV2 {
  v: 2
  d: string[] // 7 ISO dates
  z: string // timeZone
  u: Array<[string, string, string, string]> // [id, name, color, bitset]
}

export function encodePollToHash(poll: PollState): string {
  const payload: CompactPayloadV2 = {
    v: 2,
    d: poll.dates,
    z: poll.timeZone,
    u: poll.participants.map((p) => [p.id, p.name, p.color, packSlotsBitset(p.slots)]),
  }
  return `p=${bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)))}`
}

export function decodePollFromString(rawInput: string): PollState | null {
  try {
    let token = rawInput.trim()
    if (!token) return null
    const match = token.match(/[#?&]p=([A-Za-z0-9\-_]+)/)
    if (match) token = match[1]
    else if (token.startsWith('p=')) token = token.slice(2)

    const parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(token))) as CompactPayloadV2
    if (!parsed || parsed.v !== 2 || !Array.isArray(parsed.d) || parsed.d.length !== DAYS_COUNT) {
      return null
    }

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
            slots: unpackSlotsBitset(String(row[3] || '')),
          }))
      : []

    return {
      dates: parsed.d.map(String),
      timeZone: typeof parsed.z === 'string' && parsed.z ? parsed.z : getLocalTimeZone(),
      participants,
    }
  } catch {
    return null
  }
}

export function mergePollParticipants(
  base: PollState,
  incoming: PollState
): { merged: PollState; addedCount: number; updatedCount: number; incompatible: boolean } {
  const sameDates =
    base.dates.length === incoming.dates.length &&
    base.dates.every((d, i) => d === incoming.dates[i])
  if (!sameDates) {
    return { merged: base, addedCount: 0, updatedCount: 0, incompatible: true }
  }

  const nextParticipants = [...base.participants]
  let addedCount = 0
  let updatedCount = 0

  for (const inc of incoming.participants) {
    const idx = nextParticipants.findIndex(
      (p) => p.id === inc.id || p.name.trim().toLowerCase() === inc.name.trim().toLowerCase()
    )
    if (idx >= 0) {
      const prev = nextParticipants[idx]
      const same =
        prev.slots.length === inc.slots.length && prev.slots.every((v, i) => v === inc.slots[i])
      if (!same) {
        nextParticipants[idx] = { ...prev, slots: inc.slots }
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
    merged: { ...base, participants: nextParticipants },
    addedCount,
    updatedCount,
    incompatible: false,
  }
}

/* ==========================================================================
   Best Meeting Windows Ranking
   ========================================================================== */

export function findBestWindows(poll: PollState, maxResults = 8): BestWindow[] {
  const { participants } = poll
  if (participants.length === 0) return []

  const allIds = participants.map((p) => p.id)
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

  for (let colIdx = 0; colIdx < DAYS_COUNT; colIdx++) {
    const rowSets: Array<Set<string>> = []
    for (let r = 0; r < SLOTS_PER_DAY; r++) {
      rowSets.push(slotMap.get(makeSlotIndex(colIdx, r)) ?? new Set())
    }

    for (let r1 = 0; r1 < SLOTS_PER_DAY; r1++) {
      if (rowSets[r1].size === 0) continue

      let common = new Set<string>(rowSets[r1])
      for (let r2 = r1 + 1; r2 <= SLOTS_PER_DAY; r2++) {
        if (r2 > r1 + 1) {
          const nextSet = rowSets[r2 - 1]
          const intersected = new Set<string>()
          for (const id of common) {
            if (nextSet.has(id)) intersected.add(id)
          }
          common = intersected
        }
        if (common.size === 0) break

        const canExtendLeft = r1 > 0 && Array.from(common).every((id) => rowSets[r1 - 1].has(id))
        if (canExtendLeft) continue

        const canExtendRight =
          r2 < SLOTS_PER_DAY && Array.from(common).every((id) => rowSets[r2].has(id))
        if (canExtendRight) continue

        const availableIds = allIds.filter((id) => common.has(id))
        const unavailableIds = allIds.filter((id) => !common.has(id))

        windows.push({
          colIdx,
          startRow: r1,
          endRow: r2,
          durationMinutes: (r2 - r1) * STEP_MINUTES,
          availableIds,
          unavailableIds,
          isEveryone: availableIds.length === participants.length,
        })
      }
    }
  }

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

export function formatSummaryText(
  poll: PollState,
  windows: BestWindow[],
  viewTimeZone: string,
  shareUrl: string
): string {
  const total = poll.participants.length
  const lines: string[] = [
    `When Available (${poll.participants.map((p) => p.name).join(', ') || 'No responses yet'})`,
    `Time zone: ${viewTimeZone}`,
    '',
  ]

  if (windows.length === 0) {
    lines.push('No available slots marked yet.')
  } else {
    lines.push('Best times to meet:')
    for (const w of windows.slice(0, 5)) {
      const col = formatDateHeader(poll.dates[w.colIdx])
      const timeRange = formatSlotTimeRange(poll, w.colIdx, w.startRow, w.endRow, viewTimeZone)
      const tag = w.isEveryone && total >= 2 ? 'Everyone' : `${w.availableIds.length}/${total}`
      lines.push(`• ${col.full} · ${timeRange} (${formatDuration(w.durationMinutes)}) — ${tag}`)
    }
  }

  lines.push('', `Add your hours: ${shareUrl}`)
  return lines.join('\n')
}

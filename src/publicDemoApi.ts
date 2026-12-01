// GitHub Pages is static hosting: a presentation fallback, NOT a live camera API.
// Space identifiers/capacities come from the exact checked-in backend configs.
// This module never invents occupied/available current observations or history.
const lots = [
  { lot_id: 'lot1', display_label: 'Lot 1', camera: 'camera_1', total_spaces: 139 },
  { lot_id: 'lot2', display_label: 'Lot 2', camera: 'camera_2', total_spaces: 57 },
  { lot_id: 'lot3', display_label: 'Lot 3', camera: 'camera_3', total_spaces: 69 },
] as const

const zone = 'America/New_York'

function campusTime(raw: string): { instant: Date; requestedAt: string; ordinal: number; weekday: boolean; hour: number } {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
    throw new Error('Select a valid campus date and time')
  }
  const [date, time] = raw.split('T')
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const utcWall = Date.UTC(year, month - 1, day, hour, minute)
  const parsed = new Date(utcWall)
  if (
    parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day || parsed.getUTCHours() !== hour ||
    parsed.getUTCMinutes() !== minute
  ) throw new Error('Invalid campus date and time')

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hourCycle: 'h23', year: 'numeric',
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  })
  const matches = [-4, -5].map((offset) => {
    const instant = new Date(utcWall - offset * 3600000)
    const parts = Object.fromEntries(formatter.formatToParts(instant)
      .map((part) => [part.type, part.value]))
    const valid = Number(parts.year) === year &&
      Number(parts.month) === month && Number(parts.day) === day &&
      Number(parts.hour) === hour && Number(parts.minute) === minute
    return { offset, instant, valid }
  }).filter((candidate) => candidate.valid)
  if (matches.length !== 1) {
    throw new Error('Ambiguous or nonexistent campus time; choose another hour')
  }
  const selected = matches[0]
  const ahead = selected.instant.getTime() - Date.now()
  if (ahead <= 0 || ahead > 14 * 86400000) {
    throw new Error('Select a future campus date/time within 14 days')
  }
  const ordinal = Math.floor(Date.UTC(year, month - 1, day) / 86400000) + 719163
  const dow = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  return {
    instant: selected.instant,
    requestedAt: `${raw}:00${selected.offset === -4 ? '-04:00' : '-05:00'}`,
    ordinal, weekday: dow !== 0 && dow !== 6, hour: hour + minute / 60,
  }
}

// Python's round() ties to even. Keep parity with backend's demo_estimate().
function roundEven(value: number): number {
  const lower = Math.floor(value)
  const decimal = value - lower
  if (Math.abs(decimal - 0.5) < 1e-10) return lower % 2 === 0 ? lower : lower + 1
  return Math.round(value)
}

function syntheticEstimate(lotId: string, total: number, t: ReturnType<typeof campusTime>) {
  let share: number
  if (lotId === 'lot3') {
    const evening = Math.max(0, 1 - Math.abs(t.hour - 21) / 9)
    share = 0.33 + 0.46 * evening + (t.weekday ? 0 : 0.04)
  } else {
    const midday = Math.max(0, 1 - Math.abs(t.hour - 13) / 6)
    const bump = lotId === 'lot2' ? 0.60 : 0.52
    share = 0.14 + bump * midday * (t.weekday ? 1 : 0.35)
    if (t.hour >= 8 && t.hour < 10 && t.weekday) share += 0.04
  }
  const salt = lotId === 'lot1' ? 2 : lotId === 'lot2' ? 7 : 11
  share += (((t.ordinal * 7 + salt) % 9) - 4) / 100
  share = Math.max(0.05, Math.min(0.95, share))
  const occupied = Math.min(total, Math.max(0, roundEven(total * share)))
  const available = total - occupied
  return {
    lot_id: lotId,
    display_label: lots.find((x) => x.lot_id === lotId)?.display_label ?? lotId,
    total_spaces: total,
    status: 'illustrative',
    estimated_available: available,
    estimated_occupied: occupied,
    estimated_open_percent: Math.round((1000 * available) / total) / 10,
    historical_days: 0,
    historical_snapshots: 0,
  }
}

export function getStaticDemoJson(path: string): unknown {
  if (path === '/api/lots') {
    return {
      lots: lots.map((lot) => ({
        ...lot, space_ids: Array.from({ length: lot.total_spaces }, (_, i) => i + 1),
        has_current_data: false,
        available_spaces: null,
        occupied_spaces: null,
      })),
    }
  }
  if (path.startsWith('/api/forecast?')) {
    const args = new URLSearchParams(path.split('?')[1])
    if (args.get('mode') !== 'demo') {
      throw new Error('Verified historical forecasting is unavailable')
    }
    const t = campusTime(args.get('at') ?? '')
    return {
      requested_at: t.requestedAt,
      timezone: zone,
      mode: 'demo',
      source: 'synthetic_demo',
      model: 'illustrative_schedule_v1',
      basis: 'Illustrative weekday/hour scenario generated in software. NOT real campus occupancy, trained ML, or a measured prediction.',
      historical_enabled: false,
      lots: lots.map((lot) => syntheticEstimate(lot.lot_id, lot.total_spaces, t)),
    }
  }
  // No fake status observations, API history, or database.
  throw new Error('Live occupancy and history require the separate backend')
}

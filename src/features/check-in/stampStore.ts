export interface Stamp {
  placeId: string
  number: number
  createdAt: string
  requestId?: string
  pointNumber?: number
}

export interface Journey {
  status: 'persistent' | 'session' | 'invalid'
  stamps: Stamp[]
}

type CollectResult = 'new' | 'existing' | 'unavailable' | 'invalid'
type StorageAccess = () => Pick<Storage, 'getItem' | 'setItem'>

export function formatStamp(number: number) {
  return '#' + String(number).padStart(2, '0')
}

export function routeProgress(stamps: Stamp[], route: string[]) {
  const visited = new Set(stamps.map(stamp => stamp.placeId))
  return route.filter(id => visited.has(id)).length
}

function validStamp(value: unknown): value is Stamp {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<Stamp>
  return typeof row.placeId === 'string' && row.placeId.length > 0 &&
    typeof row.number === 'number' && Number.isSafeInteger(row.number) && row.number > 0 &&
    (row.requestId === undefined || (typeof row.requestId === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(row.requestId))) &&
    (row.pointNumber === undefined || (!!row.requestId && Number.isSafeInteger(row.pointNumber) && row.pointNumber > 0)) &&
    typeof row.createdAt === 'string' && Number.isFinite(Date.parse(row.createdAt))
}

function decode(raw: string | null): Journey {
  if (raw === null) return { status: 'persistent', stamps: [] }
  try {
    const data = JSON.parse(raw)
    if (data?.schemaVersion === 1 && Array.isArray(data.stamps) && data.stamps.every(validStamp)) {
      const stamps: Stamp[] = data.stamps
      const placeIds = new Set(stamps.map(stamp => stamp.placeId))
      const numbers = new Set(stamps.map(stamp => stamp.number))
      if (placeIds.size === stamps.length && numbers.size === stamps.length) {
        return { status: 'persistent', stamps }
      }
    }
  } catch {
    // Preserve unreadable data for recovery in the browser.
  }
  return { status: 'invalid', stamps: [] }
}

// A reset, an intro and a new stamp share the same cross-tab lock.
export async function withJourneyLock<T>(key: string, commit: () => T): Promise<T> {
  let started = false
  if (typeof window !== 'undefined' && window.navigator.locks) {
    try {
      return await window.navigator.locks.request(key, () => {
        started = true
        return commit()
      })
    } catch (error) {
      if (started) throw error
    }
  }
  return commit()
}

export function createStampStore(key: string, storage: StorageAccess, canCollect: (id: string) => boolean, newRequest?: () => string) {
  let previousRaw: string | null | undefined
  let snapshot: Journey = { status: 'persistent', stamps: [] }
  const listeners = new Set<() => void>()

  function read(): Journey {
    if (snapshot.status === 'session') return snapshot
    try {
      const raw = storage().getItem(key)
      if (raw !== previousRaw) {
        previousRaw = raw
        snapshot = decode(raw)
      }
    } catch {
      snapshot = { status: 'session', stamps: snapshot.stamps }
    }
    return snapshot
  }

  function commit(placeId: string): CollectResult {
    if (!canCollect(placeId)) return 'unavailable'
    const current = read()
    if (current.status === 'invalid') return 'invalid'
    if (current.stamps.some(stamp => stamp.placeId === placeId)) return 'existing'

    const number = current.stamps.reduce((max, stamp) => Math.max(max, stamp.number), 0) + 1
    const stamp = { placeId, number, createdAt: new Date().toISOString(), requestId:newRequest?.() }
    save([...current.stamps, stamp],current.status)
    return 'new'
  }

  function save(stamps: Stamp[], status: Journey['status']) {
    if (status === 'persistent') {
      const raw = JSON.stringify({ schemaVersion: 1, stamps })
      try {
        storage().setItem(key, raw)
        previousRaw = raw
      } catch {
        status = 'session'
      }
    }
    snapshot = { status, stamps }
    listeners.forEach(listener => listener())
  }

  // Only patch the exact stamp that initiated the request. A reset or a
  // second tab can replace it while the server assigns the point number.
  function updatePointNumber(stamp: Stamp, pointNumber?: number) {
    return withJourneyLock(key, () => {
      const current = read()
      const item = current.stamps.find(s => s.placeId === stamp.placeId && s.createdAt === stamp.createdAt)
      if (!newRequest || !item || item.pointNumber || item.requestId !== stamp.requestId) return
      if (item.requestId && !pointNumber) return
      const updated = item.requestId ? {...item, pointNumber} : {...item, requestId:newRequest()}
      save(current.stamps.map(s => s === item ? updated : s),current.status)
    })
  }

  function collect(placeId: string) {
    return withJourneyLock(key, () => commit(placeId))
  }

  function clearSnapshot() {
    previousRaw = undefined
    snapshot = { status: 'persistent', stamps: [] }
    refresh()
  }

  function subscribe(listener: () => void) {
    function onStorage(event: StorageEvent) {
      if (event.key !== key && event.key !== null) return
      if (snapshot.status === 'session' && event.newValue === null) clearSnapshot()
      else listener()
    }
    listeners.add(listener)
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  function refresh() {
    read()
    listeners.forEach(listener => listener())
  }

  return { read, collect, updatePointNumber, subscribe, refresh, clearSnapshot }
}

import { useSyncExternalStore } from 'react'
import { catalog, getPlaceById } from '@/shared/lib/catalog'
import { clearPreferences, stampPlaces } from '@/shared/lib/tours'
import { demo, journeyKey, research } from '@/shared/lib/experience'
import { withJourneyLock, type Stamp } from './stampStore'
import { journeyStore } from './useJourney'

interface DemoMemory {
  seenIds: string[]
  lastPlaceId?: string
}

const key = 'dau-chan-vinh-loc:demo:welcome:v1'
const empty: DemoMemory = { seenIds: [] }
const listeners = new Set<() => void>()
let snapshot = empty
let previousRaw: string | null | undefined
let session = false

export function getNextPlace(stamps: Stamp[], tour = catalog.route, currentId?: string) {
  const stops = stampPlaces(tour)
  const start = stops.findIndex(place => place.id === currentId) + 1
  return [...stops.slice(start), ...stops.slice(0,start)].find(place => !stamps.some(stamp => stamp.placeId === place.id))
}

function validPlace(id: unknown): id is string {
  return typeof id === 'string' && !!getPlaceById(id)?.qrEnabled
}

function decode(raw: string | null): DemoMemory {
  if (raw === null) return empty
  const data = JSON.parse(raw)
  if (data?.schemaVersion !== 1 || !Array.isArray(data.seenIds) ||
    !data.seenIds.every(validPlace) || (data.lastPlaceId !== undefined && !validPlace(data.lastPlaceId))) {
    throw new Error('Lịch sử ghé điểm không hợp lệ.')
  }
  return { seenIds: data.seenIds, lastPlaceId: data.lastPlaceId }
}

function read() {
  if (!demo || research) return empty
  try {
    const raw = localStorage.getItem(key)
    if (raw !== previousRaw) {
      previousRaw = raw
      snapshot = decode(raw)
      session = false
    }
  } catch {
    // Leave an unreadable or newer record intact until an explicit reset.
    session = true
  }
  return snapshot
}

function subscribe(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useDemoMemory() {
  return useSyncExternalStore(subscribe, read)
}

function remember(placeId: string, welcome: boolean) {
  if (!demo || research || !validPlace(placeId)) return
  void withJourneyLock(journeyKey, () => {
    const { lastPlaceId, seenIds } = read()
    const add = welcome && !seenIds.includes(placeId)
    if (!add && placeId === lastPlaceId) return
    snapshot = { lastPlaceId: placeId, seenIds: add ? [...seenIds, placeId] : seenIds }
    if (!session) {
      try {
        const raw = JSON.stringify({ schemaVersion: 1, ...snapshot })
        localStorage.setItem(key, raw)
        previousRaw = raw
      } catch {
        session = true
      }
    }
    listeners.forEach(listener => listener())
  })
}

export function rememberWelcome(placeId: string) {
  remember(placeId, true)
}

export function rememberVisit(placeId: string) {
  remember(placeId, false)
}

export async function resetDemo() {
  if (!demo || research) return
  await withJourneyLock(journeyKey, () => {
    try {
      localStorage.removeItem(key)
      localStorage.removeItem(journeyKey+':map-plan:v1')
      localStorage.removeItem(journeyKey)
    } catch (error) {
      // A blocked origin has only in-memory state. Readable storage must be cleared successfully.
      if (journeyStore.read().status !== 'session' || !session) throw error
      try { localStorage.getItem(journeyKey) } catch { return clearSession() }
      throw error
    }
    clearSession()
  })
}

function clearSession() {
  clearPreferences()
  session = false
  previousRaw = undefined
  snapshot = empty
  journeyStore.clearSnapshot()
  listeners.forEach(listener => listener())
}

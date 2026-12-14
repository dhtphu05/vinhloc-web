import { useSyncExternalStore } from 'react'
import { getPlaceById } from '@/shared/lib/catalog'
import { allowStamp, demo, journeyKey, research } from '@/shared/lib/experience'
import { createStampStore } from './stampStore'

// randomUUID is unavailable over plain HTTP on a local Wi-Fi network.
function newRequest() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  return Array.from(bytes,(b,i)=>([4,6,8,10].includes(i)?'-':'')+b.toString(16).padStart(2,'0')).join('')
}

export const journeyStore = createStampStore(
  journeyKey,
  () => window.localStorage,
  id => {
    const place = getPlaceById(id)
    return allowStamp && !!place?.qrEnabled && place.access !== 'paused'
  },
  demo && !research ? newRequest : undefined,
)

export function useJourney() {
  return useSyncExternalStore(journeyStore.subscribe, journeyStore.read)
}

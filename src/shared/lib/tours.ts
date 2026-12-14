import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { catalog, getPlaceById, getPlaceBySlug, type Place } from './catalog'
import type { Tour } from './catalog-schema'
import { journeyKey } from './experience'

export const tours: Tour[] = [catalog.route, ...catalog.routes]
export const tourPlaces = (tour: Tour) => tour.placeIds.map(id => getPlaceById(id)!)
export const roleOf = (tour: Tour, placeId: string) => tour.roles?.[placeId] ?? 'stop'
export const stampPlaces = (tour: Tour) => tourPlaces(tour).filter(p =>
  p.qrEnabled && p.access !== 'paused' && roleOf(tour,p.id) === 'stop')
export const tourName = (tour: Tour, en: boolean) => en ? tour.nameEn ?? tour.name : tour.name
export const canDirect = (place: Place) => place.access === 'verified' && !!place.coordinates

const preferenceKey = journeyKey + ':preferences'
let session: string | undefined

function readPreferences() {
  try { return session ?? localStorage.getItem(preferenceKey) ?? '' }
  catch { return session ?? '' }
}

export function clearPreferences() {
  session = undefined
  try { localStorage.removeItem(preferenceKey) }
  catch { /* No persistent storage on this device. */ }
}

export function useTour(placeId?: string) {
  const {pathname,search,hash,state} = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(search)
  const [saved,lang] = readPreferences().split(':')
  const pathSlug = pathname.match(/^\/tuyen\/([^/]+)/)?.[1]
  const placeSlug = pathname.match(/^\/(?:q|diem)\/([^/]+)/)?.[1]
  const id = placeId ?? getPlaceBySlug(placeSlug ?? (pathname === '/demo-qr' ? params.get('diem') ?? '' : ''))?.id
  const choices = id ? tours.filter(t => t.placeIds.includes(id)) : tours
  const explicit = pathSlug ?? params.get('tuyen')
  const tour = choices.find(t => t.slug === explicit) ?? choices.find(t => t.slug === saved)
    ?? choices[0] ?? tours.find(t => t.slug === saved) ?? catalog.route
  const en = (params.get('lang') ?? lang) === 'en'

  function href(path: string, route?: Tour) {
    const url = new URL(path,'https://vinhloc.example')
    if (route || explicit || tour.id !== catalog.route.id) url.searchParams.set('tuyen',(route ?? tour).slug)
    if (en) url.searchParams.set('lang','en')
    return url.pathname + url.search + url.hash
  }

  function toggleLanguage() {
    params.set('lang', en ? 'vi' : 'en')
    void navigate({pathname, search:params.toString(), hash},{replace:true, state, preventScrollReset:true})
  }

  return {tour, en, href, toggleLanguage, stops:stampPlaces(tour), places:tourPlaces(tour)}
}

// Persist once per page, so resetting a journey cannot restore the old route
// when its child components update before the URL has been replaced.
export function useTourPreferences() {
  const {tour,en} = useTour()
  useEffect(() => {
    const value = tour.slug + ':' + (en ? 'en' : 'vi')
    const previous = readPreferences()
    if (previous === value || (!previous && !en && tour === catalog.route)) return
    try { localStorage.setItem(preferenceKey,value); session = undefined }
    catch { session = value }
  }, [tour, en])
  return en
}

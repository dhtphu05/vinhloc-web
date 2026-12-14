import { distanceKm, distanceText } from './nearby'
import type { Position } from './mapTypes'
import { createLucideIcon, Footprints, House, TreePalm, TentTree, Castle, ArrowRight, BedDouble, Star, Check, CookingPot, Landmark, LocateFixed, Mountain, Sailboat, Store, Utensils, Waves } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { Place } from '@/shared/lib/catalog'
import type { Tour } from '@/shared/lib/catalog-schema'
import { roleOf } from '@/shared/lib/tours'
import { categoryOf, englishCategories, getPin } from './mapData'
import { venueAlbum } from './venueAlbum'
import EditorialPhoto from './EditorialPhoto'

const Bridge = createLucideIcon('Bridge', [
  ['path', {d:'M2 15h20M6 20V4m12 16V4M2 10l4-4c3 8 9 8 12 0l4 4M10 11v4m4-4v4',key:'bridge'}],
])
const Pagoda = createLucideIcon('Pagoda', [
  ['path', {d:'M12 2v2M4 8q4 0 8-4 4 4 8 4H4Zm4 0v3m8-3v3M2 14l6-3h8l6 3zM6 14v6m12-6v6M3 20h18m-11 0v-3h4v3',key:'pagoda'}],
])

export function placeIcon(place: Place) {
  const category = categoryOf(place)
  if (category === 'nha-nghi') return BedDouble
  if (category === 'nha-hang') return Utensils
  if (category === 'quan-an') return CookingPot
  if (/^cầu /i.test(place.name)) return Bridge
  if (/^(chùa|thiền viện|tháp) /i.test(place.name)) return Pagoda
  if (place.kind === 'Bãi biển') return TreePalm
  if (place.kind === 'Đường mòn') return Footprints
  if (place.kind === 'Làng ven biển') return House
  if (place.kind === 'Địa điểm sự kiện') return TentTree
  if (place.name === 'Hải Vân Quan') return Castle
  if (/^bến /i.test(place.name)) return Sailboat
  if (/núi|thác|vườn quốc gia/i.test(place.kind + ' ' + place.name)) return Mountain
  if (/biển|đầm|hồ /i.test(place.name)) return Waves
  if (/chợ|nghề|sản xuất/i.test(place.kind)) return Store
  return Landmark
}

export function Thumbnail({place, shared = false}: {place:Place; shared?:boolean}) {
  const Icon = placeIcon(place)
  // Contributor previews are only shown with their credit on the venue page.
  const photo = place.venue?.preview?.publisher === 'Google Maps' ? place.image : venueAlbum(place)[0]
  return <span className="xp-route-thumb" data-kind={categoryOf(place)} aria-hidden="true" style={shared ?
    {viewTransitionName:'photo-' + place.id, viewTransitionClass:'vl-route-photo'} : undefined}>
    <EditorialPhoto photo={photo ?? null} className="xp-photo" eager={place.qrEnabled}
      fallback={<Icon size={28} strokeWidth={1.55} />} />
  </span>
}

type Props = {
  origin?: Position
  places: Place[]
  visited: Set<string>
  tour?: Tour
  en: boolean
  placeHref: (place: Place) => string
  selectedId?: string
  selectPin: (id:string) => void
}

function label(place:Place, en:boolean, tour?:Tour) {
  const type = en ? place.english?.name ?? englishCategories[categoryOf(place)] : place.kind
  if (!tour) return (place.nearby ? (en ? 'Nearby · ' : 'Lân cận · ') : '') + type
  const role = roleOf(tour,place.id)
  const roles = en ? {read:'Story',view:'Viewpoint',stop:'Stop'} : {read:'Bài đọc',view:'Góc quan sát',stop:'Điểm dừng'}
  return String(tour.placeIds.indexOf(place.id) + 1).padStart(2,'0') + ' · ' + roles[role]
}

export default function PlaceDirectory({places, origin, visited, selectedId, selectPin, en, tour, placeHref}: Props) {
  const {search} = useLocation()
  if (!places.length) return <p className="xp-no-match">{en ? 'Try a shorter place name or search by area.' : 'Thử tên địa điểm ngắn hơn hoặc tìm theo khu vực.'}</p>
  return <ol className="xp-route-list">
    {places.map(place => {
      const rating = place.venue?.rating
      return <li key={place.id}>
        <Link to={placeHref(place)} className="xp-route-link" viewTransition state={{mapSearch:search}}
          aria-current={selectedId === place.id ? 'location' : undefined}>
          <Thumbnail place={place} shared />
          <span className="xp-stop-copy">
            <small>{origin && getPin(place) && distanceText(distanceKm(origin,getPin(place)!),en)+' · '}{label(place,en,tour)}</small>
            <strong>{place.name}</strong>
            {rating && <span className="xp-venue-rating"><Star size={13} fill="currentColor" aria-hidden="true" />
              {rating.score.toLocaleString(en ? 'en' : 'vi-VN')}/{rating.scale}{place.venue?.price && ' · ' + place.venue.price.value}
            </span>}
            {visited.has(place.id) ? <span className="xp-visited"><Check size={14} /> {en ? 'Stamp saved' : 'Đã lưu dấu'}</span> :
              <span className="xp-row-summary">{en && tour && place.english ? place.english.name : place.area}</span>}
          </span>
          {!getPin(place) && <ArrowRight className="xp-route-arrow" size={18} aria-hidden="true" />}
        </Link>
        {getPin(place) && <button className="xp-pin-link" aria-label={(en ? 'Show pin for ' : 'Xem ghim ') + place.name} title={en ? 'Show on map' : 'Xem trên bản đồ'}
          onClick={() => selectPin(place.id)}><LocateFixed size={20} /></button>}
      </li>
    })}
  </ol>
}

import { ArrowRight, BookOpen, Route } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getStories, type Place } from '@/shared/lib/catalog'
import { roleOf, tourName, tours, useTour } from '@/shared/lib/tours'
import { demo, allowStamp } from '@/shared/lib/experience'
import EditorialPhoto from './EditorialPhoto'

export function roleName(role:'view'|'read'|'stop', en:boolean) {
  return (en ? {view:'Viewpoint', read:'Further reading', stop:'Stop'}
    : {view:'Góc quan sát', read:'Bài đọc', stop:'Điểm dừng'})[role]
}

export default function PlaceContinuation({place}: {place:Place}) {
  const {tour, places, href, en} = useTour(place.id)
  const index = tour.placeIds.indexOf(place.id)
  if (index < 0) return null
  const next = places.slice(index + 1).find(p => p.access !== 'paused')
  const alternative = tours.filter(t => t.id !== tour.id && t.placeIds.includes(place.id))
  const question = next && getStories(next.id)[0]?.prompt
  return <section className="xp-continue">
    <h2>{en ? 'Keep exploring' : 'Khám phá tiếp'}</h2>
    {demo && allowStamp && place.qrEnabled && place.access !== 'paused' &&
      <Link className="xp-inline-link" to={href('/q/' + place.slug)}>{en ? 'Return to check-in' : 'Về màn nhận dấu'}<ArrowRight size={16} /></Link>}
    {next && <Link className="xp-next" viewTransition to={href('/diem/' + next.slug)}>
      <span className="xp-route-thumb"><EditorialPhoto photo={next.image} eager className="xp-photo" fallback={<BookOpen size={26} />} /></span>
      <span><small>{roleName(roleOf(tour,next.id),en)}</small>
        <strong>{en && next.english ? next.english.name : next.name}</strong>
        <span>{en ? next.english?.summary : question || next.summary}</span>
      </span>
      <ArrowRight size={20} />
    </Link>}
    {[tour,...alternative].map(t => <Link key={t.id} className="xp-return-tour" to={href('/tuyen/' + t.slug,t)}>
      <Route size={19} />
      <span><small>{tour.id === t.id ? en ? 'Current route' : 'Tuyến đang xem' : en ? 'Switch route' : 'Đổi tuyến'}</small>
        {tourName(t,en)}</span><ArrowRight size={18} />
    </Link>)}
  </section>
}

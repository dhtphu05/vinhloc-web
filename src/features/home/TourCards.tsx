import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { allowStamp, demo } from '@/shared/lib/experience'
import { catalog, getPlaceById } from '@/shared/lib/catalog'
import type { Tour } from '@/shared/lib/catalog-schema'
import { roleOf, stampPlaces, tourName, useTour } from '@/shared/lib/tours'
import TourArt from './TourArt'
import './tour.css'

export function TourCover({tour,en,hero=false}:{tour:Tour;en:boolean;hero?:boolean}) {
  const [failed, setFailed] = useState(false)
  const photo = tour.coverId && getPlaceById(tour.coverId)?.image
  return <div className="tr-cover" style={{viewTransitionName:'cover-'+tour.id}}>
    {photo && !failed ? <img src={photo.src} alt={hero ? photo.alt : ''} loading={hero?'eager':'lazy'}
      style={{objectPosition:photo.focus}} onError={()=>setFailed(true)} /> :
      !photo && <TourArt id={tour.id} />}
    {hero && photo && !failed && <a target="_blank" rel="noreferrer" href={photo.source}>{en?'Photo':'Ảnh'} · {photo.author}</a>}
    {!photo && <small>{en?'Illustration':'Minh họa'}</small>}
    {failed && <small>{en?'Photo unavailable':'Ảnh chưa tải được'}</small>}
  </div>
}

export default function TourCards() {
  const {en} = useTour()
  if (!catalog.routes.length) return null
  const total = new Set(catalog.routes.flatMap(t=>t.placeIds)).size
  return <section className="vl-shell-width tr-index" id="tuyen" aria-labelledby="tr-heading">
    <div className="at-section-head">
      <h2 id="tr-heading">{en?'Choose a route':'Chọn tuyến khám phá'}</h2>
      <p>{catalog.routes.length} {en?'proposed routes':'tuyến đề xuất'} · {total} {en?'places':'địa danh'}</p>
    </div>
    <ul className="tr-cards">
      {catalog.routes.map(tour => {
        const start = tour.placeIds.find(id => roleOf(tour,id) === 'stop')
        const count = stampPlaces(tour).length
        return <li key={tour.id}><Link viewTransition to={'/tuyen/'+tour.slug+(en?'?lang=en':'')}>
          <TourCover tour={tour} en={en} />
          <span className="tr-go"><ArrowUpRight size={21} aria-hidden="true" /></span>
          <div className="tr-card-text">
            <span>{tour.placeIds.length} {en?'places':'địa danh'}{allowStamp && count>0 && <> · {count} {demo ? (en?'demo stamps':'dấu thử') : (en?'stamps':'dấu')}</>}</span>
            <h3>{tourName(tour,en)}</h3>
            <p>{en ? tour.summaryEn : tour.summary}</p>
            {start && <div><MapPin size={15} aria-hidden="true" />{getPlaceById(start)?.name} · {tour.proposed ? (en?'Pending survey':'Chờ khảo sát') : (en?'Surveyed':'Đã khảo sát')}</div>}
          </div>
        </Link></li>
      })}
    </ul>
  </section>
}

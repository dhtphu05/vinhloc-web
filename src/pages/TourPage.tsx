import { lazy, Suspense, useMemo, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, Map as MapIcon, QrCode } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useJourney } from '@/features/check-in/useJourney'
import MapBoundary from '@/features/explore/MapBoundary'
import { LocationButtons } from '@/features/explore/NearbyPanel'
import { usePosition } from '@/features/explore/nearby'
import { getPin } from '@/features/explore/mapData'
import { TourCover } from '@/features/home/TourCards'
import { allowStamp, demo, research } from '@/shared/lib/experience'
import { roleOf, tourName, tourPlaces, useTour } from '@/shared/lib/tours'
import NotFoundPage from './NotFoundPage'
import '@/features/explore/map.css'

const GeographicMap = lazy(() => import('@/features/explore/MapCanvas'))

function TourMap() {
  const {tour,en,href} = useTour()
  const [failed,setFailed] = useState(false)
  const {stamps} = useJourney()
  const navigate = useNavigate()
  const gps=usePosition()
  const pins = useMemo(()=>tourPlaces(tour).filter(getPin),[tour])
  if (failed || !pins.length || typeof ResizeObserver === 'undefined') return null
  return <div className="xp-map-panel tr-map">
    <Suspense fallback={<p>{en?'Loading map…':'Đang tải bản đồ…'}</p>}>
      <GeographicMap position={gps.position} locateRequest={gps.locateRequest} following={gps.following} planning={false} onStopFollowing={gps.stop} places={pins} en={en} selectedId={null} routeIds={tour.placeIds}
        visited={new Set(allowStamp ? stamps.map(s=>s.placeId) : [])} onFailure={()=>setFailed(true)}
        onSelect={id => void navigate(href('/diem/'+pins.find(p=>p.id===id)!.slug))} />
    </Suspense>
    <LocationButtons en={en} gps={gps} show/>
    <p>{pins.length}/{tour.placeIds.length} {en?'places pinned · Locations are approximate':'địa danh có ghim · Vị trí tham khảo'}</p>
  </div>
}

export default function TourPage() {
  const {slug} = useParams()
  const {tour,en,places,stops,href} = useTour()
  const {stamps} = useJourney()
  if (tour.slug !== slug) return <NotFoundPage />
  const visited = new Set(allowStamp ? stamps.map(s=>s.placeId) : [])
  const progress = stops.filter(p=>visited.has(p.id)).length
  const start = places.find(p=>roleOf(tour,p.id)==='stop' && p.access!=='paused')
  const labels = en ? {stop:'Stop',read:'Reading',view:'Viewpoint'} :
    {stop:'Điểm dừng',read:'Bài đọc',view:'Góc quan sát'}
  return <article className="vl-shell-width tr-page">
    <Link className="tr-back" to="/#tuyen"><ArrowLeft size={17} />{en?'All routes':'Tất cả tuyến'}</Link>
    <header className="tr-hero">
      <div>
        <p className="tr-kicker">{en?'Proposed route':'Tuyến đề xuất'} · {places.length} {en?'places':'địa danh'}</p>
        <h1>{tourName(tour,en)}</h1>
        <p>{en?tour.summaryEn:tour.summary}</p>
        <nav>
          <Link to={href('/ban-do')}><MapIcon size={18}/>{en?'View map':'Xem bản đồ'}</Link>
          {demo && !research && stops.length>0 && <Link to={href('/demo-qr')}><QrCode size={18}/>{en?'Open QR codes':'Mở bộ mã QR'}</Link>}
        </nav>
      </div>
      <TourCover key={tour.id} tour={tour} en={en} hero />
    </header>
    <div className="tr-body">
      <section>
        <div className="tr-heading">
          <h2>{en?'Along the route':'Dọc theo tuyến'}</h2>
          {allowStamp && stops.length>0 && <Link to={href('/hanh-trinh')}>{progress}/{stops.length} {en?'stamps':'dấu'} <ArrowUpRight size={16}/></Link>}
        </div>
        <p>{en?'The order and entrances still need a field survey.':'Thứ tự và lối vào đang chờ khảo sát thực địa.'}</p>
        <ol aria-label={en?'Places':'Các địa danh'}>
          {places.map((place,index)=>{
            const grouped = tour.clusterIds?.includes(place.id)
            const role = roleOf(tour,place.id)
            return <li key={place.id} className={grouped?'tr-group':undefined}>
              {tour.clusterIds?.[0] === place.id && <h3>{en?'Túy Vân complex':'Cụm di tích Túy Vân'}</h3>}
              <Link to={href('/diem/'+place.slug)}>
                <span className="tr-number" data-saved={visited.has(place.id)}>
                  {visited.has(place.id) ? <Check size={18} aria-label={en?'Saved':'Đã lưu'} /> : String(index+1).padStart(2,'0')}
                </span>
                <div><strong>{place.name}</strong>
                  <p>{en ? place.english?.name : labels[role]} · {en?labels[role]:place.kind}</p>
                  {role==='stop' && place.access !== 'verified' && <small>{place.access==='paused' ? (en?'Temporarily closed':'Tạm nghỉ') : (en?'Access unconfirmed':'Chờ xác minh lối vào')}</small>}
                </div>
                <ChevronRight size={19} aria-hidden="true" />
              </Link>
            </li>
          })}
        </ol>
      </section>
      <aside>
        <MapBoundary key={tour.id} fallback={null}><TourMap /></MapBoundary>
        {start && <Link className="tr-start" to={href('/diem/'+start.slug)}>
          {en?'Start with':'Bắt đầu từ'} {start.name}<ChevronRight size={17} />
        </Link>}
      </aside>
    </div>
  </article>
}

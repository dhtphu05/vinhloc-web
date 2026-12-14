import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, CalendarDays, Check, ChevronLeft, MapPin, Navigation, ScanLine, Share2, ShoppingBasket } from 'lucide-react'
import { Link, useLocation, useNavigationType, useParams } from 'react-router-dom'
import TourArt from '@/features/home/TourArt'
import PlaceVisual from '@/features/home/PlaceVisual'
import VenueDetail from '@/features/explore/VenueDetail'
import { canDirect, roleOf, useTour } from '@/shared/lib/tours'
import PlaceContinuation, { roleName } from '@/features/explore/PlaceContinuation'
import PlaceDiagram from '@/features/explore/PlaceDiagram'
import { GuideProvider } from '@/features/guide/Guide'
import Memories from '@/features/memories/Memories'
import PlaceStory from '@/features/explore/PlaceStory'
import OfferingList from '@/features/explore/OfferingList'
import { getOfferings, getPlaceBySlug, getSources, getStories, type Place } from '@/shared/lib/catalog'
import { allowStamp, demo, personalized } from '@/shared/lib/experience'
import NotFoundPage from './NotFoundPage'
import '@/features/explore/explore.css'
import '@/features/explore/field-guide.css'
import '@/features/explore/place-detail.css'

function SharePlace({ place, en=false }: { place: Place; en?:boolean }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const url = new URL('/diem/' + place.slug, import.meta.env.VITE_SITE_URL || window.location.origin).href
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: place.name, url })
      else { await navigator.clipboard.writeText(url); setStatus('copied') }
    } catch (err) {
      if (!(err instanceof Error && err.name === 'AbortError')) setStatus('manual')
    }
  }
  return <div className="xp-sharing">
    <button className="xp-outline" aria-label={en ? 'Share place' : 'Chia sẻ địa điểm'} onClick={share}>
      {status === 'copied' ? <Check size={17} /> : <Share2 size={17} />}{en ? 'Share' : 'Chia sẻ'}
    </button>
    {status === 'copied' && <span role="status">{en ? 'Link copied.' : 'Đã sao chép liên kết.'}</span>}
    {status === 'manual' && <label>{en ? 'Copy link' : 'Sao chép liên kết'}<input readOnly value={url} onFocus={e => e.currentTarget.select()} /></label>}
  </div>
}

function PlaceContent({ place }: { place: Place }) {
  const location = useLocation()
  const choice = new URLSearchParams(location.search).get('chon')
  const intent = choice === 'mua' ? 'buy' : choice === 'trai-nghiem' ? 'visit' : null
  const navigationType = useNavigationType()
  const [departure, setDeparture] = useState<{key:string; tab:string}>()
  const returnLink = useRef<HTMLAnchorElement>(null)
  const returning = navigationType === 'POP' && departure?.key === location.key
  useLayoutEffect(() => {
    if (!intent && returning) returnLink.current?.focus({preventScroll:true})
    if (!intent && location.state?.fromGuide && navigationType === 'PUSH') window.scrollTo({top:0,behavior:'instant'})
  }, [intent, returning, navigationType, location.state])
  const stories = getStories(place.id)
  const storyId = stories.find(story => location.hash === '#chuyen-' + story.id)?.id
  const storyMode = location.hash === '#cau-chuyen' || Boolean(storyId)
  const buy = getOfferings(personalized ? place.id : undefined, 'buy')
  const visit = getOfferings(personalized ? place.id : undefined, 'visit')
  const {tour,en,href} = useTour(place.id)
  const index = tour.placeIds.indexOf(place.id)
  const role = roleOf(tour,place.id)
  const paused = place.access === 'paused'
  const local = index >= 0
  const translated = en ? place.english : undefined
  const hasArt = index === 0 && ['R04','R05','R06'].includes(tour.id)
  const hasDiagram = stories.length > 0 && ['P05','P06'].includes(place.id) && !place.image
  const pin = place.referencePin || place.coordinates

  const mapSearch = location.state?.mapSearch
  const fromMap = typeof mapSearch === 'string'
  const pinParams = new URLSearchParams(fromMap ? mapSearch : '')
  if (!fromMap && local && (tour.id !== 'R01' || new URLSearchParams(location.search).has('tuyen'))) {
    pinParams.set('tuyen',tour.slug)
  }
  if (en) pinParams.set('lang','en')
  else pinParams.delete('lang')
  const backToMap = pinParams.size ? '/ban-do?' + pinParams : '/ban-do'
  pinParams.set('xem','ban-do')
  pinParams.set('diem',place.id)
  if (place.venue) return <VenueDetail place={place} venue={place.venue} backToMap={backToMap}
    pinUrl={'/ban-do?' + pinParams} share={<SharePlace place={place} />} />
  if (intent) return <OfferingList place={place} intent={intent} offerings={intent === 'buy' ? buy : visit} hasAlternate={(intent === 'buy' ? visit : buy).length > 0} hasStory={stories.length > 0} />
  return <article className="xp-page xp-place">
    <div className="xp-place-bar">
      <Link to={backToMap} className="xp-back"><ChevronLeft size={16} />{en ? 'All stops' : 'Các điểm dừng'}</Link>
      <SharePlace place={place} en={en} />
    </div>
    <div className={place.image || hasArt ? 'xp-place-top' : 'xp-place-top xp-place-no-photo'}>
      {place.image ? <figure className="xp-place-visual"><PlaceVisual place={place} variant="detail" />
        <figcaption>
          <span>{translated?.caption || place.image.alt}</span>
          {place.image.source.startsWith('https://') ?
            <a href={place.image.source} target="_blank" rel="noreferrer">{place.image.author} · {place.image.license}<ArrowUpRight size={13} /></a>
            : place.image.author}
        </figcaption>
      </figure> : hasArt ? <figure className="xp-place-visual">
        <TourArt id={tour.id} />
        <figcaption>{en ? 'Route illustration' : 'Minh họa tuyến'} · {place.area}</figcaption>
      </figure> : hasDiagram ? <PlaceDiagram id={place.id} en={en} /> :
        <aside className="xp-place-context" aria-label={en ? 'Place information' : 'Thông tin địa danh'}>
          <p className="xp-kicker"><MapPin size={16} />{en ? 'Area' : 'Khu vực'}</p><strong>{place.area}</strong>
          <div className="xp-story-sources"><span>{en ? 'Sources' : 'Nguồn về địa điểm'}</span>
            {getSources(place.sourceIds).map(s => <a href={s.url} key={s.id} target="_blank" rel="noreferrer" lang="vi">{s.title}<ArrowUpRight size={14} /></a>)}
          </div>
        </aside>}
      <header className="xp-place-heading">
        <p className="xp-kicker"><MapPin size={16} /> {place.nearby && (en ? 'Nearby · ' : 'Lân cận · ')}{translated?.name || place.kind}
          {local && <span> · {roleName(role,en)} {String(index + 1).padStart(2,'0')}</span>}</p>
        <h1 lang="vi">{place.name}</h1><p className="xp-lede">{translated?.summary || place.summary}</p>
        <div className="xp-actions">
          {demo && allowStamp && place.qrEnabled && !paused && role === 'stop' && <Link className="xp-primary" to={href('/q/' + place.slug)} viewTransition aria-label={(en ? 'Open demo QR · ' : 'Mở QR thử tại ') + place.shortName}>
            <ScanLine size={18} />{en ? 'Open demo QR' : 'Mở QR thử'}
          </Link>}
          {pin && <Link className="xp-outline" to={'/ban-do?' + pinParams}>
            <MapPin size={17} />{en ? 'View on map' : 'Xem trên bản đồ'}
          </Link>}
          {role === 'stop' && canDirect(place) && place.coordinates && <a className="xp-outline" href={'https://www.openstreetmap.org/directions?to=' + place.coordinates.lat + '%2C' + place.coordinates.lng} target="_blank" rel="noreferrer"><Navigation size={16} />{en ? 'Directions' : 'Chỉ đường'}</a>}
        </div>
        {local && !canDirect(place) && <p className="xp-access">{paused
          ? (en ? 'Temporarily closed.' : 'Tạm ngừng đón khách.')
          : role === 'read' ? (en ? 'For reading only.' : 'Chỉ giới thiệu qua tư liệu.')
          : (en ? 'Access has yet to be verified.' : 'Lối vào đang chờ xác minh.')}</p>}
      </header>
    </div>
    {(local || stories.length > 0 || buy.length > 0 || visit.length > 0) && <div className="xp-place-body">
      <nav className="xp-place-nav" aria-label={en ? 'Explore this place' : 'Khám phá địa điểm'}>
        {stories.length > 0 && <Link aria-current="location" to={href('/diem/' + place.slug + '#cau-chuyen')}><BookOpen size={17} />{en ? 'Stories' : 'Câu chuyện'}</Link>}
        {(local || buy.length > 0) && <Link to={href('/diem/' + place.slug + '?chon=mua')} viewTransition ref={departure?.tab === 'buy' ? returnLink : undefined}
          onClick={() => setDeparture({key:location.key,tab:'buy'})}><ShoppingBasket size={17} />{en ? 'Local food' : 'Đặc sản'}</Link>}
        {(local || visit.length > 0) && <Link to={href('/diem/' + place.slug + '?chon=trai-nghiem')} viewTransition ref={departure?.tab === 'visit' ? returnLink : undefined}
          onClick={() => setDeparture({key:location.key,tab:'visit'})}><CalendarDays size={17} />{en ? 'Experiences' : 'Trải nghiệm'}</Link>}
      </nav>
      <div className="xp-place-reading">
        <GuideProvider placeId={place.id} en={en}>
          <PlaceStory stories={stories} reveal={storyMode} storyId={storyId} preserveScroll={returning} en={en}>
            {place.id === 'P06' && <p className="xp-craft">{en ? 'Where does a jar of mắm begin?' : 'Một hũ mắm bắt đầu từ đâu?'}</p>}
            {!hasDiagram && <PlaceDiagram id={place.id} en={en} />}
          </PlaceStory>
          {place.qrEnabled && <Memories place={place} en={en} variant="place"/>}
        </GuideProvider>
        {local && <PlaceContinuation place={place} />}
      </div>
    </div>}
  </article>
}

export default function PlacePage() {
  const place = getPlaceBySlug(useParams().slug)
  return place ? <PlaceContent key={place.id} place={place} /> : <NotFoundPage place />
}

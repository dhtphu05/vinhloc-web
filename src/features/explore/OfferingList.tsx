import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, ChevronLeft, ChevronRight, Footprints, Landmark, MapPin, Navigation, Phone, ShoppingBasket, X } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { useLayoutEffect, useRef, useState } from 'react'
import { getPlaceById, getSources, type Place, type ResolvedOffering } from '@/shared/lib/catalog'
import { allowStamp, demo, personalized } from '@/shared/lib/experience'
import { useTour } from '@/shared/lib/tours'
import SheetHandle from '@/shared/ui/SheetHandle'
import EditorialPhoto from './EditorialPhoto'

const statusLabels = (en:boolean) => en ? {
  available:'Open for visits', appointment:'By appointment', paused:'Temporarily closed', unknown:'Hours unconfirmed',
} : {
  available: 'Có thể ghé', appointment: 'Cần hẹn', paused: 'Tạm nghỉ', unknown: 'Chưa rõ giờ',
}
const statusOrder = ['available', 'appointment', 'unknown', 'paused'] as const

function ReadingLinks({ place, hasStory }: { place: Place; hasStory: boolean }) {
  const {href, en} = useTour(place.id)
  return <nav className="xp-reading-links" aria-label={en ? 'Read on or return to your journey' : 'Đọc tiếp và trở lại hành trình'}>
    {hasStory && <Link to={href('/diem/' + place.slug + '#cau-chuyen')}><BookOpen size={16} />{en ? 'Read the story' : 'Đọc câu chuyện'}</Link>}
    {demo && allowStamp && place.qrEnabled && place.access !== 'paused' && <Link to={href('/q/' + place.slug)} viewTransition><Footprints size={16} />{en ? 'Open check-in' : 'Mở màn nhận dấu'}</Link>}
    {allowStamp && <Link to={href('/hanh-trinh')}>{en ? 'My journey' : 'Hành trình của tôi'} <ArrowRight size={15} /></Link>}
  </nav>
}

function OfferingDetails({ offering, place, hasStory }: { offering: ResolvedOffering; place: Place; hasStory: boolean }) {
  const buying = offering.intent === 'buy'
  const {en} = useTour(place.id)
  const labels = statusLabels(en)
  const section = en ? (buying ? 'Sales information' : 'Visiting information') : (buying ? 'Thông tin nơi bán' : 'Điều kiện ghé thăm')
  const price = offering.product?.priceVnd
  const [lead, ...body] = offering.description.split(/\n\s*\n/)
  const translation = en && offering.english?.summary
  const sources = getSources(offering.sourceIds ?? [])
  return <>
    <Dialog.Title>{offering.name}</Dialog.Title>
    <Dialog.Description className="xp-profile-lede" lang={translation ? 'en' : 'vi'}>{translation || lead}</Dialog.Description>
    {offering.image && <figure className="xp-profile-photo"><img src={offering.image.src} alt={offering.image.alt} style={{objectPosition:offering.image.focus}} /><figcaption>{en ? 'Photo' : 'Ảnh'} {offering.image.author}</figcaption></figure>}
    {translation
      ? <details className="xp-story"><summary>Full text in Vietnamese<ChevronRight size={17} /></summary>
          <div className="xp-story-prose" lang="vi">{[lead, ...body].map((text, index) => <p key={index}>{text}</p>)}</div>
        </details>
      : <div className="xp-story-prose" lang="vi">{body.map((text, index) => <p key={index}>{text}</p>)}</div>}
    {sources.length > 0 && <div className="xp-story-sources xp-profile-sources"><strong>{en ? 'Sources' : 'Nguồn tư liệu'}</strong>
      {sources.map(s => <a key={s.id} href={s.url} target="_blank" rel="noreferrer">{s.publisher} · {s.title}<ArrowUpRight size={14} /></a>)}
    </div>}
    <section className="xp-profile-venue" aria-label={section}>
      <h3>{section}</h3>
      {demo && <p className="xp-fine">{en ? 'This is an example provider for the demo.' : buying ? 'Nơi bán trong bản thử là ví dụ minh họa.' : 'Điểm đón trong bản thử là ví dụ minh họa.'}</p>}
      <dl className="xp-facts">
        <div><dt>{en ? 'Provider' : 'Cơ sở'}</dt><dd>{offering.provider.name}</dd></div>
        <div><dt>{en ? 'Access' : 'Điều kiện ghé'}</dt><dd>{labels[offering.status]}</dd></div>
        {offering.address && <div><dt>{en ? (buying ? 'Sales address' : 'Meeting point') : (buying ? 'Nơi bán' : 'Điểm đón')}</dt><dd>{offering.address}</dd></div>}
        {offering.hours && <div><dt>{en ? (buying ? 'Opening hours' : 'Visiting hours') : (buying ? 'Giờ bán' : 'Giờ đón')}</dt><dd>{offering.hours}</dd></div>}
        {typeof price === 'number' && offering.product?.unit && <div><dt>{en ? 'Price' : 'Giá'}</dt><dd>{price.toLocaleString('vi-VN')} ₫ / {offering.product.unit}</dd></div>}
        {offering.durationMinutes != null && <div><dt>{en ? 'Duration' : 'Thời lượng'}</dt><dd>{offering.durationMinutes} {en ? 'min' : 'phút'}</dd></div>}
        {offering.host && <div><dt>{en ? 'Host' : 'Người tiếp đón'}</dt><dd>{offering.host}</dd></div>}
        {personalized && offering.status !== 'paused' && offering.verifiedAt && offering.travelMinutes != null && offering.travelMode && <div><dt>{en ? 'Travel' : 'Di chuyển'}</dt><dd>{offering.travelMinutes} {en ? 'min' : 'phút'} · {offering.travelMode}</dd></div>}
        {offering.verifiedAt && <div><dt>{en ? 'Last checked' : 'Ngày rà thông tin'}</dt><dd>{new Date(offering.verifiedAt).toLocaleDateString(en ? 'en-GB' : 'vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</dd></div>}
      </dl>
      {offering.status === 'available' && offering.verifiedAt && offering.address && offering.directionsUrl
        ? <a className="xp-primary" href={offering.directionsUrl} target="_blank" rel="noreferrer"><Navigation size={17} />{en ? 'Directions' : 'Chỉ đường'}</a>
        : offering.status !== 'paused' && offering.contactUrl &&
          <a className="xp-primary" href={offering.contactUrl}><Phone size={17} />{en ? (buying ? 'Ask first' : 'Ask about times') : (buying ? 'Hỏi trước' : 'Hỏi lịch')}</a>}
    </section>
    <ReadingLinks place={place} hasStory={hasStory} />
  </>
}

export default function OfferingList({ place, intent, offerings, hasStory, hasAlternate }: {
  place: Place; intent: 'buy' | 'visit'; offerings: ResolvedOffering[]; hasStory: boolean; hasAlternate: boolean
}) {
  const location = useLocation()
  const {href, en, tour} = useTour(place.id)
  const labels = statusLabels(en)
  const baseUrl = '/diem/' + place.slug
  const buyUrl = href(baseUrl + '?chon=mua')
  const visitUrl = href(baseUrl + '?chon=trai-nghiem')
  const navigationType = useNavigationType()
  const navigate = useNavigate()
  const heading = useRef<HTMLHeadingElement>(null)
  const tabs = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLAnchorElement | null>(null)
  const query = new URLSearchParams(location.search)
  const activeId = offerings.find(o => o.id === query.get('muc'))?.id
  // Radix retains the sheet during its exit animation, including on browser Back.
  const [displayId, setDisplayId] = useState(activeId)
  if (activeId && displayId !== activeId) setDisplayId(activeId)
  const active = offerings.find(o => o.id === displayId)
  const buying = intent === 'buy'
  const branchUrl = buying ? buyUrl : visitUrl
  useLayoutEffect(() => {
    if (!activeId && !trigger.current && heading.current && !tabs.current?.contains(document.activeElement)) {
      heading.current.focus({preventScroll:true})
      if (navigationType === 'PUSH' && window.scrollY) window.scrollTo({top:0,behavior:'instant'})
    }
  }, [branchUrl, activeId, location.pathname, navigationType])
  function closeDetails() {
    if (location.state?.offeringFromList) navigate(-1)
    else navigate(branchUrl, { replace: true, preventScrollReset: true })
  }
  const groups = buying ? [{ label:'', rows:offerings }] :
    statusOrder.map(status => ({ label:labels[status], rows:offerings.filter(o => o.status === status) }))
  return <article className="xp-page xp-guide">
    <Link to={href(baseUrl)} state={{fromGuide:true}} className="xp-back" viewTransition><ChevronLeft size={16} />{place.name}</Link>
    <div className="xp-guide-layout">
      <header className="xp-guide-cover" style={{viewTransitionName:'photo-' + place.id, viewTransitionClass:'vl-route-photo'}}>
        <EditorialPhoto photo={place.image} className="xp-cover-image" eager fallback={
          place.kind === 'Đình làng' && <Landmark className="xp-cover-mark" aria-hidden="true" />
        } />
        <div className="xp-cover-type">
          <p><MapPin size={15} />{personalized ? place.name : 'Vinh Lộc'}</p>
          <h1 id="explore-offerings-title" ref={heading} tabIndex={-1}>{en ? (buying ? 'Find local products' : 'Meet local makers') : (buying ? 'Tìm đặc sản' : 'Ghé trải nghiệm')}</h1>
        </div>
      </header>
      <section className="xp-guide-index" aria-label={en ? (buying ? 'Local products' : 'Experiences') : (buying ? 'Danh sách đặc sản' : 'Danh sách trải nghiệm')}>
        <nav className="xp-branch-tabs" aria-label={en ? 'Choose a category' : 'Chọn nội dung'} ref={tabs}>
          {(buying || hasAlternate) && <Link to={buyUrl} aria-current={buying ? 'page' : undefined}><ShoppingBasket size={17} />{en ? 'Local food' : 'Đặc sản'}</Link>}
          {(!buying || hasAlternate) && <Link to={visitUrl} aria-current={!buying ? 'page' : undefined}><CalendarDays size={17} />{en ? 'Experiences' : 'Trải nghiệm'}</Link>}
        </nav>
        {demo && offerings.length > 0 && <p className="xp-guide-note">{en ? 'Demo listings are for illustration only.' : buying
          ? 'Nơi bán trong bản thử chỉ để minh họa.'
          : 'Điểm đón trong bản thử chỉ để minh họa.'}</p>}
        {offerings.length === 0 && <div className="xp-empty">
          <p>{en ? (buying ? 'No verified seller at this stop yet.' : 'No confirmed visiting hours yet.') : buying ? 'Chưa có thông tin bán đã xác minh tại điểm này.' : 'Chưa có lịch đón khách được xác minh.'}</p>
          <Link className="xp-inline-link" to={href('/ban-do')}>{en ? 'See all stops' : 'Xem các điểm dừng'} <ArrowRight size={16} /></Link>
          {tour.placeIds.includes(place.id) && <Link className="xp-inline-link" to={href('/tuyen/' + tour.slug)}>{en ? 'Back to route' : 'Về tuyến khám phá'}<ArrowRight size={16} /></Link>}
        </div>}
        {groups.filter(g => g.rows.length).map(g => <div key={g.label} className="xp-offer-group">
          {g.label && <h2 className="xp-status-heading">{g.label}</h2>}
          <ul className="xp-profile-list">{g.rows.map(o => <li key={o.id}>
            <Link to={branchUrl + '&muc=' + encodeURIComponent(o.id)} state={{offeringFromList:true}}
              preventScrollReset aria-haspopup="dialog" onClick={e => {trigger.current = e.currentTarget}}>
              <span className="xp-offer-thumb" aria-hidden="true">
                <EditorialPhoto photo={o.image ?? null} className="xp-photo" fallback={buying ? <ShoppingBasket /> : <CalendarDays />} />
              </span>
              <span className="xp-profile-text"><strong>{o.name}</strong>
                <span className="xp-preview-prose">{en && o.english?.summary || o.description.split(/\n\s*\n/)[0]}</span>
                {buying && <small className="xp-availability">{o.status === 'available' && o.verifiedAt && personalized
                  ? (en ? 'Sells ' : 'Có bán ') + (o.product?.name || o.name)
                  : labels[o.status]}</small>}
                <small>{!personalized && (getPlaceById(o.placeId)?.shortName || place.shortName) + ' · '}{o.provider.name}{o.hours ? ' · ' + o.hours : ''}</small>
              </span><span className="xp-profile-arrow"><ChevronRight size={19} aria-hidden="true" /></span>
            </Link>
          </li>)}</ul>
        </div>)}
        <ReadingLinks place={place} hasStory={hasStory} />
      </section>
    </div>
    <Dialog.Root open={!!activeId} onOpenChange={open => { if (!open && activeId) closeDetails() }}>
      {active && <Dialog.Portal><Dialog.Overlay className="xp-scrim" />
        <Dialog.Content className="xp-detail-sheet xp-profile-sheet" onCloseAutoFocus={e => {
          e.preventDefault()
          const target = trigger.current || heading.current
          target?.focus({preventScroll:true})
          trigger.current = null
        }}>
          <div className="xp-profile-toolbar">
            <SheetHandle onDismiss={closeDetails} />
            <div className="xp-toolbar-row">
              <p className="xp-kicker">{buying ? <ShoppingBasket size={16} /> : <CalendarDays size={16} />}
                {en ? (buying ? 'Local food' : 'Experiences') : (buying ? 'Đặc sản' : 'Trải nghiệm')} · {getPlaceById(active.placeId)?.shortName || place.shortName}
              </p>
              <Dialog.Close aria-label={en ? 'Close details' : 'Đóng chi tiết'} className="xp-close"><X size={20} /></Dialog.Close>
            </div>
          </div>
          <div className="xp-profile-article">
            <OfferingDetails offering={active} place={place} hasStory={hasStory} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>}
    </Dialog.Root>
  </article>
}

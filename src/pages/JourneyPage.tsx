import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Link, useNavigate } from 'react-router-dom'
import { Check, ChevronRight, Flag, Footprints, Map, MapPin, QrCode, RotateCcw } from 'lucide-react'
import { resetDemo, useDemoMemory } from '@/features/check-in/demoMemory'
import RouteContinuation from '@/features/check-in/RouteContinuation'
import StorageIssue from '@/features/check-in/StorageIssue'
import { formatStamp, routeProgress, type Stamp } from '@/features/check-in/stampStore'
import { useJourney } from '@/features/check-in/useJourney'
import TourArt from '@/features/home/TourArt'
import { stampPlaces, tourName, tours, useTour } from '@/shared/lib/tours'
import { getPlaceById } from '@/shared/lib/catalog'
import { allowStamp, demo, research } from '@/shared/lib/experience'
import '@/features/check-in/check-in.css'
import '@/features/check-in/journey.css'

const visitDate = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' })

function ResetDemo({ invalid }: { invalid: boolean }) {
  const navigate = useNavigate()
  const {en} = useTour()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await resetDemo()
      void navigate('/hanh-trinh',{replace:true})
      setOpen(false)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return <Dialog.Root open={open} onOpenChange={value => {
    if (busy) return
    setOpen(value)
    setFailed(false)
  }}>
    <Dialog.Trigger className="ck-text-action ck-reset"><RotateCcw size={16} aria-hidden="true" />{en?'Reset demo':'Làm lại demo'}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="ck-reset-veil" />
      <Dialog.Content role="alertdialog" className="ck-reset-dialog">
        <Dialog.Title>{en?'Reset demo?':'Làm lại demo?'}</Dialog.Title>
        <Dialog.Description>
          {invalid && (en?'The journey could not be read. ':'Hành trình hiện tại chưa đọc được. ')}
          {en?'All demo stamps, visits and preferences on this browser will be erased.':'Tất cả dấu, lịch sử ghé điểm, tuyến đã chọn và ngôn ngữ của bản demo trên trình duyệt này sẽ bị xóa.'}
        </Dialog.Description>
        {failed && <p role="alert">Chưa xóa được dữ liệu. Hãy thử lại.</p>}
        <div>
          <Dialog.Close disabled={busy}>{en?'Cancel':'Hủy'}</Dialog.Close>
          <button type="button" disabled={busy} onClick={confirm}>{en?'Delete and reset':'Xóa và làm lại'}</button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

function Stamps({ stamps, recent }: { stamps: Stamp[]; recent?: string }) {
  const {en,href} = useTour()
  return <ol className="ck-timeline">
    {stamps.map(stamp => {
      const place = getPlaceById(stamp.placeId)
      const receipt = <>
        <span className="ck-mini-stamp">{en?'Stamp':'Dấu'} {formatStamp(stamp.number)}</span>
        <span className="ck-stop"><strong>{place?.name ?? 'Điểm đã lưu'}</strong>
          <span className="ck-stop-meta">
            {recent === stamp.placeId && <span>{en?'Recent visit':'Vừa ghé'}</span>}
            <time dateTime={stamp.createdAt}>{visitDate.format(new Date(stamp.createdAt))}</time>
          </span>
        </span>
      </>
      return <li key={stamp.placeId}>{place ?
        <Link to={href((place.qrEnabled ? '/q/' : '/diem/') + place.slug)}>{receipt}<ChevronRight size={20} aria-hidden="true" /></Link> :
        <div className="ck-archived">{receipt}</div>}</li>
    })}
  </ol>
}

export default function JourneyPage() {
  const navigate = useNavigate()
  const {tour, en, stops:routePlaces, href} = useTour()
  const { status, stamps } = useJourney()
  const { lastPlaceId } = useDemoMemory()
  const recent = routePlaces.find(place => place.id === lastPlaceId)
  const resume = recent && !stamps.some(stamp => stamp.placeId === recent.id)
  const ids = routePlaces.map(p=>p.id)
  const visited = routeProgress(stamps, ids)
  const onRoute = stamps.filter(s => ids.includes(s.placeId))
  const outside = stamps.filter(s => !ids.includes(s.placeId))
  const coverPhoto = recent?.image ?? getPlaceById(tour.coverId ?? '')?.image ?? routePlaces[0]?.image
  const showProgress = allowStamp && ids.length > 0 && status !== 'invalid'
  const complete = showProgress && visited === ids.length
  return <div className="ck-journey vl-shell-width" data-complete={complete && demo && !research}>
    <header className="ck-journey-header">
      <h1>{en?'My journey':'Hành trình của tôi'}</h1>
      <p>{status === 'session' ? (en?'Stamps last for this session only.':'Dấu chân chỉ được giữ trong lần mở này.') : (en?'Stamps are saved in this browser.':'Dấu chân được lưu trên trình duyệt này.')}</p>
      {tours.length > 1 && <select className="ck-tour-select" aria-label={en?'Selected route':'Tuyến đang xem'}
        value={tour.slug} onChange={e=>{
          const selected=tours.find(t=>t.slug===e.target.value)!
          void navigate(href('/hanh-trinh',selected),{preventScrollReset:true})
        }}>
        {tours.map(t=>{
          const stops=stampPlaces(t).map(p=>p.id)
          const badge = allowStamp && stops.length && status!=='invalid' ? routeProgress(stamps,stops)+'/'+stops.length+' · ' : ''
          return <option value={t.slug} key={t.id}>{badge}{tourName(t,en)}</option>
        })}
      </select>}
    </header>
    <div className="ck-journey-grid">
      {showProgress && <section className="ck-progress" aria-label="Tiến độ tuyến đề xuất">
        <div className="ck-cover-photo" aria-hidden="true" style={coverPhoto ? {
          backgroundImage: 'url(' + JSON.stringify(coverPhoto.src) + ')',
          backgroundPosition: coverPhoto.focus,
        } : undefined}>{!coverPhoto && tour.id !== 'R01' && <TourArt id={tour.id} />}</div>
        <div className="ck-cover-title">
          {complete ? <Flag size={21} aria-hidden="true" /> : <Footprints size={22} aria-hidden="true" />}
          <strong aria-live="polite">{visited}/{ids.length} {en?'stops':'điểm'}</strong>
        </div>
        <ol className="ck-stages" aria-label="Các điểm trên tuyến">
          {routePlaces.map(place => {
            const collected = onRoute.some(stamp => stamp.placeId === place.id)
            return <li key={place.id} className={collected ? 'is-collected' : undefined}>
              <Link to={href('/diem/' + place.slug)}>
                <span className="ck-stage-mark" aria-hidden="true">{collected && <Check size={13} strokeWidth={3} />}</span>
                <span>{place.shortName}</span>
                <span className="sr-only">{en ? (collected?'Saved':'Not saved') : collected ? 'Đã lưu' : 'Chưa lưu'}</span>
              </Link>
            </li>
          })}
        </ol>
      </section>}
      <section className={'ck-records' + (showProgress && stamps.length === 0 ? ' ck-records-empty' : '')} aria-label="Các dấu đã lưu">
        {!allowStamp ? <p>Phiên này chưa mở nhận dấu.</p> : status === 'invalid' ? <StorageIssue en={en} /> :
          stamps.length === 0 ? <h2>{en?'No stamps yet.':'Bạn chưa lưu dấu nào.'}</h2> : <>
            {onRoute.length > 0 && <><h2>{en ? (complete?'Route complete':'Route stamps') : complete ? 'Đã đủ dấu trên tuyến' : 'Dấu trên tuyến'}</h2><Stamps stamps={onRoute} recent={lastPlaceId} /></>}
            {outside.length > 0 && <><h2>{en?'Other visits':'Điểm đã ghé ngoài tuyến'}</h2><Stamps stamps={outside} /></>}
          </>}
        {showProgress && (resume ?
          <Link to={href('/q/' + recent.slug)} className="ck-resume">
            <MapPin size={22} aria-hidden="true" />
            <span>{en?'Recent visit':'Vừa ghé'}<strong>{recent.name}</strong></span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link> :
          <RouteContinuation stamps={stamps} currentId={recent?.id} />)}
        <div className="ck-book-actions">
          <Link to={href('/ban-do')} className="ck-button ck-map-button"><Map size={17} />{en?'View map':'Xem bản đồ'}</Link>
          {complete && demo && !research && <Link to={href('/demo-qr')} className="ck-text-action"><QrCode size={17} />{en?'QR codes':'Xem bộ QR'}</Link>}
          {demo && !research && <ResetDemo invalid={status === 'invalid'} />}
        </div>
      </section>
    </div>
  </div>
}

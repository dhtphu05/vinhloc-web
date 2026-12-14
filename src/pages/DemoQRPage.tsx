import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, ChevronRight, Landmark, MapPin, Route, Smartphone, Wifi } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { demo, research } from '@/shared/lib/experience'
import { catalog } from '@/shared/lib/catalog'
import { tours, useTour, tourName, stampPlaces } from '@/shared/lib/tours'
import TourArt from '@/features/home/TourArt'
import PhoneAddress from '@/features/qr-demo/PhoneAddress'
import QrPrint from '@/features/qr-demo/QrPrint'
import { isLanHost, resolvePhoneOrigin, saveManualPhoneOrigin, validatePhoneOrigin } from '@/features/qr-demo/phoneOrigin'
import NotFoundPage from './NotFoundPage'
import '@/features/qr-demo/demo-qr.css'

function DemoDesk() {
  const {tour, en, href, stops} = useTour()
  const available = tours.filter(item => stampPlaces(item).length)
  const [params, setParams] = useSearchParams()
  const selected = stops.find(place => place.slug === params.get('diem')) ?? stops[0]
  const currentOrigin = window.location.origin
  const [origin, setOrigin] = useState(() => resolvePhoneOrigin(currentOrigin, import.meta.env.VITE_DEMO_ORIGIN))
  const localNetwork = origin && isLanHost(new URL(origin).hostname)
  const canChangeAddress = !validatePhoneOrigin(currentOrigin)
  if (!selected) return <NotFoundPage />
  const where = href('/q/' + selected.slug)
  const index = stops.indexOf(selected) + 1
  const photo = selected.id === 'P01' ? catalog.heroImage : selected.image
  const artwork = photo ? <img key={photo.src} alt="" src={photo.src} style={{objectPosition:photo.focus, viewTransitionName:'qr-' + selected.id, viewTransitionClass:'vl-route-photo'}} />
    : !tour.coverId && tour.id !== catalog.route.id ? <div className="dq-art"><TourArt id={tour.id}/></div>
    : <Landmark className="dq-landmark" aria-hidden="true" strokeWidth={1} />
  const openHere = <Link className="dq-open" to={where} viewTransition>
    <Smartphone size={18} aria-hidden="true" /> {en ? 'Open on this device' : 'Mở trên thiết bị này'} <ArrowRight size={17} aria-hidden="true" />
  </Link>
  function select(slug: string, route = tour) {
    const next = new URLSearchParams({diem:slug})
    if (route.id !== catalog.route.id || params.has('tuyen')) next.set('tuyen',route.slug)
    if (en) next.set('lang','en')
    setParams(next, {replace:true, preventScrollReset:true})
  }

  return <article className="dq-page vl-shell-width">
    <div className="dq-desk">
      <div className="dq-route">
        <header className="dq-heading">
          <h1>{en ? 'Start with a QR code' : 'Bắt đầu từ mã QR'}</h1>
          <p>{en ? 'Choose a stop, then display or print its sign for visitors.' : 'Chọn một điểm để trình chiếu hoặc in bảng QR cho khách.'}</p>
        </header>
        <label className="dq-tour">
          <Route size={20} aria-hidden="true" />
          <span>{tour.id === catalog.route.id ? (en ? 'Sample route' : 'Lượt đi mẫu') : tourName(tour,en)}</span>
          <ChevronDown size={20} aria-hidden="true"/>
          <select aria-label={en ? 'Explore a route' : 'Tuyến khám phá'} value={tour.slug} onChange={event => {
            const route = available.find(item => item.slug === event.target.value)!
            select(stampPlaces(route)[0].slug, route)
          }}>
            {available.map(route => <option value={route.slug} key={route.id}>
              {route.id === catalog.route.id ? (en ? 'Sample route' : 'Lượt đi mẫu') : tourName(route,en)}
            </option>)}
          </select>
        </label>
        <div className="dq-picker">
          <h2>{en ? 'Choose a stop' : 'Chọn điểm nhận dấu'}</h2>
          <div className="dq-stop-list" role="group" aria-label={en ? 'Stops with stamps' : 'Các điểm mở nhận dấu'}>
            {stops.map((place,i) => <button key={place.id} type="button" onClick={()=>select(place.slug)} aria-pressed={place.id===selected.id}>
              <span className="dq-preview" aria-hidden="true">
                {place.image ? <img src={place.image.src} alt="" style={{objectPosition:place.image.focus}} /> : <Landmark size={24} />}
              </span>
              <span><small>{en ? 'Stop' : 'Điểm'} {String(i+1).padStart(2,'0')} · {en && place.english ? place.english.name : place.kind}</small><strong>{place.name}</strong></span>
              {place.id===selected.id ? <Check size={19} aria-hidden="true"/> : <ChevronRight size={19} aria-hidden="true"/>}
            </button>)}
          </div>
        </div>
      </div>
      <section className="dq-ticket" aria-labelledby="dq-point-name">
        <header className="dq-ticket-head">
          {artwork}
          <p><MapPin size={15} aria-hidden="true" /> {en ? 'Stop' : 'Điểm'} {String(index).padStart(2,'0')} / {String(stops.length).padStart(2,'0')}</p>
          <h2 id="dq-point-name" aria-live="polite">{selected.name}</h2>
          <label className="dq-mobile-select">
            <span className="sr-only">{en ? 'Stamp stop' : 'Điểm nhận dấu'}</span><ChevronDown size={21} aria-hidden="true" />
            <select value={selected.slug} onChange={e=>select(e.target.value)}>
              {stops.map(place=><option value={place.slug} key={place.id}>{place.name}</option>)}
            </select>
          </label>
        </header>
        <div className="dq-ticket-body">
          {origin ? <QrPrint key={origin+where} url={origin+where} artwork={artwork} place={selected} en={en} local={!!localNetwork}>
            {openHere}
          </QrPrint> : <>
            <p className="dq-invite">{en ? 'Collect a stamp and make a photo keepsake' : 'Nhận dấu tại điểm và tạo ảnh kỷ niệm'}</p>
            {openHere}
          </>}
          {canChangeAddress && <div className="dq-network">
            {!origin && <p className="dq-wifi"><Wifi size={18} aria-hidden="true" />
              {en ? 'Showing a code for another phone? Enter your local network address.' : 'Để điện thoại khác quét mã, nhập địa chỉ máy đang trình chiếu.'}
            </p>}
            <PhoneAddress en={en} origin={origin} onSave={address => setOrigin(saveManualPhoneOrigin(address))} />
          </div>}
        </div>
      </section>
    </div>
  </article>
}

export default function DemoQRPage() {
  if (!demo || research) return <NotFoundPage />
  return <DemoDesk />
}

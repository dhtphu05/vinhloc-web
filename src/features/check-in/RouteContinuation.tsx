import { ArrowRight, BookOpen, Flag, QrCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getNextPlace } from './demoMemory'
import { demo, research } from '@/shared/lib/experience'
import { useTour } from '@/shared/lib/tours'
import type { Stamp } from './stampStore'

interface Props {
  stamps: Stamp[]
  receipt?: boolean
  currentId?: string
}

export default function RouteContinuation({ stamps, receipt = false, currentId }: Props) {
  const {tour, href, en, stops} = useTour(currentId)
  if (!demo || research || !stops.length) return null
  const next = getNextPlace(stamps, tour, currentId)
  if (next && next.id === currentId) return null
  if (!next) {
    if (!receipt) return null
    return <section className="ck-finish">
      <Flag size={20} aria-hidden="true" />
      <div><strong>{en ? 'Route complete' : 'Đã đủ dấu trên tuyến'}</strong>
        <Link to={href('/hanh-trinh')}>{en ? 'View full journey' : 'Xem trọn hành trình'} <ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </section>
  }
  const started = stops.some(stop => stamps.some(stamp => stamp.placeId === stop.id))
  const label = started || currentId ? (en ? 'Next stop' : 'Điểm dừng kế tiếp') : (en ? 'First stop' : 'Điểm bắt đầu')
  const reason = en && next.english ? next.english.summary : next.summary
  return <section className="ck-next">
    <span className="ck-next-photo" aria-hidden="true" style={next.image ? {
      backgroundImage: 'url(' + JSON.stringify(next.image.src) + ')',
      backgroundPosition: next.image.focus,
    } : undefined}>{!next.image && <BookOpen size={21} />}</span>
    <div><p>{label}</p><strong>{next.name}</strong></div>
    {receipt ? <Link className="ck-next-action" to={href('/diem/' + next.slug)} aria-label={(en ? 'View ' : 'Xem ') + next.name}>
      {en ? 'View' : 'Xem'} <ArrowRight size={16} aria-hidden="true" />
    </Link> : <Link className="ck-next-action" to={href('/demo-qr?diem=' + next.slug)} aria-label={(en ? 'Open QR for ' : 'Mở QR của ') + next.name}>
      <QrCode size={17} aria-hidden="true" />{en ? 'Open QR' : 'Mở QR'}
    </Link>}
    {receipt && <p className="ck-reason">{reason.split('. ')[0].replace(/\.$/,'')}.</p>}
  </section>
}

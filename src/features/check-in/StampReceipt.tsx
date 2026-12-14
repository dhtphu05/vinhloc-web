import { lazy, Suspense, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { Footprints, ImagePlus, Landmark, Sailboat, Waves } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTour } from '@/shared/lib/tours'
import type { Place } from '@/shared/lib/catalog'
import { allowStory, demo, research } from '@/shared/lib/experience'
import { useGuidePause } from '@/features/guide/Guide'
import PointNumber from '@/features/check-in/PointNumber'
import { formatStamp, type Stamp } from './stampStore'

const PostcardEditor = lazy(() => import('@/features/postcard/PostcardEditor'))
const stampDate = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
})

interface ReceiptProps {
  ref?:Ref<(button:HTMLButtonElement)=>void>
  place: Place
  stamp: Stamp
  showPlace?:boolean
  fresh: boolean
  session: boolean
  lastTap?: { x: number; y: number; time: number }
}

export default function StampReceipt({ place, stamp, fresh, session, lastTap, ref, showPlace }: ReceiptProps) {
  const { en } = useTour(place.id)
  const pause = useGuidePause()
  const trigger = useRef<HTMLButtonElement>(null)
  const receipt = useRef<HTMLSpanElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const numbered = demo && !research
  const open = location.state?.postcard === place.id && location.state.postcardCreatedAt === stamp.createdAt && allowStory
  // Keep the lazy editor alive until Radix finishes its exit, including browser Back.
  const [present, setPresent] = useState(false)
  const Mark = { P01: Sailboat, P02: Waves, P05: Landmark }[place.id] ?? Footprints

  function onCreate(button:HTMLButtonElement) {
    pause?.()
    trigger.current=button
    navigate(location.pathname + location.search, { state: { ...location.state, postcard: place.id, postcardCreatedAt: stamp.createdAt }, preventScrollReset: true })
  }
  useImperativeHandle(ref,()=>onCreate)

  useLayoutEffect(() => { if (fresh) receipt.current?.focus({ preventScroll: true }) }, [fresh])

  return <>
    <div aria-live="polite" aria-atomic="true" className="ck-receipt">
      <span ref={receipt} tabIndex={-1} className={'ck-stamp' + (fresh ? ' ck-stamp-new' : '')}>
        <Mark size={25} strokeWidth={1.8} aria-hidden="true" />{en ? 'Stamp' : 'Dấu'} {formatStamp(stamp.number)}
      </span>
      <div>
        {numbered && <PointNumber en={en} stamp={stamp} />}
        {showPlace && <h1>{en && place.english ? place.english.name : place.name}</h1>}
        <p className={numbered && stamp.pointNumber && !session ? 'sr-only' : undefined}>{en ? (session ? 'This stamp will only last for this session.' : fresh ? 'Saved to your journey.' : 'Already in your journey.') :
          session ? 'Dấu này chỉ giữ trong lần mở này.' :
          fresh ? 'Đã lưu vào hành trình của bạn.' : 'Điểm này đã có trong hành trình của bạn.'}</p>
        <time dateTime={stamp.createdAt}>{stampDate.format(new Date(stamp.createdAt))}</time>
      </div>
    </div>
    {allowStory && <button className="ck-button"
      onClick={event => {
        if (open || (event.detail && lastTap && event.timeStamp - lastTap.time < 300
          && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) <= 12)) return
        onCreate(event.currentTarget)
      }}>
      <ImagePlus size={19} aria-hidden="true" />{en ? 'Add your photo' : 'Thêm ảnh của bạn'}
    </button>}
    {(open || present) && <Suspense fallback={<p role="status">{en ? 'Opening photo editor…' : 'Đang mở trình tạo ảnh…'}</p>}>
      <PostcardEditor en={en} placeName={place.shortName} stampNumber={stamp.number} open={open}
        onPresent={() => setPresent(true)} onClose={() => navigate(-1)}
        returnFocus={() => {
          setPresent(false)
          trigger.current?.focus({ preventScroll: true })
        }} />
    </Suspense>}
  </>
}

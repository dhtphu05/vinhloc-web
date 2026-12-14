import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { GuideButton, GuideProvider, useGuidePause } from '@/features/guide/Guide'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, ChevronRight, Footprints, LoaderCircle, Map, MapPin, Play, Route, Utensils } from 'lucide-react'
import { fieldPrompt } from '@/features/check-in/fieldPrompt'
import PlaceVisual from '@/features/home/PlaceVisual'
import PlaceDiagram from '@/features/explore/PlaceDiagram'
import StopReel, { ChapterProgress } from '@/features/check-in/StopReel'
import LocalGuide from '@/features/check-in/LocalGuide'
import { NextCheckIn } from '@/features/check-in/PointNumber'
import StampReceipt from '@/features/check-in/StampReceipt'
import StorageIssue from '@/features/check-in/StorageIssue'
import { useJourney, journeyStore } from '@/features/check-in/useJourney'
import { rememberVisit, rememberWelcome, useDemoMemory } from '@/features/check-in/demoMemory'
import Welcome from '@/features/welcome/Welcome'
import { canAutoplay, filmFor, sceneLabel } from '@/features/welcome/films'
import { routeProgress, type Journey } from '@/features/check-in/stampStore'
import { catalog, getPlaceBySlug, getStories, type Place } from '@/shared/lib/catalog'
import { tourName, tours, useTour } from '@/shared/lib/tours'
import { allowStamp, demo, personalized, research } from '@/shared/lib/experience'
import '@/features/check-in/check-in.css'

function StampAction({ place, journey, en, eligible, rescan, exploring }: { place: Place, journey: Journey, en:boolean, eligible:boolean, rescan:boolean, exploring:boolean }) {
  const navigate = useNavigate()
  const {key} = useLocation()
  const create = useRef<(button:HTMLButtonElement)=>void>(null)
  const [fresh, setFresh] = useState(false)
  const [lastTap, setLastTap] = useState<{ x:number; y:number; time:number }>()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const stamp = journey.stamps.find(item => item.placeId === place.id)

  async function collect() {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      const result = await journeyStore.collect(place.id)
      setFresh(result === 'new')
      if (result === 'unavailable') setFailed(true)
      // The original QR entry now shows this receipt. Avoid a duplicate Back step.
      if (exploring && (result === 'new' || result === 'existing') && window.history.state?.key===key) navigate(-1)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  if (journey.status === 'invalid') return <StorageIssue en={en} />
  if (stamp) {
    const receipt = <StampReceipt showPlace={eligible} ref={create} place={place} stamp={stamp} lastTap={lastTap} fresh={fresh} session={journey.status === 'session'} />
    return eligible ? <StopReel onCreate={button=>create.current?.(button)} place={place} stamps={journey.stamps} rescan={rescan}>{receipt}</StopReel> : receipt
  }
  const ticket = eligible && !exploring
  const action = <div className="ck-intro">
    {journey.status === 'session' && <p className="ck-caption">{en ? 'This stamp will only last for this session.' : 'Dấu này chỉ giữ trong lần mở này.'}</p>}
    <div className={ticket?'ck-ticket':undefined}>
      {ticket && <NextCheckIn placeId={place.id} en={en}/>}
      <button type="button" className="ck-button" aria-describedby={ticket?'ck-upcoming':undefined} disabled={busy} aria-busy={busy} aria-live="polite" onClick={event => {
        if (event.detail) setLastTap({x:event.clientX, y:event.clientY, time:event.timeStamp})
        void collect()
      }}>
        {!ticket && <Footprints size={20} aria-hidden="true" />}
        {busy ? (en ? 'Saving…' : 'Đang lưu…') : (en ? 'Leave a footprint' : 'Để lại dấu chân')}
        {busy ? <LoaderCircle size={20} aria-hidden="true" /> : ticket && <ArrowRight size={21} aria-hidden="true"/>}
      </button>
    </div>
    {failed && <p role="alert">{en ? 'Unable to save. Please try again.' : 'Chưa lưu được dấu. Bạn có thể thử lại.'}</p>}
  </div>
  return exploring ? <StopReel key="guest" place={place} stamps={journey.stamps} rescan={false}>{action}</StopReel> : action
}

interface CoverProps {
  place: Place
  caption: string
  en: boolean
  rescan: boolean
  eligible: boolean
}

function CheckInCover({ place, caption, en, rescan, eligible }: CoverProps) {
  const pause = useGuidePause()
  const suspended = !!useLocation().state?.localGuide
  const art = place.id === 'P01' ? catalog.heroImage : place.image
  const story = getStories(place.id)[0]
  const replay = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  const {seenIds} = useDemoMemory()
  const film = eligible ? filmFor(place.id) : null
  const [failed, setFailed] = useState(false)
  const firstVisit = !!film && (rescan || !seenIds.includes(place.id))
  const [intro, setIntro] = useState<'auto'|'replay'|null>(() => firstVisit && canAutoplay() ? 'auto' : null)
  const showing = !!film && (intro === 'replay' || (intro === 'auto' && firstVisit))

  const finish = useCallback((seen: boolean, focused: boolean) => {
    if (seen) rememberWelcome(place.id)
    setFailed(!seen && intro === 'replay')
    restoreFocus.current = focused || intro === 'replay'
    setIntro(null)
  }, [place.id, intro])

  useLayoutEffect(() => {
    if (!showing && restoreFocus.current) replay.current?.focus({preventScroll:true})
    restoreFocus.current = false
  }, [showing])

  const playLabel = seenIds.includes(place.id) ? (en ? 'Replay introduction' : 'Xem lại giới thiệu') : (en ? 'Watch video · 6s' : 'Xem video · 6 giây')
  const mediaCredit = showing ? '/images/credits.html#video-chao' : '/images/credits.html'
  const credit = art ? <a href={mediaCredit}>{en ? 'Photo' : 'Ảnh'} {art.author}</a> :
    film ? <a href="/images/credits.html#video-chao">{sceneLabel(place.id,en) ?? (en?'Illustration':'Minh họa')}</a> :
    null

  return <figure className="ck-photo-mat" data-illustrated={!art && !sceneLabel(place.id,en)} style={{viewTransitionName:'qr-'+place.id, viewTransitionClass:'vl-route-photo'}}>
    {!art && story ? film
      ? <img className="ck-visual ck-illustration" src={film.poster} alt="" />
      : <div className="ck-visual ck-field-note">
        <BookOpen size={26} strokeWidth={1.35} aria-hidden="true" />
        <p>{en && place.english ? place.english.name : story.prompt}</p>
      </div>
      : <PlaceVisual place={place} variant="qr" className="ck-visual" />}
    {eligible && <ChapterProgress step={1} en={en}/>}
    {showing && <Welcome suspended={suspended} film={film} en={en} onFinish={finish} />}
    {film && !showing && <button ref={replay} className="ck-replay" aria-label={playLabel} onClick={() => { pause?.(); setIntro('replay') }}>
      <Play size={15} fill="currentColor" aria-hidden="true" />{playLabel}
    </button>}
    {failed && !showing && <span className="ck-play-error" role="status">{en ? 'Video unavailable. Try again.' : 'Chưa phát được video. Hãy thử lại.'}</span>}
    <figcaption>
      <span><MapPin size={15} aria-hidden="true" />{caption}</span>
      {credit}
    </figcaption>
  </figure>
}

function CheckInDetail({ place }: { place: Place }) {
  const journey = useJourney()
  const {tour, stops, href, en} = useTour(place.id)
  const placeHref = '/diem/' + place.slug
  const story = getStories(place.id)[0]
  const collectEnabled = allowStamp && place.qrEnabled && place.access !== 'paused'
  const stamped = collectEnabled && journey.stamps.some(stamp => stamp.placeId === place.id)
  const index = stops.findIndex(stop => stop.id === place.id)
  const progress = routeProgress(journey.stamps, stops.map(stop => stop.id))
  const eligible = demo && !research && collectEnabled && journey.status !== 'invalid' && index >= 0
  const {seenIds} = useDemoMemory()
  useEffect(() => {
    if (eligible) rememberVisit(place.id)
  }, [eligible, place.id])
  // Camera links open a fresh document. Reload and browser Back keep the receipt in place.
  const [rescan] = useState(() => {
    const entry = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined
    return eligible && entry?.type === 'navigate' && new URL(entry.name).pathname === '/q/' + place.slug && canAutoplay()
  })
  // Keep actions still when the introduction ends during a tap.
  const [stampedOnEntry] = useState(stamped)
  const [welcome] = useState(() => eligible && !stamped && (rescan || !seenIds.includes(place.id)))
  const count = progress + '/' + stops.length
  const caption = stamped && index >= 0 ? (en ? count + ' stops saved' : 'Đã lưu ' + count + ' điểm')
    : index >= 0 && allowStamp ? (en ? 'Stop ' : 'Điểm dừng ') + String(index + 1).padStart(2, '0') + ' / ' + String(stops.length).padStart(2, '0') : place.area
  const detail = <Link to={href(placeHref)}><MapPin size={17} />{en ? 'View place' : 'Xem địa điểm'}</Link>
  const read = story && <Link className="ck-read" to={href(placeHref + '#cau-chuyen')}><BookOpen size={18} />{en ? 'Read the story' : 'Đọc câu chuyện'}</Link>
  const matching = tours.filter(route => route.placeIds.includes(place.id))
  const lead = eligible ? fieldPrompt(place.id,en) : en && place.english ? place.english.summary : place.summary
  const location = useLocation()
  const navigate = useNavigate()
  const exploring = eligible && !stamped && location.state?.exploring === place.id
  const arriving = eligible && !stamped && !exploring
  const exploreButton = useRef<HTMLButtonElement>(null)
  const [explored,setExplored] = useState(exploring)
  useLayoutEffect(()=>{
    if (arriving && explored) exploreButton.current?.focus({preventScroll:true})
  },[arriving,explored])
  function explore() {
    setExplored(true)
    rememberWelcome(place.id)
    navigate(location.pathname + location.search, {state:{...location.state,exploring:place.id},preventScrollReset:true})
  }
  return <GuideProvider placeId={eligible?place.id:''} en={en}>
    <article className="ck-page" data-stage={eligible ? arriving ? 'arrival' : 'saved' : undefined}>
      {(!eligible || arriving) && <CheckInCover place={place} caption={caption} en={en} rescan={rescan && !explored} eligible={eligible} />}
      <div className="ck-content">
        {arriving && <GuideButton />}
        {welcome && arriving && <p className="ck-welcome">{en ? 'Welcome to' : 'Chào mừng bạn đến với'}</p>}
        {(!eligible || arriving) && <h1>{place.name}</h1>}
        {(!eligible || arriving) && en && place.english && <p className="ck-translation">{place.english.name}</p>}
        {!stamped && !exploring && <>
          <p className="ck-place-lede">{lead}</p>
          {!arriving && <nav className="ck-reading" aria-label={en ? 'Explore here' : 'Khám phá tại điểm'}>
            {read}{(research || !collectEnabled) && detail}
          </nav>}
        </>}
        {collectEnabled ? <StampAction exploring={exploring} place={place} journey={journey} en={en} eligible={eligible} rescan={rescan && stampedOnEntry} /> :
          allowStamp && <p className="ck-caption">{en ? 'Stamps are not available here yet.' : 'Điểm này chưa mở nhận dấu.'}</p>}
        {arriving && <button className="ck-button ck-explore" ref={exploreButton} onClick={explore}>
          {en?'Explore now':'Khám phá ngay'}<ArrowRight size={19} aria-hidden="true"/>
        </button>}
        {arriving && <nav className="ck-reading" aria-label={en ? 'Explore here' : 'Khám phá tại điểm'}>
          {read}
          <LocalGuide place={place} origin="arrival"/>
        </nav>}
        {!eligible && stamped && personalized && <div className="ck-links">
          <Link to={href(placeHref + '?chon=mua')}><Utensils /><span>{en ? 'Find local specialties' : 'Tìm đặc sản'}</span><ChevronRight /></Link>
          <Link to={href(placeHref + '?chon=trai-nghiem')}><CalendarDays /><span>{en ? 'Visit a local maker' : 'Ghé trải nghiệm'}</span><ChevronRight /></Link>
        </div>}
        {!eligible && <nav className="ck-footlinks" aria-label={en ? 'Explore more' : 'Khám phá tiếp'}>
          {stamped && read}
          {(stamped || (collectEnabled && !research)) && detail}
          {stamped && <Link to={href('/hanh-trinh')}><Footprints size={17} />{en ? 'My journey' : 'Hành trình của tôi'}</Link>}
          <Link to={href('/ban-do')}><Map size={17} />{en ? 'View map' : 'Về bản đồ'}</Link>
        </nav>}
        {!eligible && collectEnabled && journey.status === 'persistent' && <p className="ck-caption">{en ? 'Stamps are stored in this browser.' : 'Dấu chân được lưu trên trình duyệt này.'}</p>}
      </div>
      {!eligible && matching.length > 0 && <section className="ck-routes">
        <h2>{en ? 'Routes through this place' : 'Tuyến qua điểm này'}</h2>
        {matching.map(route => <Link key={route.id} to={href('/tuyen/'+route.slug,route)} aria-current={tour.id === route.id ? 'true' : undefined}>
          <Route size={19} aria-hidden="true"/><span>{tourName(route,en)}</span><ChevronRight size={17} aria-hidden="true"/>
        </Link>)}
      </section>}
      {!eligible && story && <PlaceDiagram id={place.id} en={en} />}
    </article>
  </GuideProvider>
}

function MissingPlace() {
  const {en} = useTour()
  return <section className="ck-missing"><h1>{en ? 'Place not found.' : 'Không tìm thấy điểm này.'}</h1>
    <Link className="ck-text-action" to={en ? '/ban-do?lang=en' : '/ban-do'}>{en ? 'View map' : 'Về bản đồ'} <ArrowRight size={18} /></Link>
  </section>
}

export default function CheckInPage() {
  const place = getPlaceBySlug(useParams().slug)
  return place ? <CheckInDetail key={place.id} place={place} /> : <MissingPlace />
}

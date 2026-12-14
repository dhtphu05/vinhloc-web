import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, CalendarDays, ChevronRight, Footprints, ImagePlus, MapPin, Play, Utensils } from 'lucide-react'
import { getOfferings, type Place } from '@/shared/lib/catalog'
import { useTour } from '@/shared/lib/tours'
import Welcome from '@/features/welcome/Welcome'
import { filmFor, sceneLabel } from '@/features/welcome/films'
import { GuideButton, GuidePlayer, useGuidePause } from '@/features/guide/Guide'
import Memories from '@/features/memories/Memories'
import { stopChapters } from './stopChapters'
import LocalGuide from '@/features/check-in/LocalGuide'
import RouteContinuation from './RouteContinuation'
import { routeProgress, type Stamp } from './stampStore'
import boat from './thuyen-hue.webp'
import lagoon from './cau-hai.webp'
import './reel.css'

export function ChapterProgress({step,en,guest=false}:{step:number;en:boolean;guest?:boolean}) {
  const chapters = guest ? [1,3,4,5,6] : [1,2,3,4,5,6]
  return <div className="reel-progress" role="img" aria-label={(en?'Chapter ':'Màn ') + (chapters.indexOf(step)+1) + '/' + chapters.length}>
    {chapters.map(i=><span key={i} data-current={i===step} data-lit={i<=step}/>)}
  </div>
}

function StoryPhoto({place,en}:{place:Place;en:boolean}) {
  const regional:Record<string,[string,string,string]> = {
    P06:['/images/quay-mam-dong-ba.jpg',(en?'Đông Ba Market':'Chợ Đông Ba')+' · Claire Backhouse','#quay-mam-dong-ba'],
    P07:[lagoon,(en?'Cầu Hai Lagoon':'Đầm Cầu Hai')+' · Jean-Pierre Dalbéra','#cau-hai-dalbera'],
    P10:[boat,(en?'Huế lagoons':'Đầm phá Huế')+' · Loi Nguyen Duc','#thuyen-hue'],
    P23:['/images/diem-thap-dieu-ngu.webp',sceneLabel(place.id,en)+' · Minhkknd','#anh-thap-dieu-ngu'],
  }
  const [src,label,anchor] = regional[place.id] ?? [place.image?.src ?? filmFor(place.id)?.poster,place.image?.author ?? sceneLabel(place.id,en) ?? (en?'Illustration':'Minh họa'),place.image?'':'#video-chao']
  return <div className="reel-postcard">
    <img src={src} alt="" loading="lazy" style={place.id==='P06'?{objectFit:'contain',border:0}:undefined}/>
    <a href={'/images/credits.html'+anchor}>{label}</a>
  </div>
}

function Food({place,initial}:{place:Place;initial:number}) {
  const {en,href} = useTour(place.id)
  const {food} = stopChapters(place,en)
  const [index,setIndex] = useState(Number.isInteger(initial) && food[initial] ? initial : 0)
  const item = food[index]
  return <>
    <div className="reel-dish" data-dish={index} key={item.title}>
      {item.image ? <img alt="" src={item.image} loading="lazy" /> : <Utensils size={84} aria-hidden="true" />}
      {item.credit && <a href="/images/credits.html">{item.credit}</a>}
    </div>
    <div className="reel-food-nav">
      <span><MapPin size={16} aria-hidden="true"/>{item.scope}</span>
      {food.length>1 && <div className="reel-cycle"><span>{index+1}/{food.length}</span><button onClick={()=>setIndex((index+1)%food.length)} aria-label={en?'Next dish':'Món tiếp theo'}>
        <ArrowRight size={19} aria-hidden="true"/>
      </button></div>}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <h2 className="reel-food-title" key={item.title}>{item.title}</h2>
      <p>{item.body}</p>
      <Link className="reel-link" to={href(item.href)}>{item.label}<ChevronRight size={18} aria-hidden="true" /></Link>
    </div>
  </>
}

interface Props {
  place:Place
  stamps:Stamp[]
  rescan:boolean
  onCreate?:(button:HTMLButtonElement)=>void
  children:ReactNode
}

export default function StopReel({place,stamps,rescan,children,onCreate}:Props) {
  const {en,href,stops} = useTour(place.id)
  const pause = useGuidePause()
  const navigate = useNavigate()
  const guest = !onCreate
  const first = guest ? 3 : 2
  const returnLabel = en?'Back to welcome':'Về màn chào'
  const {story} = stopChapters(place,en)
  const film = filmFor(place.id)
  const localWater = ['P01','P02','P03','P09','P23'].includes(place.id)
  const stampDate = stamps.find(stamp=>stamp.placeId===place.id)?.createdAt
  const [back] = useState(()=>{
    const state = window.history.state?.reel
    return state?.placeId===place.id && state.date===stampDate ? state : null
  })
  const [playing,setPlaying] = useState(!back && !!film && rescan)
  const [failed,setFailed] = useState(false)
  const replay = useRef<HTMLButtonElement>(null)
  const reel = useRef<HTMLDivElement>(null)
  const count = routeProgress(stamps,stops.map(s=>s.id))
  const status = count + '/' + stops.length
  const progress = en ? status+' stops saved' : 'Đã lưu '+status+' điểm'
  const restore = useRef(false)
  const finish = useCallback((seen:boolean)=>{
    restore.current=true
    setPlaying(false)
    setFailed(!seen)
  },[])
  useLayoutEffect(()=>{
    if (!playing && restore.current) replay.current?.focus({preventScroll:true})
    restore.current=false
  },[playing])

  // Keep the chapter when returning from a full article or a venue page.
  useLayoutEffect(()=>{
    const container = reel.current!
    if (back && Number.isInteger(back.step) && container.children[back.step]) {
      container.scrollTop = (container.children[back.step] as HTMLElement).offsetTop
    }
    if (guest && !back) (container.firstElementChild as HTMLElement).focus({preventScroll:true})
  },[back,guest])

  useLayoutEffect(()=>{
    if (!window.IntersectionObserver) return
    const root = reel.current!
    const observer = new IntersectionObserver(entries=>{
      for (const entry of entries) entry.target.toggleAttribute('data-active',entry.isIntersecting)
    },{root, rootMargin:'-48px 0px'})
    for (const panel of root.children) observer.observe(panel)
    return ()=>observer.disconnect()
  },[])

  function rememberLink(target:EventTarget) {
    if (!(target instanceof Element) || !target.closest('a,.local-trigger')) return
    const screen = reel.current!
    const step = Array.from(screen.children).findIndex(panel=>panel.contains(target))
    // Links in the guide are rendered in a portal outside the scroll container.
    const chapter = step<0 ? Array.from(screen.children).findIndex(panel=>panel.querySelector('.local-trigger[aria-expanded="true"]')) : step
    if (!screen.children[chapter]) return
    const memory = Number(screen.querySelector<HTMLElement>('[data-memory]')?.dataset.memory)
    const dish = Number(screen.querySelector<HTMLElement>('[data-dish]')?.dataset.dish)
    window.history.replaceState({...window.history.state,reel:{placeId:place.id,date:stampDate,step:chapter,dish,memory}},'')
  }

  function pauseBeyondStory() {
    const screen = reel.current!
    const album = screen.children[4-first] as HTMLElement
    if (screen.scrollTop+screen.clientHeight/2>=album.offsetTop) pause?.()
  }

  function move(step:number) {
    if (step<first) return navigate(-1)
    if (step>3) pause?.()
    const target = reel.current!.children[step-first] as HTMLElement
    target.focus({preventScroll:true})
    const screen = reel.current!
    const jump = Math.abs(screen.scrollTop-target.offsetTop) > screen.clientHeight*1.5
    screen.scrollTo({top:target.offsetTop,behavior:jump || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant':'smooth'})
  }
  function top(step:number,label:string) {
    return <>
      <ChapterProgress step={step} en={en} guest={guest}/>
      <div className="reel-top">
        <button aria-label={step===first?returnLabel:en?'Previous chapter':'Màn trước'} onClick={()=>move(step-1)}><ArrowLeft size={20} /></button>
        <span>{label}</span>
        {step===6 ? <span>{progress}</span> : <LocalGuide place={place} compact origin={String(step)}/>}
      </div>
    </>
  }
  function next(step:number,label:string) {
    return <button type="button" className="reel-next" onClick={()=>move(step)}>{label}<ArrowDown aria-hidden="true" size={18}/></button>
  }
  const detail = '/diem/'+place.slug
  return <div ref={reel} className="reel" onScroll={pauseBeyondStory} onClickCapture={event=>rememberLink(event.target)}>
    {!guest && <section className="reel-panel reel-number" data-boat={localWater} tabIndex={-1} aria-label={en?'Your stamp':'Dấu của bạn'}>
      <ChapterProgress step={2} en={en}/>
      <div className="reel-top">
        <button ref={replay} onClick={()=>{pause?.();setPlaying(true)}}><Play size={14} fill="currentColor" aria-hidden="true"/>{en?'Replay introduction':'Xem lại giới thiệu'}</button>
        <LocalGuide place={place} compact origin="2"/>
      </div>
      {failed && <span role="status">{en?'Video unavailable':'Chưa phát được video'}</span>}
      {children}
      <GuideButton compact/>
      {localWater ? <a className="reel-credit" href="/images/credits.html#thuyen-hue">{en?'Huế lagoons':'Đầm phá Huế'} · Loi Nguyen Duc</a>
        : <a className="reel-credit" href="/images/credits.html#tam-giang">{en?'Tam Giang Lagoon':'Phá Tam Giang'} · yuchinkay</a>}
      {next(3,en?'Explore the story':'Khám phá câu chuyện')}
      {playing && film && <div className="reel-replay">
        <Welcome film={film} en={en} onFinish={finish}/>
        <p>{en?'Welcome back to':'Chào mừng bạn trở lại'}<strong>{place.name}</strong></p>
      </div>}
    </section>}
    <section inert={playing} className="reel-panel reel-story" tabIndex={-1} aria-label={en?'Local story':'Chuyện tại điểm'}>
      {top(3,en?'Listen to Huế':'Nghe Huế kể')}
      <StoryPhoto place={place} en={en}/>
      <div>
        <h2>{story.title}</h2>
        <p>{story.body}</p>
        <Link className="reel-link" to={href(story.href)}><BookOpen size={17} aria-hidden="true"/>{en?'Read the full story':'Đọc trọn câu chuyện'}</Link>
      </div>
      <GuidePlayer/>
      {next(4,en?'View memories':'Xem kỷ niệm')}
    </section>
    <section inert={playing} className="reel-panel reel-memories" tabIndex={-1} aria-label={en?'Memories':'Kỷ niệm'}>
      {top(4,en?'Memories':'Kỷ niệm')}
      <Memories place={place} en={en} variant="reel" initialIndex={back?.memory} onCreate={onCreate}/>
      {next(5,en?'Explore local food':'Khám phá món ngon')}
    </section>
    <section inert={playing} className="reel-panel reel-food" tabIndex={-1} aria-label={en?'Local food':'Món ngon trong vùng'}>
      {top(5,en?'Flavours of Vinh Lộc':'Vị Vinh Lộc')}
      <Food place={place} initial={back?.dish}/>
      {next(6,en?'Where next?':'Đi đâu tiếp?')}
    </section>
    <section inert={playing} className="reel-panel reel-end" tabIndex={-1} aria-label={en?'Next steps':'Khám phá tiếp'}>
      {top(6,en?'Your route':'Tuyến của bạn')}
      <div className="reel-summary">
        <h2>{count===stops.length ? (en?'You made it!':'Trọn một hành trình!') : (en?'Where next?':'Đi đâu tiếp?')}</h2>
        <RouteContinuation stamps={stamps} receipt currentId={place.id} />
        <LocalGuide place={place} preview origin="6"/>
        <h3>{en?'At '+(place.english?.name ?? place.name):'Tại '+place.name}</h3>
        {onCreate ? <button className="reel-link" onClick={event=>onCreate(event.currentTarget)}><ImagePlus size={18}/>{en?'Create a Story':'Tạo Story'}</button> : children}
        <div className="ck-links">
          {getOfferings(place.id,'buy').length>0 && <Link to={href(detail+'?chon=mua')}><Utensils />{en?'Find local specialties':'Tìm đặc sản'}<ChevronRight /></Link>}
          {getOfferings(place.id,'visit').length>0 && <Link to={href(detail+'?chon=trai-nghiem')}><CalendarDays />{en?'Visit a local maker':'Ghé trải nghiệm'}<ChevronRight /></Link>}
          <Link to={href(detail)}><MapPin />{en?'View place':'Xem địa điểm'}<ChevronRight /></Link>
        </div>
      </div>
      {count<stops.length && <Link className="reel-next" to={href('/hanh-trinh')}><Footprints size={19} aria-hidden="true"/>{en?'My journey':'Hành trình của tôi'}</Link>}
      <button className="reel-link" onClick={()=>move(2)}><ArrowUp size={17} aria-hidden="true"/>{guest?returnLabel:en?'Back to your stamp':'Về dấu của bạn'}</button>
    </section>
  </div>
}

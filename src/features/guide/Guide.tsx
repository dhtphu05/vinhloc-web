import { createContext, useCallback, useContext, useLayoutEffect, useId, useRef, useState, type ReactNode } from 'react'
import { FastForward, Headphones, LoaderCircle, Pause, Play, Rewind, ScrollText } from 'lucide-react'
import scripts from '../../../data/demo/narrations.json'
import metadata from '../../../data/demo/audio-meta.json'
import './guide.css'

const tracks = import.meta.glob<string>('./audio/*.mp3',{eager:true,query:'?url',import:'default'})
const clock = (seconds:number)=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
type Lang = 'vi'|'en'
type Script = {storyId:string;vi:string;en:string}
type Info = {seconds:number;bars:number[]}

function usePlayer(placeId:string,en:boolean) {
  const script = (scripts as Record<string,Script>)[placeId]
  const [lang,choose] = useState<Lang>(en?'en':'vi')
  const key = placeId.toLowerCase()+'-'+lang
  const info = (metadata as Record<string,Info>)[key]
  const audio = useRef<HTMLAudioElement>(null)
  const [state,setState] = useState<'idle'|'pending'|'playing'|'paused'|'failed'>('idle')
  const [speed,setSpeed] = useState(1)
  const [time,setTime] = useState(0)
  const pendingSeek = useRef(0)
  useLayoutEffect(()=>choose(en?'en':'vi'),[en])
  useLayoutEffect(()=>{
    setState('idle')
    setTime(0)
    pendingSeek.current=0
  },[key])
  const pause = useCallback(()=>{
    if (audio.current && !audio.current.paused) audio.current.pause()
  },[])
  const active = state==='playing' || state==='pending'
  const failed = state==='failed'
  function toggle() {
    const player = audio.current!
    if (active) {
      pause()
      setState('paused')
      return
    }
    if (!player.hasAttribute('src') || failed) player.src=tracks['./audio/'+key+'.mp3']
    player.playbackRate=speed
    setState('pending')
    player.play().catch(error=>{
      if (audio.current===player && error?.name!=='AbortError') setState('failed')
    })
  }
  function changeLanguage(next:Lang) {
    if (lang===next) return
    pause()
    choose(next)
  }
  function seek(value:number) {
    const next = Math.max(0, Math.min(info.seconds,value))
    const player = audio.current!
    if (player.readyState) player.currentTime=next
    else pendingSeek.current=next
    setTime(next)
  }
  function cycleSpeed() {
    const next = speed===1.5 ? .75 : speed+.25
    audio.current!.playbackRate=next
    setSpeed(next)
  }
  const label = active ? (en?'Pause narration':'Tạm dừng thuyết minh') :
    failed ? (en?'Retry audio':'Thử nghe lại') : (en?'Listen to the guide':'Nghe thuyết minh')
  return {script,info,key,en,lang,changeLanguage,audio,pause,state,setState,time,setTime,active,
    failed,toggle,label,speed,cycleSpeed,seek,pendingSeek}
}

const PauseGuide = createContext<(()=>void)|undefined>(undefined)
const Guide = createContext<ReturnType<typeof usePlayer>|null>(null)

export function GuideProvider({placeId,en,children}:{placeId:string;en:boolean;children:ReactNode}) {
  const player = usePlayer(placeId,en)
  const {audio,setState,setTime,pendingSeek,key} = player
  useLayoutEffect(()=>{
    const element = audio.current
    return ()=>{if (element && !element.paused) element.pause()}
  },[key,audio])
  if (!player.script || !player.info) return children
  return <PauseGuide.Provider value={player.pause}><Guide.Provider value={player}>
    <audio key={key} ref={audio} preload="none"
      onPlaying={()=>setState('playing')}
      onPause={()=>setState(s=>s==='failed'?s:'paused')}
      onError={()=>setState('failed')}
      onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}
      onEnded={()=>{ setState('idle'); setTime(0) }}
      onLoadedMetadata={e=>{
        if (pendingSeek.current) e.currentTarget.currentTime=pendingSeek.current
        pendingSeek.current=0
      }}/>
    {children}
  </Guide.Provider></PauseGuide.Provider>
}

export function useGuidePause() { return useContext(PauseGuide) }

export function GuideButton({compact=false}:{compact?:boolean}) {
  const guide = useContext(Guide)
  if (!guide || (compact && guide.state==='idle')) return null
  const {active,label,toggle,time,info,failed,en} = guide
  return <>
    <button className="guide-listen" onClick={toggle}>
      {active ? <Pause size={16} fill="currentColor"/> : <Headphones size={18}/>}
      {label}
      <span>{(compact?'':'AI · ')+clock(Math.max(0,Math.ceil(info.seconds-time)))}</span>
    </button>
    {failed && !compact && <span role="status">{en?'Audio unavailable. Open the story to read.':'Chưa tải được âm thanh. Bạn có thể đọc câu chuyện.'}</span>}
  </>
}

export function GuidePlayer({storyId}:{storyId?:string}) {
  const guide = useContext(Guide)
  const [expanded,setExpanded] = useState(false)
  const id = useId()
  if (!guide || (storyId && storyId!==guide.script.storyId)) return null
  const {lang,en,info,time,speed,state,script,failed,active} = guide
  const {seconds,bars} = info
  const Icon = state==='pending' ? LoaderCircle : active ? Pause : Play
  return <div className="guide" role="group" aria-label={en?'Audio guide':'Thuyết minh'}>
    <div className="guide-tools">
      <span><Headphones size={16}/>{en?'AI voice':'Giọng AI'}</span>
      <button aria-label={en?'Speed '+speed+'×':'Tốc độ '+speed+'×'} onClick={guide.cycleSpeed}>{speed}×</button>
      <div>
        {(['vi','en'] as const).map(l=><button key={l} aria-pressed={lang===l}
          aria-label={l==='vi'?'VI · Giọng tiếng Việt':'EN · English audio'} onClick={()=>guide.changeLanguage(l)}>{l.toUpperCase()}</button>)}
      </div>
    </div>
    <div className="guide-seek">
      <span>{clock(time)}</span>
      <div>
        {bars.map((height,i)=><i key={i} style={{height:height+'%'}} data-past={i/bars.length<=time/seconds}/>)}
        <input type="range" min={0} step={.1} max={seconds} value={time} aria-label={en?'Playback position':'Vị trí phát'}
          aria-valuetext={clock(time)+' / '+clock(Math.ceil(seconds))} onChange={e=>guide.seek(e.target.valueAsNumber)}/>
      </div>
      <span>{clock(Math.ceil(seconds))}</span>
    </div>
    <div className="guide-controls">
      <button className="guide-play" aria-label={guide.label} onClick={guide.toggle}><Icon fill={state==='pending'?'none':'currentColor'} size={20}/></button>
      <button aria-label={en?'Back 10 seconds':'Lùi 10 giây'} onClick={()=>guide.seek(time-10)}><Rewind size={15}/>10</button>
      <button aria-label={en?'Forward 10 seconds':'Tiến 10 giây'} onClick={()=>guide.seek(time+10)}>10<FastForward size={15}/></button>
      <button aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(!expanded)}><ScrollText size={17}/>{en?'Text':'Bản chữ'}</button>
    </div>
    {failed && <p role="status">{en?'Audio unavailable. Select Text to read.':'Chưa tải được âm thanh. Chọn Bản chữ để đọc.'}</p>}
    <p hidden={!expanded} id={id} lang={lang}>{script[lang]}</p>
  </div>
}

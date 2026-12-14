import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, Camera, Expand, X } from 'lucide-react'
import type { Place } from '@/shared/lib/catalog'
import { useGuidePause } from '@/features/guide/Guide'
import SheetHandle from '@/shared/ui/SheetHandle'
import MemoryBoard, { Byline, LagoonArt } from './MemoryBoard'
import { memoryPosts } from './posts'
import './memories.css'

interface Props {
  place: Place
  en: boolean
  variant: 'reel'|'place'
  initialIndex?: number
  onCreate?: (button: HTMLButtonElement) => void
}

export default function Memories({place,en,variant,initialIndex=0,onCreate}: Props) {
  const posts = memoryPosts.filter(post => post.placeId === place.id)
  const start = Number.isInteger(initialIndex) && posts[initialIndex] ? initialIndex : 0
  const [index,setIndex] = useState(start)
  const location = useLocation()
  const navigate = useNavigate()
  const open = location.state?.memoryViewer === place.id
  const board = location.state?.memoryBoard === place.id
  const tile = useRef<HTMLButtonElement>(null)
  const pause = useGuidePause()
  useLayoutEffect(()=>{ if (open || board) pause?.() },[open,board,pause])
  const strip = useRef<HTMLSpanElement>(null)
  const focusCard = useRef(false)
  const viewer = useRef<HTMLSpanElement>(null)
  const description = useId()
  const current = posts[index]

  // Leave native scrolling alone except when restoring or following the fullscreen viewer.
  useLayoutEffect(() => {
    if (strip.current) strip.current.scrollLeft = start * strip.current.clientWidth
  }, [start])
  useLayoutEffect(() => {
    if (focusCard.current) {
      strip.current?.querySelector('button')?.focus({preventScroll:true})
      focusCard.current=false
    }
    if (strip.current && open) strip.current.scrollLeft = index * strip.current.clientWidth
  }, [index,open])

  if (!current) return null

  function toggle(show:boolean,layer:'memoryBoard'|'memoryViewer'='memoryViewer') {
    if (!show) return void navigate(-1)
    const {pathname,search,hash,state} = location
    void navigate({pathname,search,hash},{state:{...state,[layer]:place.id},preventScrollReset:true})
  }

  function select(delta:number) {
    const next = (index + posts.length + delta) % posts.length
    const row = open ? viewer.current : strip.current
    if (row) row.scrollLeft = next * row.clientWidth
    setIndex(next)
  }

  function arrow(event:KeyboardEvent) {
    if (board && !open) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    focusCard.current=!!strip.current?.contains(document.activeElement)
    select(event.key === 'ArrowLeft' ? -1 : 1)
  }

  function photos(full:boolean) {
    return <span className="mem-strip" tabIndex={full?0:undefined} ref={full ? viewer : strip} onScroll={({currentTarget:row}) => {
      if (open !== full || !row.clientWidth) return
      const next = Math.round(row.scrollLeft / row.clientWidth)
      if (posts[next]) setIndex(next)
    }}>
      {posts.map((post,i) => <span className="mem-card" key={post.id} data-tone={i%6} data-photo={!!post.image} aria-hidden={i !== index}>
        {full && post.image && Math.abs(i-index)<=1 && <span className="mem-glow" aria-hidden="true" style={{backgroundImage:'url('+post.image+')'}}/>}
        {post.image ? <img src={post.image} alt={en ? post.altEn : post.altVi} draggable={false} loading="lazy" /> : <LagoonArt index={i}/>}
        <span className="mem-note" id={!full && i === index ? description : undefined}>
          <span className="mem-quote">“{en ? post.en : post.vi}”</span>
          <Byline post={post} en={en}/>
        </span>
        {!full && i===index && <Dialog.Trigger className="mem-expand"
          aria-label={(en?'Open memory by ':'Mở kỷ niệm của ')+current.name}
          aria-describedby={description+'-sample '+description} />}
        {full && <SheetHandle onDismiss={() => toggle(false)} />}
      </span>)}
    </span>
  }

  const sample = en?'Sample memory':'Kỷ niệm mẫu'
  const controls = <div className="mem-controls">
    {current.image ? <a href={current.credit} target="_blank" rel="noreferrer">
      <span>{en ? current.altEn : current.altVi} <span>{en?'Photo by ':'Ảnh '}{current.author}</span></span>
    </a> : <span className="mem-place-label">{place.name}</span>}
    <button type="button" aria-label={en?'Previous memory':'Kỷ niệm trước'} onClick={() => select(-1)}><ArrowLeft size={19} /></button>
    <span aria-live="polite" aria-atomic="true">{index+1}/{posts.length}<span className="sr-only"> {current.name}</span></span>
    <button type="button" aria-label={en?'Next memory':'Kỷ niệm tiếp theo'} onClick={() => select(1)}><ArrowRight size={19} /></button>
  </div>

  return <div className={'memories mem-'+variant} data-memory={index} onKeyDown={arrow}>
    <h2>{en?'People who stopped here':'Những người từng ghé'}</h2>
    <MemoryBoard posts={posts} placeName={place.name} en={en} open={board}
      toggle={show=>toggle(show,'memoryBoard')} choose={(i,button)=>{
        tile.current=button
        setIndex(i)
        toggle(true)
      }}/>
    <Dialog.Root open={open} onOpenChange={toggle}>
      <div className="mem-deck">
        <div className="mem-open">
          {photos(false)}
          <span className="mem-sample" id={description+'-sample'}>{sample}</span>
          <Expand size={20} aria-hidden="true" />
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="mem-dim" />
        <Dialog.Content className="mem-viewer" aria-describedby={undefined} onCloseAutoFocus={event=>{
          if (tile.current?.isConnected) {
            event.preventDefault()
            tile.current.focus({preventScroll:true})
          }
        }} onOpenAutoFocus={() => {
          if (viewer.current) viewer.current.scrollLeft = index * viewer.current.clientWidth
        }}>
          <div className="mem-header">
            <Dialog.Title>{place.name}</Dialog.Title>
            <Dialog.Close aria-label={en?'Close memory':'Đóng kỷ niệm'}><X size={22} /></Dialog.Close>
          </div>
          <div className="mem-stage">
            {photos(true)}
            <span className="mem-sample">{sample}</span>
          </div>
          {controls}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
    {controls}
    {onCreate && <button type="button" className="mem-create" onClick={event => onCreate(event.currentTarget)}>
      <Camera size={18} aria-hidden="true" />{en?'Create your own memory':'Tạo kỷ niệm của bạn'}
    </button>}
  </div>
}

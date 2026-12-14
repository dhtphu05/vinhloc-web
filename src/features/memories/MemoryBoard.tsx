import * as Dialog from '@radix-ui/react-dialog'
import { ChevronRight, MapPin, X } from 'lucide-react'
import type { MemoryPost } from './posts'
import Visitor from './Visitor'

export function Byline({post,en}:{post:MemoryPost;en:boolean}) {
  const date = en ? new Date(post.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
    : post.date.split('-').reverse().join('.')
  return <span className="mem-byline">
    <Visitor name={post.name}/>
    <span>
      <strong>{post.name}</strong>
      <time dateTime={post.date}>{date}</time>
    </span>
  </span>
}

// Layered hills and the small boats and fishing stakes of the lagoon.
export function LagoonArt({index}:{index:number}) {
  if (index%3===0) return <svg className="mem-landscape" viewBox="0 0 320 122" fill="currentColor" aria-hidden="true">
    <circle cx="94" cy="51" r="32" opacity=".2"/>
    <path opacity=".15" d="M0 49q60 8 84 31l37-6 17 5 52-9 24 5 74-31 32 10v35H0Z"/>
    <path d="M0 53Q160 25 320 59V65Q160 32 0 59Z" opacity=".8"/>
    <path d="M0 50Q160 22 320 56M36 54l-2 33m61-43 1 47m61-51 1 46m65-42v48m60-39-2 36" fill="none" stroke="currentColor" strokeWidth="2"/>
    <path d="M0 87h320m-274 7h86m-80 7h42m32 9h62m14-11h85m-114-6h28" opacity=".53" stroke="currentColor"/>
    <path d="M127 88q22 3 58 0l-7 6h-43Zm22 2 4-8h12l8 8Z"/>
    <path d="M204 15q8-1 11 5 4-7 12-7m7 14q4-1 7 3 3-5 8-5" fill="none" stroke="currentColor" strokeWidth="1.6"/>
  </svg>
  if (index%3===1) return <svg className="mem-landscape" viewBox="0 0 320 122" fill="currentColor" aria-hidden="true">
    <circle cx="85" cy="58" r="37" opacity=".18"/>
    <path opacity=".15" d="M0 75 54 54l31 11 48-29 56 31 45-13 86 29v39H0Z"/>
    <path opacity=".22" d="M0 96 33 84l28 4 68-26 46 16 35-14 79 40 31-8v26H0Z"/>
    <path opacity=".45" d="M82 122q42-27 79-33l17-10 22-1 18-10 28 4 74 37v13Z"/>
    <path d="M215 26h17v47h-17Z"/>
    <path d="M224 10q3 13 22 12l-9 6h-29l-8-6q19 1 24-12Zm0 15q2 15 26 14l-12 6h-30l-12-6q24 1 28-14Zm0 16q4 17 30 15l-14 7h-35l-13-7q24 2 32-15Z"/>
    <path d="M152 87h-38m1 8H32m57 7h61M3 112h54" stroke="currentColor" opacity=".45"/>
  </svg>
  return <svg className="mem-landscape" viewBox="0 0 320 122" fill="currentColor" aria-hidden="true">
    <circle cx="238" cy="54" r="31" opacity=".18"/>
    <path opacity=".14" d="M0 50 41 26l18 6 14-7 55 24 29-7 56 22 24-3 42-14 41 2v31H0Z"/>
    <path opacity=".2" d="M0 45q23-6 64 10l28-5 32 14 16-1 51 12h30l45-8 54-31v44H0Z"/>
    <path d="M0 78h320M8 89h41m-23 4h68m19-6h16m73 1h65m-46 6h38m-33 7h19m34-15h37m-156 26h38m-167-8h61" opacity=".45" fill="none" stroke="currentColor"/>
    <path d="M52 64v29m14-31 1 33m8-28 1 25m13-31-2 35m12-27v24M52 67q17 9 37-1l10 7m182-12v34m9-37 2 39m11-33-1 30m-21-29 10-3 12 10" fill="none" stroke="currentColor" opacity=".56"/>
    <path className="mem-boat" d="M113 93q32 5 79-3l-8 7q-29 5-62 1ZM129 94q6-14 23-9l7 9ZM165 93l4-14 6-1 4 14ZM162 78l9-6 9 5Z"/>
    <path d="m173 82 18 23m-65-2h51m-30 4h14" stroke="currentColor"/>
    <path d="M122 22q6-1 10 4 3-6 10-7m11 13q4-1 7 3 3-5 9-6m-65 9q5-1 8 3 2-5 8-5" fill="none" stroke="currentColor" strokeWidth="1.6"/>
  </svg>
}

interface BoardProps {
  posts:MemoryPost[]
  placeName:string
  en:boolean
  open:boolean
  toggle:(show:boolean)=>void
  choose:(index:number,button:HTMLButtonElement)=>void
}

export default function MemoryBoard({posts,placeName,en,open,toggle,choose}:BoardProps) {
  const count = posts.length+(en?' contributors':' người chia sẻ')
  return <Dialog.Root open={open} onOpenChange={toggle}>
    <Dialog.Trigger className="mem-all">
      <span className="mem-faces">{posts.slice(0,3).map(post=><Visitor key={post.id} name={post.name}/>)}</span>
      <span>{count}</span>
      <strong>{en?'See all':'Xem tất cả'}<ChevronRight size={16}/></strong>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="mem-dim"/>
      <Dialog.Content className="mem-board" aria-describedby={undefined}>
        <Dialog.Close aria-label={en?'Close album':'Đóng album'} className="mem-close"><X size={21}/></Dialog.Close>
        <div className="mem-board-head">
          <img src={posts[5].image} alt="" />
          <span><MapPin size={15}/>{en?'Vinh Lộc, Huế':'Vinh Lộc · Huế'}</span>
          <Dialog.Title>{placeName}</Dialog.Title>
          <div>{count} · <span>{en?'Sample memories':'Kỷ niệm mẫu'}</span></div>
        </div>
        <ol className="mem-grid">
          {posts.map((post,i)=><li key={post.id}>
            <button className="mem-tile" data-tone={i%6} data-photo={!!post.image} onClick={event=>choose(i,event.currentTarget)}>
              {post.image ? <img loading="lazy" src={post.image} alt=""/> : <LagoonArt index={i}/>}
              <span className="mem-excerpt">{en?post.en:post.vi}</span>
              <Byline post={post} en={en}/>
            </button>
          </li>)}
        </ol>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

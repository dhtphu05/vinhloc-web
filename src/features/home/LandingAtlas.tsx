import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, RotateCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getPlaceById } from '@/shared/lib/catalog'

const frames = ['P01','P02','P03','P04'].flatMap(id => {
  const place = getPlaceById(id)
  return place?.image ? [{place, photo:place.image}] : []
})

export function photoDate(date: string) {
  return date.split('-').reverse().join('/')
}

export default function LandingAtlas({ children }: { children?: ReactNode }) {
  const [index, setIndex] = useState(0)
  const [failed, setFailed] = useState<string[]>([])
  const rail = useRef<HTMLDivElement>(null)
  const controls = useRef<(HTMLButtonElement | null)[]>([])
  const frame = frames[index]

  function select(i:number, focus = false) {
    const next = (i + frames.length) % frames.length
    const track = rail.current
    if (track?.clientWidth) {
      const adjacent = Math.abs(next - index) === 1
      const smooth = adjacent && !matchMedia('(prefers-reduced-motion: reduce)').matches
      track.scrollTo({left:next * track.getBoundingClientRect().width, behavior:smooth ? 'smooth' : 'instant'})
    }
    setIndex(next)
    if (focus) controls.current[next]?.focus({preventScroll:true})
  }

  function move(event:KeyboardEvent, i:number, focus = true) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      select(i + (event.key === 'ArrowRight' ? 1 : -1), focus)
    }
  }

  return <section className="at-hero" aria-label="Khám phá Vinh Lộc">
    <div id="anh-dia-danh" className="at-rail" ref={rail} tabIndex={frames.length > 1 ? 0 : -1}
      role="group" aria-label="Ảnh địa danh" onKeyDown={event => move(event,index,false)}
      onScroll={({currentTarget}) => {
        // Keep fractional slide widths. Rounding each one drifts away from the last snap point.
        const width = currentTarget.getBoundingClientRect().width
        const nearest = Math.round(currentTarget.scrollLeft / width)
        if (frames[nearest] && Math.abs(currentTarget.scrollLeft - nearest * width) <= 1) {
          setIndex(nearest)
        }
      }}>
      {frames.map(({photo,place}, i) => <div className="at-frame" key={place.id} aria-hidden={i !== index}>
        {!failed.includes(place.id) && <img className="at-landscape" src={photo.src} alt={photo.alt}
          style={{'--photo-focus':photo.focus} as CSSProperties} fetchPriority={i === 0 ? 'high' : 'low'} decoding="async"
          draggable="false" onError={() => setFailed(ids => [...ids,place.id])} />}
      </div>)}
    </div>
    <div className="vl-shell-width at-hero-inner">
      {children}
      {frame && <div className="at-gallery">
        <div className="at-caption" aria-live="polite" aria-atomic="true">
          <Link className="at-scene-link" to={'/diem/' + frame.place.slug}>
            <MapPin size={17} aria-hidden="true" />{frame.place.name}<ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          {failed.includes(frame.place.id) ? <button className="at-retry" type="button"
            onClick={() => setFailed(ids => ids.filter(id => id !== frame.place.id))}>
            <RotateCw size={15} aria-hidden="true" />Thử tải lại ảnh
          </button> : <a className="at-photo-by" href={frame.photo.source.startsWith('https://') ? frame.photo.source : '/images/credits.html'}
            target="_blank" rel="noreferrer">Ảnh {frame.photo.author}</a>}
        </div>
        {frames.length > 1 && <div className="at-selector" role="group" aria-label="Khám phá qua ảnh">
          <button type="button" className="at-step" aria-label="Ảnh trước" onClick={() => select(index - 1)}><ChevronLeft size={21} /></button>
          {frames.map(({place,photo},i) => <button type="button" className="at-thumbnail"
            key={place.id} aria-label={place.name} title={place.name} ref={element => {controls.current[i] = element}}
            aria-pressed={i === index} aria-controls="anh-dia-danh" onClick={() => select(i)} onKeyDown={e => move(e,i)}>
            <span style={{backgroundImage:'url("' + photo.src + '")', backgroundPosition:photo.focus}} />
          </button>)}
          <button type="button" className="at-step" aria-label="Ảnh tiếp theo" onClick={() => select(index + 1)}><ChevronRight size={21} /></button>
        </div>}
      </div>}
    </div>
  </section>
}

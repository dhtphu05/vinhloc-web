import { useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Images, X } from 'lucide-react'
import type { Place } from '@/shared/lib/catalog'
import DeviceAlbum from './DeviceAlbum'
import { privatePreview, venueAlbum, type Slide } from './venueAlbum'

type Props = {place:Place; venue:NonNullable<Place['venue']>}

export default function VenueGallery({place,venue}: Props) {
  const [own,setOwn] = useState<Slide[]>([])
  const catalog = venueAlbum(place)
  const [selected, setSelected] = useState('')
  const [failed, setFailed] = useState<string[]>([])
  const strip = useRef<HTMLDivElement>(null)
  const thumbs = useRef<HTMLDivElement>(null)
  const touch = useRef<React.Touch | null>(null)
  const available = catalog.filter(photo => !failed.includes(photo.src))
  const slides = [...available,...own.filter(photo => !failed.includes(photo.src))]
  const editor = privatePreview() && (catalog.length < 2 || venue.preview?.publisher === 'Google Maps') && typeof indexedDB !== 'undefined'
    ? <DeviceAlbum place={place} onChange={setOwn} compact={available.length >= 2} /> : null
  const unavailable = !slides.length && failed.length > 0
  const index = Math.max(0, slides.findIndex(photo => photo.src === selected))
  const current = slides[index]
  const multiple = slides.length > 1

  function mark(i: number) {
    setSelected(slides[i].src)
    const thumb = thumbs.current?.children[i] as HTMLElement | undefined
    if (thumb && thumbs.current) {
      const row = thumbs.current
      row.scrollLeft = thumb.offsetLeft + (thumb.offsetWidth - row.clientWidth) / 2
    }
  }

  function select(i: number) {
    const next = (i + slides.length) % slides.length
    mark(next)
    strip.current?.scrollTo?.({left:next * strip.current.clientWidth,behavior:'instant'})
  }

  function arrow(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    select(index + (e.key === 'ArrowRight' ? 1 : -1))
  }

  if (venue.facebookAlbum) return <figure className="vn-facebook">
    <a href={venue.facebookAlbum} target="_blank" rel="noreferrer">Album trên Facebook <ArrowUpRight size={15}/></a>
    <iframe title={'Album của ' + place.name} loading="lazy" referrerPolicy="no-referrer"
      src={'https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent(venue.facebookAlbum) + '&show_text=false&width=350'} />
  </figure>

  return <div className="vn-photos" data-empty={!current}>
    {!current ? <div className="vn-empty">
      <Images size={32} strokeWidth={1.5} />
      <strong>{unavailable ? 'Chưa tải được ảnh.' : venue.photos ? 'Album của ' + place.name : 'Chưa có ảnh tại cơ sở'}</strong>
      {unavailable && <button onClick={()=>{setSelected(''); setFailed([])}}>Thử tải lại</button>}
      {venue.photos && <a href={venue.photos} target="_blank" rel="noreferrer">{venue.photos.includes('google.com') ? 'Xem ảnh trên Google Maps' : 'Mở album gốc'} <ArrowUpRight size={15} /></a>}
    </div> : <figure className="vn-gallery">
      <div className="vn-frame" style={{viewTransitionName:'photo-' + place.id,viewTransitionClass:'vl-route-photo'}}>
        <div className="vn-strip" ref={strip} role="group" aria-label="Ảnh tại cơ sở"
          tabIndex={multiple ? 0 : undefined} onKeyDown={arrow} onScroll={({currentTarget:el}) => {
            if (el.clientWidth) mark(Math.max(0,Math.min(slides.length-1,Math.round(el.scrollLeft / el.clientWidth))))
          }}>
          {slides.map((photo,i) => <img key={photo.src} src={photo.src} alt={photo.alt} loading={i ? 'lazy' : 'eager'}
            referrerPolicy="no-referrer" style={{objectPosition:photo.focus}} onError={() => {
              setFailed(list => [...list,photo.src])
              if (i === index && multiple) mark(i === slides.length-1 ? i-1 : i+1)
            }} />)}
        </div>
        <span className="vn-tag"><Images size={15}/>{current.src.startsWith('blob:') && 'Ảnh của bạn · '}{index+1} / {slides.length}</span>
        <Dialog.Root>
          <Dialog.Trigger aria-label="Phóng to ảnh" className="vn-expand"><Expand size={19} /></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="vn-dim" />
            <Dialog.Content className="vn-viewer" aria-describedby={undefined} onKeyDown={arrow}>
              <Dialog.Title>{place.name}</Dialog.Title>
              <Dialog.Close className="vn-close" aria-label="Đóng ảnh"><X /></Dialog.Close>
              <img src={current.src} alt={current.alt} referrerPolicy="no-referrer"
                onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null }}
                onTouchEnd={e => {
                  const start = touch.current
                  touch.current = null
                  if (!start || !multiple) return
                  const end = e.changedTouches[0]
                  const dx = end.clientX - start.clientX
                  if (Math.abs(dx) > Math.max(45,Math.abs(end.clientY-start.clientY))) select(index + (dx < 0 ? 1 : -1))
                }} />
              <div className="vn-controls">
                {multiple && <button aria-label="Ảnh trước" onClick={() => select(index-1)}><ChevronLeft /></button>}
                <span aria-live="polite">{current.alt} <small>{index+1}/{slides.length} · {current.src.startsWith('https:')
                    ? <a href={current.source} target="_blank" rel="noreferrer">{current.author}</a>
                    : current.author}</small></span>
                {multiple && <button aria-label="Ảnh tiếp theo" onClick={() => select(index+1)}><ChevronRight /></button>}
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      {multiple && <div className="vn-thumbs" ref={thumbs}>
        {slides.map((photo,i) => <button key={photo.src} aria-pressed={index === i} aria-label={'Xem ảnh ' + (i+1)}
          onClick={() => select(i)}><img src={photo.src} loading="lazy" referrerPolicy="no-referrer" alt="" /></button>)}
      </div>}
      {current.src.startsWith('https:') && <figcaption><a href={current.source} target="_blank" rel="noreferrer">Ảnh · {current.author}<ArrowUpRight size={13}/></a></figcaption>}
    </figure>}
    {editor}
  </div>
}

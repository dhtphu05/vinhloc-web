import { useState } from 'react'
import { Landmark, MapPin, RotateCw, Waves } from 'lucide-react'
import { demo, research } from '@/shared/lib/experience'
import { catalog, getStories, type Place } from '@/shared/lib/catalog'
import './visual.css'

type VisualVariant = 'hero' | 'card' | 'qr' | 'detail'

const imageFiles: Record<string, { width: number; height: number; smaller: number[] }> = {
  '/images/tu-hien-hero.webp': { width: 1600, height: 900, smaller: [480, 960] },
  '/images/tu-hien-card.webp': { width: 1360, height: 584, smaller: [480] },
  '/images/ham-rong-card.webp': { width: 960, height: 720, smaller: [480] },
}

interface PlaceVisualProps {
  place: Place
  variant: VisualVariant
  className?: string
}

export default function PlaceVisual({ place, variant, className = '' }: PlaceVisualProps) {
  const showBridge = (variant === 'hero' || variant === 'qr') && place.id === 'P01'
  const photo = showBridge ? catalog.heroImage : place.image
  const [failedSource, setFailedSource] = useState<string>()
  const files = photo && imageFiles[photo.src]
  const srcSet = files && [
    ...files.smaller.map(width => photo.src.replace('.webp', '-' + width + '.webp') + ' ' + width + 'w'),
    photo.src + ' ' + files.width + 'w',
  ].join(', ')
  const unavailable = !photo || failedSource === photo.src
  const sharedPhoto = variant === 'card' || variant === 'detail'
  const storyCover = demo && !research && !photo && sharedPhoto && getStories(place.id)[0]
  const placeName = showBridge ? 'Cầu Tư Hiền' : place.name
  const Symbol = place.kind === 'Đình làng' ? Landmark : place.kind === 'Cửa biển' || place.kind === 'Bãi biển' ? Waves : MapPin

  return (
    <div className={['vl-visual', 'vl-visual--' + variant, className].join(' ')}
      style={sharedPhoto ? {viewTransitionName: 'photo-' + place.id, viewTransitionClass:'vl-route-photo'} : undefined}>
      {storyCover ? (
        <div className="vl-story-cover">
          <Symbol size={34} strokeWidth={1.5} aria-hidden="true" /><span>{place.area}</span>
          <strong>{storyCover.title}</strong>
        </div>
      ) : unavailable ? (
        <div className="vl-visual-missing">
          <Symbol aria-hidden="true" strokeWidth={1.35} />
          <span>{placeName}</span>
          {photo && variant !== 'card' ? (
            <button type="button" onClick={() => setFailedSource(undefined)}><RotateCw size={14} aria-hidden="true" />Thử lại ảnh</button>
          ) : <small>Ảnh đang cập nhật</small>}
        </div>
      ) : (
        <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focus }}
          width={files?.width} height={files?.height} srcSet={srcSet || undefined}
          sizes={variant === 'hero' ? '(max-width: 650px) 900px, 100vw' : variant === 'card' ? '(max-width: 700px) 92vw, 32vw' : '(max-width: 1023px) 94vw, 64vw'}
          loading={variant === 'card' ? 'lazy' : 'eager'}
          fetchPriority={variant === 'hero' ? 'high' : 'auto'}
          decoding="async" onError={() => setFailedSource(photo.src)} />
      )}
    </div>
  )
}

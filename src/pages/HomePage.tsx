import { ArrowDown, ArrowRight, ArrowUpRight, Map, MapPin, ScanQrCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import { catalog, getOfferings, getPlaceById, getStories, routePlaces, type Place } from '@/shared/lib/catalog'
import { demo, personalized, research, showPhotoEdition } from '@/shared/lib/experience'
import HeroMotion from '@/features/home/HeroMotion'
import PlaceVisual from '@/features/home/PlaceVisual'
import '@/features/home/home.css'

function StopCard({ place, index }: { place: Place; index: number }) {
  const name = place.id === 'P05' ? place.shortName : place.name
  return (
    <li>
      <Link className="vl-stop" viewTransition to={'/diem/' + place.slug}>
        <PlaceVisual place={place} variant="card" />
        <span className="vl-stop-meta"><span>Điểm {String(index + 1).padStart(2, '0')}</span> {place.kind}</span>
        <div className="vl-stop-name"><h3>{name}</h3><ArrowUpRight size={21} aria-hidden="true" /></div>
        <p>{place.summary}</p>
      </Link>
    </li>
  )
}

export default function HomePage() {
  const first = routePlaces[0]
  const story = catalog.stories.find(s => s.id === catalog.featuredStoryId) ?? (first && getStories(first.id)[0])
  const storyPlace = story && getPlaceById(story.placeId)
  const foodStops = personalized ? routePlaces.flatMap(place => {
    const item = getOfferings(place.id, 'buy')[0]
    return item ? [{place, item}] : []
  }) : []
  const market = getPlaceById(catalog.route.fallbackPlaceId ?? '')
  const marketPhoto = market?.image

  return (
    <div className="vl-home">
      <section className="vl-cover vl-shell-width" aria-labelledby="vl-home-title">
          <div className="vl-cover-copy">
            <p className="vl-overline">{catalog.route.proposed ? 'Tuyến đề xuất' : 'Tuyến khám phá'}</p>
            <h1 id="vl-home-title">Tư Hiền, <span>nơi đầm <span className="vl-keep-words">gặp biển</span></span></h1>
            <p className="vl-deck">Theo dấu nghề biển Vinh Lộc.</p>
            <div className="vl-cover-actions"><Link className="vl-hero-action" to="/ban-do"><Map size={18} aria-hidden="true" />Xem bản đồ</Link>
              {demo && !research && <Link className="vl-cover-qr" to="/demo-qr"><ScanQrCode size={18} aria-hidden="true" />Mở bộ mã QR</Link>}
            </div>
          </div>
          <div className="vl-cover-frame">
            {first && <PlaceVisual place={first} variant="hero" className="vl-cover-photo" />}
            {catalog.heroImage?.src === '/images/tu-hien-hero.webp' && <HeroMotion />}
            <div className="vl-cover-foot">
            <a className="vl-cover-index" href="#ba-diem-dung"><ArrowDown size={15} aria-hidden="true" />Ba điểm dừng</a>
            {catalog.heroImage && <a className="vl-credit" href="/images/credits.html">
              <MapPin size={14} aria-hidden="true" /><span>Cầu Tư Hiền <span>· Ảnh {catalog.heroImage.author}</span></span>
            </a>}
            </div>
          </div>
      </section>

      <section id="ba-diem-dung" className="vl-stops vl-shell-width" aria-labelledby="vl-stops-title">
        <div className="vl-section-heading">
          <p className="vl-overline">Vinh Lộc, Huế</p>
          <h2 id="vl-stops-title">Ba điểm dừng</h2>
        </div>
        <ol className="vl-stop-list">{routePlaces.map((place, index) => <StopCard key={place.id} place={place} index={index} />)}</ol>
      </section>

      {story && storyPlace && (
        <section className="vl-feature-story" aria-labelledby="vl-feature-story-title">
          {storyPlace.image && <img className="vl-feature-water" src={showPhotoEdition ? '/images/cau-hai-thuyen-tren-dam.webp' : storyPlace.image.src}
            srcSet={showPhotoEdition ? '/images/cau-hai-thuyen-tren-dam-640.webp 640w, /images/cau-hai-thuyen-tren-dam.webp 1280w' : undefined}
            sizes="100vw" alt="" loading="lazy" decoding="async" />}
          <div className="vl-shell-width vl-story-interior">
            <p className="vl-overline">Chuyện địa phương</p>
            <h2 id="vl-feature-story-title">{story.title}</h2>
            <p className="vl-feature-question">{story.prompt}</p>
            <Link to={'/diem/' + storyPlace.slug + '#chuyen-' + story.id}>Đọc câu chuyện <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </section>
      )}

      {foodStops.length > 0 && (
        <section className="vl-tastes vl-shell-width" aria-labelledby="vl-home-offers">
          {market && marketPhoto && <figure className="vl-tastes-photo">
            <img src={marketPhoto.src} alt={marketPhoto.alt} loading="lazy" decoding="async" style={{objectPosition:marketPhoto.focus}} />
            <figcaption><Link to={'/diem/' + market.slug}>{market.name} <ArrowUpRight size={13} aria-hidden="true" /></Link><a href="/images/credits.html">Ảnh {marketPhoto.author}</a></figcaption>
          </figure>}
          <div className="vl-tastes-copy">
            <p className="vl-overline">Dọc theo tuyến</p>
            <h2 id="vl-home-offers">Đặc sản địa phương</h2>
            <ul>{foodStops.map(({place, item}) => <li key={place.id}>
              <Link to={'/diem/' + place.slug + '?chon=mua&muc=' + encodeURIComponent(item.id)}>
                <span><small>{place.name}</small><strong>{item.name}</strong></span>
                <ArrowUpRight size={22} aria-hidden="true" />
              </Link>
            </li>)}</ul>
          </div>
        </section>
      )}
    </div>
  )
}

import { ArrowRight, ArrowUpRight, BedDouble, BookOpen, ChevronDown, CookingPot, Footprints, Map, ScanQrCode, Store, Utensils } from 'lucide-react'
import { Link } from 'react-router-dom'
import { catalog, getOfferings, getPlaceById, routePlaces } from '@/shared/lib/catalog'
import { allowStamp, demo, personalized, research, showPhotoEdition } from '@/shared/lib/experience'
import TourCards from '@/features/home/TourCards'
import { useTour } from '@/shared/lib/tours'
import { getNextPlace, useDemoMemory } from '@/features/check-in/demoMemory'
import { routeProgress } from '@/features/check-in/stampStore'
import { useJourney } from '@/features/check-in/useJourney'
import LandingAtlas, { photoDate } from '@/features/home/LandingAtlas'
import { photoReports } from '@/features/home/photoReports'
import { tuHienBoats } from '@/features/home/atlasPhotos'
import '@/features/home/landing.css'

function JournalLink() {
  const {en} = useTour()
  const {stamps, status} = useJourney()
  return <Link className="at-journal" to="/hanh-trinh">
    <Footprints size={17} aria-hidden="true" /><span>{en?'My journey':'Hành trình của tôi'}</span>
    {status !== 'invalid' && stamps.length > 0 && <small>{stamps.length} {en?'saved':'dấu đã lưu'}</small>}
    <ArrowRight size={15} aria-hidden="true" />
  </Link>
}

function JourneyAction() {
  const {lastPlaceId} = useDemoMemory()
  const {tour,stops,en,href} = useTour()
  const {stamps} = useJourney()
  const progress = routeProgress(stamps, stops.map(p=>p.id))
  if (!progress) return <Link to={href('/demo-qr')} className="at-quiet"><ScanQrCode size={19} aria-hidden="true" />{en?"QR codes":"Mở bộ mã QR"}</Link>
  const next = getNextPlace(stamps,tour,lastPlaceId)
  return <Link to={href(next ? '/demo-qr?diem=' + next.slug : '/hanh-trinh')} className="at-resume">
    {next?.image ? <img src={next.image.src} alt="" /> : <Footprints size={22} aria-hidden="true" />}
    <span>{en ? (next?'Continue':'My journey') : next ? 'Tiếp tục hành trình' : 'Xem hành trình'} · {progress}/{stops.length}
      {next && <strong>{next.name}</strong>}
    </span>
    <ArrowRight size={17} aria-hidden="true" />
  </Link>
}

const outings = [
  {id:'P02', title:'Dạo bờ đá Hàm Rồng', note:'Dưới chân núi Linh Thái, từng đợt sóng trắng tràn qua những mỏm đá nâu.'},
  {id:'P03', title:'Thăm chùa Thánh Duyên', note:'Từ chính điện, lần theo bậc thềm lên gác Đại Từ rồi đến tháp Điều Ngự.'},
  {id:'P09', title:'Ghé chợ Vinh Hiền', note:'Nghe chuyện buộc ghẹ, phân cá khi thuyền vừa cập bến.'},
  {id:'P04', title:'Ngắm đầm từ núi Túy Vân', note:'Từ lưng núi nhìn ra, những hàng cọc tre vẽ thành từng ô trên mặt đầm Cầu Hai.'},
]

export default function LandingPage() {
  const {en} = useTour()
  const story = catalog.stories.find(s => s.id === catalog.featuredStoryId) ?? catalog.stories[0]
  const storyPlace = story && getPlaceById(story.placeId)
  const first = routePlaces[0]
  const buying = first && personalized && getOfferings(first.id, 'buy').length > 0
  const visiting = first && personalized && getOfferings(first.id, 'visit').length > 0
  const canCheckIn = allowStamp && routePlaces.some(place => place.qrEnabled)
  const routePhoto = showPhotoEdition ? tuHienBoats : catalog.heroImage
  const trips = outings.flatMap(outing => {
    const place = getPlaceById(outing.id)
    return place?.image ? [{...outing, place, image:place.image}] : []
  })

  return <div className="at-landing">
    <LandingAtlas>
      <div className="at-intro">
        <h1>Dấu chân <span>Vinh Lộc</span></h1>
        <p className="at-deck">{en ? 'Explore the fishing villages of Huế, from Tư Hiền Inlet to the boats of Cầu Hai Lagoon.' : 'Khám phá làng biển xứ Huế, từ cửa Tư Hiền đến những con thuyền trên đầm Cầu Hai.'}</p>
        <div className="at-actions">
          <Link to="/ban-do" className="at-primary"><Map size={19} aria-hidden="true" />{en?'View map':'Xem bản đồ'}</Link>
          {demo && !research && canCheckIn && <JourneyAction />}
        </div>
      </div>
    </LandingAtlas>

    <TourCards />
    {trips.length > 0 && <section className="at-outings vl-shell-width" aria-labelledby="outing-title">
      <div className="at-section-head"><h2 id="outing-title">{en?'A day in Vinh Lộc':'Một ngày ở Vinh Lộc'}</h2>
        <Link className="at-inline-link" to="/ban-do">{en?'View all':'Xem tất cả'} <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <ul>{trips.map(({place, image, title, note}) => <li key={place.id}><Link className="at-outing" to={'/diem/' + place.slug} viewTransition>
        <div className="at-outing-photo" style={{viewTransitionName:'photo-' + place.id,viewTransitionClass:'vl-route-photo'}}>
          <img src={image.src} alt={image.alt} style={{objectPosition:image.focus}} loading="lazy" decoding="async" />
          <span><ArrowUpRight size={20} aria-hidden="true" /></span>
        </div>
        <div className="at-outing-copy"><h3>{en?place.english?.name:title}</h3><p>{en?place.english?.summary:note}</p></div>
      </Link></li>)}</ul>
      {demo && !research && <nav className="at-services" aria-label="Ăn uống và lưu trú">
        <Link to="/ban-do?loai=nha-nghi"><BedDouble size={20} aria-hidden="true" />{en?'Stays':'Nhà nghỉ'}</Link>
        <Link to="/ban-do?loai=quan-an"><CookingPot size={20} aria-hidden="true" />{en?'Eateries':'Quán ăn'}</Link>
        <Link to="/ban-do?loai=nha-hang"><Utensils size={20} aria-hidden="true" />{en?'Restaurants':'Nhà hàng'}</Link>
      </nav>}
    </section>}

    <section id="ba-diem-dung" className="at-route-panel" aria-labelledby="at-route-title">
      <div className="vl-shell-width at-route-inner">
        {routePhoto && <div className="at-route-photo"><img src={routePhoto.src} alt={routePhoto.alt} style={{objectPosition:routePhoto.focus}}
          loading="lazy" decoding="async" /></div>}
        <div className="at-route-copy">
          <p className="at-label">{en?'Sample itinerary':'Lượt đi mẫu'}</p>
          <h2 id="at-route-title">{en?'Life on the coast':'Theo dấu nghề biển'}</h2>
          <ol className="at-stops">{routePlaces.map(place => <li key={place.id}>
            <Link to={'/diem/' + place.slug}>{place.name}</Link></li>)}</ol>
          <Link className="at-route-action" to={'/tuyen/' + catalog.route.slug}>{en?'Explore route':'Khám phá tuyến'} <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>

    {(canCheckIn || storyPlace || buying || visiting || showPhotoEdition) && <section className="at-desk vl-shell-width" aria-labelledby="guide-title">
      <div className="at-section-head"><h2 id="guide-title">{en?'Vinh Lộc guide':'Sổ tay Vinh Lộc'}</h2>{canCheckIn && <JournalLink />}</div>
      <div className={'at-desk-body' + (showPhotoEdition && buying ? ' at-with-photo' : '')}>
        {showPhotoEdition && buying && <figure className="at-food-photo">
          <img src="/images/quay-mam-dong-ba.jpg" alt="Người bán hàng bên dãy thau mắm và chiếc cân đỏ tại chợ Đông Ba, Huế."
            width={1024} height={683} loading="lazy" decoding="async" />
          <figcaption>Quầy mắm ở chợ Đông Ba, Huế · 2011 <a href="/images/credits.html#quay-mam-dong-ba">Ảnh Claire Backhouse</a></figcaption>
        </figure>}
        <div className="at-guides">
        {storyPlace && story && <Link to={'/diem/' + storyPlace.slug + '#chuyen-' + story.id}><BookOpen aria-hidden="true" /><span><small>{en?'Local story':'Chuyện địa phương'}</small>{en ? story.english?.title ?? story.title : story.title}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>}
        {buying && <Link to={'/diem/' + first.slug + '?chon=mua'}><Utensils aria-hidden="true" /><span><small>{en?'Local food':'Đặc sản'}</small>{en?'A taste of fermented shrimp':'Vị mắm, vị tôm chua'}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>}
        {visiting && <Link to={'/diem/' + first.slug + '?chon=trai-nghiem'}><Store aria-hidden="true" /><span><small>{en?'Experiences':'Trải nghiệm'}</small>{en?'How mắm is made':'Tìm hiểu nghề làm mắm'}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>}
        </div>
      </div>
      {showPhotoEdition && <details className="at-reports"><summary>{en?'In the press':'Đọc thêm trên báo'} <ChevronDown size={18} aria-hidden="true" /></summary>
        <ul>{photoReports.map(item => <li key={item.href}><a href={item.href} target="_blank" rel="noreferrer">
          <span>{item.title}<small>{item.publisher} · <time dateTime={item.publishedOn}>{photoDate(item.publishedOn)}</time></small></span><ArrowUpRight size={16} aria-hidden="true" /></a></li>)}</ul>
      </details>}
    </section>}
  </div>
}

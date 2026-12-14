import type { ReactNode } from 'react'
import VenueGallery from './VenueGallery'
import { ArrowUpRight, BedDouble, ChevronLeft, Globe, Images, MapPin, Phone, Star, Utensils } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getSources, type Place } from '@/shared/lib/catalog'
import { categoryOf } from './mapData'
import './venue.css'

type Venue = NonNullable<Place['venue']>
const external = {target:'_blank', rel:'noreferrer'}
const number = new Intl.NumberFormat('vi-VN')

function Reviews({rating}: {rating:Venue['rating']}) {
  if (!rating) return <span className="vn-missing">Chưa có điểm đánh giá</span>
  return <a className="vn-rating" href={rating.url} {...external}>
    <Star size={18} fill="currentColor" aria-hidden="true" />
    <strong>{number.format(rating.score)}/{rating.scale}</strong>
    <span>{rating.count ? number.format(rating.count) + ' đánh giá' : 'Xem đánh giá'}</span>
    <ArrowUpRight size={14} aria-hidden="true" />
  </a>
}

function phoneNumber(value: string) {
  return value.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3')
}

export default function VenueDetail({place,venue,backToMap,pinUrl,share}: {
  place:Place; venue:Venue; backToMap:string; pinUrl:string; share:ReactNode
}) {
  const lodging = categoryOf(place) === 'nha-nghi'
  const Icon = lodging ? BedDouble : Utensils
  const {phone, price, photos, website} = venue
  const websiteLabel = website?.includes('vr360.huecit.vn') ? 'Tham quan 360°' :
    website?.includes('facebook.com') ? 'Facebook' : 'Trang của cơ sở'
  return <article className="xp-page vn-page">
    <div className="vn-bar">
      <Link to={backToMap} className="xp-back"><ChevronLeft size={18} />Các điểm dừng</Link>
      {share}
    </div>
    <div className="vn-grid">
      <VenueGallery place={place} venue={venue} />
      <div className="vn-info" data-sparse={!phone && !price}>
        <header>
          <p className="xp-kicker"><Icon size={19} />{place.kind} · {place.nearby ? 'Lân cận' : 'Vinh Lộc'}</p>
          <h1>{place.name}</h1>
          <Reviews rating={venue.rating} />
        </header>
        <p className="vn-address"><MapPin size={19} />{place.area}</p>
        <div className="vn-cost">
          <span>Giá tham khảo</span>
          {price ? <a href={price.url} {...external}>{price.value}<ArrowUpRight size={16} /></a>
            : <strong>Chưa có giá công khai</strong>}
        </div>
        <div className="xp-actions">
          {phone ? <a className="xp-primary" href={'tel:' + phone.value}><Phone size={17} />Gọi {phoneNumber(phone.value)}</a>
            : <span className="vn-missing"><Phone size={17} />Chưa có số công khai</span>}
          {place.referencePin && <Link className={phone ? 'xp-outline' : 'xp-primary'} to={pinUrl}><MapPin size={17} />Xem trên bản đồ</Link>}
        </div>
        <div className="vn-links">
          {photos && <a href={photos} {...external}><Images size={18} />Ảnh tại cơ sở<ArrowUpRight size={14} /></a>}
          {website && website !== photos && <a href={website} {...external}><Globe size={17} />{websiteLabel}<ArrowUpRight size={14} /></a>}
        </div>
        <p className="vn-summary">{place.summary}</p>
      </div>
    </div>
    <footer className="vn-sources">
      <p>Đối chiếu ngày {venue.checkedOn.split('-').reverse().join('/')}. {lodging
        ? 'Hãy xác nhận giá và phòng trống trước khi đặt.' : 'Hãy kiểm tra thực đơn và giờ mở cửa trước khi ghé.'}</p>
      <div>
        {getSources(place.sourceIds).map(s => <a key={s.id} href={s.url} {...external}>Xem nguồn · {s.publisher}<ArrowUpRight size={14} /></a>)}
        {place.image && <a href="/images/credits.html#co-so" {...external}>Ảnh · {place.image.author}<ArrowUpRight size={14} /></a>}
        {phone && <a href={phone.url} {...external}>Nguồn số điện thoại<ArrowUpRight size={14} /></a>}
      </div>
    </footer>
  </article>
}

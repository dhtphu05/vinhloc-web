import { useLayoutEffect, useRef } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { BedDouble, ChevronLeft, ChevronRight, Compass, CookingPot, Map, MapPin, Phone, Utensils, X } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import EditorialPhoto from '@/features/explore/EditorialPhoto'
import { filterPlaces, getPin } from '@/features/explore/mapData'
import { useGuidePause } from '@/features/guide/Guide'
import { catalog, getPlaceById, type Place } from '@/shared/lib/catalog'
import { useTour } from '@/shared/lib/tours'
import SheetHandle from '@/shared/ui/SheetHandle'
import './local-guide.css'

const highlights = [
  ['P02','Ngắm sóng vỗ bãi đá dưới chân núi Linh Thái.','Watch waves break on the rocks below Mount Linh Thái.'],
  ['P03','Theo sườn núi từ chính điện lên gác Đại Từ.','Follow the hillside from the main hall to Đại Từ Pavilion.'],
  ['P18','Ngắm thuyền gỗ trên nền núi Bạch Mã.','Look out over wooden boats towards the Bạch Mã mountains.'],
  ['P09','Ghé hàng cá, xem người đi chợ chọn ghẹ.','See the day’s catch of fish and crabs at the market.'],
  ['P01','Dõi theo thuyền từ đầm Cầu Hai ra biển.','Watch boats leave Cầu Hai Lagoon for the open sea.'],
  ['P04','Ngắm mặt đầm từ ngọn núi đi vào thơ vua Thiệu Trị.','See the lagoon from the hill celebrated in Emperor Thiệu Trị’s poetry.'],
  ['P19','Tìm những con thuyền qua nhịp cầu nối hai bờ.','Look for boats passing under the span between the two shores.'],
  ['P20','Qua hàng thông lên tháp hồng ba tầng.','Follow the pines to a three-storey pink tower.'],
]

const services = [
  ['quan-an','Quán ăn','Eateries',CookingPot],
  ['nha-hang','Nhà hàng','Restaurants',Utensils],
  ['nha-nghi','Chỗ nghỉ','Stays',BedDouble],
  ['all','Bản đồ','Map',Map],
] as const

function Directory({en}:{en:boolean}) {
  return <>
    <h3>{en?'Services':'Tiện ích'}</h3>
    <div className="local-grid">
      {services.map(([key,vi,english,Icon])=>{
        const matches = filterPlaces(catalog.places,'','local',key)
        const count = key==='all' ? matches.filter(getPin).length : matches.length
        const view = key==='all' ? 'ban-do' : 'danh-sach&loai='+key
        if (!count) return null
        return <Link key={key} to={'/ban-do?xem='+view+'&vung=local'+(en?'&lang=en':'')}>
          <Icon size={20} aria-hidden="true"/>{en?english:vi} <span>{count}</span>
        </Link>
      })}
    </div>
    {['P42','P34'].map(id=>{
      const venue = getPlaceById(id)
      if (!venue?.venue || venue.nearby) return null
      const phone = venue.venue.phone?.value
      return <div className="local-venue" key={id}>
        <Link to={'/diem/'+venue.slug+(en?'?lang=en':'')}>
          <EditorialPhoto photo={venue.image} className="local-thumb"/>
          <div><strong>{venue.name}</strong>
            <p>{id==='P42' ? (en?'Vegetarian rolls and mushroom hotpot':'Nem cuốn chay và lẩu nấm')
              : (en?'Garden stay by the boat landing':'Nhà vườn bên bến thuyền')}</p>
          </div>
          <ChevronRight size={17} aria-hidden="true"/>
        </Link>
        {phone && <a href={'tel:'+phone} aria-label={(en?'Call ':'Gọi ')+venue.name}><Phone size={18} aria-hidden="true"/></a>}
      </div>
    })}
  </>
}

interface Props {
  place: Place
  origin: string
  compact?: boolean
  preview?: boolean
}

export default function LocalGuide({place,origin,compact,preview}:Props) {
  const {en} = useTour(place.id)
  const {pathname,search,hash,state} = useLocation()
  const navigate = useNavigate()
  const localGuide = place.id+':'+origin
  const open = state?.localGuide===localGuide
  const pause = useGuidePause()
  const cards = useRef<HTMLDivElement>(null)
  const title = en?'More places in Vinh Lộc':'Điểm khác ở Vinh Lộc'
  const spots = highlights.flatMap(([id,vi,english])=>{
    const spot = getPlaceById(id)
    if (!spot?.image || spot.nearby || spot.access==='paused' || id===place.id) return []
    return [{spot,description:en?english:vi}]
  })
  function slide(direction:number) {
    const row = cards.current!
    const card = row.firstElementChild as HTMLElement
    if (card) row.scrollBy({left:direction*(card.offsetWidth+12),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
  useLayoutEffect(()=>{ if (open) pause?.() },[open,pause])

  function toggle(show:boolean) {
    if (!show) return void navigate(-1)
    void navigate({pathname,search,hash},{state:{...state,localGuide},preventScrollReset:true})
  }

  return <Dialog.Root open={open} onOpenChange={toggle}>
    <Dialog.Trigger className="local-trigger">
      {preview ? <>
        <span className="local-stack">{spots.slice(0,3).map(({spot})=>
          <EditorialPhoto key={spot.id} photo={spot.image} className="local-mini"/>)}</span>
        <span>{title}<small>{en?'Food, stays and map':'Ăn uống, chỗ nghỉ và bản đồ'}</small></span>
        <ChevronRight size={18} aria-hidden="true"/>
      </> : <>
        <Compass size={compact?17:19} aria-hidden="true"/>
        {compact ? (en?'Explore':'Tiện ích') : (en?'Places & services':'Điểm đến & tiện ích')}
      </>}
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="local-dim"/>
      <Dialog.Content className="local-sheet">
        <SheetHandle onDismiss={()=>toggle(false)}/>
        <div className="local-head">
          <div>
            <Dialog.Title>Vinh Lộc</Dialog.Title>
            <Dialog.Description><MapPin size={15} aria-hidden="true"/>{en ? place.english?.name ?? place.name : place.name}</Dialog.Description>
          </div>
          <Dialog.Close aria-label={en?'Close':'Đóng'}><X size={21}/></Dialog.Close>
        </div>
        <div className="local-body">
          <div className="local-browse">
            <h3>{title}</h3>
            <button onClick={()=>slide(-1)} aria-label={en?'Previous place':'Điểm trước'}><ChevronLeft size={18}/></button>
            <button onClick={()=>slide(1)} aria-label={en?'Next place':'Điểm tiếp theo'}><ChevronRight size={18}/></button>
          </div>
          <div className="local-cards" ref={cards}>
            {spots.map(({spot,description})=>{
              const id = spot.id
              const name = en ? spot.english?.name ?? spot.name : spot.name
              return <Link key={id} to={'/diem/'+spot.slug+(en?'?lang=en':'')}>
                <EditorialPhoto photo={spot.image} className="local-photo"/>
                <div><strong>{name}<ChevronRight size={19} aria-hidden="true"/></strong>
                  <p>{description}</p>
                </div>
              </Link>
            })}
          </div>
          <Directory en={en}/>
          <a className="local-credit" href="/images/credits.html">{en?'Photo credits':'Nguồn ảnh'}</a>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

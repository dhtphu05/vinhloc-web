import { ChevronDown, ChevronUp, LoaderCircle, LocateFixed, Navigation2, Radar, Route, X } from 'lucide-react'
import { useState } from 'react'
import { catalog, type Place } from '@/shared/lib/catalog'
import SheetHandle from '@/shared/ui/SheetHandle'
import { getPin } from './mapData'
import type { Position } from './mapTypes'
import { distanceKm, distanceText, type usePosition } from './nearby'
import { Thumbnail } from './PlaceDirectory'

type GPS=ReturnType<typeof usePosition>
type Actions={en:boolean;gps:GPS}
export type Anchor={id?:string;name:string;lat:number;lng:number}

export function LocationButtons({en,gps,show}:{show:boolean}&Actions) {
  const {status,following,position}=gps
  const label=following ? (en?'Stop following':'Dừng theo dõi') : position ? (en?'Follow my location':'Theo dõi vị trí') : (en?'My location':'Vị trí của tôi')
  const Icon=status==='pending'?LoaderCircle:position?Navigation2:LocateFixed
  return <>
    {show && <button className="xp-locate" aria-label={label} title={label} disabled={status==='pending'}
      aria-busy={status==='pending'} aria-pressed={following} onClick={following?gps.stop:position?gps.follow:gps.locate}>
      <Icon size={21} fill={following?'currentColor':'none'}/>
    </button>}
    {status==='failed' && <div className="xp-gps-alert" role="status">
      {en?'Location unavailable. Use HTTPS and allow location, or choose a place.':'Chưa lấy được vị trí. Dùng HTTPS và cho phép định vị, hoặc chọn một địa điểm làm mốc.'}
      <button aria-label={en?'Close':'Đóng'} onClick={gps.stop}><X size={16}/></button>
    </div>}
  </>
}

type DockProps={en:boolean;total:number;near:()=>void;plan:()=>void}

export function MapDock({en,total,near,plan}:DockProps) {
  return <div className="v2-dock">
    <button onClick={near}><Radar size={19}/>{en?'Near me':'Gần tôi'}</button>
    <button onClick={plan}><Route size={18}/>{en?'Route':'Lộ trình'}{total>0 && <small>{total}</small>}</button>
  </div>
}

type Props=Actions & {
  places:Place[];anchor?:Anchor;radius:number;setRadius:(km:number)=>void;origin?:Position
  onAnchor:(a?:Anchor)=>void;onClose:()=>void;onSelect:(id:string)=>void
}

const anchors=catalog.places.filter(p=>getPin(p) && p.access!=='paused')

export default function NearbyPanel({en,gps,origin,anchor,onAnchor,places,radius,setRadius,onClose,onSelect}:Props) {
  const [expanded,setExpanded]=useState(false)
  function pick(id:string) {
    const place=anchors.find(item=>item.id===id)
    onAnchor(place ? {id,name:place.name,...getPin(place)!} : undefined)
  }
  const title=anchor ? (en?'Around here':'Quanh đây') : (en?'Near me':'Gần tôi')
  return <div className="v2-near xp-map-sheet" data-large={expanded} role="dialog" aria-label={title}
    onKeyDown={event=>{if(event.key==='Escape') onClose()}}>
    <SheetHandle onDismiss={onClose} onExpand={()=>setExpanded(true)}/>
    <div className="v2-heading">
      <h2>{title}</h2>
      <button disabled={!origin} aria-label={en?'Expand results':'Mở rộng kết quả'} aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
        {expanded?<ChevronDown size={19}/>:<ChevronUp size={19}/>}</button>
      <button aria-label={en?'Close nearby':'Đóng tìm quanh đây'} onClick={onClose}><X size={18}/></button>
    </div>
    <div className="v2-anchor">
      <select aria-label={en?'Search around':'Chọn mốc tìm kiếm'} value={anchor?.id ?? (anchor?'address':'')} onChange={e=>pick(e.target.value)}>
        <option value="">{gps.status==='pending' ? (en?'Locating…':'Đang định vị…') : origin && !anchor ? (en?'My location':'Vị trí của tôi') : (en?'Choose a reference place':'Chọn địa điểm làm mốc')}</option>
        {anchor && !anchor.id && <option value="address">{anchor.name}</option>}
        {anchors.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button aria-label={en?'Use GPS':'Dùng GPS'} disabled={gps.status==='pending'} onClick={()=>onAnchor()}><LocateFixed size={19}/></button>
    </div>
    {origin && <>
      <div className="v2-radii" role="group" aria-label={en?'Radius':'Bán kính'}>
        {[1,3,5].map(km=><button key={km} aria-pressed={km===radius} onClick={()=>setRadius(km)}>{km} km</button>)}
      </div>
      <p role="status">{places.length ? (en?places.length+' places · Straight-line distance':places.length+' địa điểm · Khoảng cách đường chim bay')
        : (en?'No places here. Change radius, filter or origin.':'Chưa có điểm phù hợp. Đổi bán kính, bộ lọc hoặc mốc tìm kiếm.')}</p>
      <div key={radius} className="v2-results">
        {places.map(place=><button key={place.id} onClick={()=>onSelect(place.id)}>
          <Thumbnail place={place}/>
          <span>{place.name}<small>{en?place.english?.name??place.area:place.kind}</small></span>
          <strong>{distanceText(distanceKm(origin,getPin(place)!),en)}</strong>
        </button>)}
      </div>
    </>}
  </div>
}

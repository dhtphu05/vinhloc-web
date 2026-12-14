import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Bike, Car, Check, ChevronLeft, ChevronRight, Circle, Footprints, LocateFixed, MapPin, Navigation, Plus, Search, Trash2, X } from 'lucide-react'
import { catalog, type Place } from '@/shared/lib/catalog'
import SheetHandle from '@/shared/ui/SheetHandle'
import { filterPlaces } from './mapData'
import { placeIcon } from './PlaceDirectory'
import { canPlan, maxStops, tripDuration, tripLength } from './trip'
import { useTrip } from './useTrip'
import './trip.css'

export { useTrip }
type Props={trip:ReturnType<typeof useTrip>;en:boolean}
const profiles=[
  ['driving',Car,'Ô tô','Drive'],['walking',Footprints,'Đi bộ','Walk'],['cycling',Bike,'Xe đạp','Bike'],
] as const

function PickPoint({trip,en,index,back}:Props & {index:number;back:()=>void}) {
  const [term,setTerm]=useState('')
  const search=useRef<HTMLInputElement>(null)
  useEffect(()=>{ search.current?.focus({preventScroll:true}) },[])
  const choices=filterPlaces(catalog.places,term,'all').filter(place=>canPlan(place) && !trip.stops.some(p=>p.id===place.id))
  function select(place?:Place) {
    if (index===trip.destinations.length && place) trip.add(place)
    else trip.replace(index,place)
    back()
  }
  return <>
    <div className="v2-plan-head">
      <button onClick={back} aria-label={en?'Back':'Quay lại'}><ChevronLeft/></button>
      <label><Search size={18}/><input type="search" ref={search} value={term} aria-label={en?'Search stops':'Tìm điểm dừng'}
        placeholder={index===-1?(en?'Starting point':'Điểm xuất phát'):(en?'Find a stop':'Tìm điểm dừng')} onChange={e=>setTerm(e.target.value)}/></label>
    </div>
    <div className="v2-plan-scroll v2-plan-picks">
      {index===-1 && <button onClick={()=>select()}><LocateFixed size={19}/>{en?'My location':'Vị trí của tôi'}</button>}
      {choices.map(place=>{
        const Icon=placeIcon(place)
        return <button key={place.id} aria-label={place.name} onClick={()=>select(place)}>
          <Icon size={19}/><span>{place.name}<small>{place.area}</small></span>
        </button>
      })}
      {!choices.length && <p>{en?'No other stops found.':'Không tìm thấy điểm dừng khác.'}</p>}
    </div>
  </>
}

function StopEditor({trip,en,pick}:Props & {pick:(index:number)=>void}) {
  const {origin,destinations,mode,position}=trip
  const empty=!origin && !position
  return <>
    <div className="v2-plan-modes">
      {profiles.map(([key,Icon,vi,english])=><button key={key} aria-pressed={key===mode} onClick={()=>trip.chooseMode(key)}>
        <Icon size={19}/>{en?english:vi}
      </button>)}
    </div>
    <div className="v2-plan-stops">
      <div>
        <button onClick={()=>pick(-1)} aria-label={en?'Starting point':'Điểm xuất phát'}>
          <Circle size={16}/><span>{origin?.name ?? (position ? (en?'My location':'Vị trí của tôi') : (en?'Choose start':'Chọn điểm xuất phát'))}</span>
        </button>
        {empty && <button onClick={trip.requestLocation} aria-label={en?'Use GPS':'Dùng GPS'}><LocateFixed size={18}/></button>}
      </div>
      {destinations.map((place,i)=><div key={place.id}>
        <button onClick={()=>pick(i)}><MapPin size={18}/><span>{place.name}</span>{trip.visited.has(place.id) && <Check size={15}/>}</button>
        {(i>0 || origin) && <button onClick={()=>trip.up(i)} aria-label={(en?'Move up':'Đưa lên')+' · '+place.name}><ArrowUp size={17}/></button>}
        <button onClick={()=>trip.replace(i)} aria-label={(en?'Remove':'Xóa')+' · '+place.name}><X size={16}/></button>
      </div>)}
      {destinations.length<maxStops && <button onClick={()=>pick(destinations.length)}><Plus size={18}/>{en?'Add stop':'Thêm điểm dừng'}</button>}
    </div>
    {trip.error && <p role="alert">{trip.error}</p>}
    {!trip.saved && <p>{en?'Stops only available until this page closes.':'Chỉ giữ điểm dừng đến khi đóng trang.'}</p>}
    {!!position && !origin && <p>{en?'Preview sends your position to Mapbox.':'Khi xem lộ trình, vị trí của bạn được gửi đến Mapbox.'}</p>}
  </>
}

function Result({trip,en}:Props) {
  const [details,setDetails]=useState(false)
  const result=trip.result!
  const [arrival]=useState(()=>new Date(Date.now()+result.duration*1000).toLocaleTimeString(en?'en-GB':'vi',{hour:'2-digit',minute:'2-digit'}))
  return <>
    <div className="v2-plan-eta">
      <strong>{tripDuration(result.duration,en)}</strong>
      <span>{tripLength(result.distance,en)}</span>
      <span>{en?'Arrival':'Dự kiến đến'} {arrival}</span>
    </div>
    <div className="v2-plan-summary">
      <button onClick={trip.edit}>{en?'Edit':'Sửa'}</button>
      <button className="v2-plan-primary" aria-expanded={details} onClick={()=>setDetails(!details)}>
        {en?'Steps':'Các chặng'}<ChevronRight size={18}/>
      </button>
    </div>
    {result.gaps.map((distance,i)=>{
      if (distance<=50) return null
      const name=(i===0 ? trip.origin : trip.destinations[i-1])?.name ?? (en?'your position':'vị trí của bạn')
      return <p className="v2-plan-gap" key={i}>{en
        ? 'The route passes '+tripLength(distance,en)+' from '+name+'.'
        : 'Tuyến đường cách '+name+' khoảng '+tripLength(distance,en)+'.'}</p>
    })}
    {details && trip.destinations.map((stop,i)=>{
      const leg=result.legs[i]
      return <div key={stop.id} className="v2-plan-leg">
        <strong>{stop.name}</strong>
        {leg && <small>{tripLength(leg.distance,en)} · {tripDuration(leg.duration,en)}</small>}
        {leg?.steps.map((step,j)=><div key={j}><span>{step.maneuver.instruction}</span><small>{tripLength(step.distance,en)}</small></div>)}
      </div>
    })}
  </>
}

export default function TripPlanner({trip,en}:Props) {
  const [index,pick]=useState<number>()
  const [confirm,setConfirm]=useState(false)
  const sheet=useRef<HTMLDivElement>(null)
  const {stops,result}=trip
  const qr=stops.filter(p=>p.qrEnabled)
  const title=trip.temporary?(en?'Directions':'Chỉ đường'):(en?'Route':'Lộ trình')
  useEffect(()=>{
    const trigger=document.activeElement
    return ()=>{if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({preventScroll:true})}
  },[])
  useEffect(()=>{
    sheet.current?.focus({preventScroll:true})
  },[result])
  const back=()=>{pick(undefined);sheet.current?.focus({preventScroll:true})}
  return <div className="v2-plan" data-preview={!!result} role="dialog" tabIndex={-1} ref={sheet} aria-label={title}
    onKeyDown={e=>{if(e.key==='Escape') {e.stopPropagation(); if(index!==undefined) back(); else trip.close()}}}>
    <SheetHandle onDismiss={trip.close}/>
    {index!==undefined ? <PickPoint trip={trip} en={en} index={index} back={back}/> : <>
      <div className="v2-plan-head">
        <strong>{title}</strong>
        {qr.length>0 && <small>{qr.filter(p=>trip.visited.has(p.id)).length}/{qr.length} {en?'stamps':'dấu'}</small>}
        {!result && !!stops.length && !trip.temporary && <button aria-label={en?'Clear route':'Xóa lộ trình'} onClick={()=>setConfirm(!confirm)}><Trash2 size={18}/></button>}
        <button onClick={trip.close} aria-label={en?'Close route':'Đóng lộ trình'}><X size={19}/></button>
      </div>
      <div key={String(!!result)} className="v2-plan-scroll">
        {trip.temporary && <button className="v2-plan-return" onClick={trip.restore}><ChevronLeft size={16}/>{en?'Back to saved route':'Về lộ trình đã lưu'}</button>}
        {confirm && <div className="v2-plan-summary">
          <button onClick={()=>setConfirm(false)}>{en?'Cancel':'Hủy'}</button>
          <button onClick={()=>{trip.clear();setConfirm(false)}}>{en?'Remove all stops':'Xóa tất cả điểm'}</button>
        </div>}
        {result ? <Result trip={trip} en={en}/> : <StopEditor trip={trip} en={en} pick={pick}/>}
        {stops.some(p=>p.referencePin) && <p>{en?'Preview only. Check the entrance before visiting.':'Lộ trình tham khảo. Hãy kiểm tra lối vào trước khi đi.'}</p>}
      </div>
      {!result && <button className="v2-plan-primary" onClick={trip.preview} disabled={trip.pending || !trip.destinations.length || (!trip.origin && !trip.position)}>
        <Navigation size={18}/>{trip.pending?(en?'Finding route…':'Đang tìm đường…'):(en?'Preview route':'Xem lộ trình')}
      </button>}
    </>}
  </div>
}

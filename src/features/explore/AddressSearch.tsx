import { Globe, MapPin, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { z } from 'zod'
import './address-search.css'

type Address = { name:string; lat:number; lng:number }
type Props = { query:string; en:boolean; onPick:(address:Address)=>void }

const feature = z.object({
  geometry:z.object({coordinates:z.tuple([z.number().min(-180).max(180),z.number().min(-90).max(90)])}),
  properties:z.object({full_address:z.string().optional(),name:z.string().optional()}),
})

async function findAddresses(query:string,en:boolean,signal:AbortSignal) {
  const params = new URLSearchParams({
    q:query, language:en?'en':'vi', country:'vn', proximity:'107.87,16.36', limit:'5',
    autocomplete:'false', access_token:import.meta.env.MAPBOX_PUBLIC_TOKEN,
  })
  const response = await fetch('https://api.mapbox.com/search/geocode/v6/forward?'+params, {
    signal,cache:'no-store',referrerPolicy:'strict-origin',
  })
  if (!response.ok) throw new Error('Geocoding unavailable')
  const {features} = z.object({features:z.array(z.unknown())}).parse(await response.json())
  return features.flatMap(item=>{
    const hit=feature.safeParse(item)
    if (!hit.success) return []
    const {geometry,properties}=hit.data
    const [lng,lat]=geometry.coordinates
    const name=properties.full_address || properties.name
    return name ? [{name,lng,lat}] : []
  })
}

export default function AddressSearch(props:Props) {
  const query=props.query.trim()
  return <SearchButton key={props.en+'-'+query} {...props} query={query}/>
}

function SearchButton({query,en,onPick}:Props) {
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const request = useRef<AbortController | null>(null)
  const [result,setResult] = useState<Address[] | 'pending' | 'failed' | 'invalid' | null>(null)
  const id=useId()
  const open=result!==null
  const title=en?'Search addresses on Mapbox':'Tìm địa chỉ trên Mapbox'

  function close() {
    request.current?.abort()
    setResult(null)
  }
  useEffect(()=>{
    if (!open) return
    function outside(event:PointerEvent) {
      if (event.target instanceof Node && !trigger.current?.contains(event.target) && !panel.current?.contains(event.target)) close()
    }
    function escape(event:KeyboardEvent) {
      if (event.key!=='Escape') return
      event.preventDefault()
      close()
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return ()=>{
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('keydown',escape)
      request.current?.abort()
    }
  },[open])

  async function search() {
    if (open) return close()
    if (/;|%3b/i.test(query) || query.length>256 || (query.match(/[\p{L}\p{M}\p{N}]+/gu)?.length??0)>20) return setResult('invalid')
    const controller=new AbortController()
    request.current=controller
    setResult('pending')
    const timer=window.setTimeout(()=>{
      controller.abort()
      setResult('failed')
    },10000)
    controller.signal.addEventListener('abort',()=>window.clearTimeout(timer),{once:true})
    try {
      const results=await findAddresses(query,en,controller.signal)
      if (!controller.signal.aborted) setResult(results)
    } catch {
      if (!controller.signal.aborted) setResult('failed')
    } finally {
      window.clearTimeout(timer)
    }
  }

  return <>
    <button ref={trigger} type="button" className="v2-geocode-button" onClick={search}
      title={title} aria-label={title} aria-controls={open?id:undefined} aria-expanded={open}>
      <Globe size={19} aria-hidden="true"/>
    </button>
    {open && <section className="v2-address-panel" ref={panel} id={id} aria-label={title}>
      <header><strong>{en?'Addresses in Vietnam':'Địa chỉ tại Việt Nam'}</strong>
        <button type="button" onClick={()=>{close();trigger.current?.focus()}} aria-label={en?'Close address search':'Đóng tìm địa chỉ'}><X size={17}/></button>
      </header>
      <div role="status">
        {result==='pending' && (en?'Searching Mapbox…':'Đang tìm trên Mapbox…')}
        {result==='invalid' && (en?'Try a shorter address without semicolons.':'Thử địa chỉ ngắn hơn, bỏ dấu chấm phẩy.')}
        {result==='failed' && (en?'Address search unavailable. Try again later.':'Chưa thể tìm địa chỉ. Hãy thử lại sau.')}
        {Array.isArray(result) && (result.length ? (en?'Choose a starting point for nearby places.':'Chọn một mốc để tìm các điểm xung quanh.') :
          (en?'No addresses found. Try adding a district.':'Chưa tìm thấy địa chỉ. Thử thêm tên xã hoặc huyện.'))}
      </div>
      {Array.isArray(result) && result.map(({name,lat,lng},i)=>
        <button type="button" className="v2-address-hit" key={i} onClick={()=>{close();onPick({name,lat,lng})}}>
          <MapPin size={18} aria-hidden="true"/>{name}
        </button>)}
    </section>}
  </>
}

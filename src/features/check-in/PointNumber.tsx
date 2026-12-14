import { useEffect, useState } from 'react'
import { Footprints } from 'lucide-react'
import type { Stamp } from './stampStore'
import { journeyStore } from './useJourney'

// This preview never reserves a number. Only the saved stamp confirms it.
export function NextCheckIn({placeId,en}:{placeId:string;en:boolean}) {
  const [number,setNumber] = useState<number>()
  useEffect(()=>{
    const controller = new AbortController()
    async function preview() {
      try {
        const res = await fetch('/api/demo-stamps/next?placeId='+encodeURIComponent(placeId),{signal:controller.signal})
        if (!res.ok) return
        const data = await res.json()
        if (!controller.signal.aborted && Number.isSafeInteger(data.number) && data.number>0) setNumber(data.number)
      } catch {
        // A static demo or offline browser can still save a personal footprint.
      }
    }
    void preview()
    return ()=>controller.abort()
  },[placeId])

  return <span id="ck-upcoming" className="ck-upcoming">
    <b style={{'--digits':String(number??0).length} as React.CSSProperties}>{number?'#'+number:<Footprints size={28} aria-hidden="true"/>}</b>
    <span>{number ? (en?'Next check-in':'Lượt check-in tiếp theo') : (en?'Check in here':'Check-in tại đây')}</span>
  </span>
}

export default function PointNumber({stamp,en}:{stamp:Stamp;en:boolean}) {
  const [retry,setRetry] = useState(0)
  const [failure,setFailure] = useState<'offline'|'unavailable'|null>(null)
  const {pointNumber,requestId,placeId} = stamp

  useEffect(()=>{
    if (!requestId || pointNumber) return
    const controller = new AbortController()
    let mounted = true
    const timer = window.setTimeout(()=>controller.abort(),6000)
    async function register() {
      try {
        const res = await fetch('/api/demo-stamps',{
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({placeId,requestId}), signal:controller.signal,
        })
        if (!mounted) return
        if ([404,405].includes(res.status) || (res.ok && !res.headers.get('content-type')?.includes('application/json'))) {
          setFailure('unavailable')
          return
        }
        if (!res.ok) throw Error()
        const data = await res.json()
        if (!Number.isSafeInteger(data.number) || data.number<1) throw Error()
        await journeyStore.updatePointNumber(stamp,data.number)
      } catch {
        if (mounted) setFailure('offline')
      } finally {
        window.clearTimeout(timer)
      }
    }
    void register()
    return ()=>{ mounted=false; window.clearTimeout(timer); controller.abort() }
  },[stamp,placeId,pointNumber,requestId,retry])

  if (!requestId) return <button type="button" className="ck-text-action" onClick={()=>void journeyStore.updatePointNumber(stamp)}>
    {en?'Get a number for this stop':'Nhận số tại điểm'}
  </button>
  if (!pointNumber && failure === 'unavailable') return <small>{en?'Only your personal stamp is available here.':'Bản này chỉ lưu dấu cá nhân.'}</small>
  if (!pointNumber && failure) return <div className="ck-count-error">
    {en?'Point number pending.':'Chưa nhận được số tại điểm.'}
    <button type="button" className="ck-text-action" onClick={()=>{setFailure(null);setRetry(n=>n+1)}}>
      {en?'Retry':'Thử lại'}
    </button>
  </div>
  return <div className="ck-point-number">
    {pointNumber ? <>
      <strong>{en?'Your check-in number':'Bạn là người thứ'} <b style={{'--digits':String(pointNumber).length} as React.CSSProperties}>{pointNumber}</b></strong>
      <small>{en?'at':'check-in tại'}</small>
    </> : <small>{en?'Getting your number…':'Đang nhận số tại điểm…'}</small>}
  </div>
}

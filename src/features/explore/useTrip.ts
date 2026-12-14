import { useEffect, useMemo, useRef, useState } from 'react'
import type { Place } from '@/shared/lib/catalog'
import { getPin } from './mapData'
import { canPlan, directions, loadPlan, maxStops, savePlan, type Plan, type Position, type TravelMode } from './trip'

type Props={en:boolean;position?:Position;visited:Set<string>;requestLocation:()=>void}
type Preview=Awaited<ReturnType<typeof directions>>

export function useTrip({en,position,visited,requestLocation}:Props) {
  const [open,setOpen]=useState(false)
  const [plan,setPlan]=useState(loadPlan)
  const [mode,setMode]=useState<TravelMode>('driving')
  const [result,setResult]=useState<Preview>()
  const [pending,setPending]=useState(false)
  const [backup,setBackup]=useState<Plan>()
  const [saved,setSaved]=useState(true)
  const [error,setError]=useState('')
  const controller=useRef<AbortController | undefined>(undefined)
  const {origin,stops:destinations}=plan
  const stops=useMemo(()=>origin ? [origin,...destinations] : destinations,[origin,destinations])
  const from=origin ? getPin(origin) : position

  useEffect(()=>()=>controller.current?.abort(),[])
  function edit() {
    controller.current?.abort()
    controller.current=undefined
    setPending(false)
    setResult(undefined)
    setError('')
  }
  function change(next:Plan) {
    edit()
    setPlan(next)
    if (!backup) setSaved(savePlan(next))
  }
  function start(place?:Place,nearby?:Place) {
    if (place && !canPlan(place)) return
    const origin=nearby && nearby.id!==place?.id && canPlan(nearby) ? nearby : undefined
    if (place && stops.length) {
      edit()
      if (!backup) setBackup(plan)
      setPlan({origin,stops:[place]})
    } else if (place) change({origin,stops:[place]})
    setOpen(true)
  }
  function add(place:Place) {
    if (!canPlan(place)) return
    if (!stops.some(p=>p.id===place.id)) {
      if (destinations.length===maxStops) setError(en?'Remove a stop to add another.':'Hãy xóa một điểm để thêm điểm mới.')
      else change({...plan,stops:[...destinations,place]})
    }
    setOpen(true)
  }
  function replace(index:number,place?:Place) {
    if (index===-1) {
      change({origin:place,stops:destinations})
      if (!place) requestLocation()
    } else {
      const next=destinations.flatMap((item,i)=>i!==index?[item]:place?[place]:[])
      change({...plan,stops:next})
    }
  }
  function up(index:number) {
    const at=index+Number(!!origin)
    if (at<1) return
    const moved=stops.map((p,i)=>i===at?stops[i-1]:i===at-1?stops[i+1]:p)
    change(origin ? {origin:moved[0],stops:moved.slice(1)} : {stops:moved})
  }
  async function preview() {
    if (!from || !destinations.length || pending) return
    const request=new AbortController()
    controller.current=request
    setPending(true)
    setError('')
    const timer=setTimeout(()=>request.abort(),15000)
    try {
      const route=await directions([from,...destinations.map(p=>getPin(p)!)],mode,en,request.signal)
      if (request.signal.aborted) return
      if (route) setResult(route)
      else setError(en?'No route found. Try another mode or stop.':'Chưa tìm được đường. Hãy đổi cách đi hoặc điểm dừng.')
    } catch {
      if (controller.current===request) setError(en?'Could not reach Mapbox. Please retry.':'Chưa lấy được lộ trình từ Mapbox. Vui lòng thử lại.')
    } finally {
      clearTimeout(timer)
      if (controller.current===request) setPending(false)
    }
  }

  function restore() {
    edit()
    if (backup) setPlan(backup)
    setBackup(undefined)
  }
  return {
    temporary:!!backup, restore, clear:()=>change({stops:[]}),
    open,start,add,stops,route:result?.line,origin,destinations,mode,pending,error,saved,
    position,visited,result,requestLocation,replace,up,edit,preview,
    chooseMode:(next:TravelMode)=>{edit();setMode(next)},
    close:()=>{restore();setOpen(false)},
  }
}

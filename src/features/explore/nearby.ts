import { useCallback, useEffect, useRef, useState } from 'react'
import type { Place } from '@/shared/lib/catalog'
import { getPin } from './mapData'
import type { Position } from './mapTypes'

export function distanceKm(a:Position,b:Position) {
  const rad=Math.PI/180
  const lat=Math.sin((b.lat-a.lat)*rad/2)
  const lng=Math.sin((b.lng-a.lng)*rad/2)
  const h=lat*lat+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*lng*lng
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
}

export function distanceText(km:number,en:boolean) {
  return km<1 ? Math.round(km*1000)+' m' : km.toFixed(1).replace('.',en?'.':',')+' km'
}

export function around(places:Place[],origin:Position,radius:number,exclude?:string) {
  return places.flatMap(place=>{
    const pin=getPin(place)
    if (!pin || place.id===exclude || place.access==='paused') return []
    const distance=distanceKm(origin,pin)
    return distance<=radius ? [{place,distance}] : []
  }).sort((a,b)=>a.distance-b.distance).map(row=>row.place)
}

// Keep GPS out of page URLs and storage. Route previews can send it to Mapbox.
export function usePosition() {
  const [position,setPosition]=useState<Position>()
  const [status,setStatus]=useState<'pending'|'failed'|'following'>()
  const [locateRequest,center]=useState(0)
  const watch=useRef<number | undefined>(undefined)
  const sequence=useRef(0)
  const reset=useCallback(()=>{
    sequence.current++
    if(watch.current!==undefined) navigator.geolocation.clearWatch(watch.current)
    watch.current=undefined
  },[])
  useEffect(()=>reset,[reset])
  const stop=useCallback(()=>{reset();setStatus(undefined)},[reset])
  const request=useCallback((track:boolean,recenter:boolean)=>{
    reset()
    const id=sequence.current
    const fail=()=>{
      if(id!==sequence.current) return
      reset()
      setPosition(undefined)
      setStatus('failed')
    }
    const update=({coords}:GeolocationPosition)=>{
      if(id!==sequence.current) return
      const {latitude:lat,longitude:lng,accuracy,heading}=coords
      if(!Number.isFinite(lat)||!Number.isFinite(lng)) return fail()
      setPosition({lat,lng,accuracy,heading:heading ?? undefined})
      setStatus(track?'following':undefined)
      if(recenter) center(n=>n+1)
    }
    const geo=navigator.geolocation
    if(!geo) return fail()
    if (!track) setPosition(undefined)
    setStatus('pending')
    try {
      const options={enableHighAccuracy:true,timeout:10000,maximumAge:15000}
      if(track) {
        const handle=geo.watchPosition(update,fail,options)
        if(id===sequence.current) watch.current=handle
        else geo.clearWatch(handle)
      } else geo.getCurrentPosition(update,fail,options)
    } catch { fail() }
  },[reset])
  const locate=useCallback(()=>request(false,true),[request])
  const read=useCallback(()=>request(false,false),[request])
  const follow=useCallback(()=>request(true,false),[request])
  return {position,status,following:status==='following',stop,locate,read,follow,locateRequest}
}

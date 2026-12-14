import { z } from 'zod'
import { catalog, type Place } from '@/shared/lib/catalog'
import { demo, journeyKey } from '@/shared/lib/experience'
import { getPin } from './mapData'

export type TravelMode = 'walking' | 'cycling' | 'driving'
export type Position = {lat:number;lng:number}
export type Plan = {origin?:Place;stops:Place[]}
export const planKey=journeyKey+':map-plan:v1'
export const maxStops=24 // Directions accepts 25 coordinates including the origin.

export function canPlan(place:Place) {
  return place.access!=='paused' && !!getPin(place) && (demo || place.access==='verified' && !!place.coordinates)
}

export function loadPlan():Plan {
  try {
    const data=JSON.parse(localStorage.getItem(planKey) ?? 'null')
    if (!Array.isArray(data?.stops)) return {stops:[]}
    const known=catalog.places.filter(canPlan)
    const origin=known.find(place=>place.id===data.origin)
    const ids=Array.from(new Set(data.stops)).filter(id=>id!==origin?.id)
    const stops=ids.flatMap(id=>known.filter(place=>place.id===id)).slice(0,maxStops)
    return {origin,stops}
  } catch { return {stops:[]} }
}

export function savePlan(plan:Plan) {
  try {
    if (!plan.origin && !plan.stops.length) localStorage.removeItem(planKey)
    else localStorage.setItem(planKey,JSON.stringify({origin:plan.origin?.id,stops:plan.stops.map(place=>place.id)}))
    return true
  } catch { return false }
}

const length=z.number().nonnegative()
const coordinate=z.tuple([z.number().min(-180).max(180),z.number().min(-90).max(90)])
const routeSchema=z.object({
  distance:length, duration:length,
  geometry:z.object({coordinates:z.array(coordinate).min(2)}),
  legs:z.array(z.object({
    distance:length,duration:length,
    steps:z.array(z.object({distance:length,maneuver:z.object({instruction:z.string()})})).default([]),
  })).default([]),
})

export function readRoute(data:unknown) {
  const payload=z.object({
    code:z.literal('Ok'),routes:z.array(z.unknown()),
    waypoints:z.array(z.object({distance:length.optional()})).optional(),
  }).safeParse(data)
  const route=routeSchema.safeParse(payload.data?.routes[0]).data
  if (route) return {...route,line:route.geometry.coordinates,gaps:payload.data?.waypoints?.map(p=>p.distance??0) ?? []}
}

export async function directions(points:Position[],mode:TravelMode,en:boolean,signal:AbortSignal) {
  const token=import.meta.env.MAPBOX_PUBLIC_TOKEN
  if (!token?.startsWith('pk.')) throw new Error('unavailable')
  const coords=points.map(p=>p.lng+','+p.lat).join(';')
  const params=new URLSearchParams({
    geometries:'geojson',overview:'full',steps:'true',language:en?'en':'vi',access_token:token,
  })
  const url='https://api.mapbox.com/directions/v5/mapbox/'+mode+'/'+coords+'?'+params
  const response=await fetch(url,{signal,cache:'no-store'})
  if (!response.ok) throw new Error('unavailable')
  return readRoute(await response.json())
}

export function tripDuration(seconds:number,en:boolean) {
  const minutes=Math.max(1,Math.ceil(seconds/60))
  const hours=Math.floor(minutes/60)
  const parts=[]
  if (hours) parts.push(hours+(en?' h':' giờ'))
  if (minutes%60) parts.push(minutes%60+(en?' min':' phút'))
  return parts.join(' ')
}

export function tripLength(meters:number,en:boolean) {
  if (meters<1000) return Math.round(meters)+' m'
  return (meters/1000).toLocaleString(en?'en':'vi',{maximumFractionDigits:1})+' km'
}

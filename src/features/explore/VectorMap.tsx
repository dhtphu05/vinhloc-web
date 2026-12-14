import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, MapPin, Maximize, Navigation2, Plus, Minus } from 'lucide-react'
import mapboxgl, { type Map as GLMap } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { catalog, type Place } from '@/shared/lib/catalog'
import { categoryOf, getPin } from './mapData'
import { placeIcon } from './PlaceDirectory'
import type { MapProps, Position } from './mapTypes'
import './vector-map.css'

type Point = [number,number]
const coord = ({lng,lat}:Position):Point => [lng,lat]
const point = (place:Place) => coord(getPin(place)!)
const duration = (ms:number) => matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms
const isMobile = () => matchMedia('(max-width:700px)').matches

// Use the space remaining between the floating filters and the actual sheet.
function insets(map:GLMap) {
  const el=map.getContainer()
  const mobile=isMobile() && !el.closest('.tr-map')
  const sheet=el.closest('.xp-map-panel')?.querySelector<HTMLElement>('.v2-plan,.xp-map-sheet')
  const side=sheet && mobile && innerHeight<=540
  const height=el.clientHeight || innerHeight
  const planning=sheet?.classList.contains('v2-plan')
  const top=mobile ? side || planning ? 54 : innerHeight<=540 ? 115 : sheet?.classList.contains('v2-near') ? 158 : 185 : 52
  const bottom=mobile ? 135 : 60
  return {
    left:30, right:side ? sheet.offsetWidth+20 : 65, top,
    bottom:Math.max(10,Math.min(height-top-48,bottom+(!side && sheet ? sheet.offsetHeight : 0))),
  }
}

function fit(map:GLMap,points:Point[],maxZoom=13,ms=500) {
  if (!points.length) return
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  map.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],{
    maxZoom,padding:insets(map),retainPadding:false,duration:duration(ms),linear:true,
  })
}

function focus(map:GLMap,center:Point,minZoom:number,ms:number) {
  const {top,bottom,right,left}=insets(map)
  map.easeTo({center,offset:[right>80 ? (left-right)/2 : 0,(top-bottom)/2],
    zoom:Math.max(minZoom,map.getZoom()),duration:duration(ms)})
}

function useFrame(map:GLMap,props:MapProps) {
  const {places,selectedId,focusLocal,origin,nearbyRadius,route,planning,following,position,locateRequest}=props
  const camera=useRef<{center:mapboxgl.LngLat;zoom:number;places:Place[]}|undefined>(undefined)
  const first=useRef(true)
  const lastRequest=useRef(0)
  const frame=useCallback((ms:number)=>{
    // A route may end at the closest drivable road, short of a beach or pier.
    if (route?.length && planning) return fit(map,[...route,...places.map(point)],16,ms)
    const active=places.find(p=>p.id===selectedId)
    if (active) {
      camera.current??={center:map.getCenter(),zoom:map.getZoom(),places}
      return focus(map,point(active),active.referencePin?.approach ? 15 : 14,ms)
    }
    const previous=camera.current
    camera.current=undefined
    if (previous?.places===places && !planning) {
      map.easeTo({center:previous.center,zoom:previous.zoom,duration:duration(ms)})
      return
    }
    if (origin && !planning) {
      if (!nearbyRadius) return focus(map,coord(origin),14,ms)
      const dy=nearbyRadius/111.32,dx=dy/Math.cos(origin.lat*Math.PI/180)
      return fit(map,[[origin.lng-dx,origin.lat-dy],[origin.lng+dx,origin.lat+dy]],16,ms)
    }
    const coast=isMobile() && focusLocal && catalog.routes.find(r=>r.id==='R02')
    const local=focusLocal && !planning ? places.filter(p=>coast ? coast.placeIds.includes(p.id) : !p.nearby) : []
    fit(map,(local.length ? local : places).map(point),13,ms)
  },[map,places,selectedId,focusLocal,origin,nearbyRadius,route,planning])
  useLayoutEffect(()=>{
    frame(first.current ? 0 : 480)
    first.current=false
  },[frame])
  useEffect(()=>{
    if (!position || !(following || locateRequest>0 && locateRequest!==lastRequest.current)) return
    lastRequest.current=locateRequest
    if (origin || selectedId || planning) return
    focus(map,coord(position),15,420)
  },[map,position,locateRequest,following,origin,selectedId,planning])
  useEffect(()=>{
    const el=map.getContainer()
    const sheet=el.closest('.xp-map-panel')?.querySelector<HTMLElement>('.v2-plan,.xp-map-sheet')
    let width=el.clientWidth,height=el.clientHeight,sheetHeight=sheet?.offsetHeight
    const resize=new ResizeObserver(()=>{
      const changed=width!==el.clientWidth || height!==el.clientHeight
      if (changed) map.resize()
      if (width!==el.clientWidth || (changed && (selectedId || planning)) || sheetHeight!==sheet?.offsetHeight) frame(0)
      width=el.clientWidth
      height=el.clientHeight
      sheetHeight=sheet?.offsetHeight
    })
    resize.observe(el)
    if (sheet) resize.observe(sheet)
    return ()=>resize.disconnect()
  },[map,selectedId,planning,frame])
}

function useRoute(map:GLMap,route?:Point[]) {
  useLayoutEffect(()=>{
    if (!route || route.length<2) return
    const id='vl-route'
    map.addSource(id,{type:'geojson',lineMetrics:true,data:{type:'LineString',coordinates:route}})
    const ms=duration(900)
    const layers=[id+'-edge',id]
    layers.forEach((layer,index)=>map.addLayer({
      id:layer,type:'line',source:id,layout:{'line-cap':'round','line-join':'round'},
      paint:{'line-width':index ? 5 : 9,'line-color':index ? '#007aff' : '#ffffff','line-trim-offset':[ms?0:1,1]},
    }))
    let animation=0
    const start=performance.now()
    function draw(now:number) {
      const done=Math.max(0,Math.min(1,(now-start)/ms))
      for (const layer of layers) map.setPaintProperty(layer,'line-trim-offset',[done,1])
      if (done<1) animation=requestAnimationFrame(draw)
    }
    if (ms) animation=requestAnimationFrame(draw)
    return ()=>{
      cancelAnimationFrame(animation)
      if (!map.getSource(id)) return
      for (const layer of layers) map.removeLayer(layer)
      map.removeSource(id)
    }
  },[map,route])
}

function Pin({map,group,props}:{map:GLMap;group:Place[];props:MapProps}) {
  const [node]=useState(()=>document.createElement('div'))
  const place=group[0]
  const Icon=placeIcon(place)
  const cluster=group.length>1
  const selected=place.id===props.selectedId
  const visited=props.visited.has(place.id)
  const number=(props.routeIds?.indexOf(place.id)??-1)+1
  const title=group.slice(0,3).map(p=>p.name).join(', ')+(group.length>3?'…':'')
  const label=cluster ? (props.en?'Zoom in on '+group.length+' places':'Phóng to nhóm '+group.length+' địa điểm')+' · '+title
    : number ? number+' · '+place.name : place.name
  const style=cluster?' xp-marker-grouped':selected?' xp-marker-selected':visited?' xp-marker-visited':''
  useLayoutEffect(()=>{
    const marker=new mapboxgl.Marker({element:node,anchor:'bottom'}).setLngLat(point(place)).addTo(map)
    node.setAttribute('role','presentation')
    node.removeAttribute('aria-label')
    return ()=>{marker.remove()}
  },[map,node,place])
  return createPortal(<button type="button" title={title} aria-label={label}
    className={'xp-marker xp-marker-'+categoryOf(place)+style}
    onClick={()=>cluster ? fit(map,group.map(point),18) : props.onSelect(place.id)}>
    <span><Icon size={20} strokeWidth={2.1} aria-hidden="true"/>
      {cluster ? <Plus className="xp-pin-badge" aria-hidden="true"/> : visited && <Check className="xp-pin-badge" aria-hidden="true"/>}
    </span>
  </button>,node)
}

function Dot({map,position,origin=false}:{map:GLMap;position:Position;origin?:boolean}) {
  const [node]=useState(()=>document.createElement('div'))
  useLayoutEffect(()=>{
    const marker=new mapboxgl.Marker({element:node,anchor:origin?'bottom':'center',rotationAlignment:'map',
      rotation:position.heading??0}).setLngLat(coord(position)).addTo(map)
    return ()=>{marker.remove()}
  },[map,node,position,origin])
  return createPortal(origin ? <MapPin size={30} className="v2-origin"/> :
    <span className="v2-position" data-heading={position.heading!=null}/>,node)
}

function groupPins(map:GLMap,places:Place[],selectedId:string|null) {
  const groups:{x:number;y:number;items:Place[]}[]=[]
  for (const place of places) {
    const {x,y}=map.project(point(place))
    const group=map.getZoom()<18 && place.id!==selectedId && groups.find(g=>
      g.items[0].id!==selectedId && Math.hypot(x-g.x,y-g.y)<46)
    if (group) group.items.push(place)
    else groups.push({x,y,items:[place]})
  }
  return groups
}

function Overlays({map,props}:{map:GLMap;props:MapProps}) {
  const {position,origin,selectedId,planning,places,en}=props
  const [,redraw]=useReducer(n=>n+1,0)
  const {following,onStopFollowing}=props
  useLayoutEffect(()=>{
    function stopFollowing() {if(following) onStopFollowing()}
    map.on('moveend',redraw)
    map.on('dragstart',stopFollowing)
    return ()=>{map.off('moveend',redraw);map.off('dragstart',stopFollowing)}
  },[map,following,onStopFollowing])
  useFrame(map,props)
  useRoute(map,props.route)
  const tilt=map.getPitch()>1
  return <>
    {groupPins(map,places,selectedId).map(({items})=><Pin key={items[0].id} map={map} group={items} props={props}/>)}
    {position && <Dot map={map} position={position}/>}
    {origin && (origin.lng!==position?.lng || origin.lat!==position?.lat) && <Dot map={map} position={origin} origin/>}
    {!selectedId && !planning && <>
      <button className="xp-fit" aria-label={en?'Show full area':'Xem toàn vùng'} onClick={()=>fit(map,places.map(point))}><Maximize size={19}/></button>
      <div className="v2-vector-controls">
        <button aria-label={en?'North up':'Hướng Bắc'} onClick={()=>map.easeTo({bearing:0,pitch:0,duration:duration(340)})}>
          <Navigation2 size={19} fill="currentColor" style={{transform:'rotate('+(-map.getBearing())+'deg)'}}/>
        </button>
        <button aria-label={en?'3D view':'Góc nhìn 3D'} aria-pressed={tilt}
          onClick={()=>map.easeTo({pitch:tilt?0:52,duration:duration(480)})}>{tilt?'2D':'3D'}</button>
        <button aria-label={en?'Zoom in':'Phóng to'} onClick={()=>map.zoomIn()}><Plus size={20}/></button>
        <button aria-label={en?'Zoom out':'Thu nhỏ'} onClick={()=>map.zoomOut()}><Minus size={20}/></button>
      </div>
    </>}
  </>
}

export default function VectorMap(props:MapProps) {
  const container=useRef<HTMLDivElement>(null)
  const [map,setMap]=useState<GLMap>()
  const onFailure=useRef(props.onFailure)
  useLayoutEffect(()=>{onFailure.current=props.onFailure},[props.onFailure])
  useEffect(()=>{
    const failed=()=>onFailure.current()
    if (!mapboxgl.supported()) return failed()
    const theme=matchMedia('(prefers-color-scheme: dark)')
    const style=()=>theme.matches?'mapbox://styles/mapbox/dark-v11':'mapbox://styles/mapbox/streets-v12'
    let instance:GLMap
    try {
      instance=new mapboxgl.Map({container:container.current!,accessToken:import.meta.env.MAPBOX_PUBLIC_TOKEN,
        style:style(),center:[107.906,16.355],zoom:12.5,minZoom:4,maxZoom:19,projection:'mercator'})
    } catch { return failed() }
    const timer=setTimeout(failed,15000)
    const ready=()=>{clearTimeout(timer);setMap(instance)}
    const changeTheme=()=>{setMap(undefined);instance.setStyle(style(),{diff:false,localFontFamily:null,localIdeographFontFamily:'sans-serif'})}
    instance.on('load',ready)
    instance.on('style.load',ready)
    instance.on('error',failed)
    instance.on('webglcontextlost',failed)
    theme.addEventListener('change',changeTheme)
    return ()=>{
      clearTimeout(timer)
      theme.removeEventListener('change',changeTheme)
      instance.off('load',ready)
      instance.off('style.load',ready)
      instance.off('error',failed)
      instance.off('webglcontextlost',failed)
      instance.remove()
    }
  },[])
  return <div className="xp-vector xp-leaflet">
    <div ref={container} className="v2-gl-canvas"/>
    {map && <Overlays map={map} props={props}/>}
  </div>
}

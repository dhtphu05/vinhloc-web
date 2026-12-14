import { Check, Maximize, Plus } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { divIcon, type FitBoundsOptions, type LatLngTuple, type ResizeEvent } from 'leaflet'
import { CircleMarker, Polyline, MapContainer, TileLayer, Marker, useMap, ZoomControl } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { catalog, type Place } from '@/shared/lib/catalog'
import { categoryOf, getPin, tileSource } from './mapData'
import { placeIcon } from './PlaceDirectory'

import type { MapProps } from './mapTypes'

function point(place: Place): LatLngTuple {
  const pin = getPin(place)!
  return [pin.lat,pin.lng]
}

function frameOptions(mobile:boolean): FitBoundsOptions {
  if (mobile && window.innerHeight<=540) return {paddingTopLeft:[32,110], paddingBottomRight:[68,115],maxZoom:14,animate:false}
  return mobile ? {paddingTopLeft:[32,184], paddingBottomRight:[68,138],maxZoom:14,animate:false}
    : {paddingTopLeft:[38,52], paddingBottomRight:[78,64],maxZoom:14,animate:false}
}

function Pin({group,number,selected,visited,en,onSelect}:{
  group:Place[],number:number,selected:boolean,visited:boolean,en?:boolean,onSelect:MapProps['onSelect']
}) {
  const map=useMap()
  const first=group[0]
  const cluster=group.length>1
  const Icon=placeIcon(first)
  const [content]=useState(()=>document.createElement('span'))
  const title=group.slice(0,3).map(place=>place.name).join(', ')+(group.length>3?'…':'')
  const label=cluster ? (en?'Zoom in on '+group.length+' places':'Phóng to nhóm '+group.length+' địa điểm')+' · '+title
    : number ? number+' · '+first.name : first.name
  const style=cluster?' xp-marker-grouped':selected?' xp-marker-selected':visited?' xp-marker-visited':''
  const icon=divIcon({
    className:'xp-marker xp-marker-'+categoryOf(first)+style,
    iconSize:[44,44], iconAnchor:[22,43], html:content,
  })
  function choose() {
    if (!cluster) return onSelect(first.id)
    const mobile=window.matchMedia('(max-width:700px)').matches
    map.fitBounds(group.map(point),{...frameOptions(mobile),maxZoom:18,animate:!window.matchMedia('(prefers-reduced-motion: reduce)').matches})
  }
  return <>
    {createPortal(<>
      <Icon size={20} strokeWidth={2.1} aria-hidden="true"/>
      {cluster ? <Plus className="xp-pin-badge" aria-hidden="true"/> : visited && <Check className="xp-pin-badge" aria-hidden="true"/>}
    </>,content)}
    <Marker key={label} position={point(first)} title={title} icon={icon} zIndexOffset={selected?1000:0}
      eventHandlers={{add:event=>event.target.getElement()?.setAttribute('aria-label',label),click:choose}}/>
  </>
}

function PlacePins({places,selectedId,visited,onSelect,en,routeIds,focusLocal,position,locateRequest,following,onStopFollowing,route,origin,nearbyRadius,planning}: Omit<MapProps,'onFailure'>) {
  const map = useMap()
  const [zoom, setZoom] = useState(map.getZoom())
  const lastRequest=useRef(0)
  useEffect(()=>{
    if(!following) return
    map.on('dragstart',onStopFollowing)
    return ()=>{map.off('dragstart',onStopFollowing)}
  },[following,map,onStopFollowing])
  const camera = useRef<{center:LatLngTuple;zoom:number;places:Place[]}|null>(null)
  function choose(id:string) {
    if (!selectedId) {
      const center=map.getCenter()
      camera.current={center:[center.lat,center.lng],zoom:map.getZoom(),places}
    }
    onSelect(id)
  }
  useEffect(() => {
    const update = () => setZoom(map.getZoom())
    map.on('zoomend', update)
    map.attributionControl?.setPrefix(false)
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => {
      map.off('zoomend', update)
      observer.disconnect()
    }
  }, [map])
  useEffect(() => {
    function frame() {
      const container=map.getContainer()
      const mobile=window.matchMedia?.('(max-width:700px)').matches ?? false
      const active=places.find(place=>place.id===selectedId)
      if (route?.length) {
        const sheet=container.parentElement?.querySelector<HTMLElement>('.v2-plan')
        const side=sheet && mobile && window.innerHeight<=540
        const pad=Math.min(container.clientHeight-110,(sheet?.offsetHeight??0)+(mobile?145:64))
        const line=route.map(([lng,lat])=>[lat,lng] as LatLngTuple)
        map.fitBounds([...line,...places.map(point)],{
          paddingTopLeft:[36,60],paddingBottomRight:side?[sheet.offsetWidth+30,112]:[36,pad],maxZoom:17,animate:false,
        })
      } else if (active) {
        const minZoom=active.referencePin?.approach ? 16 : 15
        map.setView(point(active),Math.max(minZoom,map.getZoom()),{animate:false})
        // Move the camera, never the coordinates, to clear the floating details.
        const sheet=container.parentElement?.querySelector<HTMLElement>('.xp-map-sheet')
        if (sheet) {
          const side=mobile && window.innerHeight<=540
          map.panBy(side ? [Math.round(sheet.offsetWidth/2),36] : [0,Math.round(sheet.offsetHeight/2)-(mobile?32:0)],{animate:false})
        }
      } else if(origin && nearbyRadius) {
        map.setView([origin.lat,origin.lng],nearbyRadius===1?14:nearbyRadius===3?13:12,{animate:false})
      } else if (!places.length) return
      else if (camera.current?.places===places) {
        map.setView(camera.current.center,camera.current.zoom,{animate:false})
        camera.current=null
      } else {
        // Start close enough to recognise the coast. Other places remain on the map.
        const coast=mobile && focusLocal && catalog.routes.find(route=>route.id==='R02')
        const local=focusLocal ? places.filter(p=>coast ? coast.placeIds.includes(p.id) : !p.nearby) : []
        map.fitBounds((local.length?local:places).map(point),frameOptions(mobile))
      }
      setZoom(map.getZoom())
    }
    frame()
    // Browser chrome changes the viewport height while the visitor is exploring.
    function resize({oldSize,newSize}:ResizeEvent) {
      if (oldSize.x!==newSize.x || selectedId) frame()
    }
    map.on('resize', resize)
    return () => { map.off('resize', resize) }
  }, [map, places, selectedId,focusLocal,route,origin,nearbyRadius])

  useEffect(()=>{
    if(!position || (!following && locateRequest===lastRequest.current)) return
    lastRequest.current=locateRequest
    if (planning || selectedId || origin) return
    map.setView([position.lat,position.lng],16,{animate:false})
  },[position,map,following,locateRequest,planning,selectedId,origin])

  // Group nearby markers in screen space. A selected pin stays individually accessible.
  const groups: Place[][] = []
  for (const place of places) {
    const pixel = map.project(point(place), zoom)
    const group = zoom < 18 && place.id !== selectedId && groups.find(([first]) =>
      first.id !== selectedId && pixel.distanceTo(map.project(point(first), zoom)) < 44)
    if (group) group.push(place)
    else groups.push([place])
  }
  const fitLabel = en ? 'Show full area' : 'Xem toàn vùng'
  return <>
    {!selectedId && !planning && places.length>0 && <button className="xp-fit" aria-label={fitLabel} title={fitLabel}
      onClick={()=>map.fitBounds(places.map(point), frameOptions(window.matchMedia('(max-width:700px)').matches))}><Maximize size={19} /></button>}
    {route && <Polyline positions={route.map(([lng,lat])=>[lat,lng])} pathOptions={{color:'#0676f9',weight:6,opacity:.95}}/>}
    {origin && origin!==position && <CircleMarker center={[origin.lat,origin.lng]} radius={8} pathOptions={{color:'white',weight:3,fillColor:'#ce3b54',fillOpacity:1}}/>}
    {position && <CircleMarker center={[position.lat,position.lng]} radius={8} interactive={false} pathOptions={{color:'white',weight:3,fillColor:'#006be8',fillOpacity:1}}/>}
    {groups.map(group => <Pin key={group.map(place=>place.id).join('-')} group={group} selected={group[0].id===selectedId}
      visited={visited.has(group[0].id)} number={routeIds?routeIds.indexOf(group[0].id)+1:0} en={en} onSelect={choose}/>)}
  </>
}

export default function GeographicMap({onFailure,...props}:MapProps) {
  const [fallback, setFallback] = useState(false)
  const source = fallback ? tileSource('') : tileSource(import.meta.env.MAPBOX_PUBLIC_TOKEN,
    import.meta.env.VITE_MAP_TILE_URL, import.meta.env.VITE_MAP_ATTRIBUTION)
  if (!props.places.length && !props.planning && !props.origin) return null
  return <MapContainer className="xp-leaflet" center={props.places.length?point(props.places[0]):[16.352463,107.910466]} zoom={12}
    zoomSnap={0.5} minZoom={5} maxZoom={18} zoomControl={false} scrollWheelZoom={false}>
    <ZoomControl position="topright" key={String(props.en)} zoomInTitle={props.en ? 'Zoom in' : 'Phóng to'} zoomOutTitle={props.en ? 'Zoom out' : 'Thu nhỏ'} />
    <PlacePins {...props}/>
    <TileLayer key={source.url} url={source.url} attribution={source.attribution}
      tileSize={source.mapbox ? 512 : 256} zoomOffset={source.mapbox ? -1 : 0} maxZoom={18}
      eventHandlers={{tileerror:source.mapbox ? () => setFallback(true) : onFailure}} />
    {source.mapbox && <a href="https://www.mapbox.com/" target="_blank" rel="noreferrer" className="xp-mapbox-credit">
      <img src="/images/mapbox-logo.svg" alt="Mapbox" width="88" height="23" />
    </a>}
  </MapContainer>
}

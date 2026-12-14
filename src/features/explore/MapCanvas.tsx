import { lazy, Suspense, useState } from 'react'
import MapBoundary from './MapBoundary'
import type { MapProps } from './mapTypes'

const VectorMap=lazy(()=>import('./VectorMap'))
const RasterMap=lazy(()=>import('./GeographicMap'))

export default function MapCanvas(props:MapProps) {
  const [fallback,setFallback]=useState(false)
  const vector=!fallback && !import.meta.env.VITE_MAP_TILE_URL && import.meta.env.MAPBOX_PUBLIC_TOKEN?.startsWith('pk.')
    && typeof WebGL2RenderingContext!=='undefined'
  const raster=<RasterMap {...props}/>
  return <Suspense fallback={<p role="status" className="xp-map-message">{props.en?'Loading map…':'Đang tải bản đồ…'}</p>}>
    {vector ? <MapBoundary fallback={raster}>
      <VectorMap {...props} onFailure={()=>setFallback(true)} />
    </MapBoundary> : raster}
  </Suspense>
}

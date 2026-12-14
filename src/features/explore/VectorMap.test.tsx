import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { routePlaces } from '@/shared/lib/catalog'
import VectorMap from './VectorMap'
import type { MapProps } from './mapTypes'

const gl=vi.hoisted(()=>({
  supported:vi.fn(()=>true), create:vi.fn(), remove:vi.fn(), resize:vi.fn(), easeTo:vi.fn(), fitBounds:vi.fn(),
  zoomIn:vi.fn(),zoomOut:vi.fn(),getZoom:()=>13, getPitch:()=>0, getBearing:()=>0, getCenter:()=>({lng:107,lat:16}),
  project:vi.fn(()=>({x:1,y:1})), addSource:vi.fn(), removeSource:vi.fn(), addLayer:vi.fn(), removeLayer:vi.fn(),
  getSource:()=>({}), setPaintProperty:vi.fn(), setStyle:vi.fn(), on:vi.fn(), off:vi.fn(), getContainer:()=>document.body,
}))
vi.mock('mapbox-gl',()=>({default:{
  supported:gl.supported,
  Map:class {constructor(options:unknown){gl.create(options);return gl}},
  Marker:class {
    element:HTMLElement
    constructor({element}:{element:HTMLElement}) {this.element=element}
    setLngLat() {return this}
    addTo() {document.body.append(this.element);return this}
    remove() {this.element.remove()}
  },
}}))

function emit(event:string) {
  act(()=>gl.on.mock.calls.filter(([name])=>name===event).forEach(([,fn])=>fn({})))
}
const props:MapProps={
  places:routePlaces.slice(0,2),selectedId:null,visited:new Set(),onSelect:vi.fn(),onFailure:vi.fn(),
  locateRequest:0,following:false,onStopFollowing:vi.fn(),planning:false,
}
function media(substring:string) {
  vi.stubGlobal('matchMedia',(q:string)=>({matches:q.includes(substring),addEventListener:vi.fn(),removeEventListener:vi.fn()}))
}
beforeEach(()=>{
  media('reduced-motion')
  vi.stubGlobal('ResizeObserver',class {observe(){} disconnect(){}})
})
afterEach(()=>{vi.clearAllMocks();vi.unstubAllGlobals()})

it('switches to fallback when WebGL or the vector style is unavailable',()=>{
  gl.supported.mockReturnValueOnce(false)
  render(<VectorMap {...props}/>)
  expect(props.onFailure).toHaveBeenCalledTimes(1)
  render(<VectorMap {...props}/>)
  emit('error')
  expect(props.onFailure).toHaveBeenCalledTimes(2)
})

it('allows clusters, keyboard-friendly selection and controls, then releases the map',()=>{
  const {rerender,unmount}=render(<VectorMap {...props}/>)
  emit('load')
  expect(gl.create).toHaveBeenCalledWith(expect.objectContaining({style:'mapbox://styles/mapbox/streets-v12'}))
  fireEvent.click(screen.getByRole('button',{name:/Phóng to nhóm/}))
  expect(gl.fitBounds).toHaveBeenCalledTimes(2)
  fireEvent.click(screen.getByRole('button',{name:'Xem toàn vùng'}))
  fireEvent.click(screen.getByRole('button',{name:/3D/}))
  expect(gl.easeTo).toHaveBeenCalledWith(expect.objectContaining({pitch:expect.any(Number)}))
  rerender(<VectorMap {...props} places={routePlaces.slice(0,1)}/>)
  fireEvent.click(screen.getByRole('button',{name:routePlaces[0].name}))
  expect(props.onSelect).toHaveBeenCalledWith('P01')
  rerender(<VectorMap {...props} selectedId="P01"/>)
  expect(gl.easeTo).toHaveBeenCalledWith(expect.objectContaining({center:[107.910466,16.352463]}))
  unmount()
  expect(gl.remove).toHaveBeenCalled()
})

it('shows the actual directions geometry in lng-lat order, including a cased path',()=>{
  const route:[number,number][]=[[107.9,16.35],[107.89,16.365],[107.88,16.36]]
  const {rerender}=render(<VectorMap {...props} planning route={route}/>)
  emit('load')
  expect(gl.addSource).toHaveBeenCalledWith(expect.any(String),expect.objectContaining({
    data:expect.objectContaining({type:'LineString',coordinates:route}),
  }))
  expect(gl.addLayer).toHaveBeenCalledTimes(2)
  rerender(<VectorMap {...props}/>)
  expect(gl.removeLayer).toHaveBeenCalledTimes(2)
  expect(gl.removeSource).toHaveBeenCalled()
})

it('re-centres only on demand or when following and stops tracking on a drag',()=>{
  const position={lat:16.32,lng:107.8}
  const {rerender}=render(<VectorMap {...props}/>)
  emit('load')
  rerender(<VectorMap {...props} position={position}/>)
  expect(gl.easeTo).not.toHaveBeenCalled()
  rerender(<VectorMap {...props} position={position} locateRequest={1}/>)
  expect(gl.easeTo).toHaveBeenCalledWith(expect.objectContaining({center:[107.8,16.32]}))
  rerender(<VectorMap {...props} position={{...position,lat:16.34}} following locateRequest={1}/>)
  expect(gl.easeTo).toHaveBeenCalledWith(expect.objectContaining({center:[107.8,16.34]}))
  emit('dragstart')
  expect(props.onStopFollowing).toHaveBeenCalled()
})

it('focuses an address and then expands the area for nearby results',()=>{
  const origin={lat:16.34,lng:107.9}
  const {rerender}=render(<VectorMap {...props} origin={origin}/>)
  emit('load')
  expect(gl.easeTo).toHaveBeenCalledWith(expect.objectContaining({center:[107.9,16.34]}))
  expect(document.querySelector('.v2-origin')).toBeVisible()
  rerender(<VectorMap {...props} origin={origin} nearbyRadius={3}/>)
  const [[west,south],[east,north]]=gl.fitBounds.mock.lastCall![0]
  expect((north-south)*111.32).toBeCloseTo(6)
  expect((east-west)*111.32*Math.cos(16.34*Math.PI/180)).toBeCloseTo(6)
})

it('can switch from the mobile coast view to an individual stop then restore the previous camera',()=>{
  media('max-width')
  const places=[...routePlaces,routePlaces[0]]
  const {rerender}=render(<VectorMap {...props} places={places} focusLocal en/>)
  emit('load')
  expect(gl.fitBounds).toHaveBeenCalledWith(expect.anything(),expect.objectContaining({padding:expect.objectContaining({top:185})}))
  fireEvent.click(screen.getByRole('button',{name:'North up'}))
  fireEvent.click(screen.getByRole('button',{name:'Zoom in'}))
  fireEvent.click(screen.getByRole('button',{name:'Zoom out'}))
  expect(gl.zoomIn).toHaveBeenCalled()
  expect(gl.zoomOut).toHaveBeenCalled()
  rerender(<VectorMap {...props} places={places} focusLocal en selectedId="P02"/>)
  rerender(<VectorMap {...props} places={places} focusLocal en/>)
  expect(gl.easeTo).toHaveBeenLastCalledWith(expect.objectContaining({center:{lng:107,lat:16},zoom:13}))
})

it('honors the device theme, route order and previously visited pin',()=>{
  media('dark')
  render(<VectorMap {...props} places={[routePlaces[0]]} visited={new Set(['P01'])} routeIds={['P01']} position={{lat:16,lng:107,heading:65}}/>)
  emit('load')
  expect(gl.create).toHaveBeenCalledWith(expect.objectContaining({style:'mapbox://styles/mapbox/dark-v11'}))
  expect(screen.getByRole('button',{name:/1 · Cửa biển/})).toHaveClass('xp-marker-visited')
  expect(document.querySelector('.v2-position')).toHaveAttribute('data-heading','true')
})

it('finishes route animation even if a slow frame takes longer than the transition',()=>{
  media('max-width')
  vi.stubGlobal('requestAnimationFrame',(callback:FrameRequestCallback)=>{callback(performance.now()+1000);return 1})
  render(<VectorMap {...props} places={[]} planning route={[[107.91,16.35],[107.95,16.35]]}/>)
  emit('load')
  expect(gl.setPaintProperty).toHaveBeenCalledWith('vl-route','line-trim-offset',[1,1])
})

it('keeps off-road stops on screen and clamps the first frame before the animation start',()=>{
  media('max-width')
  const frames:FrameRequestCallback[]=[]
  vi.stubGlobal('requestAnimationFrame',(fn:FrameRequestCallback)=>frames.push(fn))
  render(<VectorMap {...props} planning route={[[107.9,16.357],[107.901,16.358]]}/>)
  emit('load')
  act(()=>frames[0](performance.now()-100))
  expect(gl.setPaintProperty).toHaveBeenCalledWith('vl-route','line-trim-offset',[0,1])
  expect(gl.fitBounds.mock.lastCall![0][1][1]).toBeGreaterThanOrEqual(16.367653)
})

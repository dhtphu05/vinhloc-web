import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { catalog } from '@/shared/lib/catalog'
import TripPlanner, { useTrip } from './TripPlanner'
import { loadPlan, planKey, readRoute, tripDuration, tripLength } from './trip'

const [port,beach,pagoda]=catalog.places
const line=[[107.910466,16.352463],[107.9050789,16.3676532]]
const reply={code:'Ok',routes:[{distance:1250,duration:330,
  geometry:{type:'LineString',coordinates:line},
  legs:[{distance:1250,duration:330,steps:[{distance:90,maneuver:{instruction:'Đi về hướng Bắc'}}]}],
}]}
const gps=vi.fn()

function Example({located=false,en=false}:{located?:boolean;en?:boolean}) {
  const trip=useTrip({en,visited:new Set([port.id]),position:located ? {lat:16.35,lng:107.91}:undefined,requestLocation:gps})
  return <>
    <button onClick={()=>trip.start()}>Plan</button>
    <button onClick={()=>trip.start(beach)}>Go</button>
    <button onClick={()=>trip.start(beach,port)}>Nearby</button>
    <button onClick={()=>trip.add(pagoda)}>Add</button>
    <output>{JSON.stringify(trip.route)}</output>
    {trip.open && <TripPlanner trip={trip} en={en}/>}
  </>
}
const click=(name:string)=>fireEvent.click(screen.getByRole('button',{name}))
beforeEach(()=>{
  vi.stubEnv('MAPBOX_PUBLIC_TOKEN','pk.fake')
  vi.stubGlobal('fetch',vi.fn(async()=>Response.json(reply)))
})
afterEach(()=>{
  vi.clearAllMocks()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  localStorage.clear()
})

it('plans multiple stops in order and sends only an explicit preview request',async()=>{
  render(<Example/>)
  click('Go')
  click('Điểm xuất phát')
  click(port.name)
  click('Thêm điểm dừng')
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:'thanh duyen'}})
  click(pagoda.name)
  click('Đi bộ')
  expect(fetch).not.toHaveBeenCalled()
  click('Xem lộ trình')
  expect(await screen.findByText(/6 phút/)).toBeVisible()
  expect(vi.mocked(fetch).mock.calls[0][0].toString()).toContain('/walking/107.910466,16.352463;107.9050789,16.3676532;107.8898909,16.3434124')
  expect(screen.getByRole('status').textContent).toContain(JSON.stringify(line))
  click('Các chặng')
  expect(screen.getByText('Đi về hướng Bắc')).toBeVisible()
  click('Sửa')
  expect(screen.getByRole('status').textContent).toBe('')
  click('Đưa lên · '+pagoda.name)
  click('Xóa · '+beach.name)
  click('Đóng lộ trình')
  expect(loadPlan().stops.map(p=>p.id)).toEqual([pagoda.id])
  expect(loadPlan().origin?.id).toBe(port.id)
})

it('allows GPS on request, and never persists its coordinates',async()=>{
  const view=render(<Example/>)
  click('Add')
  click('Add')
  click('Điểm xuất phát')
  click('Vị trí của tôi')
  expect(gps).toHaveBeenCalledOnce()
  view.rerender(<Example located/>)
  click('Xe đạp')
  click('Xem lộ trình')
  await screen.findByText(/6 phút/)
  expect(vi.mocked(fetch).mock.calls[0][0].toString()).toContain('/cycling/107.91,16.35;')
  expect(localStorage.getItem(planKey)).not.toContain('107.91')
  expect(loadPlan().stops.map(p=>p.id)).toEqual([pagoda.id])
  fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'})
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('offers another mode after a NoRoute response and cancels stale requests',async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({code:'NoRoute'}))
    .mockImplementationOnce(()=>new Promise(()=>{}))
  render(<Example located en/>)
  click('Plan')
  click('Add stop')
  click(port.name)
  click('Preview route')
  await screen.findByRole('alert')
  click('Walk')
  click('Preview route')
  const signal=vi.mocked(fetch).mock.calls[1][1]?.signal
  click('Close route')
  await waitFor(()=>expect(signal?.aborted).toBe(true))
})

it('ignores missing, duplicate, unpinned and corrupt stored entries',()=>{
  localStorage.setItem(planKey,'{')
  expect(loadPlan().stops).toHaveLength(0)
  localStorage.setItem(planKey,JSON.stringify({origin:'P01',stops:['P01','P02','P02','P13','P42','P999']}))
  expect(loadPlan().stops.map(p=>p.id)).toEqual(['P02'])
  expect(readRoute(reply)?.line).toEqual(line)
  expect(readRoute({code:'Ok',routes:[{...reply.routes[0],geometry:{coordinates:[[0,300],[0,0]]}}]})).toBeUndefined()
  expect(tripDuration(7500,true)).toBe('2 h 5 min')
  expect(tripLength(800,false)).toBe('800 m')
})

it('keeps quick directions temporary, lets visitors reset their plan and retry failures',async()=>{
  render(<Example located/>)
  click('Add')
  click('Đóng lộ trình')
  click('Go')
  expect(screen.getByText(beach.name)).toBeVisible()
  expect(loadPlan().stops[0]).toBe(pagoda)
  click('Về lộ trình đã lưu')
  expect(screen.getByText(pagoda.name)).toBeVisible()
  vi.stubEnv('MAPBOX_PUBLIC_TOKEN','')
  click('Xem lộ trình')
  await screen.findByRole('alert')
  expect(fetch).not.toHaveBeenCalled()
  click('Xóa lộ trình')
  click('Hủy')
  click('Xóa lộ trình')
  click('Xóa tất cả điểm')
  expect(localStorage.getItem(planKey)).toBeNull()
})

it('updates a stop manually and allows keyboard cancellation without resetting the itinerary',async()=>{
  render(<Example located/>)
  click('Go')
  click(beach.name)
  fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'})
  click(beach.name)
  click(port.name)
  expect(loadPlan().stops).toEqual([port])
  click('Thêm điểm dừng')
  click(beach.name)
  click('Đưa lên · '+beach.name)
  expect(loadPlan().stops).toEqual([beach,port])
  vi.mocked(fetch).mockResolvedValueOnce(new Response(null,{status:403}))
  click('Xem lộ trình')
  expect(await screen.findByRole('alert')).toBeVisible()
})

it('discloses a gap between the road end and the selected landmark',async()=>{
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({...reply,waypoints:[{distance:4.587},{distance:234.216}]}))
  render(<Example located/>)
  click('Go')
  click('Xem lộ trình')
  expect(await screen.findByText(/Biển Hàm Rồng.*234 m/)).toBeVisible()
})

it('prefills a manual nearby origin and restores the saved stops after a quick preview',()=>{
  render(<Example/>)
  click('Add')
  click('Đóng lộ trình')
  click('Nearby')
  expect(screen.getByText(port.name)).toBeVisible()
  expect(screen.getByRole('button',{name:'Xem lộ trình'})).toBeEnabled()
  click('Đóng lộ trình')
  expect(loadPlan().stops).toEqual([pagoda])
})

import {act, renderHook} from '@testing-library/react'
import {afterEach, expect,it,vi} from 'vitest'
import {catalog} from '@/shared/lib/catalog'
import {distanceKm, distanceText, around, usePosition} from './nearby'

afterEach(()=>vi.unstubAllGlobals())

it('uses great-circle distance, excludes missing pins and ranks the nearest first',()=>{
  const here={lat:16.352463,lng:107.910466}
  expect(distanceKm(here,here)).toBe(0)
  expect(distanceKm(here,{...here,lat:17.352463})).toBeCloseTo(111.195,2)
  const local=around(catalog.places,here,1)
  expect(local[0].id).toBe('P01')
  expect(local.map(p=>p.id)).toContain('P19')
  expect(around(catalog.places,here,3,'P01').map(p=>p.id)).not.toContain('P01')
  expect(around(catalog.places,here,5).length).toBeGreaterThan(local.length)
  expect(distanceText(.523,false)).toBe('523 m')
  expect(distanceText(1.43,false)).toBe('1,4 km')
  expect(distanceText(1.43,true)).toBe('1.4 km')
})

it('does not start GPS before a tap and stops following on cancel or unmount',()=>{
  const result1={coords:{latitude:16.3,longitude:107.9,accuracy:20,heading:32}}
  const getCurrentPosition=vi.fn(success=>success(result1))
  const watchPosition=vi.fn(success=>{success({...result1,coords:{...result1.coords,latitude:16.4}});return 7})
  const clearWatch=vi.fn()
  vi.stubGlobal('navigator',{geolocation:{watchPosition,getCurrentPosition,clearWatch}})
  const {result,unmount}=renderHook(usePosition)
  expect(getCurrentPosition).not.toHaveBeenCalled()
  act(()=>result.current.locate())
  expect(result.current.position).toMatchObject({lat:16.3,heading:32})
  expect(watchPosition).not.toHaveBeenCalled()
  act(()=>result.current.follow())
  expect(result.current.position?.lat).toBe(16.4)
  act(()=>result.current.stop())
  expect(clearWatch).toHaveBeenCalledWith(7)
  act(()=>result.current.follow())
  unmount()
  expect(clearWatch).toHaveBeenCalledTimes(2)
})
it('lets a manual anchor win over late location callbacks and handles missing GPS',()=>{
  let callback:PositionCallback
  vi.stubGlobal('navigator',{geolocation:{getCurrentPosition:(cb:PositionCallback)=>{callback=cb}}})
  const {result}=renderHook(usePosition)
  act(()=>result.current.locate())
  act(()=>result.current.stop())
  act(()=>callback({coords:{latitude:22,longitude:108}} as GeolocationPosition))
  expect(result.current.position).toBeUndefined()
  vi.stubGlobal('navigator',{})
  act(()=>result.current.locate())
  expect(result.current.status).toBe('failed')
})

it('discards an old fix when a fresh request is denied',()=>{
  const getCurrentPosition=vi.fn()
    .mockImplementationOnce(ok=>ok({coords:{latitude:16.3,longitude:107.9}}))
    .mockImplementationOnce((_,fail)=>fail())
  vi.stubGlobal('navigator',{geolocation:{getCurrentPosition}})
  const {result}=renderHook(usePosition)
  act(()=>result.current.locate())
  expect(result.current.position).toBeDefined()
  act(()=>result.current.read())
  expect(result.current.status).toBe('failed')
  expect(result.current.position).toBeUndefined()
})

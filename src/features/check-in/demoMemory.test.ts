import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { journeyKey } from '@/shared/lib/experience'
import { journeyStore } from './useJourney'
import { getNextPlace, rememberVisit, rememberWelcome, resetDemo, useDemoMemory } from './demoMemory'

const mode = vi.hoisted(() => ({demo:true, research:false}))
vi.mock('@/shared/lib/experience', async original => ({
  ...await original<typeof import('@/shared/lib/experience')>(),
  get demo() {return mode.demo},
  get research() {return mode.research},
}))

const key = 'dau-chan-vinh-loc:demo:welcome:v1'
function makeStorage() {
  const values = new Map<string,string>()
  return {
    getItem:vi.fn((k:string) => values.get(k) ?? null),
    setItem:vi.fn((k:string,v:string) => {values.set(k,v)}),
    removeItem:vi.fn((k:string) => {values.delete(k)}),
  }
}
let storage: ReturnType<typeof makeStorage>

beforeEach(() => {
  storage = makeStorage()
  vi.stubGlobal('localStorage',storage)
  Object.assign(mode,{demo:true,research:false})
})
afterEach(() => vi.unstubAllGlobals())

it('chỉ nhớ các điểm mở QR, không cấp dấu hoặc lưu dữ liệu cá nhân', () => {
  const {result} = renderHook(useDemoMemory)
  expect(result.current.seenIds).toEqual([])
  rememberWelcome('P19')
  rememberVisit('unknown')
  expect(storage.setItem).not.toHaveBeenCalled()
  act(() => {
    rememberWelcome('P01')
    rememberWelcome('P01')
    rememberVisit('P02')
  })
  expect(result.current).toMatchObject({seenIds:['P01'],lastPlaceId:'P02'})
  expect(storage.setItem).toHaveBeenCalledTimes(2)
  expect(JSON.parse(storage.getItem(key)!)).toEqual({schemaVersion:1,seenIds:['P01'],lastPlaceId:'P02'})
  expect(storage.getItem(journeyKey)).toBeNull()
})

it('đọc lại dữ liệu và theo dõi khi tab khác đổi hoặc xóa bộ nhớ', () => {
  const save = (ids:string[]) => storage.setItem(key,JSON.stringify({schemaVersion:1,seenIds:ids,lastPlaceId:ids[0]}))
  save(['P02'])
  const {result} = renderHook(useDemoMemory)
  expect(result.current.lastPlaceId).toBe('P02')
  save(['P05','P02'])
  act(() => window.dispatchEvent(new StorageEvent('storage',{key})))
  expect(result.current.lastPlaceId).toBe('P05')
  act(() => rememberWelcome('P01'))
  expect(result.current.seenIds).toEqual(['P05','P02','P01'])
  storage.removeItem(key)
  act(() => window.dispatchEvent(new StorageEvent('storage',{key})))
  expect(result.current.seenIds).toEqual([])
})

it('xác định điểm QR chưa ghé theo thứ tự trên tuyến', async () => {
  await journeyStore.collect('P02')
  expect(getNextPlace(journeyStore.read().stamps)?.id).toBe('P01')
  await journeyStore.collect('P01')
  expect(getNextPlace(journeyStore.read().stamps)?.id).toBe('P05')
  await journeyStore.collect('P05')
  expect(getNextPlace(journeyStore.read().stamps)).toBeUndefined()
})

it('làm lại xóa dấu, lộ trình và kỷ niệm demo, khởi động lại từ dấu đầu tiên', async () => {
  const keep = ['dau-chan-vinh-loc:journey:v1','dau-chan-vinh-loc:demo:research:C:journey:v1','vinhloc.demo-qr.phone-origin.v1']
  keep.forEach(k => storage.setItem(k,'other'))
  storage.setItem(journeyKey+':map-plan:v1','saved')
  await journeyStore.collect('P01')
  rememberWelcome('P01')
  const {result} = renderHook(useDemoMemory)
  await act(resetDemo)
  expect(result.current).toEqual({seenIds:[]})
  expect(journeyStore.read().stamps).toEqual([])
  expect(storage.getItem(key)).toBeNull()
  expect(storage.getItem(journeyKey)).toBeNull()
  expect(storage.getItem(journeyKey+':map-plan:v1')).toBeNull()
  keep.forEach(k => expect(storage.getItem(k)).toBe('other'))
  await journeyStore.collect('P02')
  expect(journeyStore.read().stamps[0].number).toBe(1)
})

it.each([{demo:false,research:false},{demo:true,research:true}])('không ghi hoặc xóa dữ liệu ngoài demo tự do %o', async flags => {
  Object.assign(mode,flags)
  const {result} = renderHook(useDemoMemory)
  rememberWelcome('P01')
  rememberVisit('P02')
  await resetDemo()
  expect(result.current.seenIds).toEqual([])
  expect(storage.getItem).not.toHaveBeenCalled()
  expect(storage.setItem).not.toHaveBeenCalled()
  expect(storage.removeItem).not.toHaveBeenCalled()
})

it.each(['{', '{"schemaVersion":2}', '{"schemaVersion":1,"seenIds":[{}]}'])('bảo toàn dữ liệu không đọc được %s',async raw => {
  storage.setItem(key,raw)
  const {result} = renderHook(useDemoMemory)
  expect(result.current.seenIds).toEqual([])
  act(() => rememberWelcome('P02'))
  expect(result.current.seenIds).toEqual(['P02'])
  expect(storage.getItem(key)).toBe(raw)
  await act(resetDemo)
  expect(storage.getItem(key)).toBeNull()
})

it('thông báo lỗi xóa khi bản lưu vẫn còn', async () => {
  await journeyStore.collect('P01')
  storage.removeItem.mockImplementation(() => {throw new Error('blocked')})
  await expect(resetDemo()).rejects.toThrow()
  expect(journeyStore.read().stamps).toHaveLength(1)
})

it.each(['getItem','setItem'] as const)('không chặn hành trình khi lỗi %s và xóa được bộ nhớ trong phiên', async op => {
  storage[op].mockImplementation(() => {throw new Error('blocked')})
  const {result} = renderHook(useDemoMemory)
  act(() => rememberWelcome('P01'))
  await journeyStore.collect('P01')
  expect(result.current.seenIds).toEqual(['P01'])
  expect(journeyStore.read().status).toBe('session')
  await act(resetDemo)
  expect(result.current.seenIds).toEqual([])
  expect(journeyStore.read().stamps).toEqual([])
})

it('xóa trong bộ nhớ khi cả đọc, ghi và xóa storage đều bị chặn', async () => {
  const blocked = () => { throw new DOMException('blocked', 'SecurityError') }
  storage.getItem.mockImplementation(blocked)
  storage.removeItem.mockImplementation(blocked)
  const {result} = renderHook(useDemoMemory)
  act(() => rememberWelcome('P02'))
  await journeyStore.collect('P02')
  await act(resetDemo)
  expect(result.current.seenIds).toEqual([])
  expect(journeyStore.read().stamps).toEqual([])
})

it('đọc thay đổi đúng khi tab khác làm lại demo sau lỗi ghi', async () => {
  const {result} = renderHook(useDemoMemory)
  act(() => rememberWelcome('P01'))
  storage.setItem.mockImplementationOnce(() => { throw new Error('quota') })
  act(() => rememberWelcome('P02'))
  expect(result.current.seenIds).toEqual(['P01','P02'])
  storage.removeItem(key)
  act(() => window.dispatchEvent(new StorageEvent('storage',{key})))
  expect(result.current.seenIds).toEqual([])
})

it('không lặp lại thao tác xóa đã chạy bên trong Web Lock khi xóa thất bại', async () => {
  const request = vi.fn(async (_key: string, callback: () => void) => callback())
  vi.stubGlobal('navigator', {locks:{request}})
  storage.removeItem.mockImplementation(() => { throw new DOMException('blocked', 'SecurityError') })
  await expect(resetDemo()).rejects.toThrow()
  expect(request).toHaveBeenCalledWith(journeyKey, expect.any(Function))
  expect(storage.removeItem).toHaveBeenCalledTimes(1)
})

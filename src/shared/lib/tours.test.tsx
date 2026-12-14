import { afterEach, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { canDirect, roleOf, stampPlaces, tourName, tours, useTour, useTourPreferences, clearPreferences } from './tours'
import { getPlaceById } from './catalog'
import { getNextPlace, rememberVisit, resetDemo, useDemoMemory } from '@/features/check-in/demoMemory'

function open(path:string,id?:string) {
  return renderHook(() => { useTourPreferences(); return useTour(id) },{wrapper:({children}) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>})
}
afterEach(() => {vi.restoreAllMocks(); localStorage.clear(); clearPreferences()})

it('counts eligible stops, not viewpoints, reading or closed sites',()=>{
  expect(tours.map(t => stampPlaces(t).length)).toEqual([3,4,2,4,3,2])
  expect(roleOf(tours[1],'P19')).toBe('view')
  expect(roleOf(tours[2],'P20')).toBe('read')
  expect(roleOf(tours[2],'P03')).toBe('stop')
  expect(getNextPlace([],tours[1],'P01')?.id).toBe('P07')
  expect(getNextPlace([],tours[1],'P09')?.id).toBe('P01')
  const place = getPlaceById('P01')!
  const coordinates = {lat:16,lng:107,verifiedAt:'2026-12-13'}
  expect(canDirect(place)).toBe(false)
  expect(canDirect({...place,coordinates,access:'paused'})).toBe(false)
  expect(canDirect({...place,coordinates,access:'verified'})).toBe(true)
})
it('carries chosen tour and English through story links, reloads and reset',async()=>{
  const t = tours[1]
  const first = open('/tuyen/'+t.slug)
  expect(first.result.current.tour).toBe(t)
  act(() => first.result.current.toggleLanguage())
  expect(first.result.current.href('/diem/p?chon=mua#story')).toBe('/diem/p?chon=mua&tuyen='+t.slug+'&lang=en#story')
  first.unmount()
  const qr = open('/q/cua-bien-tu-hien','P01')
  expect(qr.result.current.en).toBe(true)
  expect(qr.result.current.tour).toBe(t)
  expect(tourName(t,true)).toBe(t.nameEn)
  act(() => qr.result.current.toggleLanguage())
  expect(qr.result.current.en).toBe(false)
  qr.unmount()
  const memory = renderHook(useDemoMemory)
  act(() => rememberVisit('P15'))
  expect(memory.result.current.lastPlaceId).toBe('P15')
  await act(resetDemo)
  expect(open('/q/cua-bien-tu-hien','P01').result.current.tour).toBe(tours[0])
})
it('ignores incompatible or invalid tour slugs and keeps language in a restricted session',()=>{
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error('blocked')})
  const h=open('/q/cho-my-loi?tuyen='+tours[1].slug+'&lang=en','P15')
  expect(h.result.current.tour).toBe(tours[4])
  h.unmount()
  expect(open('/hanh-trinh?tuyen=invalid').result.current.en).toBe(true)
  expect(open('/q/cua-bien-tu-hien','P01').result.current.tour).toBe(tours[0])
})

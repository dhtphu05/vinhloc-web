import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {fireEvent, render, screen, within} from '@testing-library/react'
import {createMemoryRouter, RouterProvider} from 'react-router-dom'
import {AppRoutes} from '@/app/routes'
import {catalog} from '@/shared/lib/catalog'
import {clearPreferences, stampPlaces} from '@/shared/lib/tours'
import {journeyKey} from '@/shared/lib/experience'

beforeEach(()=>{vi.spyOn(window,'scrollTo').mockImplementation(()=>{})})
afterEach(()=>{vi.restoreAllMocks(); localStorage.clear(); clearPreferences()})

function mount(path:string) {
  const router=createMemoryRouter(AppRoutes,{initialEntries:[path]})
  render(<RouterProvider router={router}/>)
  return router
}
it.each(catalog.routes)('links the landing to $name in both languages', async tour=>{
  const router=mount('/')
  const section=within(screen.getByRole('region',{name:'Chọn tuyến khám phá'}))
  expect(section.getAllByRole('link')).toHaveLength(5)
  fireEvent.click(section.getByRole('link',{name:new RegExp(tour.name)}))
  expect(await screen.findByRole('heading',{level:1,name:tour.name})).toBeVisible()
  expect(screen.getByRole('link',{name:'Xem bản đồ'})).toHaveAttribute('href','/ban-do?tuyen='+tour.slug)
  const list = screen.getByRole('list',{name:'Các địa danh'})
  expect(within(list).getAllByRole('link')).toHaveLength(tour.placeIds.length)
  expect(screen.getByRole('link',{name:'Mở bộ mã QR'})).toHaveAttribute('href','/demo-qr?tuyen='+tour.slug)
  fireEvent.click(screen.getByRole('button',{name:/English/}))
  expect(router.state.location.search).toContain('lang=en')
  expect(screen.getByRole('heading',{level:1,name:tour.nameEn})).toBeVisible()
  expect(screen.getByRole('link',{name:'View map'})).toHaveAttribute('href','/ban-do?tuyen='+tour.slug+'&lang=en')
  expect(screen.getByRole('button',{name:/Tiếng Việt/})).toBeVisible()
})
it('counts one stamp on both routes then switches the active journey',async()=>{
  localStorage.setItem(journeyKey,JSON.stringify({schemaVersion:1,stamps:[{placeId:'P01',number:1,createdAt:'2026-12-13T12:00:00Z'}]}))
  mount('/hanh-trinh')
  expect(await screen.findByText('1/3 điểm')).toBeVisible()
  const t = catalog.routes[0]
  fireEvent.change(screen.getByRole('combobox',{name:'Tuyến đang xem'}),{target:{value:t.slug}})
  expect(await screen.findByText('1/'+stampPlaces(t).length+' điểm')).toBeVisible()
  expect(screen.getByText('Dấu #01')).toBeVisible()
})

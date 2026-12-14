// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import MapPage from '@/pages/MapPage'
import PlacePage from '@/pages/PlacePage'
import AboutPage from '@/pages/AboutPage'
import NotFoundPage from '@/pages/NotFoundPage'
import { catalog, getOfferings, getStories, routePlaces } from '@/shared/lib/catalog'

// Keep the no-pin pilot path covered independently of the growing demo catalog.
vi.mock('@/shared/lib/catalog', async original => {
  const data = await original<typeof import('@/shared/lib/catalog')>()
  const catalog = {...data.catalog, places:data.catalog.places.map(p => ({...p,referencePin:undefined,coordinates:null}))}
  return {...data,catalog,...data.createCatalogQueries(catalog)}
})

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(cleanup)
function visit(url: string) {
  return render(<MemoryRouter initialEntries={[url]}><Routes>
    <Route path="/ban-do" element={<MapPage />} />
    <Route path="/diem/:slug" element={<PlacePage />} />
    <Route path="/gioi-thieu" element={<AboutPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes></MemoryRouter>)
}

describe('Khám phá tuyến', () => {
  it('opens each stop through the list without any geographic coordinates', () => {
    visit('/ban-do')
    for (const place of routePlaces) {
      expect(screen.getByRole('link', { name: new RegExp(place.name) }).getAttribute('href')).toBe('/diem/' + place.slug)
    }
    fireEvent.click(screen.getByRole('link', { name: new RegExp(routePlaces[0].name) }))
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(routePlaces[0].name)
  })
  it('finds off-route places without Vietnamese accents and resets an empty search', () => {
    visit('/ban-do')
    const directory = within(screen.getByRole('region', {name:'Các điểm dừng'}))
    const search = screen.getByRole('searchbox', {name:'Tìm địa điểm'})
    fireEvent.change(search, {target:{value:'cho vinh hien'}})
    expect(directory.getByRole('link', {name:/Chợ Vinh Hiền/})).toBeTruthy()
    fireEvent.change(search, {target:{value:'zzzzz'}})
    expect(directory.queryByRole('link')).toBeNull()
    fireEvent.click(screen.getByRole('button', {name:'Xóa tìm kiếm'}))
    expect(search).toHaveFocus()
    expect(directory.getAllByRole('link')).toHaveLength(catalog.places.length)
  })
  it('offers the list from the empty map', () => {
    visit('/ban-do?xem=ban-do')
    expect(screen.getByText('Chưa có vị trí đã xác minh')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Xem danh sách điểm dừng' }))
    expect(screen.getByRole('heading', {name:/Các điểm dừng/})).toHaveFocus()
    expect(screen.getByRole('link', { name: new RegExp(routePlaces[0].name) })).toBeTruthy()
  })
  it('lets a visitor leaf through the stop index even before locations are verified', () => {
    visit('/ban-do?xem=ban-do')
    const map = within(screen.getByRole('region', {name:'Bản đồ tuyến'}))
    expect(map.getByRole('link', {name:'Xem địa điểm'})).toHaveAttribute('href', '/diem/' + routePlaces[0].slug)
    fireEvent.click(map.getByRole('button', {name:'Điểm tiếp theo'}))
    expect(map.getByRole('link', {name:'Xem địa điểm'})).toHaveAttribute('href', '/diem/' + routePlaces[1].slug)
    fireEvent.click(map.getByRole('button', {name:'Điểm trước'}))
    expect(map.getByRole('link', {name:'Xem địa điểm'})).toHaveAttribute('href', '/diem/' + routePlaces[0].slug)
  })
  it('keeps the selected stop and its photograph when changing map views', () => {
    visit('/ban-do?xem=ban-do')
    const selected = screen.getByRole('link', { name: new RegExp(routePlaces[1].name) })
    fireEvent.click(screen.getByRole('button', {name:'Điểm tiếp theo'}))
    fireEvent.click(screen.getByRole('button', {name:'Danh sách'}))
    expect(selected).toHaveAttribute('aria-current', 'location')
    expect(selected.querySelector('img')).toHaveAttribute('src', routePlaces[1].image!.src)
    fireEvent.click(screen.getByRole('button', {name:'Bản đồ'}))
    expect(screen.getByRole('link', {name:'Xem địa điểm'})).toHaveAttribute('href', '/diem/' + routePlaces[1].slug)
  })
  it('puts the QR shortcut beside the place summary only for enabled demo stops', () => {
    const place = routePlaces[0]
    visit('/diem/' + place.slug)
    const intro = screen.getByRole('heading', {level:1}).closest('header')!
    expect(within(intro).getByRole('link', {name:/Mở QR thử/})).toHaveAttribute('href', '/q/' + place.slug)
    cleanup()
    visit('/diem/cau-tu-hien')
    expect(screen.queryByRole('link', {name:/Mở QR thử/})).toBeNull()
  })
  it('opens the story as readable text with its source', () => {
    const place = routePlaces[0]
    const story = getStories(place.id)[0]
    visit('/diem/' + place.slug + '#cau-chuyen')
    expect(screen.getByText(story.body.split(/\n\s*\n/)[0])).toBeTruthy()
    expect(screen.getByText(story.prompt)).toBeTruthy()
    expect(screen.getAllByRole('link').some(a => a.getAttribute('href')?.startsWith('https://'))).toBe(true)
  })
  it('opens and focuses the specific story from a landing link', () => {
    const place = routePlaces[0]
    const story = getStories(place.id).find(s => s.id === 'C17')!
    visit('/diem/' + place.slug + '#chuyen-' + story.id)
    const summary = screen.getByText(story.title).closest('summary')!
    expect(summary).toHaveFocus()
    expect(summary.parentElement).toHaveAttribute('open')
    expect(screen.getByText(getStories(place.id)[0].title).closest('details')).not.toHaveAttribute('open')
  })
  it('opens only a published offering for the chosen point and branch', () => {
    const place = routePlaces[0]
    const offering = getOfferings(place.id, 'buy')[0]
    visit('/diem/' + place.slug + '?chon=mua&muc=' + offering.id)
    expect(within(screen.getByRole('dialog')).getByText(offering.name)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Đóng chi tiết' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('keeps focus on the chosen segment and returns to the row after closing its detail sheet', async () => {
    const place = routePlaces[0]
    visit('/diem/' + place.slug + '?chon=mua')
    const visitTab = screen.getByRole('link', {name:'Trải nghiệm'})
    visitTab.focus()
    fireEvent.click(visitTab)
    expect(visitTab).toHaveFocus()
    expect(visitTab).toHaveAttribute('aria-current','page')
    const list = screen.getByRole('region', {name:'Danh sách trải nghiệm'})
    const row = within(list).getAllByRole('listitem')[0].querySelector('a')!
    expect(row).toHaveAttribute('aria-haspopup','dialog')
    fireEvent.click(row)
    fireEvent.click(screen.getByRole('button', {name:'Đóng chi tiết'}))
    await vi.waitFor(() => expect(row).toHaveFocus())
  })
  it('returns from specialties to the originating link without scrolling the story back to its heading', () => {
    function Back() {
      const go = useNavigate()
      return <button onClick={() => go(-1)}>Back</button>
    }
    render(<MemoryRouter initialEntries={['/diem/' + routePlaces[0].slug + '#cau-chuyen']}>
      <Back />
      <Routes><Route path="/diem/:slug" element={<PlacePage />} /></Routes>
    </MemoryRouter>)
    vi.mocked(Element.prototype.scrollIntoView).mockClear()
    fireEvent.click(screen.getByRole('link', {name:'Đặc sản'}))
    fireEvent.click(screen.getByRole('button', {name:'Back'}))
    expect(screen.getByRole('link', {name:'Đặc sản'})).toHaveFocus()
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled()
    expect(screen.getByText(getStories(routePlaces[0].id)[0].title).closest('details')).toHaveAttribute('open')
  })
  it('ignores an unknown offering in a saved link', () => {
    visit('/diem/' + routePlaces[0].slug + '?chon=mua&muc=PRIVATE')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Tìm đặc sản' })).toHaveFocus()
  })
  it('offers an alternative on a branch without approved entries', () => {
    const place = catalog.places.find(p => !getOfferings(p.id, 'visit').length)!
    visit('/diem/' + place.slug + '?chon=trai-nghiem')
    expect(screen.getByText('Chưa có lịch đón khách được xác minh.')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Xem các điểm dừng' })).toBeTruthy()
  })
  it('explains the publication workflow and offers a route out of bad links', () => {
    visit('/gioi-thieu')
    expect(screen.getByRole('heading', { name: /Dấu chân Vinh Lộc/ })).toBeTruthy()
    cleanup()
    visit('/diem/khong-co')
    expect(screen.getByRole('heading', { name: 'Không tìm thấy điểm này.' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Về bản đồ' }).getAttribute('href')).toBe('/ban-do')
  })
})

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AppLayout from '@/app/AppLayout'
import HomePage from '@/pages/HomePage'
import PlaceVisual from './PlaceVisual'
import LandingAtlas from './LandingAtlas'
import { catalog, getPlaceById, routePlaces } from '@/shared/lib/catalog'

beforeEach(() => { vi.spyOn(window, 'scrollTo').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

const tourPath = '/tuyen/' + catalog.route.slug

function mount(path = tourPath) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path={tourPath} element={<HomePage />} />
          <Route path="ban-do" element={<h1>Bản đồ tuyến</h1>} />
          <Route path="q/:slug" element={<h1>Nhận dấu</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('Trang tuyến và điều hướng', () => {
  it('đặt CTA bản đồ trước các điểm dừng và liên kết cả ba điểm theo thứ tự', () => {
    mount()
    expect(screen.getByRole('heading', { name: 'Tư Hiền, nơi đầm gặp biển' })).toBeTruthy()
    expect(screen.getByRole('link', {name:'Mở bộ mã QR'})).toHaveAttribute('href', '/demo-qr')
    const stops = screen.getByRole('region', { name: 'Ba điểm dừng' })
    expect(within(stops).getAllByRole('link').map(link => link.getAttribute('href')))
      .toEqual(routePlaces.map(place => '/diem/' + place.slug))
    fireEvent.click(screen.getByRole('link', { name: 'Xem bản đồ' }))
    expect(screen.getByRole('heading', { name: 'Bản đồ tuyến' })).toBeTruthy()
    expect(within(screen.getByRole('navigation', { name: 'Điều hướng chính' }))
      .getByRole('link', { name: 'Bản đồ' }).getAttribute('aria-current')).toBe('page')
  })

  it('mở menu bằng nút, điều hướng và đóng lớp sau khi chọn bản đồ', () => {
    mount()
    const trigger = screen.getByRole('button', { name: 'Mở menu' })
    fireEvent.click(trigger)
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('link', { name: 'Bản đồ' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Bản đồ tuyến' })).toBeTruthy()
  })

  it('cho phép quay lại hành trình và xem nguồn ảnh từ chân trang', () => {
    mount('/q/cua-bien-tu-hien')
    const footer = within(screen.getByRole('contentinfo'))
    expect(footer.getByRole('link', { name: 'Hành trình' })).toHaveAttribute('href', '/hanh-trinh')
    expect(footer.getByRole('link', { name: 'Nguồn ảnh' })).toHaveAttribute('href', '/images/credits.html')
  })

  it('giữ wordmark trong header rút gọn của QR', () => {
    mount('/q/cua-bien-tu-hien')
    const header = screen.getByRole('banner')
    expect(within(header).getByRole('link', { name: 'Dấu chân Vinh Lộc' }).getAttribute('href')).toBe('/')
    expect(within(header).queryByRole('navigation')).toBeNull()
  })
})

describe('Tư liệu hình ảnh', () => {
  it('mở bằng cảnh cửa biển Tư Hiền, đổi sang Hàm Rồng và chùa Thánh Duyên', () => {
    render(<MemoryRouter><LandingAtlas /></MemoryRouter>)
    expect(screen.getByRole('button', {name:'Cửa biển Tư Hiền'})).toHaveAttribute('aria-pressed', 'true')
    const cover = screen.getByRole('img')
    expect(cover).toHaveAccessibleName(routePlaces[0].image!.alt)
    expect(cover).toHaveAttribute('src', '/images/tu-hien-card.webp')
    expect(screen.getByRole('link', {name:/Khoitran1957/})).toHaveAttribute('href', routePlaces[0].image!.source)
    expect(screen.getByRole('link', {name:/Cửa biển Tư Hiền/})).toHaveAttribute('href', '/diem/cua-bien-tu-hien')
    fireEvent.error(cover)
    fireEvent.click(screen.getByRole('button', {name:/thử.*ảnh/i}))
    expect(screen.getByRole('img')).toHaveAttribute('src', cover.getAttribute('src'))
    for (const id of ['P02', 'P03']) {
      const {name, slug, image} = getPlaceById(id)!
      fireEvent.click(screen.getByRole('button', {name}))
      expect(screen.getByRole('button', {name})).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByRole('img', {name:image!.alt})).toHaveAttribute('src', image!.src)
      expect(screen.getByRole('link', {name:new RegExp(image!.author)})).toHaveAttribute('href', image!.source)
      expect(screen.getByRole('link', {name:new RegExp(name)})).toHaveAttribute('href', '/diem/' + slug)
    }
  })

  it('đổi ảnh bằng phím mũi tên và quay vòng từ đầu về cuối', () => {
    render(<MemoryRouter><LandingAtlas /></MemoryRouter>)
    const first = screen.getByRole('button', {name:'Cửa biển Tư Hiền'})
    fireEvent.keyDown(first, {key:'ArrowLeft'})
    const last = screen.getByRole('button', {name:'Núi Túy Vân'})
    expect(last).toHaveAttribute('aria-pressed','true')
    expect(last).toHaveFocus()
    fireEvent.keyDown(last, {key:'ArrowRight'})
    expect(first).toHaveFocus()
    expect(first).toHaveAttribute('aria-pressed','true')
  })

  it('cho phép chuyển ảnh ngay khi vùng cuộn nhận focus bàn phím', () => {
    render(<MemoryRouter><LandingAtlas /></MemoryRouter>)
    const rail = screen.getByRole('group', {name:'Ảnh địa danh'})
    expect(rail).toHaveAttribute('tabindex','0')
    fireEvent.keyDown(rail,{key:'ArrowRight'})
    expect(screen.getByRole('button',{name:'Biển Hàm Rồng'})).toHaveAttribute('aria-pressed','true')
  })

  it('cho tải lại một ảnh điểm bị lỗi qua thao tác tại chỗ', () => {
    const place = routePlaces[0]
    render(<PlaceVisual place={place} variant="detail" />)
    fireEvent.error(screen.getByRole('img'))
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại ảnh' }))
    expect(screen.getByRole('img').getAttribute('src')).toBe(place.image?.src)
  })

  it('thay ảnh lỗi bằng khung cùng kích thước và tên điểm', () => {
    const place = routePlaces[0]
    const image = { src: '/images/missing.webp', alt: 'Cầu nhìn từ bờ', source: 'https://example.org', author: 'Đội khảo sát', license: 'CC BY 4.0', approvedAt: '2026-12-12', focus: '50% 50%' }
    render(<PlaceVisual place={{ ...place, image }} variant="card" />)
    const img = screen.getByRole('img', { name: image.alt })
    fireEvent.error(img)
    expect(screen.queryByRole('img', { name: image.alt })).toBeNull()
    expect(screen.getByText(place.name)).toBeTruthy()
  })
})

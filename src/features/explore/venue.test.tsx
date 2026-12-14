import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it } from 'vitest'
import PlacePage from '@/pages/PlacePage'
import { catalog, getPlaceById } from '@/shared/lib/catalog'
import { validateCatalog } from '@/shared/lib/catalog-schema'
import { venueAlbum } from './venueAlbum'
import { categoryOf } from './mapData'

function visit(id: string) {
  render(<MemoryRouter initialEntries={['/diem/' + getPlaceById(id)!.slug]}>
    <Routes><Route path="/diem/:slug" element={<PlacePage />} /></Routes>
  </MemoryRouter>)
}

it('tách dữ liệu tham khảo khỏi tuyến QR và kiểm tra nguồn từng trường', () => {
  const venues = catalog.places.filter(p => categoryOf(p) !== 'sights')
  expect(venues).toHaveLength(28)
  for (const place of venues) {
    expect(place.venue?.checkedOn).toBeTruthy()
    expect(place.qrEnabled).toBe(false)
    for (const item of [place.venue?.rating, place.venue?.price, place.venue?.phone]) {
      if (item) expect(item.url).toMatch(/^https:/)
    }
  }
})

it.each([
  {phone:{value:'0900123456,123',url:'https://example.org'}},
  {price:{value:'100.000 ₫/đêm'}},
  {rating:{score:8,scale:5,url:'https://example.org'}},
  {preview:{source:'https://example.com',publisher:'Test',images:[{src:'https://untrusted.example/media.jpg',alt:'Ảnh'}]}},
  {photos:'javascript:alert(1)'}, {sceneryId:'P999'}, {gallery:[{src:'/images/photo.webp'}]},
])('từ chối hồ sơ sai %o', patch => {
  const data = structuredClone(catalog)
  Object.assign(data.places[33],{venue:{checkedOn:'2026-12-13',...patch}})
  expect(() => validateCatalog(data,'demo')).toThrow()
})

it('giữ thang điểm, số lượt, nguồn giá và số điện thoại đúng cơ sở', () => {
  visit('P50')
  expect(screen.getByText('7,7/10')).toBeVisible()
  expect(screen.getByText('26 đánh giá')).toBeVisible()
  expect(screen.getByText(/324.074/).closest('a')).toHaveAttribute('href',getPlaceById('P50')!.venue!.price!.url)
  expect(screen.getByRole('link',{name:/Gọi/})).toHaveAttribute('href','tel:0948516085')
  expect(screen.getByRole('link',{name:/Ảnh tại cơ sở/})).toHaveAttribute('href',getPlaceById('P50')!.venue!.photos)
})

it('không suy diễn giá, số liên hệ hoặc điểm khi trống', () => {
  visit('P42')
  expect(screen.queryByRole('link',{name:/Gọi/})).toBeNull()
  expect(screen.getByText('Chưa có giá công khai')).toBeVisible()
  expect(screen.getByText('Chưa có điểm đánh giá')).toBeVisible()
  expect(screen.getByText('Chưa có số công khai')).toBeVisible()
})

it('chọn ảnh thật và phóng to bằng bàn phím', async () => {
  visit('P34')
  fireEvent.click(screen.getByRole('button',{name:'Xem ảnh 2'}))
  expect(screen.getByRole('button',{name:'Xem ảnh 2'})).toHaveAttribute('aria-pressed','true')
  fireEvent.click(screen.getByRole('button',{name:'Phóng to ảnh'}))
  const dialog = await screen.findByRole('dialog')
  fireEvent.keyDown(dialog,{key:'ArrowRight'})
  expect(screen.getByText(/3\/6/)).toBeVisible()
  fireEvent.click(screen.getByRole('button',{name:'Đóng ảnh'}))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('hỗ trợ đổi ảnh bằng phím và bỏ qua ảnh hỏng', () => {
  visit('P35')
  const strip = screen.getByRole('group',{name:'Ảnh tại cơ sở'})
  fireEvent.keyDown(strip,{key:'ArrowLeft'})
  expect(screen.getByRole('button',{name:'Xem ảnh 4'})).toHaveAttribute('aria-pressed','true')
  fireEvent.keyDown(strip,{key:'ArrowRight'})
  fireEvent.scroll(strip,{target:{scrollLeft:0}})
  for (const img of Array.from(strip.querySelectorAll('img'))) fireEvent.error(img)
  expect(screen.getByText('Chưa tải được ảnh.')).toBeVisible()
  expect(screen.getByRole('link',{name:/Ảnh tại cơ sở/})).toHaveAttribute('href',getPlaceById('P35')!.venue!.photos)
})

it('mỗi ảnh thuộc đúng một album, không dùng lại phong cảnh hay minh họa', () => {
  const albums = catalog.places.filter(p=>p.venue)
  const photos = albums.flatMap(p => {
    expect(p.venue).not.toHaveProperty('illustration')
    expect(p.venue).not.toHaveProperty('sceneryId')
    return [p.image, ...p.venue!.gallery ?? [], ...p.venue!.preview?.images ?? []].flatMap(item=>item ? [item.src] : [])
  })
  expect(new Set(photos).size).toBe(photos.length)
  const data = structuredClone(catalog)
  data.places[34].image = data.places[33].image
  expect(()=>validateCatalog(data,'demo')).toThrow(/trùng/)
})

it('hiển thị ảnh đúng phòng và nguồn, giữ ảnh đã chọn nếu một ảnh khác lỗi', () => {
  visit('P39')
  const strip = screen.getByRole('group',{name:'Ảnh tại cơ sở'})
  const items = strip.querySelectorAll('img')
  expect(items.length).toBeGreaterThanOrEqual(5)
  expect(items[0].src).toMatch(/^https:\/\/cdn-kvweb.citigo.net\//)
  fireEvent.click(screen.getByRole('button',{name:'Xem ảnh 3'}))
  fireEvent.error(items[0])
  expect(screen.getByRole('button',{name:'Xem ảnh 2'})).toHaveAttribute('aria-pressed','true')
  fireEvent.click(screen.getByRole('button',{name:'Phóng to ảnh'}))
  expect(screen.getByRole('dialog').querySelector('img')).toHaveAttribute('src',items[2].src)
})

it('tách ảnh đã có của nhà hàng khỏi hồ sơ chưa có ảnh', () => {
  visit('P59')
  expect(screen.getByRole('group',{name:'Ảnh tại cơ sở'}).querySelectorAll('img')).toHaveLength(5)
  expect(screen.getByText(/Chân Mây - Lăng Cô/)).toBeVisible()
})

it('giữ liên hệ, không dùng ảnh minh họa khi chưa tìm thấy ảnh quán', () => {
  visit('P44')
  expect(screen.getByText('Chưa có ảnh tại cơ sở')).toBeVisible()
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getByRole('link',{name:/Gọi/})).toHaveAttribute('href','tel:0903545669')
})

it('không đưa thông tin liên hệ tham khảo sang pilot', () => {
  const places = catalog.places.map(p=>({...p, referencePin:undefined,qrEnabled:false}))
  expect(() => validateCatalog({...catalog,mode:'pilot',places},'pilot')).toThrow(/cơ sở tham khảo/)
})

it('chỉ hiển thị ảnh đối chiếu trong mạng nội bộ, giữ ảnh cổng xã ở bên ngoài', () => {
  const hotel = getPlaceById('P39')!
  expect(venueAlbum(hotel,'localhost')).toHaveLength(5)
  expect(venueAlbum(hotel,'192.168.1.5')).toHaveLength(5)
  expect(venueAlbum(hotel,'vinhloc.example.com')).toHaveLength(0)
  expect(venueAlbum(getPlaceById('P51')!,'vinhloc.example.com')).toHaveLength(1)
})

it('chỉ đổi ảnh khi vuốt ngang, quay vòng và dùng được các nút điều khiển', () => {
  visit('P59')
  fireEvent.click(screen.getByRole('button',{name:'Phóng to ảnh'}))
  const img = screen.getByRole('img')
  const swipe = (clientX:number,clientY:number) => {
    const touches = [{clientX:100,clientY:100}]
    fireEvent.touchStart(img,{touches,changedTouches:touches})
    fireEvent.touchEnd(img,{changedTouches:[{clientX,clientY}]})
  }
  swipe(120,240)
  expect(img).toHaveAttribute('alt',expect.stringMatching(/Lối vào/))
  swipe(10,105)
  expect(img).toHaveAttribute('alt',expect.stringMatching(/từ trên cao/))
  swipe(250,105)
  fireEvent.click(screen.getByRole('button',{name:'Ảnh trước'}))
  expect(screen.getByText(/5\/5 ·/)).toBeVisible()
  fireEvent.click(screen.getByRole('button',{name:'Ảnh tiếp theo'}))
  expect(screen.getByText(/1\/5 ·/)).toBeVisible()
})

it('mở lại album khi nguồn tải được sau lỗi', () => {
  visit('P39')
  const strip = screen.getByRole('group',{name:'Ảnh tại cơ sở'})
  for (const img of Array.from(strip.querySelectorAll('img'))) fireEvent.error(img)
  fireEvent.click(screen.getByRole('button',{name:'Thử tải lại'}))
  expect(screen.getByRole('button',{name:'Xem ảnh 5'})).toBeVisible()
})

it('dùng bài đăng chính chủ cho Family và có đường dẫn khi iframe bị chặn', () => {
  visit('P41')
  const url = getPlaceById('P41')!.venue!.facebookAlbum!
  expect(screen.getByRole('link',{name:/Album trên Facebook/})).toHaveAttribute('href',url)
  const embed = screen.getByTitle(/Album của Nhà nghỉ Family/) as HTMLIFrameElement
  expect(new URL(embed.src).searchParams.get('href')).toBe(url)
})

it('mở album từng cơ sở có ảnh đã đối chiếu, giữ riêng ảnh Google Maps khi xem nội bộ', () => {
  const ids = ['P37','P43','P45','P46','P47','P54','P57','P58']
  for (const id of ids) {
    const place = getPlaceById(id)!
    const slides = venueAlbum(place,'localhost')
    expect(slides.length,id).toBeGreaterThanOrEqual(2)
    for (const slide of slides) {
      expect(slide.author).toMatch(/.+ · Google Maps$/)
      expect(slide.source).toMatch(/^https:\/\/www\.google\.com\/maps\//)
    }
    expect(venueAlbum(place,'public.example.org')).toHaveLength(0)
  }
})

it('tên tác giả và nguồn ảnh đổi theo ảnh trong cả album lẫn trình xem', () => {
  visit('P45')
  const slides = venueAlbum(getPlaceById('P45')!)
  const first = screen.getByRole('link',{name:/Son Nguyen · Google Maps/})
  expect(first).toHaveAttribute('href',slides[0].source)
  fireEvent.click(screen.getByRole('button',{name:'Xem ảnh 2'}))
  expect(screen.getByRole('link',{name:/Thư Minh · Google Maps/})).toHaveAttribute('href',slides[1].source)
  fireEvent.click(screen.getByRole('button',{name:'Phóng to ảnh'}))
  expect(screen.getByRole('dialog')).toHaveTextContent('Thư Minh · Google Maps')
})

it('từ chối ảnh Google Maps thiếu tác giả hoặc liên kết sai', () => {
  const place = getPlaceById('P45')!
  const album = place.venue!.preview!
  for (const patch of [{source:venueAlbum(getPlaceById('P46')!)[0].source},{author:''},{source:'https://www.google.com.example.org/maps/'},{src:'https://lh3.googleusercontent.com/a/user'}]) {
    const candidate = {...place,venue:{...place.venue,preview:{...album,images:[{...album.images[0], ...patch}]}}}
    const places = catalog.places.map(p=>p.id === place.id ? candidate : p)
    expect(()=>validateCatalog({...catalog,places},'demo')).toThrow()
  }
})

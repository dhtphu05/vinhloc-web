import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import MapPage from '@/pages/MapPage'
import { catalog, type Place } from '@/shared/lib/catalog'
import { clearPreferences } from '@/shared/lib/tours'
import { planKey } from './trip'

afterEach(()=>{
  clearPreferences()
  localStorage.removeItem(planKey)
})

vi.mock('./GeographicMap', () => ({
  default: ({places,onSelect,onFailure,focusLocal}:{focusLocal?:boolean,places: Place[], onSelect:(id:string)=>void, onFailure:()=>void}) =>
    <div data-local={focusLocal}><button onClick={onFailure}>Fail tiles</button>{places.map(p => <button key={p.id} onClick={() => onSelect(p.id)}>{'Pin ' + p.id}</button>)}</div>,
}))

function visit(query: string) {
  return render(<MemoryRouter initialEntries={['/ban-do' + query]}><MapPage /></MemoryRouter>)
}

it('lọc tuyến theo thứ tự, hiện ghim theo nguồn và ngữ cảnh tiếng Anh', async () => {
  const route = catalog.routes.find(t => t.placeIds.includes('P15'))!
  const view = visit('?lang=en&tuyen=' + route.slug)
  expect(screen.getByRole('combobox',{name:'Explore a route'})).toHaveValue(route.slug)
  expect(screen.getAllByRole('listitem')).toHaveLength(4)
  const first = screen.getByRole('link',{name:/Chợ Mỹ Lợi/})
  expect(first).toHaveAttribute('href',expect.stringContaining('tuyen=' + route.slug))
  expect(first).toHaveAttribute('href',expect.stringContaining('lang=en'))
  expect(screen.getByRole('button',{name:'Show pin for Chợ Mỹ Lợi'})).toBeVisible()
  fireEvent.click(await screen.findByText('Pin P14'))
  expect(screen.getByRole('link',{name:/Đình làng Mỹ Lợi/})).toHaveAttribute('aria-current','location')
  expect(screen.getByRole('link',{name:'View place'})).toHaveAttribute('href',expect.stringContaining('tuyen=' + route.slug))
  fireEvent.click(screen.getByRole('button',{name:'Show all pins'}))
  fireEvent.click(screen.getByRole('button',{name:'QR stops'}))
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
  fireEvent.click(screen.getByRole('button',{name:'Restaurants'}))
  expect(screen.getByRole('combobox',{name:'Explore a route'})).toHaveValue('')
  expect(view.container.querySelectorAll('[data-kind=nha-hang]').length).toBeGreaterThan(0)
})

it('gỡ bộ lọc xung đột khi chọn tuyến và cho phép trở lại toàn vùng', () => {
  visit('?loai=nha-nghi&vung=nearby&tuyen=unk')
  const select = screen.getByRole('combobox',{name:'Chọn tuyến khám phá'})
  expect(select).toHaveValue('')
  fireEvent.change(select,{target:{value:catalog.route.slug}})
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
  fireEvent.change(screen.getByRole('combobox',{name:'Khu vực'}),{target:{value:'nearby'}})
  expect(select).toHaveValue('')
  expect(screen.getAllByRole('listitem')).toHaveLength(catalog.places.filter(p=>p.nearby).length)
})

it('giữ lựa chọn khi nền bản đồ lỗi và khi đổi qua lại với danh sách', async () => {
  const route = catalog.routes.find(t => t.placeIds.includes('P15'))!
  visit('?lang=en&tuyen=' + route.slug)
  fireEvent.click(await screen.findByText('Fail tiles'))
  fireEvent.click(screen.getByRole('button',{name:'Show pin for Đình làng Mỹ Lợi'}))
  expect(screen.getByRole('link',{name:'View place'})).toHaveAttribute('href',expect.stringContaining('dinh-lang-my-loi'))
  fireEvent.click(screen.getByRole('button',{name:'View list of places'}))
  expect(screen.getByRole('link',{name:/Đình làng Mỹ Lợi/})).toHaveAttribute('aria-current','location')
  fireEvent.click(screen.getByRole('button',{name:'Retry'}))
  expect(await screen.findByRole('dialog',{name:'Đình làng Mỹ Lợi'})).toBeVisible()
})

it('tuyến vẫn cho mở bài đọc và góc quan sát khi ghim chưa đầy đủ', () => {
  const route = catalog.routes.find(t => t.placeIds.includes('P19'))!
  visit('?tuyen=' + route.slug + '&lang=vi')
  expect(screen.getByRole('link',{name:/Góc quan sát.*Cầu Tư Hiền/})).toBeVisible()
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:'phu an fishing'}})
  expect(screen.getByRole('link',{name:/Làng Phụ An/})).toBeVisible()
  expect(screen.getByRole('button',{name:'Bản đồ'})).toHaveAttribute('aria-pressed','true')
  expect(screen.getByRole('link',{name:'Xem tuyến'})).toHaveAttribute('href','/tuyen/' + route.slug)
})

it('mở được điểm trong lộ trình đã lưu dù bộ lọc hiện tại ẩn điểm đó',async()=>{
  localStorage.setItem(planKey,JSON.stringify({origin:'P01',stops:['P02']}))
  visit('?loai=nha-nghi')
  fireEvent.click(screen.getByRole('button',{name:/Lộ trình/}))
  fireEvent.click(await screen.findByText('Pin P02'))
  expect(screen.getByRole('dialog',{name:'Biển Hàm Rồng'})).toBeVisible()
})

it('tìm quanh vị trí và chuyển sang mốc thủ công rồi mở chỉ đường từ mốc',async()=>{
  const getCurrentPosition=vi.fn(ok=>ok({coords:{latitude:16.352463,longitude:107.910466}}))
  vi.stubGlobal('navigator',{geolocation:{getCurrentPosition}})
  try {
    visit('')
    fireEvent.click(screen.getByRole('button',{name:'Gần tôi'}))
    expect(getCurrentPosition).toHaveBeenCalledOnce()
    const near=screen.getByRole('dialog',{name:'Gần tôi'})
    fireEvent.click(screen.getByRole('button',{name:'1 km'}))
    expect(near).toHaveTextContent('0 m')
    fireEvent.change(screen.getByRole('combobox',{name:'Chọn mốc tìm kiếm'}),{target:{value:'P01'}})
    fireEvent.click(screen.getByRole('button',{name:'Mở rộng kết quả'}))
    expect(near).toHaveAttribute('data-large','true')
    fireEvent.click(near.querySelector('.v2-results button')!)
    fireEvent.click(screen.getByRole('button',{name:'Chỉ đường'}))
    expect(screen.getByRole('button',{name:'Điểm xuất phát'})).toHaveTextContent('Cửa biển Tư Hiền')
    fireEvent.change(screen.getByRole('searchbox'),{target:{value:'nhà nghỉ'}})
    expect(screen.queryByRole('dialog',{name:'Lộ trình'})).toBeNull()
  } finally {
    vi.unstubAllGlobals()
  }
})

it('giữ bản đồ ở Vinh Lộc khi không định vị được',async()=>{
  visit('')
  const map=(await screen.findByText('Fail tiles')).parentElement
  expect(map).toHaveAttribute('data-local','true')
  fireEvent.click(screen.getByRole('button',{name:'Gần tôi'}))
  expect(screen.getByText(/Chưa lấy được vị trí/)).toBeVisible()
  expect(map).toHaveAttribute('data-local','true')
})

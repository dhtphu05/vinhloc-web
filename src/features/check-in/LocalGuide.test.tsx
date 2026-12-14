import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { getPlaceById } from '@/shared/lib/catalog'
import LocalGuide from './LocalGuide'

function Page() {
  const {pathname,search,hash} = useLocation()
  const navigate = useNavigate()
  const place = getPlaceById('P01')!
  return <>
    <output>{pathname+search+hash}</output>
    <Routes>
      <Route path="/q/:slug" element={<>
        <LocalGuide place={place} origin="arrival"/>
        <LocalGuide place={place} origin="3" compact/>
        <LocalGuide place={place} origin="4" compact/>
      </>} />
      <Route path="/diem/:slug" element={<button onClick={()=>navigate(-1)}>Back</button>} />
    </Routes>
  </>
}

const path = '/q/cua-bien-tu-hien?tuyen=cua-tu-hien-va-lang-bien-vinh-hien'

it('keeps the QR URL, excludes the current stop and scopes the directory to Vinh Lộc',async()=>{
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={[path+'#qr']}><Page/></MemoryRouter>)
  const trigger = screen.getByRole('button',{name:'Điểm đến & tiện ích'})
  await user.click(trigger)
  const sheet = within(screen.getByRole('dialog',{name:'Vinh Lộc'}))
  expect(screen.getByText(path+'#qr')).toBeInTheDocument()
  expect(sheet.queryByRole('link',{name:/^Cửa biển Tư Hiền/})).toBeNull()
  expect(sheet.getByRole('link',{name:/^Biển Hàm Rồng/})).toHaveAttribute('href','/diem/bien-ham-rong')
  expect(sheet.getByRole('link',{name:/^Chùa Thánh Duyên/}).querySelector('img')).toHaveAttribute('src','/images/chua-thanh-duyen.webp')
  for (const [label,category] of [['Quán ăn 6','quan-an'],['Nhà hàng 2','nha-hang'],['Chỗ nghỉ 4','nha-nghi']]) {
    expect(sheet.getByRole('link',{name:label})).toHaveAttribute('href','/ban-do?xem=danh-sach&loai='+category+'&vung=local')
  }
  expect(sheet.getByRole('link',{name:/Bản đồ/})).toHaveAttribute('href','/ban-do?xem=ban-do&vung=local')
  expect(sheet.getByRole('link',{name:/Hoa Sen Quán/})).toHaveAttribute('href','/diem/hoa-sen-quan')
  expect(sheet.getByRole('link',{name:'Gọi Homestay Thủy Tú'})).toHaveAttribute('href','tel:'+getPlaceById('P34')!.venue!.phone!.value)
  await user.click(sheet.getByRole('button',{name:'Đóng'}))
  await waitFor(()=>expect(trigger).toHaveFocus())
})

it('restores one English sheet on Back from a place and returns focus to its chapter',async()=>{
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={[path+'&lang=en']}><Page/></MemoryRouter>)
  await user.click(screen.getAllByRole('button',{name:'Explore'})[1])
  const sheet = within(screen.getByRole('dialog',{name:'Vinh Lộc'}))
  expect(sheet.getByRole('link',{name:/Stays/})).toHaveAttribute('href','/ban-do?xem=danh-sach&loai=nha-nghi&vung=local&lang=en')
  expect(sheet.getByRole('link',{name:/^Homestay Thủy Tú/})).toHaveAttribute('href','/diem/homestay-thuy-tu?lang=en')
  expect(sheet.getByRole('link',{name:/^Hàm Rồng Beach/})).toHaveAccessibleName(/Hàm Rồng Beach.*Watch waves/)
  await user.click(sheet.getByRole('link',{name:/^Hàm Rồng Beach/}))
  expect(screen.getByText('/diem/bien-ham-rong?lang=en')).toBeInTheDocument()
  await user.click(screen.getByRole('button',{name:'Back'}))
  expect(screen.getByRole('dialog',{name:'Vinh Lộc'})).toBeVisible()
  await user.keyboard('{Escape}')
  await waitFor(()=>expect(screen.getAllByRole('button',{name:'Explore'})[1]).toHaveFocus())
})

it('moves the place gallery in both directions with desktop controls',async()=>{
  const user=userEvent.setup()
  render(<MemoryRouter initialEntries={[path]}><Page/></MemoryRouter>)
  await user.click(screen.getByRole('button',{name:'Điểm đến & tiện ích'}))
  const next=screen.getByRole('button',{name:'Điểm tiếp theo'})
  const previous=screen.getByRole('button',{name:'Điểm trước'})
  const gallery=screen.getByRole('link',{name:/^Biển Hàm Rồng/}).parentElement!
  const scroll=vi.fn()
  gallery.scrollBy=scroll
  vi.stubGlobal('matchMedia',()=>({matches:true}))
  try {
    await user.click(next)
    await user.click(previous)
    const [forward,backward]=scroll.mock.calls
    expect(forward[0].left).toBeGreaterThan(0)
    expect(backward[0]).toEqual({left:-forward[0].left,behavior:'instant'})
  } finally {
    vi.unstubAllGlobals()
  }
})

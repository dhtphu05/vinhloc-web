import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { catalog, getOfferings, getStories, routePlaces } from '@/shared/lib/catalog'
import { clearPreferences } from '@/shared/lib/tours'
import PlacePage from '@/pages/PlacePage'
import OfferingList from './OfferingList'
import PlaceStory from './PlaceStory'

afterEach(clearPreferences)

function openPlace(id: string, search = '') {
  const place = catalog.places.find(p => p.id === id)!
  return render(<MemoryRouter initialEntries={['/diem/' + place.slug + search]}>
    <Routes><Route path="/diem/:slug" element={<PlacePage />} /></Routes>
  </MemoryRouter>)
}

describe('Đọc tại điểm trên tuyến', () => {
  it.each(['P01','P02','P05','P06'])('chú giải địa danh %s với sơ đồ và lối đi tiếp', id => {
    openPlace(id)
    expect(screen.getByRole('img',{name:/Sơ đồ/})).toBeVisible()
    expect(screen.getByRole('heading',{name:'Nhìn từ đây'})).toBeVisible()
    expect(screen.getByRole('heading',{name:'Khám phá tiếp'})).toBeVisible()
    expect(screen.queryByRole('link',{name:'Chỉ đường'})).toBeNull()
    expect(screen.queryByText('Nghe người địa phương kể')).toBeNull()
  })

  it('retains the English route for the story, the QR and both branches', () => {
    const coastal = catalog.routes.find(t => t.placeIds.includes('P01'))!
    openPlace('P01','?tuyen=' + coastal.slug + '&lang=en#cau-chuyen')
    expect(screen.getByText(routePlaces[0].english!.summary)).toBeVisible()
    expect(screen.getByText(/Full stories in Vietnamese/)).toBeVisible()
    const next = screen.getByRole('link',{name:/Tư Hiền Bridge/})
    expect(next).toHaveAttribute('href',expect.stringContaining('tuyen=' + coastal.slug))
    expect(next).toHaveAttribute('href',expect.stringContaining('lang=en'))
    expect(screen.getByRole('link',{name:/Open demo QR/})).toHaveAttribute('href',expect.stringContaining('lang=en'))
    fireEvent.click(screen.getByRole('link',{name:'Local food'}))
    expect(screen.getByRole('heading',{name:'Find local products'})).toBeVisible()
    expect(screen.getByRole('link',{name:'Experiences'})).toHaveAttribute('href',expect.stringContaining('tuyen=' + coastal.slug))
    expect(screen.getByText(/Fermented shrimp/)).toBeVisible()
    fireEvent.click(screen.getByRole('link',{name:/Tôm chua/}))
    expect(within(screen.getByRole('dialog')).getByText('Sales information')).toBeVisible()
  })

  it('explains each story on the two priority routes in English before the original text', () => {
    const ids = new Set(catalog.routes.filter(t => t.id === 'R02' || t.id === 'R05').flatMap(t => t.placeIds))
    const stories = catalog.stories.filter(s => ids.has(s.placeId))
    expect(stories.every(s => s.english?.title && s.english.summary)).toBe(true)
    openPlace('P15','?lang=en#cau-chuyen')
    expect(screen.getByText(getStories('P15')[0].english!.summary)).toBeVisible()
  })

  it('includes English summaries for every demo product and visit', () => {
    expect(catalog.offerings.every(o => o.english?.summary)).toBe(true)
  })

  it('offers the current route from a branch that has no household yet', () => {
    openPlace('P15','?chon=mua')
    expect(screen.getByRole('link',{name:/Về tuyến/})).toHaveAttribute('href',expect.stringContaining('/tuyen/'))
  })

  it('shows the English transcript with the source and approval date', () => {
    const story = {...getStories('P01')[0],approvedAt:'2026-03-15',audio:{
      src:'/audio/test.mp3', author:'Đội dự án', license:'Tư liệu được phép', source:'Đội dự án',
      approvedAt:'2026-03-15', transcript:'Thuyền ra khơi.', transcriptEn:'The boat heads out to sea.',
    }}
    render(<PlaceStory stories={[story]} reveal en />)
    expect(screen.getByText(story.audio.transcriptEn)).toBeVisible()
    expect(screen.getByText(/Approved/)).toBeVisible()
  })

  it('blocks directions for an unverified offer even if a stale URL is present', () => {
    const row = {...getOfferings('P01','buy')[0],status:'available' as const,verifiedAt:null,directionsUrl:'https://example.org/map'}
    render(<MemoryRouter initialEntries={['/?chon=mua&muc=' + row.id]}>
      <OfferingList place={routePlaces[0]} intent="buy" offerings={[row]} hasAlternate hasStory />
    </MemoryRouter>)
    expect(within(screen.getByRole('dialog')).queryByRole('link',{name:'Chỉ đường'})).toBeNull()
  })
})

it('preserves all-area filters without silently restricting the map to the inferred route or old language',()=>{
  render(<MemoryRouter initialEntries={[{pathname:'/diem/dinh-lang-my-loi',search:'?lang=vi',state:{mapSearch:'?tim=my+loi&lang=en'}}]}>
    <Routes><Route path="/diem/:slug" element={<PlacePage />} /></Routes>
  </MemoryRouter>)
  expect(screen.getByRole('link',{name:'Các điểm dừng'})).toHaveAttribute('href','/ban-do?tim=my+loi')
  expect(screen.getByRole('link',{name:'Xem trên bản đồ'})).toHaveAttribute('href','/ban-do?tim=my+loi&xem=ban-do&diem=P14')
})

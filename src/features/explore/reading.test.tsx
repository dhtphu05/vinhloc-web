import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { catalog, getOfferings, getStories, routePlaces, type ResolvedOffering } from '@/shared/lib/catalog'
import PlacePage from '@/pages/PlacePage'
import PlaceStory from './PlaceStory'
import OfferingList from './OfferingList'

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })
const place = routePlaces[0]
const story = getStories(place.id)[0]

function narratedStory() {
  return {...story, audio:{src:'/audio/test.mp3', author:'Đội dự án', license:'Tư liệu được phép', source:'Đội dự án', approvedAt:'2026-12-01'}}
}
function openPlace() {
  render(<MemoryRouter initialEntries={['/diem/' + place.slug + '?nhom=private#bimat']}>
    <Routes><Route path="/diem/:slug" element={<PlacePage />} /></Routes>
  </MemoryRouter>)
}
function showOffering(offering: ResolvedOffering, direct = true) {
  const branch = offering.intent === 'buy' ? '?chon=mua' : '?chon=trai-nghiem'
  return render(<MemoryRouter initialEntries={[branch + (direct ? '&muc=' + offering.id : '')]}>
    <OfferingList place={place} intent={offering.intent} offerings={[offering]} hasAlternate hasStory />
  </MemoryRouter>)
}

describe('Đọc và chia sẻ thông tin điểm', () => {
  it('shares a canonical URL and leaves research data behind', async () => {
    const share = vi.fn(async () => {})
    vi.stubGlobal('navigator', {share})
    openPlace()
    fireEvent.click(screen.getByRole('button', {name:'Chia sẻ địa điểm'}))
    expect(share).toHaveBeenCalledWith({title:place.name,url:window.location.origin + '/diem/' + place.slug})
  })
  it('copies the information link when system sharing is unavailable', async () => {
    const writeText = vi.fn(async () => {})
    vi.stubGlobal('navigator',{clipboard:{writeText}})
    openPlace()
    fireEvent.click(screen.getByRole('button', {name:'Chia sẻ địa điểm'}))
    expect(await screen.findByText('Đã sao chép liên kết.')).toBeTruthy()
    expect(writeText).toHaveBeenCalledWith(window.location.origin + '/diem/' + place.slug)
  })
  it('lets the reader manually copy a link if clipboard access fails', async () => {
    vi.stubGlobal('navigator', {})
    openPlace()
    fireEvent.click(screen.getByRole('button', {name:'Chia sẻ địa điểm'}))
    const input = await screen.findByRole('textbox',{name:'Sao chép liên kết'})
    fireEvent.focus(input)
    expect(input).toHaveValue(window.location.origin + '/diem/' + place.slug)
  })
  it('treats a cancelled system share as a return to reading', async () => {
    vi.stubGlobal('navigator',{share:async () => { throw new DOMException('cancel', 'AbortError') }})
    openPlace()
    fireEvent.click(screen.getByRole('button', {name:'Chia sẻ địa điểm'}))
    expect(screen.queryByRole('textbox')).toBeNull()
  })
  it('lets a reader play, pause, and resume a narrated story', async () => {
    const {container} = render(<PlaceStory stories={[narratedStory()]} reveal />)
    const audio = container.querySelector('audio')!
    const play = vi.spyOn(audio,'play').mockImplementation(async () => { fireEvent.play(audio) })
    const pause = vi.spyOn(audio,'pause').mockImplementation(() => { fireEvent.pause(audio) })
    fireEvent.click(screen.getByRole('button',{name:'Nghe'}))
    fireEvent.click(await screen.findByRole('button',{name:'Tạm dừng'}))
    fireEvent.click(await screen.findByRole('button',{name:'Tiếp tục'}))
    fireEvent.ended(audio)
    expect(screen.getByRole('button',{name:'Nghe'})).toBeTruthy()
    expect(play).toHaveBeenCalledTimes(2)
    expect(pause).toHaveBeenCalledOnce()
    fireEvent.error(audio)
    expect(screen.getByRole('status')).toHaveTextContent('Âm thanh chưa tải được')
    expect(screen.getByText(story.body.split(/\n\s*\n/)[0])).toBeTruthy()
  })
  it('keeps the transcript when playback is rejected', async () => {
    const {container} = render(<PlaceStory stories={[narratedStory()]} reveal />)
    vi.spyOn(container.querySelector('audio')!,'play').mockRejectedValue(new Error('decode'))
    fireEvent.click(screen.getByRole('button',{name:'Nghe'}))
    expect(await screen.findByRole('status')).toBeTruthy()
    expect(screen.getByText(story.body.split(/\n\s*\n/)[0])).toBeTruthy()
  })
  it('keeps the reading area empty for an unpublished story', () => {
    const {container} = render(<PlaceStory stories={[]} reveal={false} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('Lời mời đã công bố', () => {
  const product = getOfferings(place.id,'buy')[0]
  const visit = getOfferings(place.id,'visit')[0]
  const retail: ResolvedOffering = {...product,status:'available',address:'Quầy A',hours:'8–11 h',
    directionsUrl:'https://example.org/directions',verifiedAt:'2026-12-01',
    product:{...product.product!,priceVnd:35000,unit:'hũ 250 g'},travelMinutes:12,travelMode:'Xe đạp',
    image:{src:'/images/mau.webp',alt:'Tôm chua',source:'Đội dự án',author:'Đội dự án',license:'Tư liệu đội',approvedAt:'2026-12-01',focus:'50% 50%'}}
  it('reads a full profile with source credit and can return to the QR', () => {
    const source = catalog.sources[0]
    showOffering({...product, description:'Lời dẫn.\n\nĐọc tiếp câu chuyện về món ăn.', sourceIds:[source.id]})
    const panel = within(screen.getByRole('dialog'))
    expect(panel.getByText('Đọc tiếp câu chuyện về món ăn.').tagName).toBe('P')
    expect(panel.getByRole('link', {name:new RegExp(source.publisher)})).toHaveAttribute('href',source.url)
    expect(panel.getByRole('link', {name:/Mở màn nhận dấu/})).toHaveAttribute('href','/q/' + place.slug)
  })
  it('opens from the list with units, sales address, measured travel time and navigation', () => {
    showOffering(retail,false)
    fireEvent.click(screen.getByRole('link', {name:new RegExp(retail.provider.name)}))
    const panel = within(screen.getByRole('dialog'))
    expect(panel.getByText('Nơi bán')).toBeTruthy()
    expect(panel.getByText('Quầy A')).toBeTruthy()
    expect(panel.getByText(/35.000 ₫ \/ hũ 250 g/)).toBeTruthy()
    expect(panel.getByText('12 phút · Xe đạp')).toBeTruthy()
    expect(panel.getByRole('link',{name:'Chỉ đường'})).toHaveAttribute('href',retail.directionsUrl)
    fireEvent.click(panel.getByRole('button',{name:'Đóng chi tiết'}))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('presents confirmed appointment details with a visit contact', () => {
    showOffering({...visit,address:'Nhà số 2',hours:'Theo lịch',status:'appointment',contactUrl:'tel:+84999999999',durationMinutes:30,host:'Chị An'})
    const panel = within(screen.getByRole('dialog'))
    expect(panel.getByText('Điểm đón')).toBeTruthy()
    expect(panel.getByText('Giờ đón')).toBeTruthy()
    expect(panel.getByText('30 phút')).toBeTruthy()
    expect(panel.getByText('Chị An')).toBeTruthy()
    expect(panel.getByRole('link',{name:'Hỏi lịch'})).toHaveAttribute('href','tel:+84999999999')
  })
  it('removes call and directions for a paused household', () => {
    showOffering({...retail,status:'paused',contactUrl:'tel:+84999999999'})
    const panel = within(screen.getByRole('dialog'))
    expect(panel.queryByRole('link',{name:/Chỉ đường|Hỏi trước/})).toBeNull()
    expect(panel.getByText('Tạm nghỉ')).toBeTruthy()
  })
})

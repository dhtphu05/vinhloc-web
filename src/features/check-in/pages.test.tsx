import { fieldPrompt } from './fieldPrompt'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ComponentType } from 'react'
import CheckInPage from '@/pages/CheckInPage'
import JourneyPage from '@/pages/JourneyPage'
import { getStories, routePlaces } from '@/shared/lib/catalog'
import { journeyKey } from '@/shared/lib/experience'

const permissions = vi.hoisted(() => ({ allowStamp: true, allowStory: true, personalized: true, demo: true, research: false }))
vi.mock('@/shared/lib/experience', async original => ({
  ...await original<typeof import('@/shared/lib/experience')>(),
  get demo() { return permissions.demo },
  get research() { return permissions.research },
  get allowStamp() { return permissions.allowStamp },
  get allowStory() { return permissions.allowStory },
  get personalized() { return permissions.personalized },
}))
vi.mock('@/features/home/PlaceVisual', () => ({ default: () => <div /> }))
vi.mock('@/features/postcard/PostcardEditor', () => ({
  default: ({ onClose }: { onClose: () => void }) =>
    <div role="dialog" aria-label="Tạo ảnh kỷ niệm"><button onClick={onClose}>Đóng</button></div>,
}))

const tuHien = '/q/cua-bien-tu-hien'
function open(path = tuHien, Page: ComponentType = CheckInPage) {
  return render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path={Page === JourneyPage ? '/hanh-trinh' : '/q/:slug'} element={<Page />} />
  </Routes></MemoryRouter>)
}

beforeEach(() => {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  })
  Object.assign(permissions, { allowStamp: true, allowStory: true, personalized: true, demo: true, research: false })
})

describe('đọc QR và tự nhận dấu', () => {
  it('chỉ nhận dấu qua nút và giữ nguyên số khi mở lại', async () => {
    const view = open()
    expect(localStorage.getItem(journeyKey)).toBeNull()
    expect(screen.getByText(fieldPrompt(routePlaces[0].id,false))).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Để lại dấu chân' }))
    expect(await screen.findByText('Đã lưu vào hành trình của bạn.')).toBeVisible()
    expect(screen.getByText('Dấu #01')).toBeVisible()
    expect(screen.getByText('Dấu #01')).toHaveFocus()
    expect(screen.getByText('Dấu #01')).toHaveClass('ck-stamp-new')
    expect(screen.getByRole('link', { name: 'Tìm đặc sản' })).toHaveAttribute('href', '/diem/cua-bien-tu-hien?chon=mua')
    expect(screen.getByRole('link', { name: 'Ghé trải nghiệm' })).toHaveAttribute('href', '/diem/cua-bien-tu-hien?chon=trai-nghiem')
    fireEvent.click(screen.getByRole('button', { name: 'Thêm ảnh của bạn' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Đóng' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    view.unmount()
    open()
    expect(screen.getByText('Điểm này đã có trong hành trình của bạn.')).toBeVisible()
    expect(screen.getByText('Dấu #01')).not.toHaveClass('ck-stamp-new')
  })

  it.each([
    ['/q/khong-co', 'Không tìm thấy điểm này.', 'Về bản đồ'],
    ['/q/cau-tu-hien', 'Điểm này chưa mở nhận dấu.', 'Xem địa điểm'],
  ])('còn đường đi tiếp tại %s', (path, message, action) => {
    open(path)
    expect(screen.getByText(message)).toBeVisible()
    expect(screen.getByRole('link', { name: action })).toBeVisible()
    expect(screen.queryByText('Để lại dấu chân')).toBeNull()
    expect(localStorage.getItem(journeyKey)).toBeNull()
  })

  it('mở thông tin ở biến thể không nhận dấu', () => {
    permissions.allowStamp = false
    open()
    expect(screen.getByRole('link', { name: 'Xem địa điểm' })).toBeVisible()
    expect(screen.queryByText('Để lại dấu chân')).toBeNull()
  })

  it('giữ các tính năng đo đúng giai đoạn nghiên cứu', async () => {
    Object.assign(permissions, { research: true, allowStory: false, personalized: false })
    open()
    fireEvent.click(screen.getByRole('button', { name: 'Để lại dấu chân' }))
    expect(await screen.findByText('Dấu #01')).toBeVisible()
    expect(screen.queryByText('Thêm ảnh của bạn')).toBeNull()
    expect(screen.queryByText('Tìm đặc sản')).toBeNull()
  })

  it('giữ vị trí các liên kết đọc chuyện và danh sách hộ trong phép đo A/B', () => {
    Object.assign(permissions, { research: true, allowStory: false, personalized: false, allowStamp: false })
    const first = open()
    const baseline = screen.getByRole('navigation', { name: 'Khám phá tại điểm' })
    expect(within(baseline).getByRole('link', { name: 'Đọc câu chuyện' })).toBeVisible()
    expect(within(baseline).getByRole('link', { name: 'Xem địa điểm' })).toBeVisible()
    const html = baseline.innerHTML
    first.unmount()
    permissions.allowStamp = true
    open()
    const second = screen.getByRole('navigation', { name: 'Khám phá tại điểm' })
    expect(second.innerHTML).toEqual(html)
    expect(second.compareDocumentPosition(screen.getByRole('button', { name: 'Để lại dấu chân' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe('hành trình riêng của người dùng', () => {
  it('mở được câu chuyện từng điểm từ lộ trình, không tự nhận dấu', () => {
    open('/hanh-trinh', JourneyPage)
    const stops = within(screen.getByRole('list', { name: 'Các điểm trên tuyến' }))
    for (const place of routePlaces) {
      expect(stops.getByRole('link', { name: new RegExp(place.shortName + '.*Chưa lưu') }))
        .toHaveAttribute('href', '/diem/' + place.slug)
    }
    expect(localStorage.getItem(journeyKey)).toBeNull()
  })

  it('mở bản đồ từ hành trình trống', () => {
    open('/hanh-trinh', JourneyPage)
    expect(screen.getByText('Bạn chưa lưu dấu nào.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Xem bản đồ' })).toHaveAttribute('href', '/ban-do')
  })

  it('hiển thị cả dấu ngoài tuyến nhưng chỉ đếm điểm trong tuyến', () => {
    localStorage.setItem(journeyKey, JSON.stringify({ schemaVersion: 1, stamps: [
      { placeId: 'P01', number: 1, createdAt: '2026-12-12T18:10:00Z' },
      { placeId: 'P09', number: 2, createdAt: '2026-12-12T19:00:00Z' },
    ] }))
    open('/hanh-trinh', JourneyPage)
    expect(screen.getByText('1/3 điểm')).toBeVisible()
    const stages = within(screen.getByRole('list', { name: 'Các điểm trên tuyến' }))
    expect(stages.getByText('Tư Hiền').closest('li')).toHaveTextContent('Đã lưu')
    expect(stages.getByText('Diêm Trường').closest('li')).toHaveTextContent('Chưa lưu')
    expect(screen.getByRole('link', { name: /Cửa biển Tư Hiền/ })).toHaveAttribute('href', tuHien)
    expect(screen.getByRole('link', { name: /Chợ Vinh Hiền/ })).toBeVisible()
  })

  it('cho đọc lại bản lưu khi dữ liệu hỏng và giữ nguyên dữ liệu gốc', async () => {
    localStorage.setItem(journeyKey, 'v2?')
    open('/hanh-trinh', JourneyPage)
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
    expect(localStorage.getItem(journeyKey)).toBe('v2?')
    expect(screen.getByRole('link', { name: 'Xem bản đồ' })).toBeVisible()
    localStorage.removeItem(journeyKey)
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
    expect(await screen.findByText('Bạn chưa lưu dấu nào.')).toBeVisible()
  })
})

describe('đường đi tiếp của bản trình diễn', () => {
  function seed(ids: string[]) {
    const stamps = ids.map((placeId, index) => ({
      placeId, number: index + 1, createdAt: '2026-12-12T08:00:00Z',
    }))
    localStorage.setItem(journeyKey, JSON.stringify({ schemaVersion: 1, stamps }))
  }

  it('dẫn khách đến trang điểm tiếp theo sau khi tự nhận dấu', async () => {
    open()
    expect(screen.queryByRole('link', { name: /Mở QR của/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Để lại dấu chân' }))
    const next = routePlaces[1]
    const link = await screen.findByRole('link', { name: 'Xem ' + next.name })
    expect(link).toHaveAttribute('href', '/diem/' + next.slug)
  })

  it('dùng gợi ý quan sát cho mặt bìa ở điểm chưa có ảnh', () => {
    const stops = routePlaces.filter(place => !place.image && getStories(place.id).length)
    for (const place of stops) {
      const view = open('/q/' + place.slug)
      expect(screen.getByText(fieldPrompt(place.id,false))).toBeVisible()
      expect(screen.getByRole('button', { name: 'Để lại dấu chân' })).toBeVisible()
      view.unmount()
    }
  })

  it('hành trình rỗng mở đúng QR đầu tuyến và hành trình đi trái thứ tự bỏ qua điểm đã lưu', () => {
    const empty = open('/hanh-trinh', JourneyPage)
    const first = routePlaces[0]
    const linkName = 'Mở QR của ' + first.name
    expect(screen.getByRole('link', { name: linkName })).toHaveAttribute('href', '/demo-qr?diem=' + first.slug)
    empty.unmount()
    seed([routePlaces[1].id])
    open('/hanh-trinh', JourneyPage)
    expect(screen.getByRole('link', { name: linkName })).toBeVisible()
  })

  it('khi đã đủ dấu, biên nhận mở hành trình hoàn tất, hành trình cho xem lại từng dấu', () => {
    seed(routePlaces.map(place => place.id))
    const receipt = open()
    expect(screen.getByRole('link', { name: 'Xem trọn hành trình' })).toHaveAttribute('href', '/hanh-trinh')
    receipt.unmount()
    open('/hanh-trinh', JourneyPage)
    expect(screen.getByRole('heading', { name: 'Đã đủ dấu trên tuyến' })).toBeVisible()
    for (const place of routePlaces) {
      expect(screen.getByRole('link', { name: new RegExp(place.name) })).toHaveAttribute('href', '/q/' + place.slug)
    }
    expect(screen.queryByRole('link', { name: /Mở QR của/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'Xem bộ QR' })).toHaveAttribute('href', '/demo-qr')
  })

  it.each([
    { demo: false, research: false }, { demo: true, research: true },
  ])('giữ bộ QR thử ngoài pilot và phiên nghiên cứu', flags => {
    Object.assign(permissions, flags)
    seed([routePlaces[0].id])
    open('/hanh-trinh', JourneyPage)
    expect(screen.queryByRole('link', { name: /Mở QR của/ })).toBeNull()
  })
})

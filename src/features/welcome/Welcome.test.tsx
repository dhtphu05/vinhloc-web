import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import CheckInPage from '@/pages/CheckInPage'
import { journeyKey } from '@/shared/lib/experience'
import { resetDemo } from '@/features/check-in/demoMemory'

function open(slug = 'cua-bien-tu-hien') {
  return render(<MemoryRouter initialEntries={['/q/'+slug]}>
    <Routes><Route path="/q/:slug" element={<CheckInPage />} /></Routes>
  </MemoryRouter>)
}

beforeEach(async () => {
  const values = new Map<string,string>()
  vi.stubGlobal('localStorage', {
    getItem:(k:string) => values.get(k) ?? null,
    setItem:(k:string,v:string) => values.set(k,v),
    removeItem:(k:string) => values.delete(k),
  })
  await resetDemo()
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('bỏ qua chỉ nhớ đúng điểm, xem lại được và không tự cấp dấu', async () => {
  const first = open()
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.querySelector('figure video')).toBeVisible()
  expect(screen.getByRole('link', {name:'Đọc câu chuyện'})).toHaveAttribute('href', '/diem/cua-bien-tu-hien#cau-chuyen')
  expect(screen.getByRole('button', {name:'Để lại dấu chân'})).toBeEnabled()
  fireEvent.click(screen.getByText('Bỏ qua'))
  await waitFor(() => expect(document.querySelector('video')).toBeNull())
  expect(localStorage.getItem(journeyKey)).toBeNull()
  first.unmount()
  const again = open()
  expect(document.querySelector('video')).toBeNull()
  expect(screen.queryByText('Chào mừng bạn đến với')).toBeNull()
  fireEvent.click(screen.getByLabelText('Xem lại giới thiệu'))
  expect(document.querySelector('figure video')).toBeVisible()
  fireEvent.click(screen.getByText('Bỏ qua'))
  await waitFor(() => expect(screen.getByLabelText('Xem lại giới thiệu')).toHaveFocus())
  again.unmount()
  open('dinh-diem-truong')
  expect(document.querySelector('.ck-photo-mat')).toHaveTextContent('Minh họa')
})

it('tạm dừng khi khuất và không phát lại nếu khách tự dừng', () => {
  open('bien-ham-rong')
  const film = document.querySelector('video')!
  fireEvent.playing(film)
  const hidden = vi.spyOn(document,'hidden','get').mockReturnValue(true)
  fireEvent(document, new Event('visibilitychange'))
  expect(film.pause).toHaveBeenCalled()
  hidden.mockReturnValue(false)
  fireEvent(document, new Event('visibilitychange'))
  fireEvent.click(screen.getByLabelText('Tạm dừng'))
  const count = vi.mocked(film.play).mock.calls.length
  fireEvent(document, new Event('visibilitychange'))
  expect(film.play).toHaveBeenCalledTimes(count)
  fireEvent.click(screen.getByLabelText('Phát tiếp'))
  fireEvent.ended(film)
  expect(localStorage.getItem(journeyKey)).toBeNull()
})

it('không chặn nhận dấu khi trình duyệt từ chối tự phát', async () => {
  vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new Error('blocked'))
  open()
  await waitFor(() => expect(document.querySelector('video')).toBeNull())
  expect(screen.getByText('Chào mừng bạn đến với')).toBeVisible()
  expect(screen.getByRole('button', {name:'Để lại dấu chân'})).toBeEnabled()
})

it('tiến độ theo thời gian video, nhận dấu ngay khi phim đang chiếu', async () => {
  open()
  const video = document.querySelector('video')!
  Object.defineProperty(video, 'duration', {value:6})
  video.currentTime = 3
  fireEvent.timeUpdate(video)
  expect(document.querySelector('.wl-track span')).toHaveStyle({transform:'scaleX(0.5)'})
  fireEvent.click(screen.getByRole('button', {name:'Để lại dấu chân'}))
  expect(await screen.findByText('Dấu #01')).toBeVisible()
  expect(document.querySelector('video')).toBeNull()
  expect(screen.getByText('Đã lưu 1/3 điểm')).toBeVisible()
})

it('nhận dấu và đi tiếp trên tuyến có phim minh họa, dùng tiếng Anh theo URL', async () => {
  open('cho-my-loi?lang=en')
  expect(document.querySelector('video')).toBeVisible()
  expect(screen.getByRole('link', {name:'Read the story'})).toHaveAttribute('href', expect.stringContaining('lang=en'))
  fireEvent.click(screen.getByRole('button', {name:'Leave a footprint'}))
  expect(await screen.findByText('Stamp #01')).toBeVisible()
  expect(screen.getByText('1/3 stops saved')).toBeVisible()
  expect(screen.getByRole('link', {name:'View Đình làng Mỹ Lợi'})).toHaveAttribute('href', expect.stringContaining('/diem/dinh-lang-my-loi'))
})

it('clip kết thúc không làm xê dịch hai thao tác chính', async () => {
  open('bien-ham-rong?lang=en')
  const video = document.querySelector('video')!
  fireEvent.ended(video)
  await screen.findByRole('button', {name:'Replay introduction'})
  expect(screen.getByText('Welcome to')).toBeVisible()
  expect(screen.getByRole('link', {name:'Read the story'})).toBeVisible()
  expect(screen.getByRole('button', {name:'Leave a footprint'})).toBeEnabled()
})

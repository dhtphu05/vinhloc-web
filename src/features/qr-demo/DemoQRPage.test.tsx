// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toDataURL } from 'qrcode'
import { clearPreferences } from '@/shared/lib/tours'
import DemoQRPage from '@/pages/DemoQRPage'

const experience = vi.hoisted(() => ({demo:true, research:false, journeyKey:'test:journey:v1'}))
vi.mock('@/shared/lib/experience', () => experience)
vi.mock('qrcode', () => ({ toDataURL:vi.fn() }))
const png = 'data:image/png;base64,AA=='
const open = (query = '') => render(<MemoryRouter initialEntries={['/demo-qr' + query]}><DemoQRPage /></MemoryRouter>)

beforeEach(() => {
  clearPreferences()
  sessionStorage.clear()
  experience.demo = true
  experience.research = false
  vi.stubEnv('VITE_DEMO_ORIGIN','http://192.168.1.9:4173')
  vi.mocked(toDataURL).mockResolvedValue(png as never)
})
afterEach(() => {vi.unstubAllEnvs(); vi.clearAllMocks()})

describe('quét mã thử hành trình', () => {
  it('giải thích việc cần làm trước khi quét và tách bảng cho khách khỏi công cụ trình chiếu', async () => {
    open()
    const guest = within(screen.getByRole('region',{name:'Cửa biển Tư Hiền'}))
    expect(guest.getByText('Quét để xem đầm gặp biển ở đâu')).toBeVisible()
    expect(guest.getByText(/tạo ảnh kỷ niệm/)).toBeVisible()
    const trigger = await screen.findByRole('button',{name:'Trình chiếu'})
    trigger.focus()
    fireEvent.click(trigger)
    const sign = within(await screen.findByRole('dialog',{name:'Cửa biển Tư Hiền'}))
    expect(sign.getByRole('img',{name:'Mã QR tới Cửa biển Tư Hiền'})).toHaveAttribute('src',png)
    expect(sign.getByText(/Mở camera/)).toBeVisible()
    expect(sign.getByText('Để lại dấu chân')).toBeVisible()
    expect(sign.queryByRole('combobox')).toBeNull()
    expect(sign.queryByRole('link',{name:'Tải mã PNG'})).toBeNull()
    fireEvent.keyDown(document,{key:'Escape'})
    await waitFor(()=>expect(trigger).toHaveFocus())
    expect(toDataURL).toHaveBeenCalledTimes(1)
  })

  it('thay lời mời theo địa điểm trên bảng tiếng Anh và in được hướng dẫn', async () => {
    const print = vi.spyOn(window,'print').mockImplementation(()=>{})
    try {
      open('?lang=en&diem=bien-ham-rong')
      expect(await screen.findByText('Scan to see why the rocks change colour')).toBeVisible()
      fireEvent.click(await screen.findByRole('button',{name:'Print sign'}))
      expect(print).toHaveBeenCalledOnce()
    } finally { print.mockRestore() }
  })

  it('mở đúng 15 mã của 5 tuyến và truyền tuyến thử qua mã QR', async () => {
    open()
    const routes = screen.getByRole('combobox', {name:'Tuyến khám phá'})
    const picker = screen.getByRole('combobox', {name:'Điểm nhận dấu'}) as HTMLSelectElement
    const [, ...options] = Array.from((routes as HTMLSelectElement).options)
    expect(options).toHaveLength(5)
    const slugs = new Set<string>()
    for (const route of options) {
      fireEvent.change(routes, {target:{value:route.value}})
      for (const stop of picker.options) slugs.add(stop.value)
    }
    expect(slugs.size).toBe(15)
    expect(slugs.has('nui-linh-thai')).toBe(false)
    fireEvent.change(routes, {target:{value:options[3].value}})
    expect(picker.value).toBe('cho-my-loi')
    expect(screen.getByRole('link', {name:'Mở trên thiết bị này'})).toHaveAttribute('href', '/q/cho-my-loi?tuyen=' + options[3].value)
    await screen.findByRole('img', {name:'Mã QR tới Chợ Mỹ Lợi'})
    expect(toDataURL).toHaveBeenLastCalledWith('http://192.168.1.9:4173/q/cho-my-loi?tuyen=mot-vong-lang-my-loi',expect.anything())
  })

  it('giữ tuyến và ngôn ngữ khi dùng điện thoại khác quét mã thử', async () => {
    open('?lang=en')
    await screen.findByRole('img', {name:'QR code for Cửa biển Tư Hiền'})
    expect(screen.getByRole('link', {name:'Download PNG'})).toBeVisible()
    const routes = screen.getByRole('combobox', {name:'Explore a route'})
    fireEvent.change(routes, {target:{value:'mot-vong-lang-my-loi'}})
    const link = screen.getByRole('link', {name:'Open on this device'})
    expect(link).toHaveAttribute('href', '/q/cho-my-loi?tuyen=mot-vong-lang-my-loi&lang=en')
    expect(await screen.findByRole('img',{name:'QR code for Chợ Mỹ Lợi'})).toBeVisible()
    expect(toDataURL).toHaveBeenLastCalledWith('http://192.168.1.9:4173/q/cho-my-loi?tuyen=mot-vong-lang-my-loi&lang=en',expect.anything())
    fireEvent.click(screen.getByRole('button',{name:'Copy link'}))
    await waitFor(() => expect(screen.getByLabelText('Check-in link')).toHaveValue('http://192.168.1.9:4173/q/cho-my-loi?tuyen=mot-vong-lang-my-loi&lang=en'))
    fireEvent.click(screen.getByRole('button',{name:'Change Wi-Fi address'}))
    expect(screen.getByLabelText('Address for mobile devices')).toHaveFocus()
    fireEvent.click(screen.getByRole('button',{name:'Cancel'}))
  })

  it('đổi điểm từ bộ chọn trên điện thoại và cập nhật đúng đường dẫn trực tiếp trên vé', async () => {
    open()
    await screen.findByRole('img', {name:'Mã QR tới Cửa biển Tư Hiền'})
    const select = screen.getByRole('combobox', {name:'Điểm nhận dấu'})
    fireEvent.change(select, {target:{value:'dinh-diem-truong'}})
    const ticket = screen.getByRole('region', {name:'Đình làng Diêm Trường'})
    expect(ticket).toContainElement(select)
    expect(screen.getByRole('link', {name:'Mở trên thiết bị này'})).toHaveAttribute('href','/q/dinh-diem-truong')
    expect(await screen.findByRole('img', {name:'Mã QR tới Đình làng Diêm Trường'})).toBeVisible()
  })

  it('tạo PNG trỏ đúng điểm và không đưa query riêng vào mã', async () => {
    open('?diem=bien-ham-rong&phase=after&group=AB')
    const qr = await screen.findByRole('img',{name:'Mã QR tới Biển Hàm Rồng'})
    expect(qr).toHaveAttribute('src',png)
    expect(toDataURL).toHaveBeenCalledWith('http://192.168.1.9:4173/q/bien-ham-rong',expect.objectContaining({margin:4}))
    expect(screen.getByRole('link',{name:'Tải mã PNG'})).toHaveAttribute('download','ma-qr-bien-ham-rong.png')
    expect(screen.getByRole('link',{name:'Mở trên thiết bị này'})).toHaveAttribute('href','/q/bien-ham-rong')
    fireEvent.click(screen.getByRole('button',{name:/Cửa biển Tư Hiền/}))
    expect(await screen.findByRole('img',{name:'Mã QR tới Cửa biển Tư Hiền'})).toBeVisible()
  })
  it('cho chọn địa chỉ Wi-Fi và vẫn mở được trên thiết bị hiện tại khi thiếu địa chỉ', async () => {
    vi.stubEnv('VITE_DEMO_ORIGIN','')
    open()
    expect(screen.queryByRole('link',{name:'Tải mã PNG'})).toBeNull()
    expect(screen.getByRole('link',{name:'Mở trên thiết bị này'})).toHaveAttribute('href','/q/cua-bien-tu-hien')
    const input = screen.getByLabelText('Địa chỉ dùng trên điện thoại')
    fireEvent.change(input,{target:{value:'http://127.0.0.1:4173'}})
    fireEvent.click(screen.getByRole('button',{name:'Dùng địa chỉ này'}))
    expect(screen.getByRole('alert')).toBeVisible()
    fireEvent.change(input,{target:{value:'http://192.168.1.11:4173'}})
    fireEvent.click(screen.getByRole('button',{name:'Dùng địa chỉ này'}))
    await screen.findByRole('link',{name:'Tải mã PNG'})
    expect(toDataURL).toHaveBeenCalledWith('http://192.168.1.11:4173/q/cua-bien-tu-hien',expect.anything())
  })
  it('giữ link trực tiếp khi bộ tạo QR lỗi và cho thử lại', async () => {
    vi.mocked(toDataURL).mockRejectedValueOnce(new Error('canvas failed'))
    open()
    fireEvent.click(await screen.findByRole('button',{name:'Tạo lại mã'}))
    await screen.findByRole('link',{name:'Tải mã PNG'})
  })
  it('dùng lại địa chỉ đã sửa trong tab khi quay lại bộ mã cho điểm tiếp theo', async () => {
    const first = open()
    fireEvent.click(await screen.findByRole('button',{name:'Đổi địa chỉ Wi-Fi'}))
    fireEvent.change(screen.getByLabelText('Địa chỉ dùng trên điện thoại'),{target:{value:'http://192.168.2.3:4173/'}})
    fireEvent.click(screen.getByRole('button',{name:'Dùng địa chỉ này'}))
    await screen.findByRole('link',{name:'Tải mã PNG'})
    expect(sessionStorage.length).toBe(1)
    expect(sessionStorage.getItem(sessionStorage.key(0)!)).toBe('http://192.168.2.3:4173')
    first.unmount()
    open('?diem=bien-ham-rong')
    await screen.findByRole('img',{name:'Mã QR tới Biển Hàm Rồng'})
    expect(toDataURL).toHaveBeenLastCalledWith('http://192.168.2.3:4173/q/bien-ham-rong',expect.anything())
  })
  it('đưa ra liên kết để sao chép khi clipboard bị chặn', async () => {
    open()
    await screen.findByRole('link',{name:'Tải mã PNG'})
    fireEvent.click(screen.getByRole('button',{name:'Sao chép link'}))
    await waitFor(() => expect(screen.getByLabelText('Liên kết nhận dấu')).toHaveValue('http://192.168.1.9:4173/q/cua-bien-tu-hien'))
  })
  it('sao chép đúng URL không kèm dữ liệu hành trình và phản hồi sau khi ghi xong', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{ writeText } })
    try {
      open('?diem=cua-bien-tu-hien&group=AB')
      const copy = await screen.findByRole('button',{name:'Sao chép link'})
      vi.useFakeTimers()
      await act(async () => { fireEvent.click(copy) })
      expect(screen.getByRole('button',{name:'Đã sao chép'})).toBeVisible()
      expect(writeText).toHaveBeenCalledWith('http://192.168.1.9:4173/q/cua-bien-tu-hien')
      act(() => { vi.advanceTimersByTime(2500) })
      expect(screen.getByRole('button',{name:'Sao chép link'})).toBeVisible()
    } finally {
      vi.useRealTimers()
      if (original) Object.defineProperty(navigator,'clipboard',original)
      else Reflect.deleteProperty(navigator,'clipboard')
    }
  })
  it('giữ địa chỉ cũ khi người dùng hủy chỉnh sửa', async () => {
    open()
    await screen.findByRole('link',{name:'Tải mã PNG'})
    fireEvent.click(screen.getByRole('button',{name:'Đổi địa chỉ Wi-Fi'}))
    expect(screen.getByLabelText('Địa chỉ dùng trên điện thoại')).toHaveFocus()
    fireEvent.change(screen.getByLabelText('Địa chỉ dùng trên điện thoại'),{target:{value:'https://example.org'}})
    fireEvent.click(screen.getByRole('button',{name:'Hủy'}))
    expect(screen.queryByLabelText('Địa chỉ dùng trên điện thoại')).toBeNull()
    expect(screen.getByRole('button',{name:'Đổi địa chỉ Wi-Fi'})).toHaveFocus()
    expect(toDataURL).toHaveBeenCalledTimes(1)
  })
  it.each([{demo:false,research:false},{demo:true,research:true}])('ẩn bàn QR khi cấu hình %o', flags => {
    Object.assign(experience,flags)
    open()
    expect(screen.queryByRole('link',{name:'Mở trên thiết bị này'})).toBeNull()
    expect(toDataURL).not.toHaveBeenCalled()
  })
})

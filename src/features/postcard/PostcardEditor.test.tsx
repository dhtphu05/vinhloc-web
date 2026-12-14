// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import PostcardEditor from './PostcardEditor'
import { renderPostcard } from './renderPostcard'

vi.mock('./renderPostcard', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./renderPostcard')>()),
  renderPostcard: vi.fn(async () => new Blob(['jpeg'], {type:'image/jpeg'})),
}))

const close = vi.fn()
let badImage = false
beforeEach(() => {
  let nextUrl = 0
  badImage = false
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = vi.fn(() => 'blob:postcard-' + ++nextUrl)
    static revokeObjectURL = vi.fn()
  })
  vi.stubGlobal('Image', class {
    onload: (() => void) | null = null
    onerror: (() => void) | null = null
    set src(_url: string) {
      queueMicrotask(() => badImage ? this.onerror?.() : this.onload?.())
    }
  })
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})
function openEditor() {
  return render(<PostcardEditor placeName="Tư Hiền" stampNumber={1} onClose={close} returnFocus={() => {}} />)
}
function selectPhoto() {
  const input = document.querySelector('input[type=file]')!
  fireEvent.change(input, {target:{files:[new File(['pic'], 'photo.jpg', {type:'image/jpeg'})]}})
}
it('giữ số dấu khi ảnh lỗi, chọn ảnh khác và lưu đúng ảnh đang xem', async () => {
  const editor = openEditor()
  expect(screen.getByRole('heading', {name:'Tạo ảnh kỷ niệm'})).toBeTruthy()
  fireEvent.change(screen.getByRole('textbox'), {target:{value:'Nắng ở Tư Hiền'}})
  badImage = true
  selectPhoto()
  await screen.findByText('Không mở được ảnh này. Hãy chọn ảnh khác.')
  badImage = false
  selectPhoto()
  const download = await screen.findByRole('link', {name:'Lưu ảnh'})
  expect(download.getAttribute('download')).toBe('dau-chan-tu-hien-01.jpg')
  expect(screen.getByRole('img').getAttribute('src')).toBe(download.getAttribute('href'))
  expect(renderPostcard).toHaveBeenLastCalledWith(expect.anything(), {placeName:'Tư Hiền',stampNumber:1}, 'Nắng ở Tư Hiền')
  expect(screen.queryByRole('button', {name:'Chia sẻ'})).toBeNull()
  editor.unmount()
  expect(URL.revokeObjectURL).toHaveBeenCalledWith(download.getAttribute('href'))
})
it('giữ bản xem trước khi người dùng hủy chia sẻ', async () => {
  const share = vi.fn().mockRejectedValue(new DOMException('Cancelled', 'AbortError'))
  vi.stubGlobal('navigator', Object.assign(Object.create(navigator), {canShare:() => true, share}))
  openEditor()
  selectPhoto()
  fireEvent.click(await screen.findByRole('button', {name:'Chia sẻ'}))
  await waitFor(() => expect(share).toHaveBeenCalledTimes(1))
  expect(screen.getByRole('link', {name:'Lưu ảnh'})).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
  fireEvent.click(screen.getByRole('button', {name:'Đóng'}))
  expect(close).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', {name:'Bỏ bản nháp'}))
  expect(close).toHaveBeenCalledTimes(1)
})

it('giữ lời nhắn khi nhấn Escape hoặc chạm bên ngoài rồi tiếp tục chỉnh sửa', async () => {
  openEditor()
  const note = screen.getByRole('textbox')
  fireEvent.change(note, {target:{value:'Sóng biển'}})
  fireEvent.keyDown(document, {key:'Escape'})
  expect(screen.getByRole('alert')).toHaveTextContent('Bỏ ảnh và lời nhắn chưa lưu?')
  fireEvent.keyDown(document, {key:'Escape'})
  expect(screen.queryByRole('alert')).toBeNull()
  await userEvent.click(document.querySelector('.postcard-overlay')!)
  expect(screen.getByRole('alert')).toBeVisible()
  fireEvent.click(screen.getByRole('button', {name:'Tiếp tục chỉnh sửa'}))
  expect(note).toHaveValue('Sóng biển')
  expect(close).not.toHaveBeenCalled()
})

it('giữ chỗ cho nút lưu và thông báo yêu cầu tải sau khi ảnh sẵn sàng', async () => {
  openEditor()
  expect(screen.getByRole('button', {name:'Lưu ảnh'})).toBeDisabled()
  selectPhoto()
  const download = await screen.findByRole('link', {name:'Lưu ảnh'})
  // JSDOM cannot download a blob. Keep the browser action from navigating the test window.
  download.addEventListener('click', event => event.preventDefault(), {once:true})
  fireEvent.click(download)
  expect(screen.getByRole('status')).toHaveTextContent('Đã yêu cầu lưu ảnh.')
  fireEvent.click(screen.getByRole('button', {name:'Đóng'}))
  expect(close).toHaveBeenCalledOnce()
  fireEvent.change(screen.getByRole('textbox'), {target:{value:'Nắng nhẹ'}})
  expect(screen.getByRole('img')).toBeVisible()
  expect(screen.getByRole('button', {name:'Lưu ảnh'})).toBeDisabled()
  await screen.findByRole('link', {name:'Lưu ảnh'})
  expect(screen.getByRole('status')).toHaveTextContent('Ảnh đã sẵn sàng.')
  fireEvent.click(screen.getByRole('button', {name:'Đóng'}))
  expect(screen.getByRole('alert')).toBeVisible()
})

it('cho thử ảnh Cầu Tư Hiền và đổi sang ảnh cá nhân', async () => {
  openEditor()
  fireEvent.click(screen.getByRole('button', {name:'Dùng ảnh mẫu Cầu Tư Hiền'}))
  await screen.findByRole('link', {name:'Lưu ảnh'})
  expect(screen.getByText(/Ảnh mẫu · HaiLit/)).toBeVisible()
  selectPhoto()
  await screen.findByRole('link', {name:'Lưu ảnh'})
  expect(screen.queryByText(/Ảnh mẫu · HaiLit/)).toBeNull()
})

it('chạm vào khung ảnh trống cũng mở bộ chọn ảnh và báo khi đang xử lý', async () => {
  openEditor()
  const input = document.querySelector<HTMLInputElement>('input[type=file]')!
  const open = vi.spyOn(input, 'click').mockImplementation(() => undefined)
  fireEvent.click(screen.getByRole('button', {name:'Chọn ảnh cho khung xem trước'}))
  expect(open).toHaveBeenCalledOnce()
  selectPhoto()
  expect(screen.getByRole('figure')).toHaveAttribute('aria-busy', 'true')
  await screen.findByRole('link', {name:'Lưu ảnh'})
  expect(screen.getByRole('figure')).toHaveAttribute('aria-busy', 'false')
})

it('vuốt khi còn lời nhắn chưa lưu cho phép tiếp tục chỉnh sửa hoặc bỏ nháp', () => {
  vi.stubGlobal('matchMedia', () => ({matches:true}))
  openEditor()
  const note = screen.getByRole('textbox')
  fireEvent.change(note, {target:{value:'Nắng ở đầm Cầu Hai'}})
  const grip = document.querySelector<HTMLElement>('.vl-sheet-handle')!
  grip.setPointerCapture = vi.fn()
  function swipe() {
    for (const [type, y] of [['down',0],['move',200],['up',200]] as const) {
      fireEvent(grip, new MouseEvent('pointer' + type, {clientY:y, bubbles:true}))
    }
  }
  swipe()
  expect(close).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', {name:'Đóng'}))
  expect(close).not.toHaveBeenCalled()
  expect(screen.getByRole('button', {name:'Bỏ bản nháp'})).toBeVisible()
  fireEvent.click(screen.getByRole('button', {name:'Tiếp tục chỉnh sửa'}))
  expect(note).toHaveValue('Nắng ở đầm Cầu Hai')
  swipe()
  fireEvent.click(screen.getByRole('button', {name:'Bỏ bản nháp'}))
  expect(close).toHaveBeenCalledOnce()
})

it('xem ảnh lớn và thu nhỏ bằng Escape mà không đóng trình soạn hoặc xóa lời nhắn', async () => {
  openEditor()
  const note = screen.getByRole('textbox')
  fireEvent.change(note, {target:{value:'Ghé Hàm Rồng'}})
  selectPhoto()
  const zoom = await screen.findByRole('button', {name:'Phóng to ảnh'})
  const url = screen.getByRole('img').getAttribute('src')
  fireEvent.click(zoom)
  expect(screen.getByRole('button', {name:'Thu nhỏ ảnh'})).toHaveAttribute('aria-expanded','true')
  expect(screen.queryByRole('textbox')).toBeNull()
  fireEvent.keyDown(document, {key:'Escape'})
  expect(close).not.toHaveBeenCalled()
  expect(screen.getByRole('textbox')).toHaveValue('Ghé Hàm Rồng')
  expect(screen.getByRole('img')).toHaveAttribute('src',url)
})

it('khi bàn phím thu hẹp khung nhìn, đưa ô lời nhắn và nút lưu lên cùng nhau', () => {
  const viewport = Object.assign(new EventTarget(), {scale:1, height:760, offsetTop:0})
  vi.stubGlobal('visualViewport', viewport)
  openEditor()
  const dialog = screen.getByRole('dialog')
  const note = screen.getByRole('textbox')
  Object.defineProperty(dialog, 'scrollHeight', {value:760})
  note.focus()
  viewport.height = 380
  viewport.dispatchEvent(new Event('resize'))
  expect(dialog.style.getPropertyValue('--editor-height')).toBe('380px')
  expect(dialog.scrollTop).toBe(760)
  expect(dialog).toHaveAttribute('data-compact')
})

it('keeps the English interface when choosing a photo and exporting a Story', async()=>{
  render(<PostcardEditor en placeName="Tư Hiền" stampNumber={1} onClose={close} returnFocus={()=>{}} />)
  expect(screen.getByRole('button',{name:'Choose photo'})).toBeVisible()
  expect(screen.getByRole('textbox',{name:/Message/})).toBeVisible()
  selectPhoto()
  expect(await screen.findByRole('link',{name:'Save photo'})).toBeVisible()
  expect(screen.getByRole('button',{name:'Change photo'})).toBeVisible()
})

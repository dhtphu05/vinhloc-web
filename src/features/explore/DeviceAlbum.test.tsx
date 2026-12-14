import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { get, set, del } from 'idb-keyval'
import { afterEach, expect, it, vi } from 'vitest'
import { getPlaceById } from '@/shared/lib/catalog'
import DeviceAlbum from './DeviceAlbum'

vi.mock('idb-keyval', () => ({get:vi.fn(),set:vi.fn(),del:vi.fn()}))
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

async function open() {
  const change = vi.fn()
  render(<DeviceAlbum place={getPlaceById('P44')!} onChange={change} />)
  await waitFor(()=>expect(screen.getByRole('button',{name:/Thêm ảnh/})).toBeEnabled())
  const choose = (...files:File[])=>fireEvent.change(screen.getByLabelText('Chọn ảnh tại cơ sở'),{target:{files}})
  return {choose,change}
}

it('đọc đúng album cũ, thêm ảnh và chỉ xóa sau xác nhận',async () => {
  const revoke = vi.fn()
  vi.stubGlobal('URL',class extends URL {
    static createObjectURL = ()=> 'blob:photo'
    static revokeObjectURL = revoke
  })
  vi.stubGlobal('Image',class { decode = vi.fn().mockResolvedValue(undefined) })
  const bytes = new ArrayBuffer(8)
  vi.mocked(get).mockResolvedValueOnce([{bytes,type:'image/jpeg'}])
  const {choose,change} = await open()
  expect(change).toHaveBeenLastCalledWith([expect.objectContaining({src:'blob:photo'})])
  const file = Object.assign(new File(['data'],'view.webp',{type:'image/webp'}), {arrayBuffer:async()=>bytes})
  choose(file)
  await waitFor(()=>expect(set).toHaveBeenCalledWith('vinhloc:demo:venue:P44',[
    {bytes,type:'image/jpeg'},{bytes,type:'image/webp'},
  ]))
  const remove = screen.getByRole('button',{name:/Xóa ảnh/})
  vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
  fireEvent.click(remove)
  expect(del).not.toHaveBeenCalled()
  fireEvent.click(remove)
  await waitFor(()=>expect(change).toHaveBeenLastCalledWith([]))
  expect(del).toHaveBeenCalledWith('vinhloc:demo:venue:P44')
  expect(revoke).toHaveBeenCalled()
})

it('báo lỗi khi không có quyền, sai loại tệp và vượt giới hạn', async () => {
  vi.mocked(get).mockRejectedValueOnce(new DOMException())
  const {choose} = await open()
  expect(screen.getByRole('alert')).toHaveTextContent(/chưa cho phép/)
  const file = new File(['data'],'file.svg',{type:'image/svg+xml'})
  choose(file)
  await screen.findByText(/Chọn ảnh JPG/)
  choose(...Array(11).fill(file))
  expect(screen.getByRole('alert')).toHaveTextContent(/tối đa 10 ảnh/)
  expect(set).not.toHaveBeenCalled()
})

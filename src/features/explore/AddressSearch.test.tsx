import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import AddressSearch from './AddressSearch'

const lookup = vi.fn()
const pick = vi.fn()
const hue = {geometry:{coordinates:[107.59,16.46]},properties:{full_address:'Huế, Việt Nam'}}
const open = () => fireEvent.click(screen.getByRole('button',{name:'Tìm địa chỉ trên Mapbox'}))

beforeEach(()=>{
  vi.stubGlobal('fetch', lookup)
  vi.stubEnv('MAPBOX_PUBLIC_TOKEN','pk.test')
})
afterEach(()=>{
  vi.resetAllMocks()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

it('chỉ gửi địa chỉ sau khi bấm, ưu tiên Vinh Lộc và chọn đúng vĩ độ, kinh độ', async()=>{
  lookup.mockResolvedValue(Response.json({features:[hue,{}, {...hue,geometry:{coordinates:[107,150]}}]}))
  const view = render(<AddressSearch query="Huế" en={false} onPick={pick}/>)
  view.rerender(<AddressSearch query="  Huế, Việt Nam " en={false} onPick={pick}/>)
  expect(lookup).not.toHaveBeenCalled()
  open()
  const result = await screen.findByRole('button',{name:'Huế, Việt Nam'})
  expect(screen.getAllByRole('button',{name:'Huế, Việt Nam'})).toHaveLength(1)
  const [url,options] = lookup.mock.calls[0]
  expect(new URL(url).pathname).toBe('/search/geocode/v6/forward')
  expect(Object.fromEntries(new URL(url).searchParams)).toMatchObject({
    q:'Huế, Việt Nam', language:'vi', country:'vn', autocomplete:'false', proximity:expect.stringMatching(/^107\..+,16\./),
  })
  expect(options.cache).toBe('no-store')
  fireEvent.click(result)
  expect(pick).toHaveBeenCalledWith({name:'Huế, Việt Nam',lng:107.59,lat:16.46})
  expect(screen.queryByRole('region')).toBeNull()
})

it('hủy tìm khi đổi truy vấn, nhấn Escape hoặc chạm ngoài bảng',async()=>{
  lookup.mockImplementation(()=>new Promise(()=>{}))
  const view=render(<AddressSearch query="Huế" en={false} onPick={pick}/>)
  open()
  expect(screen.getByRole('status')).toHaveTextContent('Đang tìm')
  view.rerender(<AddressSearch query="Vinh Lộc" en={false} onPick={pick}/>)
  expect(lookup.mock.calls[0][1].signal.aborted).toBe(true)
  expect(screen.queryByRole('region')).toBeNull()
  open()
  fireEvent.keyDown(document,{key:'Escape'})
  expect(screen.queryByRole('region')).toBeNull()
  expect(screen.getByRole('button')).toHaveFocus()
  open()
  fireEvent.pointerDown(document.body)
  expect(lookup.mock.calls[2][1].signal.aborted).toBe(true)
  expect(screen.queryByRole('region')).toBeNull()
})

it('thông báo khi không có kết quả hoặc khi nhà cung cấp từ chối',async()=>{
  lookup.mockResolvedValueOnce(Response.json({features:[]})).mockResolvedValueOnce(new Response(null,{status:403}))
  render(<AddressSearch query="Hue" en onPick={pick}/>)
  const button=screen.getByRole('button',{name:'Search addresses on Mapbox'})
  fireEvent.click(button)
  await screen.findByText(/No addresses/)
  fireEvent.click(screen.getByRole('button',{name:'Close address search'}))
  fireEvent.click(button)
  await screen.findByText(/Address search unavailable/)
  expect(pick).not.toHaveBeenCalled()
})

it('từ chối truy vấn không hợp lệ trước khi gọi dịch vụ',()=>{
  render(<AddressSearch query="Huế; test" en={false} onPick={pick}/>)
  open()
  expect(lookup).not.toHaveBeenCalled()
  expect(screen.getByRole('status')).toHaveTextContent(/địa chỉ ngắn/)
})

it('kết thúc chờ sau 10 giây và bỏ qua phản hồi trễ',async()=>{
  vi.useFakeTimers()
  try {
    let resolve!:(value:Response)=>void
    lookup.mockImplementation(()=>new Promise<Response>(done=>{resolve=done}))
    render(<AddressSearch query="Huế" en={false} onPick={pick}/>)
    open()
    act(()=>vi.advanceTimersByTime(10000))
    expect(lookup.mock.calls[0][1].signal.aborted).toBe(true)
    await act(async()=>resolve(Response.json({features:[hue]})))
    expect(screen.getByRole('status')).toHaveTextContent('Chưa thể tìm địa chỉ')
    expect(screen.queryByText('Huế, Việt Nam')).toBeNull()
  } finally {
    vi.useRealTimers()
  }
})

it('dừng cả bộ đếm giờ khi đóng lúc vẫn đang chờ',()=>{
  vi.useFakeTimers()
  try {
    lookup.mockImplementation(()=>new Promise(()=>{}))
    render(<AddressSearch query="Huế" en={false} onPick={pick}/>)
    const before=vi.getTimerCount()
    open()
    open()
    expect(vi.getTimerCount()).toBe(before)
  } finally {
    vi.useRealTimers()
  }
})

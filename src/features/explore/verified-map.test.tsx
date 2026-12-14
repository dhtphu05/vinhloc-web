import { type PropsWithChildren } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MapPage from '@/pages/MapPage'
import GeographicMap from './GeographicMap'
import { routePlaces } from '@/shared/lib/catalog'

const controls={locateRequest:0,following:false,onStopFollowing:vi.fn(),planning:false}
const map = vi.hoisted(() => ({
  on: vi.fn(), off: vi.fn(), project: () => ({distanceTo:() => 0}),
  fitBounds: vi.fn(), setView: vi.fn(), panBy: vi.fn(), getZoom: () => 10,
  invalidateSize: vi.fn(), getContainer: () => document.body, getCenter: () => ({lat:3,lng:4}),
}))
vi.mock('react-leaflet', () => ({
  useMap: () => map,
  MapContainer: ({children}: PropsWithChildren) => <section aria-label="Khung bản đồ">{children}</section>,
  TileLayer: ({ eventHandlers }: { eventHandlers: { tileerror: () => void } }) =>
    <button onClick={eventHandlers.tileerror}>Giả lập lỗi tile</button>,
  ZoomControl: () => null, CircleMarker: () => null,
  Marker: ({ children, eventHandlers }: PropsWithChildren<{ eventHandlers: { click: () => void }}>) =>
    <div><button onClick={eventHandlers.click}>Chọn ghim</button>{children}</div>,
}))
vi.mock('@/shared/lib/catalog', async original => {
  const data = await original<typeof import('@/shared/lib/catalog')>()
  const routePlaces = data.routePlaces.map((p, n) => ({
    ...p, referencePin:undefined,
    coordinates: n === 0 ? { lat:1, lng:2, verifiedAt:'2026-01-01' } : null,
  }))
  return { ...data, catalog:{...data.catalog, places:routePlaces}, routePlaces }
})
vi.mock('@/features/check-in/useJourney', () => ({ useJourney: () => ({ stamps:[{placeId:'P01',number:1,createdAt:'2026-01-01'}] }) }))
beforeEach(() => {
  vi.stubEnv('MAPBOX_PUBLIC_TOKEN','pk.demo.abc')
  class Resize {
    cb: () => void
    constructor(cb: () => void) { this.cb = cb }
    observe() { this.cb() }
    disconnect() {}
  }
  vi.stubGlobal('ResizeObserver', Resize)
})
afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('Bản đồ tọa độ đã xác minh', () => {
  it('định vị đúng các điểm đã xác minh và đồng bộ danh sách với bản đồ', async () => {
    render(<MemoryRouter><MapPage /></MemoryRouter>)
    await waitFor(() => expect(map.fitBounds).toHaveBeenCalledWith([[1,2]], expect.anything()))
    expect(screen.getAllByText('Chọn ghim')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button',{name:/Xem ghim/}))
    expect(map.setView).toHaveBeenCalledWith([1,2], 15, {animate:false})
    fireEvent.click(screen.getByText('Chọn ghim'))
    expect(screen.getByRole('link',{name:'Xem địa điểm'})).toHaveAttribute('href','/diem/' + routePlaces[0].slug)
    expect(screen.getAllByText('Đã lưu dấu').length).toBeGreaterThan(0)
    expect(map.invalidateSize).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', {name:'Danh sách'}))
    expect(screen.getByRole('button', {name:'Danh sách'})).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', {name:'Bản đồ'}))
    expect(screen.getByRole('button', {name:'Bản đồ'})).toHaveAttribute('aria-pressed', 'true')
  })
  it('giữ liên kết địa điểm và cho thử lại khi tile lỗi', async () => {
    render(<MemoryRouter><MapPage /></MemoryRouter>)
    fireEvent.click(await screen.findByText('Giả lập lỗi tile'))
    expect(screen.getByRole('region',{name:'Khung bản đồ'})).toBeVisible()
    fireEvent.click(screen.getByText('Giả lập lỗi tile'))
    expect(screen.getByText('Bản đồ chưa tải được')).toBeTruthy()
    expect(screen.getByRole('link',{name:new RegExp(routePlaces[0].name)})).toBeTruthy()
    fireEvent.click(screen.getByRole('button',{name:'Thử lại'}))
    expect(await screen.findByText('Giả lập lỗi tile')).toBeTruthy()
  })
  it('phóng to cụm ghim và thu về toàn vùng theo bộ lọc hiện tại', () => {
    vi.stubGlobal('matchMedia', () => ({matches:true}))
    const places = [routePlaces[0],{...routePlaces[1],coordinates:{lat:1.01,lng:2,verifiedAt:'2026-01-01'}}]
    const select = vi.fn()
    render(<GeographicMap {...controls} places={places} selectedId={null} visited={new Set()} onSelect={select} onFailure={vi.fn()} />)
    fireEvent.click(screen.getByText('Chọn ghim'))
    expect(select).not.toHaveBeenCalled()
    const bounds = [[1,2],[1.01,2]]
    expect(map.fitBounds).toHaveBeenLastCalledWith(bounds,expect.objectContaining({maxZoom:18,animate:false}))
    fireEvent.click(screen.getByRole('button',{name:'Xem toàn vùng'}))
    expect(map.fitBounds).toHaveBeenLastCalledWith(bounds,expect.objectContaining({maxZoom:14}))
  })
  it('trả về đúng vùng vừa xem khi đóng một ghim', () => {
    const props={places:[routePlaces[0]],visited:new Set<string>(),onSelect:vi.fn(),onFailure:vi.fn()}
    const {rerender}=render(<GeographicMap {...controls} {...props} selectedId={null}/>)
    fireEvent.click(screen.getByText('Chọn ghim'))
    expect(props.onSelect).toHaveBeenCalledWith('P01')
    rerender(<GeographicMap {...controls} {...props} selectedId="P01"/>)
    rerender(<GeographicMap {...controls} {...props} selectedId={null}/>)
    expect(map.setView).toHaveBeenLastCalledWith([3,4],10,{animate:false})
  })
  it('chỉ di chuyển tới GPS khi khách yêu cầu và máy trả về vị trí', () => {
    const locate=vi.fn().mockImplementationOnce((_,fail)=>fail())
      .mockImplementationOnce(success=>success({coords:{latitude:16.35,longitude:107.91}}))
    vi.stubGlobal('navigator',{geolocation:{getCurrentPosition:locate}})
    render(<MemoryRouter><MapPage /></MemoryRouter>)
    const button=screen.getByRole('button',{name:'Vị trí của tôi'})
    expect(locate).not.toHaveBeenCalled()
    fireEvent.click(button)
    expect(screen.getByText(/Chưa lấy được vị trí/)).toBeVisible()
    fireEvent.click(screen.getByRole('button',{name:'Đóng'}))
    expect(map.setView).not.toHaveBeenCalled()
    fireEvent.click(button)
    expect(map.setView).toHaveBeenCalledWith([16.35,107.91],16,{animate:false})
  })
  it('bỏ qua Leaflet khi không có tọa độ', () => {
    const {container} = render(<GeographicMap {...controls} places={[]} selectedId={null} visited={new Set()} onSelect={vi.fn()} onFailure={vi.fn()} />)
    expect(container).toBeEmptyDOMElement()
  })
})

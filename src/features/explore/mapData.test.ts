import { expect, it } from 'vitest'
import { catalog } from '@/shared/lib/catalog'
import { validateCatalog } from '@/shared/lib/catalog-schema'
import pilot from '../../../data/public-catalog.json'
import { filterPlaces, getPin, tileSource } from './mapData'

it('chỉ dùng token công khai Mapbox và đổi sang OpenStreetMap khi lỗi', () => {
  const source = tileSource('pk.demo.abc')
  expect(source.url).toMatch(/^https:\/\/api.mapbox.com\/styles\/v1\/mapbox\/streets-v12\/tiles\/512\//)
  expect(source.url).toContain('access_token=pk.demo.abc')
  expect(source.attribution).toContain('OpenStreetMap')
  expect(tileSource('sk.private').url).toBe(tileSource('').url)
  expect(tileSource('').url).toContain('tile.openstreetmap.org')
})

it('tìm cả điểm trên tuyến và ngoài tuyến theo tên, loại và vùng', () => {
  expect(filterPlaces(catalog.places,'  cua BIEN tu hien ','all')[0].id).toBe('P01')
  const qr = filterPlaces(catalog.places,'','all','route')
  expect(qr).toEqual(catalog.places.filter(place => place.qrEnabled))
  expect(qr).toHaveLength(15)
  expect(filterPlaces([{...qr[0],access:'paused'}],'','all','route')).toHaveLength(0)
  expect(filterPlaces(catalog.places,'inlet','all').some(place => place.id === 'P01')).toBe(true)
  expect(filterPlaces(catalog.places,'','nearby').length).toBeGreaterThan(3)
  expect(filterPlaces(catalog.places,'','local').length).toBeGreaterThan(13)
  expect(filterPlaces(catalog.places,'','local').every(p => !p.nearby)).toBe(true)
  expect(filterPlaces(catalog.places,'','nearby').some(getPin)).toBe(true)
  expect(filterPlaces(catalog.places,'','local').some(getPin)).toBe(true)
})

it('ghim tham khảo của bản demo có nhãn và nguồn, tách riêng khỏi ghim khảo sát', () => {
  const data = structuredClone(pilot)
  const pin = {lat:16.32, lng:107.88, url:'https://example.org/place', label:'Cầu'}
  Object.assign(data.places[0],{referencePin:pin})
  expect(() => validateCatalog(data,'pilot')).toThrow(/tham khảo/)
  const invalid = structuredClone(catalog)
  Object.assign(invalid.places[0],{referencePin:{...pin,url:'javascript:alert()'}})
  expect(() => validateCatalog(invalid,'demo')).toThrow()
  const references = catalog.places.filter(p => p.referencePin)
  expect(references.length).toBeGreaterThan(8)
  for (const place of references) {
    expect(place.coordinates).toBeNull()
    expect(getPin(place)?.lat).toBeGreaterThan(15.8)
    expect(getPin(place)?.lat).toBeLessThan(16.7)
    expect(getPin(place)?.lng).toBeGreaterThan(107.4)
    expect(getPin(place)?.lng).toBeLessThan(108.4)
  }
})

it('tách các loại cơ sở và kết hợp bộ lọc khu vực', () => {
  for (const [group, name] of [['nha-nghi','Nhà nghỉ'],['quan-an','Quán ăn'],['nha-hang','Nhà hàng']]) {
    const results = filterPlaces(catalog.places,'','all',group)
    expect(results.some(p => p.kind === name)).toBe(true)
    expect(results.every(p => !p.qrEnabled && !p.coordinates)).toBe(true)
    expect(filterPlaces(catalog.places,'','nearby',group)).toEqual(results.filter(p=>p.nearby))
    expect(filterPlaces(catalog.places,'','local',group)).toEqual(results.filter(p=>!p.nearby))
  }
})

it('gộp cơ sở trùng trên các trang du lịch và giữ nguồn cho khách đối chiếu', () => {
  const motels = filterPlaces(catalog.places,'','nearby','nha-nghi')
  const listings = motels.filter(place => place.name === 'Nhà nghỉ Cảnh Dương')
  expect(listings).toHaveLength(1)
  for (const name of ['Nhà nghỉ Nguyệt Ánh','Nhà nghỉ Quê Hương']) {
    const lodging = motels.find(place => place.name === name)
    const sources = catalog.sources.filter(source => lodging?.sourceIds.includes(source.id))
    expect(sources.map(source => source.publisher)).toEqual(expect.arrayContaining(['Traveloka','Trip.com']))
  }
})

it('uses sourced coordinates for all QR stops and keeps unresolved places off the map',()=>{
  const places=catalog.places
  expect(places.filter(p=>!getPin(p)).map(p=>p.id)).toEqual(['P13','P42'])
  expect(places.filter(p=>p.qrEnabled).every(getPin)).toBe(true)
  expect(places.find(p=>p.id==='P01')?.referencePin).toMatchObject({lat:16.352463,lng:107.910466})
  expect(places.find(p=>p.id==='P10')?.referencePin).toMatchObject({lat:16.3859766,lng:107.8248031})
  expect(places.find(p=>p.id==='P15')?.referencePin).toMatchObject({lat:16.3773113,lng:107.8528127})
  const pins=places.map(getPin).filter(p=>!!p)
  expect(new Set(pins.map(p=>p.lat+','+p.lng)).size).toBe(pins.length)
})

it('phân biệt cổng, bến và đường mòn với mốc khu vực',()=>{
  for (const id of ['P01','P04','P06','P07','P08','P11','P18','P20','P25','P26','P27','P29','P30']) {
    const pin=catalog.places.find(place=>place.id===id)?.referencePin
    expect(pin).toMatchObject({approach:{vi:expect.any(String),en:expect.any(String)}})
    expect(pin?.area).toBeUndefined()
  }
})

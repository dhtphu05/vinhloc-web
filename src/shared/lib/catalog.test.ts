import { describe, expect, it } from 'vitest'
import demoData from '../../../data/demo/catalog.json'
import pilotData from '../../../data/public-catalog.json'
import { validateCatalog, type Catalog } from './catalog-schema'
import { createCatalogQueries } from './catalog'

const demo = () => validateCatalog(structuredClone(demoData), 'demo')
const pilot = () => validateCatalog(structuredClone(pilotData), 'pilot')

describe('phạm vi công bố', () => {
  it('giữ tuyến mẫu và tách các điểm thử QR khỏi dữ liệu thực địa', () => {
    const data = demo()
    expect(data.route.placeIds).toEqual(['P01', 'P02', 'P05'])
    expect(data.places.filter(p => p.qrEnabled)).toHaveLength(15)
    expect(pilot().routes).toEqual([])
    expect(pilot().places.every(p => !p.qrEnabled && p.coordinates === null)).toBe(true)
    expect(pilot().providers).toEqual([])
    expect(() => validateCatalog(data, 'pilot')).toThrow()
  })

  it('năm tuyến vùng dùng chung 23 hồ sơ, chỉ tính dấu tại điểm dừng', () => {
    const data = demo()
    expect(data.routes.map(r => r.id)).toEqual(['R02', 'R03', 'R04', 'R05', 'R06'])
    expect(data.routes.map(r => r.placeIds)).toEqual([
      ['P01','P19','P07','P02','P08','P09'], ['P18','P23','P04','P03','P20'],
      ['P10','P22','P05','P06','P11'], ['P15','P14','P16','P12'], ['P17','P21','P13'],
    ])
    expect(data.routes[1].clusterIds).toEqual(['P04','P03','P20'])
    const enabled = data.places.filter(p => p.qrEnabled).map(p => p.id)
    expect(data.routes.map(r => r.placeIds.filter(id => enabled.includes(id)))).toEqual([
      ['P01','P07','P02','P09'], ['P23','P03'], ['P10','P22','P05','P06'], ['P15','P14','P16'], ['P17','P21'],
    ])
    for (const tour of data.routes) {
      expect(tour.summary && tour.summaryEn && tour.nameEn).toBeTruthy()
      for (const id of tour.placeIds) {
        const place = data.places.find(p => p.id === id)!
        expect(place.qrEnabled).toBe(!tour.roles?.[id])
        expect(place.access).toBe('unverified')
        expect(place.english?.name && place.english.summary).toBeTruthy()
        if (place.image) expect(place.english?.caption).toBeTruthy()
      }
    }
  })

  const errors: [string, (data: Catalog) => void][] = [
    ['trường khảo sát nội bộ', c => { Object.assign(c.places[0], { verification_action: 'Gặp người quản lý' }) }],
    ['ID trùng', c => { c.places[1].id = c.places[0].id }],
    ['slug trùng', c => { c.places[1].slug = c.places[0].slug }],
    ['điểm trên tuyến trùng', c => { c.route.placeIds.push('P01') }],
    ['điểm trên tuyến thiếu', c => { c.route.placeIds[0] = 'P99' }],
    ['điểm dự phòng thiếu', c => { c.route.fallbackPlaceId = 'P99' }],
    ['mã trùng tuyến mẫu', c => { c.routes[1].id = c.route.id }],
    ['slug trùng tuyến mẫu', c => { c.routes[0].slug = c.route.slug }],
    ['mã ngoài danh mục trên tuyến vùng', c => { c.routes[1].placeIds.push('P99') }],
    ['vai trò ngoài tuyến', c => { c.routes[0].roles = {P03:'view'} }],
    ['điểm trong cụm nằm ngoài tuyến', c => { c.routes[1].clusterIds = ['P04','P01'] }],
    ['trùng điểm trong cụm', c => { c.routes[1].clusterIds = ['P03','P03'] }],
    ['ảnh bìa ngoài tuyến', c => { c.routes[0].coverId = 'P03' }],
    ['ảnh bìa không có ảnh', c => { c.routes[0].coverId = 'P07' }],
    ['gắn nhãn đã xác minh khi chưa có ghim', c => { c.places[0].access = 'verified' }],
    ['bài đọc trang chủ thiếu', c => { Object.assign(c, { featuredStoryId: 'C99' }) }],
    ['nguồn không tồn tại', c => { c.stories[0].sourceIds = ['S99'] }],
    ['nguồn của gợi ý không tồn tại', c => { Object.assign(c.offerings[0], {sourceIds:['S99']}) }],
    ['điểm liên kết thiếu', c => { c.offerings[0].placeId = 'P99' }],
    ['sản phẩm thiếu', c => { c.offerings[0].productId = 'SP99' }],
    ['cơ sở thiếu', c => { c.offerings[0].providerId = 'H99' }],
    ['tọa độ ngoài khoảng', c => { c.places[0].coordinates = { lat: 91, lng: 10, verifiedAt: '2026-12-01' } }],
    ['ghim chưa duyệt', c => { Object.assign(c.places[0], { coordinates: { lat: 10, lng: 10 } }) }],
    ['nguồn liên kết sai giao thức', c => { c.sources[0].url = 'javascript:void(0)' }],
    ['ảnh không rõ quyền', c => { Object.assign(c.places[0], { image: { src: '/images/test.jpg', alt: 'Cầu' } }) }],
    ['phút di chuyển thiếu phương tiện', c => { c.offerings[0].travelMinutes = 4 }],
    ['giá thiếu quy cách', c => { c.products[0].priceVnd = 1000 }],
  ]
  it.each(errors)('từ chối %s', (_, change) => {
    const data = demo()
    change(data)
    expect(() => validateCatalog(data, 'demo')).toThrow()
  })

  it('từ chối QR, nội dung và lời mời chưa duyệt trong pilot', () => {
    const data = pilot()
    data.places[0].qrEnabled = true
    expect(() => validateCatalog(data, 'pilot')).toThrow()
    data.places[0].qrApprovedAt = '2026-12-01'
    expect(() => validateCatalog(data, 'pilot')).toThrow()
    data.places[0].coordinates = {lat:16, lng:107, verifiedAt:'2026-12-01'}
    data.places[0].access = 'verified'
    expect(() => validateCatalog(data, 'pilot')).not.toThrow()
    data.places[0].access = 'paused'
    expect(() => validateCatalog(data, 'pilot')).toThrow()
    data.places[0].access = 'verified'
    const {stories, sources, products, providers, offerings} = demo()
    expect(() => validateCatalog({...data, stories, sources}, 'pilot')).toThrow()
    expect(() => validateCatalog({...data, products, providers, offerings}, 'pilot')).toThrow()
  })

  it('cần bản chữ cho lời kể được phép phát ở bản thí điểm', () => {
    const data = pilot()
    const story = {...demo().stories[0], sourceIds:data.places[0].sourceIds, approvedAt:'2026-12-01'}
    story.audio = {src:'/audio/test.mp3', author:'Đội dự án', license:'Đã duyệt', source:'Đội dự án', approvedAt:'2026-12-01'}
    data.stories = [story]
    expect(() => validateCatalog(data,'pilot')).toThrow()
    story.audio.transcript = 'Bản chữ tiếng Việt.'
    expect(() => validateCatalog(data,'pilot')).not.toThrow()
    data.places[0].english = {name:'Tư Hiền Inlet', summary:'The inlet connects the lagoon and the sea.'}
    expect(() => validateCatalog(data,'pilot')).toThrow()
    story.audio.transcriptEn = 'English transcript.'
    expect(() => validateCatalog(data,'pilot')).not.toThrow()
  })
})

function singleProvider() {
  const data = demo()
  const providers = data.providers.filter(p => p.id === data.offerings.find(item => item.id === 'DEMO-BUY')!.providerId)
  return {...data, providers, products: data.products.filter(item => item.providerId === providers[0].id),
    offerings: data.offerings.filter(item => ['DEMO-BUY','DEMO-VISIT'].includes(item.id))}
}

describe('tra cứu dữ liệu', () => {
  it('tra theo ID, slug, nguồn và thứ tự tuyến cố định', () => {
    const q = createCatalogQueries(demo())
    expect(q.routePlaces.map(p => p.id)).toEqual(['P01', 'P02', 'P05'])
    expect(q.getPlaceBySlug('cua-bien-tu-hien')).toEqual(q.getPlaceById('P01'))
    expect(q.getPlaceBySlug()).toBeUndefined()
    expect(q.getRoute('R99')).toBeUndefined()
    expect(q.getRoute('R01')?.name).toContain('Tư Hiền')
    expect(q.getRoute('R05')?.nameEn).toContain('Mỹ Lợi')
    const [story] = q.getStories('P01')
    expect(q.getSources(story.sourceIds)).toHaveLength(story.sourceIds.length)
    expect(q.getSources(['S99'])).toEqual([])
    expect(q.getStories('P99')).toEqual([])
  })

  it('lọc từng mục đích, trả danh bạ chung cho A/B và thông tin theo từng nơi', () => {
    const data = singleProvider()
    const q = createCatalogQueries(data)
    const [buy] = q.getOfferings('P01', 'buy')
    const [visit] = q.getOfferings('P01', 'ask')
    expect(buy.product?.name).toBeTruthy()
    expect(buy.intent).toBe('buy')
    expect(visit.intent).toBe('visit')
    expect(visit.status).toBe('appointment')
    expect(q.getOfferings('P99', 'buy')).toEqual([])
    expect(q.getOfferings('', 'buy')).toEqual([])
    expect(q.getOfferings(undefined, 'visit')).toContainEqual(visit)
    const provider = data.providers.find(p => p.id === buy.provider.id)!
    provider.retail.hours = 'Giờ bán minh họa'
    provider.retail.address = 'Quầy minh họa'
    data.offerings.push({...data.offerings[0], id:'EXTRA', placeId:'P02'})
    expect(q.getOfferings('P01', 'buy')[0].hours).toBe('Giờ bán minh họa')
    expect(q.getOfferings('P02', 'buy')[0].address).toBe('Quầy minh họa')
    expect(q.getOfferings('P01', 'visit')[0].hours).not.toBe('Giờ bán minh họa')
  })

  it('khi cơ sở đổi trạng thái, các điểm dùng đúng quyền chỉ đường và điều kiện liên hệ', () => {
    const data = singleProvider()
    const owner = data.providers[0]
    const q = createCatalogQueries(data)
    owner.retail.contactUrl = 'tel:02812345678'
    owner.retail.directionsUrl = 'https://www.openstreetmap.org/'
    owner.retail.status = 'available'
    expect(q.getOfferings('P01','buy')[0].directionsUrl).toBeTruthy()
    owner.retail.status = 'paused'
    expect(q.getOfferings('P01','buy')[0]).toMatchObject({contactUrl:null, directionsUrl:null, status:'paused'})
    owner.visit.status = 'available'
    expect(q.getOfferings('P01','ask')).toEqual([])
  })

  it('chỉ cho công bố lời mời có quyền, điểm ghé và thông tin đã kiểm đúng nhu cầu', () => {
    const data = singleProvider()
    data.mode = 'pilot'
    data.places.forEach(p => { p.qrEnabled = false; delete p.referencePin; delete p.venue })
    data.stories.forEach(s => { s.approvedAt = '2026-12-01' })
    const owner = data.providers[0]
    owner.publication = 'approved'
    owner.consentedAt = '2026-12-01'
    for (const item of [...data.products, ...data.offerings]) {
      item.publication = 'approved'
      item.verifiedAt = '2026-12-01'
    }
    expect(() => validateCatalog(data,'pilot')).toThrow()
    owner.retail.status = 'available'
    owner.retail.verifiedAt = owner.visit.verifiedAt = '2026-12-01'
    expect(() => validateCatalog(data,'pilot')).toThrow()
    owner.retail.address = 'Địa chỉ thử nghiệm'
    owner.retail.directionsUrl = 'https://www.openstreetmap.org/'
    expect(() => validateCatalog(data,'pilot')).toThrow()
    owner.visit.contactUrl = 'tel:02812345678'
    expect(() => validateCatalog(data,'pilot')).not.toThrow()
    data.products[0].publication = 'demo'
    expect(() => validateCatalog(data,'pilot')).toThrow()
  })

  it('xếp nhóm có thể ghé rồi cần hẹn, thời gian đã đo, ID khi bằng nhau', () => {
    const data = singleProvider()
    const base = data.offerings.find(o => o.intent === 'visit')!
    const venue = data.providers.find(p => p.id === base.providerId)!
    data.providers.push({...venue, id:'H-OPEN', visit:{...venue.visit, status:'available'}})
    data.offerings.push(...[['B', 5], ['A', 5], ['C', null]].map(([id, minutes]) => ({
      ...base,id:String(id),providerId:'H-OPEN',travelMinutes:minutes as number|null,
      travelMode: minutes ? 'Đi bộ' : null
    })))
    const rows = createCatalogQueries(data).getOfferings('P01','visit')
    expect(rows.slice(0,3).map(o => o.id)).toEqual(['A','B','C'])
    expect(rows.at(-1)?.status).toBe('appointment')
  })
})

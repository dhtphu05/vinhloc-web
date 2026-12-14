import { z } from 'zod'

const label = z.string().trim().min(1)
const id = z.string().regex(/^[A-Za-z0-9_-]+$/)
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const date = z.iso.date()
const httpsUrl = z.url({protocol: /^https$/}).refine(value => {
  if (!URL.canParse(value)) return false
  const url = new URL(value)
  return !url.username && !url.password
}, 'URL công khai không được chứa thông tin đăng nhập')

const source = z.strictObject({id, title: label, publisher: label, url: httpsUrl})
const mediaCredit = {
  author: label,
  source: z.union([httpsUrl, z.literal('Ảnh do đội chụp'), z.literal('Đội dự án')]),
  license: label,
  approvedAt: date,
}
const photo = z.strictObject({
  ...mediaCredit,
  src: z.string().regex(/^\/images\/(?:[\w-]+\/)*[\w-]+\.(?:avif|webp|jpe?g|png)$/i),
  alt: label,
  focus: z.string().regex(/^(?:100|\d{1,2})% (?:100|\d{1,2})%$/),
})
const audio = z.strictObject({
  ...mediaCredit,
  transcript: label.optional(), transcriptEn: label.optional(),
  src: z.string().regex(/^\/audio\/(?:[\w-]+\/)*[\w-]+\.(?:mp3|m4a|ogg|wav)$/i),
})
const coordinates = z.strictObject({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  verifiedAt: date,
})
const referencePin = coordinates.omit({verifiedAt:true}).extend({
  url:httpsUrl, label, area:z.literal(true).optional(),
  approach:z.strictObject({vi:label,en:label}).optional(),
}).refine(pin=>!(pin.area && pin.approach),'Không gắn nhãn điểm tiếp cận cho mốc khu vực')
const venue = z.strictObject({
  checkedOn: date,
  phone: z.strictObject({value:z.string().regex(/^0[235789]\d{8,9}$/), url:httpsUrl}).optional(),
  price: z.strictObject({value:label, url:httpsUrl}).optional(),
  rating: z.strictObject({
    score:z.number().positive(), scale:z.union([z.literal(5),z.literal(10)]),
    count:z.number().int().positive().optional(), url:httpsUrl,
  }).refine(r => r.score <= r.scale, 'Điểm vượt thang đánh giá').optional(),
  website: httpsUrl.optional(),
  photos: httpsUrl.optional(),
  gallery: z.array(photo).min(1).optional(),
  facebookAlbum: z.string().regex(/^https:\/\/www\.facebook\.com\/photo\/\?fbid=\d+$/).optional(),
  preview: z.union([
    z.strictObject({
      publisher: label.refine(value => value !== 'Google Maps'),
      source: httpsUrl,
      images: z.array(z.strictObject({
        alt: label,
        src: httpsUrl.refine(value => URL.canParse(value) && [
          'cdn-kvweb.citigo.net', 'hue-hotels.com', 'static.votpusk.ru', 'media.tripmap.vn', 'queolua.vn',
        ].includes(new URL(value).host), 'Nguồn ảnh chưa được kiểm tra'),
      })).min(1),
    }),
    z.strictObject({
      publisher: z.literal('Google Maps'),
      source: z.string().regex(/^https:\/\/www\.google\.com\/maps\?cid=\d+&hl=vi$/),
      images: z.array(z.strictObject({
        author: label, alt: label,
        src: z.string().regex(/^https:\/\/lh3\.googleusercontent\.com\/grass-cs\/[\w-]+=w\d+-h\d+-(?:p-)?k-no$/),
        source: httpsUrl.refine(url => url.startsWith('https://www.google.com/maps/place/') && url.includes('!2e10!')),
      })).min(1),
    }).refine(album => album.images.every(image => {
      const cid = /!1s0x[0-9a-f]+:(0x[0-9a-f]+)!/.exec(image.source)?.[1]
      return cid && album.source.includes('?cid=' + BigInt(cid) + '&')
    }), 'Ảnh Google Maps không khớp mã cơ sở'),
  ]).optional(),
})
const place = z.strictObject({
  venue: venue.optional(),
  nearby: z.literal(true).optional(), referencePin: referencePin.optional(),
  id, slug, name: label, shortName: label, kind: label, area: label, summary: label,
  english: z.strictObject({name: label, summary: label, caption: label.optional()}).optional(),
  access: z.enum(['unverified','verified','paused']).optional(),
  sourceIds: z.array(id).min(1), qrEnabled: z.boolean(), qrApprovedAt: date.nullable(),
  coordinates: coordinates.nullable(), image: photo.nullable(),
})
const story = z.strictObject({
  english: z.strictObject({title: label, summary: label}).optional(),
  id, placeId: id, title: label, prompt: label, body: label, sourceIds: z.array(id).min(1),
  approvedAt: date.nullable(), audio: audio.nullable(),
})
const route = z.strictObject({
  id, slug, name: label, proposed: z.boolean(), placeIds: z.array(id).min(1),
  fallbackPlaceId: id.nullable(),
  summary: label.optional(), nameEn: label.optional(), summaryEn: label.optional(),
  coverId: id.optional(), clusterIds: z.array(id).min(2).optional(),
  roles: z.record(id, z.enum(['view','read'])).optional(),
})
const publication = z.enum(['demo','approved'])
const service = z.strictObject({
  status: z.enum(['available','appointment','paused','unknown']),
  address: label.nullable(), hours: label.nullable(),
  contactUrl: z.union([httpsUrl, z.string().regex(/^tel:\+?[0-9]{5,15}$/)]).nullable(),
  directionsUrl: httpsUrl.nullable(), verifiedAt: date.nullable(),
})
const provider = z.strictObject({
  id, name: label, publication, consentedAt: date.nullable(),
  retail: service, visit: service,
})
const product = z.strictObject({
  id, name: label, providerId: id, publication, verifiedAt: date.nullable(),
  priceVnd: z.number().int().nonnegative().nullable(), unit: label.nullable(),
})
const offering = z.strictObject({
  id, placeId: id, providerId: id, productId: id.nullable(), publication,
  sourceIds: z.array(id).min(1).optional(),
  english: z.strictObject({summary: label}).optional(),
  name: label, description: label, intent: z.enum(['buy','visit']), verifiedAt: date.nullable(),
  travelMinutes: z.number().int().nonnegative().nullable(), travelMode: label.nullable(),
  durationMinutes: z.number().int().positive().nullable(), host: label.nullable(), image: photo.nullable(),
})
const schema = z.strictObject({
  schemaVersion: z.literal(1), mode: z.enum(['demo','pilot']),
  route, routes: z.array(route), featuredStoryId: id.optional(), heroImage: photo.nullable(), sources: z.array(source), places: z.array(place),
  stories: z.array(story), providers: z.array(provider), products: z.array(product),
  offerings: z.array(offering),
})

export type Catalog = z.infer<typeof schema>
export type Tour = z.infer<typeof route>
export type Place = z.infer<typeof place>
export type Photo = z.infer<typeof photo>
export type Source = z.infer<typeof source>
export type Story = z.infer<typeof story>
export type Provider = z.infer<typeof provider>
export type Product = z.infer<typeof product>
export type Offering = z.infer<typeof offering>
export type Intent = Offering['intent'] | 'ask'
export type ServiceStatus = z.infer<typeof service>['status']

function requireValue(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message)
}

function unique(values: string[], key: string) {
  requireValue(values.length === new Set(values).size, key + ': giá trị trùng')
}

function requireId(rows: {id: string}[], value: string, owner: string) {
  const row = rows.find(item => item.id === value)
  requireValue(row, owner + ': không tìm thấy ' + value)
}

function checkRoute(tour: Tour, places: Place[]) {
  unique(tour.placeIds, tour.id)
  for (const id of tour.placeIds) requireId(places, id, tour.id)
  if (tour.fallbackPlaceId) requireId(places, tour.fallbackPlaceId, tour.id)
  const cluster = tour.clusterIds ?? []
  unique(cluster, tour.id + ' · cụm điểm')
  for (const id of [...cluster, ...Object.keys(tour.roles ?? {})]) {
    requireValue(tour.placeIds.includes(id), tour.id + ': điểm ngoài tuyến ' + id)
  }
  if (tour.coverId) {
    requireValue(tour.placeIds.includes(tour.coverId) && places.find(p => p.id === tour.coverId)?.image,
      tour.id + ': cần ảnh bìa từ địa điểm thuộc tuyến')
  }
}

function checkLinks(data: Catalog) {
  const tours = [data.route, ...data.routes]
  unique([...tours, ...data.sources, ...data.places, ...data.stories, ...data.providers,
    ...data.products, ...data.offerings].map(row => row.id), 'ID')
  unique([...tours, ...data.places].map(row => row.slug), 'Slug')
  for (const tour of tours) checkRoute(tour, data.places)
  unique(data.places.flatMap(p => [
    ...(p.image ? [p.image.src] : []),
    ...(p.venue?.gallery ?? []).map(item => item.src),
    ...(p.venue?.preview?.images ?? []).map(item => item.src),
  ]), 'Ảnh địa điểm')
  for (const place of data.places) {
    if (place.venue) {
      const { gallery, facebookAlbum, preview } = place.venue
      requireValue(!place.qrEnabled, place.id + ': chưa bật QR cho cơ sở tham khảo')
      requireValue(!gallery || place.image, place.id + ': thiếu ảnh bìa cơ sở')
      requireValue(!facebookAlbum || (!preview && !place.image), place.id + ': trùng nguồn album')
    }
    requireValue(!place.coordinates || !place.referencePin, place.id + ': chỉ dùng một loại ghim')
    requireValue(place.access !== 'verified' || place.coordinates, place.id + ': thiếu tọa độ lối vào đã xác minh')
  }
  if (data.featuredStoryId) requireId(data.stories, data.featuredStoryId, 'Trang chủ')
  for (const row of [...data.places, ...data.stories]) {
    for (const id of row.sourceIds) requireId(data.sources, id, row.id)
  }
  for (const row of [...data.stories, ...data.offerings]) requireId(data.places, row.placeId, row.id)
  for (const row of [...data.products, ...data.offerings]) requireId(data.providers, row.providerId, row.id)
  for (const row of data.offerings) {
    for (const id of row.sourceIds ?? []) requireId(data.sources, id, row.id)
    if (row.productId) {
      const item = data.products.find(p => p.id === row.productId)
      requireValue(item?.providerId === row.providerId, row.id + ': sản phẩm chưa liên kết đúng cơ sở')
    }
    requireValue(row.travelMinutes === null || row.travelMode, row.id + ': thiếu phương tiện đã đo')
  }
  for (const row of data.products) {
    requireValue(row.priceVnd === null || row.unit, row.id + ': giá cần quy cách sản phẩm')
  }
}

function checkPilotRights(data: Catalog) {
  for (const row of data.places) {
    requireValue(!row.venue, row.id + ': thông tin cơ sở tham khảo chỉ dành cho demo')
    requireValue(!row.referencePin, row.id + ': ghim tham khảo chỉ dành cho demo')
    requireValue(!row.qrEnabled || row.qrApprovedAt, row.id + ': chưa duyệt QR tại điểm')
    requireValue(!row.qrEnabled || row.access === 'verified', row.id + ': chưa xác minh lối vào cho QR')
  }
  for (const row of data.stories) {
    requireValue(row.approvedAt, row.id + ': bài viết chưa được duyệt')
    requireValue(!row.audio || row.audio.transcript, row.id + ': thiếu bản chữ của lời kể')
    if (row.audio && data.places.find(place => place.id === row.placeId)?.english) {
      requireValue(row.audio.transcriptEn, row.id + ': thiếu bản dịch tiếng Anh của lời kể')
    }
  }
  for (const row of data.providers) {
    requireValue(row.publication === 'approved' && row.consentedAt, row.id + ': thiếu đồng ý công bố')
    for (const service of [row.visit, row.retail]) {
      const hasDetails = service.status !== 'unknown' || service.address || service.hours ||
        service.contactUrl || service.directionsUrl
      requireValue(!hasDetails || service.verifiedAt, row.id + ': điều kiện đón/bán chưa xác minh')
    }
  }
  for (const row of [...data.products, ...data.offerings]) {
    requireValue(row.publication === 'approved' && row.verifiedAt, row.id + ': nội dung chưa xác minh')
  }
  for (const row of data.offerings) {
    const owner = data.providers.find(p => p.id === row.providerId)!
    const venue = row.intent === 'buy' ? owner.retail : owner.visit
    requireValue(venue.verifiedAt, row.id + ': nơi ghé chưa xác minh')
    if (venue.status === 'available') {
      requireValue(venue.address && (venue.directionsUrl || venue.contactUrl), row.id + ': thiếu nơi ghé hoặc liên hệ')
    }
    if (venue.status === 'appointment') requireValue(venue.contactUrl, row.id + ': thiếu liên hệ để hỏi lịch')
  }
}

export function validateCatalog(raw: unknown, mode: Catalog['mode']): Catalog {
  const data = schema.parse(raw)
  requireValue(data.mode === mode, 'Catalog khác chế độ build')
  checkLinks(data)
  if (mode === 'pilot') checkPilotRights(data)
  return data
}

import type { Place } from '@/shared/lib/catalog'

export const scopes = {all:'Toàn vùng', local:'Vinh Lộc', nearby:'Lân cận'}
export const categories = {
  all:'Tất cả', 'nha-nghi':'Nhà nghỉ', 'quan-an':'Quán ăn', 'nha-hang':'Nhà hàng', route:'Điểm QR', sights:'Tham quan',
}

export const englishScopes = {all:'All areas', local:'Vinh Lộc', nearby:'Nearby'}
export const englishCategories = {
  all:'All', 'nha-nghi':'Stays', 'quan-an':'Eateries', 'nha-hang':'Restaurants', route:'QR stops', sights:'Sights',
}

export function categoryOf(place: Place) {
  if (['Nhà nghỉ','Khách sạn','Homestay'].includes(place.kind)) return 'nha-nghi'
  if (place.kind === 'Quán ăn') return 'quan-an'
  if (place.kind === 'Nhà hàng') return 'nha-hang'
  return 'sights'
}

export function getPin(place: Place) {
  return place.coordinates ?? place.referencePin
}

function normalized(value: string) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim()
}

export function filterPlaces(places: Place[], query: string, scope: string, category = 'all') {
  const words = normalized(query).split(/\s+/)
  return places.filter(place => {
    if (scope === 'nearby' && !place.nearby) return false
    if (scope === 'local' && place.nearby) return false
    if (category === 'route' && (!place.qrEnabled || place.access === 'paused')) return false
    if (category !== 'all' && category !== 'route' && category !== categoryOf(place)) return false
    const text = normalized([place.name, place.kind, place.area, place.shortName, place.summary, place.english?.name].join(' '))
    return words.every(word => text.includes(word))
  })
}

const osm = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

export function tileSource(token: string, customUrl?: string, attribution?: string) {
  if (customUrl) return {url:customUrl, attribution:attribution || osm, mapbox:false}
  if (/^pk\.[\w-]+\.[\w-]+$/.test(token)) {
    return {
      url:'https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/512/{z}/{x}/{y}{r}?access_token=' + token,
      attribution:'<a href="https://www.mapbox.com/about/maps">© Mapbox</a> · ' + osm +
        ' · <a href="https://apps.mapbox.com/feedback/">Improve this map</a>',
      mapbox:true,
    }
  }
  return {url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution:osm, mapbox:false}
}

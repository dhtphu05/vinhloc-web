import type { Place } from '@/shared/lib/catalog'
import { isDeviceLocal, isLanHost } from '@/features/qr-demo/phoneOrigin'

export type Slide = {src:string; alt:string; focus?:string; author:string; source:string}

export function privatePreview(host = window.location.hostname) {
  return isDeviceLocal(host) || isLanHost(host)
}

export function venueAlbum(place: Place, host = window.location.hostname): Slide[] {
  const {image, venue} = place
  const local = image ? [image, ...venue?.gallery ?? []] : []
  // Source previews are for private review, separate from credited site assets.
  if (!venue?.preview || !privatePreview(host)) return local
  const {publisher,source,images} = venue.preview
  return [...local, ...images.map(item => 'author' in item
    ? {...item,author:item.author + ' · ' + publisher}
    : {...item,author:publisher,source})]
}

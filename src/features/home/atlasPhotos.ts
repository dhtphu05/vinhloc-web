import type { Photo } from '@/shared/lib/catalog'

export type LandingPhoto = Pick<Photo, 'src' | 'alt' | 'author' | 'source' | 'license' | 'focus'> & {
  takenOn?: string
  publishedOn?: string
}

export const tuHienBoats: LandingPhoto = {
  src: '/images/atlas-cua-bien-tu-hien.webp',
  alt: 'Mũi thuyền đánh cá sơn xanh neo cạnh những giàn lưới ở cửa Tư Hiền trong ngày mưa.',
  author: 'HaiLit',
  source: 'https://commons.wikimedia.org/wiki/File:Tam_Giang,_Cau_Hai_lagoon.jpg',
  license: 'CC0 1.0',
  takenOn: '2024-12-23',
  publishedOn: '2026-07-10',
  focus: '34% 57%',
}

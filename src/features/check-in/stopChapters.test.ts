import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import { catalog, getOfferings, getPlaceById, getPlaceBySlug, getStories } from '@/shared/lib/catalog'
import { stopChapters } from './stopChapters'

it('gives each QR a short bilingual story and local food with working deep links', () => {
  const stops = catalog.places.filter(p => p.qrEnabled)
  expect(stops).toHaveLength(15)
  for (const place of stops) {
    const vi = stopChapters(place,false)
    const en = stopChapters(place,true)
    expect(getStories(place.id).length).toBeGreaterThan(0)
    expect(vi.story.href).toBe('/diem/' + place.slug + '#cau-chuyen')
    expect(en.story.href).toBe(vi.story.href)
    expect(en.story.body).not.toBe(vi.story.body)
    expect(en.food.map(item => item.href)).toEqual(vi.food.map(item => item.href))
    for (const {story,food} of [vi,en]) {
      expect(story.title.split(' ').length).toBeLessThanOrEqual(7)
      expect(story.body.length).toBeGreaterThan(40)
      expect(story.body.length).toBeLessThanOrEqual(160)
      expect(food.length).toBeGreaterThanOrEqual(1)
      expect(food.length).toBeLessThanOrEqual(3)
      expect(food[0].image).toBeTruthy()
      for (const item of food) {
        expect(item.scope).toBeTruthy()
        expect(item.label).toBeTruthy()
        if (item.image) {
          expect(item.credit).toBeTruthy()
          expect(item.image).toMatch(/^\/images\//)
          expect(existsSync('public' + item.image)).toBe(true)
        }
        expect(item.href).toMatch(/^\/diem\//)
        const url = new URL(item.href, 'https://example.org')
        const target = getPlaceBySlug(url.pathname.split('/')[2])!
        if (url.searchParams.has('muc')) {
          expect(url.searchParams.get('chon')).toBe('mua')
          expect(getOfferings(target.id,'buy').some(o => o.id === url.searchParams.get('muc'))).toBe(true)
        } else expect(target.venue).toBeDefined()
      }
    }
  }
})

it('links Tư Hiền to tôm chua and labels regional suggestions away from the venue', () => {
  const first = stopChapters(getPlaceById('P01')!,false)
  expect(first.story.body).toMatch(/Cầu Hai/)
  expect(first.food[0]).toMatchObject({title:'Tôm chua',href:'/diem/cua-bien-tu-hien?chon=mua&muc=DEMO-BUY'})
  expect(stopChapters(getPlaceById('P17')!,false).food[0].scope).toMatch(/Mỹ Lợi/)
  expect(stopChapters(getPlaceById('P22')!,true).food[0].href).toBe('/diem/hoa-sen-quan')
})

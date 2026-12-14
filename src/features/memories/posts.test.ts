import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import catalog from '../../../data/demo/catalog.json'
import { memoryPosts } from './posts'

it('có ít nhất 24 kỷ niệm của những khách khác nhau theo thứ tự mới nhất trước cho mỗi điểm QR trong bản demo', () => {
  const stops = catalog.places.filter(place => place.qrEnabled)
  expect(memoryPosts.filter(p=>p.placeId==='P01')).toHaveLength(36)
  expect(new Set(memoryPosts.map(p=>p.placeId))).toEqual(new Set(stops.map(p=>p.id)))
  for (const stop of stops) {
    const posts = memoryPosts.filter(post => post.placeId === stop.id)
    expect(posts.length, stop.name).toBeGreaterThanOrEqual(24)
    expect(new Set(posts.map(post => post.name)).size).toBe(posts.length)
    const photos = posts.map(post => post.image).filter(Boolean)
    expect(photos.length).toBeGreaterThanOrEqual(5)
    expect(new Set(photos).size).toBe(photos.length)
    expect(posts.every(post=>post.date<='2026-12-14')).toBe(true)
    expect(posts.map(post => post.date)).toEqual(posts.map(post => post.date).sort().reverse())
  }
})

it('mỗi kỷ niệm có mã riêng, người kể, ngày và lời kể riêng bằng hai thứ tiếng', () => {
  for (const key of ['id', 'vi', 'en'] as const) {
    expect(new Set(memoryPosts.map(post => post[key])).size).toBe(memoryPosts.length)
  }
  for (const post of memoryPosts) {
    expect(post.name.trim()).toBeTruthy()
    expect(new Date(post.date).toISOString().slice(0, 10)).toBe(post.date)
    expect(post.vi.trim()).toBeTruthy()
    expect(post.en.trim()).toBeTruthy()
    expect(post.vi).not.toBe(post.en)
  }
})

it('ảnh minh họa có sẵn tại máy, có chú thích song ngữ, tên tác giả và mục ghi nguồn', () => {
  const credits = readFileSync('public/images/credits.html', 'utf8')
  for (const post of memoryPosts) {
    if (!post.image) continue
    expect(post.image).toMatch(/^\/(images|src\/features\/check-in)\//)
    const path = post.image.startsWith('/images/') ? 'public' + post.image : post.image.slice(1)
    expect(existsSync(path), path).toBe(true)
    expect(post.altVi.trim()).toBeTruthy()
    expect(post.altEn.trim()).toBeTruthy()
    expect(post.credit).toMatch(/^\/images\/credits\.html#.+/)
    const article = credits.split(`id="${post.credit.split('#')[1]}"`)[1]?.split('</article>')[0]
    expect(article, post.credit).toContain(post.author)
  }
})

import { describe, expect, it, vi } from 'vitest'
import { createStampStore, formatStamp, routeProgress } from './stampStore'

function fixture(raw: string | null = null) {
  const storage = {
    getItem: vi.fn(() => raw),
    setItem: vi.fn((_key: string, value: string) => { raw = value }),
  }
  const store = createStampStore('journey', () => storage, id => ['P01', 'P02'].includes(id))
  return { store, storage }
}

describe('dấu cá nhân trên trình duyệt', () => {
  it('mở và đọc không thay đổi bản lưu, giữ nguyên snapshot cho React', () => {
    const { store, storage } = fixture()
    expect(store.read()).toEqual({ status: 'persistent', stamps: [] })
    expect(store.read()).toBe(store.read())
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('lưu một lần mỗi điểm, tăng số cho điểm thứ hai, mở lại và tính tiến độ', async () => {
    const { store, storage } = fixture()
    const first = await store.collect('P01')
    expect(first).toBe('new')
    expect(await store.collect('P01')).toBe('existing')
    expect(await store.collect('P02')).toBe('new')
    expect(storage.setItem).toHaveBeenCalledTimes(2)
    const reopened = createStampStore('journey', () => storage, () => true)
    expect(reopened.read().stamps.map(s => [s.placeId, s.number])).toEqual([['P01', 1], ['P02', 2]])
    expect(routeProgress(reopened.read().stamps, ['P02', 'P05'])).toBe(1)
    expect(formatStamp(1)).toBe('#01')
    expect(formatStamp(123)).toBe('#123')
  })

  it('đọc lại trạng thái khi tab khác lưu hoặc xóa hành trình', async () => {
    const { store, storage } = fixture()
    const other = createStampStore('journey', () => storage, () => true)
    await store.collect('P01')
    expect(await other.collect('P02')).toBe('new')
    expect(store.read().stamps[1].number).toBe(2)
    storage.getItem.mockReturnValue(null)
    expect(store.read().stamps).toEqual([])
  })

  it('hai lần lưu gần nhau trả cùng số', async () => {
    const { store } = fixture()
    await Promise.all([store.collect('P01'), store.collect('P01')])
    expect(store.read().stamps).toHaveLength(1)
  })

  it('chặn địa điểm không có QR hợp lệ', async () => {
    const { store, storage } = fixture()
    expect(await store.collect('P98')).toBe('unavailable')
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it.each([
    'broken',
    '{"schemaVersion":2,"stamps":[]}',
    'null',
    '{"schemaVersion":1,"stamps":{}}',
    '{"schemaVersion":1,"stamps":[null]}',
    '{"schemaVersion":1,"stamps":[{"placeId":"P01","number":0,"createdAt":"bad"}]}',
    JSON.stringify({ schemaVersion: 1, stamps: ['P01', 'P02'].map(placeId => ({ placeId, number: 1, createdAt: '2026-12-12T07:30:00Z' })) }),
  ])('giữ nguyên dữ liệu hỏng hoặc phiên bản mới hơn (%s)', async raw => {
    const { store, storage } = fixture(raw)
    expect(store.read().status).toBe('invalid')
    expect(await store.collect('P01')).toBe('invalid')
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(storage.getItem()).toBe(raw)
  })

  it('chuyển sang lưu trong phiên nếu trình duyệt chặn truy cập', async () => {
    const store = createStampStore('journey', () => { throw new Error('blocked') }, () => true)
    expect(store.read().status).toBe('session')
    expect(await store.collect('P01')).toBe('new')
    expect(await store.collect('P01')).toBe('existing')
    expect(store.read().stamps[0].number).toBe(1)
  })

  it('giữ các dấu cũ khi storage chỉ được đọc và các dấu mới chỉ giữ trong phiên', async () => {
    const { store, storage } = fixture()
    await store.collect('P01')
    const saved = storage.getItem()
    storage.setItem.mockImplementation(() => { throw new Error('QuotaExceededError') })
    expect(await store.collect('P02')).toBe('new')
    expect(store.read().status).toBe('session')
    expect(store.read().stamps.map(s => s.number)).toEqual([1, 2])
    expect(storage.getItem()).toBe(saved)
  })
})

it('vẫn cấp dấu khi trình duyệt từ chối cấp Web Lock', async () => {
  const { store } = fixture()
  const request = vi.fn().mockRejectedValue(new DOMException('lock unavailable', 'AbortError'))
  vi.stubGlobal('navigator', { locks: { request } })
  try {
    expect(await store.collect('P01')).toBe('new')
    expect(store.read().stamps[0].number).toBe(1)
  } finally {
    vi.unstubAllGlobals()
  }
})

it('đồng bộ xóa dấu trong tab chỉ đọc khi một tab khác làm lại demo', async () => {
  const { store, storage } = fixture()
  await store.collect('P01')
  storage.setItem.mockImplementation(() => { throw new Error('quota') })
  await store.collect('P02')
  const unsubscribe = store.subscribe(vi.fn())
  storage.getItem.mockReturnValue(null)
  window.dispatchEvent(new StorageEvent('storage', { key: 'journey', newValue: null }))
  unsubscribe()
  expect(store.read().stamps).toEqual([])
})

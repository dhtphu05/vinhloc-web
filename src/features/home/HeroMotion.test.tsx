// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HeroMotion from './HeroMotion'

let reduced = false
let saveData = false
let intersect: (entries: Partial<IntersectionObserverEntry>[]) => void
const preference = new EventTarget()
const connection = new EventTarget()

beforeEach(() => {
  reduced = false
  saveData = false
  vi.stubGlobal('matchMedia', () => Object.assign(preference, {matches: reduced}))
  Object.defineProperty(connection, 'saveData', {configurable:true, get: () => saveData})
  Object.defineProperty(navigator, 'connection', {configurable:true, value:connection})
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: typeof intersect) { intersect = callback }
    observe() {}
    disconnect() {}
  })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  Reflect.deleteProperty(navigator, 'connection')
})

function reveal() { act(() => intersect([{isIntersecting:true}])) }

describe('Ảnh động Cầu Tư Hiền', () => {
  it.each(['motion', 'data'])('không tải video khi người dùng giảm %s', setting => {
    reduced = setting === 'motion'
    saveData = setting === 'data'
    const {container} = render(<HeroMotion />)
    reveal()
    expect(container.querySelector('video[src]')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('chỉ tải lúc bìa xuất hiện và cho khách dừng, phát tiếp', async () => {
    const {container} = render(<HeroMotion />)
    expect(container.querySelector('video[src]')).toBeNull()
    reveal()
    const video = container.querySelector('video')!
    await waitFor(() => expect(video.play).toHaveBeenCalled())
    expect(video.src).toMatch(/\/media\/tu-hien-loop\.mp4$/)
    expect(video.loop && video.muted && video.playsInline).toBe(true)
    fireEvent.playing(video)
    fireEvent.click(screen.getByRole('button', {name:'Tạm dừng ảnh động'}))
    expect(video.pause).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', {name:'Phát ảnh động'}))
    expect(video.play).toHaveBeenCalledTimes(2)
    act(() => intersect([{isIntersecting:false}]))
    expect(video.pause).toHaveBeenCalledTimes(2)
    act(() => { saveData = true; connection.dispatchEvent(new Event('change')) })
    expect(container.querySelector('video[src]')).toBeNull()
  })

  it('giữ ảnh tĩnh khi trình duyệt chặn autoplay hoặc không giải mã được', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException('', 'NotAllowedError'))
    const {container} = render(<HeroMotion />)
    reveal()
    await waitFor(() => expect(screen.getByRole('button', {name:'Phát ảnh động'})).toBeVisible())
    const video = container.querySelector('video')!
    expect(video.classList.contains('is-ready')).toBe(false)
    fireEvent.click(screen.getByRole('button', {name:'Phát ảnh động'}))
    fireEvent.error(video)
    expect(container.querySelector('video')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

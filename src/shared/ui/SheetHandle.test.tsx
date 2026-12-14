// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import SheetHandle from './SheetHandle'

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => window.setTimeout(() => fn(performance.now()), 16))
  vi.stubGlobal('cancelAnimationFrame', window.clearTimeout)
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function openSheet() {
  const onDismiss = vi.fn()
  const {container} = render(<section role="dialog"><SheetHandle onDismiss={onDismiss} /></section>)
  const dialog = container.querySelector('section')!
  Object.defineProperty(dialog, 'offsetHeight', {value: 600})
  const handle = dialog.firstElementChild as HTMLElement
  handle.setPointerCapture = vi.fn()
  function pointer(type: string, y: number, id = 1) {
    const event = new MouseEvent('pointer' + type, {clientY:y, bubbles:true})
    Object.defineProperty(event, 'pointerId', {value:id})
    fireEvent(handle, event)
  }
  return {dialog, pointer, onDismiss}
}

it('kéo theo ngón tay, bỏ qua ngón thứ hai và đóng khi kéo đủ xa', () => {
  const {dialog, pointer, onDismiss} = openSheet()
  pointer('down', 5)
  pointer('move', 165)
  pointer('move', 200, 2)
  expect(dialog.style.translate).toBe('0 160px')
  pointer('up', 165)
  vi.runAllTimers()
  expect(onDismiss).toHaveBeenCalledOnce()
})

it('khi bị ngắt hoặc đảo hướng kéo, lớp trở về vị trí ban đầu', () => {
  const {dialog, pointer, onDismiss} = openSheet()
  pointer('down', 0)
  pointer('move', 180)
  pointer('cancel', 180)
  vi.advanceTimersByTime(48)
  const currentPosition = dialog.style.translate
  pointer('down', 100)
  expect(dialog.style.translate).toBe(currentPosition)
  pointer('move', 0)
  pointer('up', 0)
  vi.runAllTimers()
  expect(dialog.style.translate).toBe('')
  expect(onDismiss).not.toHaveBeenCalled()
})

it('giảm chuyển động vẫn cho vuốt để đóng, không trượt màn hình', () => {
  vi.stubGlobal('matchMedia', () => ({ matches:true }))
  const {dialog, pointer, onDismiss} = openSheet()
  pointer('down', 10)
  pointer('move', 200)
  expect(dialog.style.translate).toBe('')
  pointer('up', 200)
  expect(onDismiss).toHaveBeenCalledOnce()
})

it('vuốt nhanh vượt ngưỡng, không chạy lại hiệu ứng thoát sau khi đã trượt hết', () => {
  const {dialog, pointer, onDismiss} = openSheet()
  pointer('down', 4)
  vi.advanceTimersByTime(16)
  pointer('move', 40)
  pointer('up', 40)
  vi.runAllTimers()
  expect(onDismiss).toHaveBeenCalledOnce()
  expect(dialog.style.translate).toBe('0 100%')
  expect(dialog.style.animation).toBe('none')
})

import { useEffect, useRef, type PointerEvent } from 'react'
import './sheet-handle.css'

interface Drag {
  id: number
  sheet: HTMLElement
  start: number
  previous: number
  time: number
  speed: number
  reduced: boolean
}

type HandleProps = {
  onDismiss: () => void
  canDismiss?: () => boolean
  onExpand?: () => void
}

// The sheet's transform is reserved for its own presentation and positioning.
export default function SheetHandle({ onDismiss, canDismiss, onExpand }: HandleProps) {
  const drag = useRef<Drag | null>(null)
  const frame = useRef(0)
  const offset = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function start(event: PointerEvent<HTMLDivElement>) {
    const sheet = event.currentTarget.closest<HTMLElement>('[role="dialog"]')
    if (!sheet || drag.current || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    cancelAnimationFrame(frame.current)
    drag.current = {
      sheet, id: event.pointerId, start: event.clientY - offset.current,
      previous: event.clientY, time: performance.now(), speed: 0,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    const y = event.clientY - gesture.start
    const now = performance.now()
    const elapsed = now - gesture.time
    if (elapsed >= 8) {
      const speed = 1000 * (event.clientY - gesture.previous) / elapsed
      gesture.speed = elapsed > 80 ? speed : .7 * speed + .3 * gesture.speed
      gesture.previous = event.clientY
      gesture.time = now
    }
    // Give a little resistance above the fully open position.
    offset.current = y >= 0 ? y : onExpand ? y*.62 : y / (2 - y / 14)
    if (!gesture.reduced) gesture.sheet.style.translate = '0 ' + offset.current + 'px'
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    const {sheet, reduced} = gesture
    const started = performance.now()
    const speed = started - gesture.time < 80 ? gesture.speed : 0
    if (onExpand && event.type==='pointerup' && offset.current < -32) onExpand()
    const height = sheet.offsetHeight
    const from = offset.current
    const dismiss = event.type === 'pointerup' && from > 12
      && from + speed * .16 > Math.min(height * .24, 160) && (canDismiss?.() ?? true)
    const target = dismiss ? height : 0

    function settle(now: number) {
      const t = Math.max(0, now - started) / 1000
      // Critically damped spring with the gesture's release velocity, in px/s.
      const distance = from - target
      offset.current = target + (distance + (speed + 26 * distance) * t) * Math.exp(-26 * t)
      if (reduced || Math.abs(offset.current - target) < .5 || t > .5) {
        offset.current = 0
        if (dismiss) {
          // Radix may leave a closing sheet mounted while the route changes.
          sheet.style.animation = 'none'
          sheet.style.translate = reduced ? '' : '0 100%'
          onDismiss()
        } else sheet.style.translate = ''
        return
      }
      sheet.style.translate = '0 ' + offset.current + 'px'
      frame.current = requestAnimationFrame(settle)
    }
    settle(started)
  }

  return <div className="vl-sheet-handle" aria-hidden="true" onPointerDown={start}
    onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} />
}

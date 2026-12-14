import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { filmFor } from './films'
import './welcome.css'

interface Props {
  suspended?: boolean
  en: boolean
  film: NonNullable<ReturnType<typeof filmFor>>
  onFinish: (seen: boolean, focused: boolean) => void
}

export default function Welcome({suspended, en, film, onFinish}: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const closing = useRef(false)
  const [paused, setPaused] = useState(false)
  const [playing, setPlaying] = useState(false)

  const finish = useCallback((seen: boolean) => {
    if (closing.current) return
    closing.current = true
    onFinish(seen, !!frame.current?.contains(document.activeElement))
  }, [onFinish])

  useLayoutEffect(() => {
    const media = video.current!
    media.defaultMuted = true
    media.muted = true
    media.playsInline = true
    let timer: number
    let active = true
    const clear = () => window.clearTimeout(timer)
    function waitForFrame() {
      clear()
      if (!paused && !suspended && !document.hidden) timer = window.setTimeout(() => finish(false), 2500)
    }
    function sync() {
      clear()
      if (paused || suspended || document.hidden || closing.current) return media.pause()
      waitForFrame()
      media.play().catch(() => {
        if (active && !document.hidden) finish(false)
      })
    }
    document.addEventListener('visibilitychange', sync)
    media.addEventListener('playing', clear)
    media.addEventListener('waiting', waitForFrame)
    sync()
    return () => {
      active = false
      clear()
      document.removeEventListener('visibilitychange', sync)
      media.removeEventListener('playing', clear)
      media.removeEventListener('waiting', waitForFrame)
      media.pause()
    }
  }, [paused, suspended, finish])

  const label = paused ? (en ? 'Resume' : 'Phát tiếp') : (en ? 'Pause' : 'Tạm dừng')
  return <div ref={frame} className="wl-film" data-playing={playing}>
    <video ref={video} src={film.src} poster={film.poster} muted playsInline preload="auto"
      aria-hidden="true" disablePictureInPicture onPlaying={() => setPlaying(true)}
      onTimeUpdate={({currentTarget}) => {
        if (bar.current && currentTarget.duration) bar.current.style.transform = 'scaleX(' + currentTarget.currentTime / currentTarget.duration + ')'
      }}
      onEnded={() => finish(true)} onError={() => finish(false)} />
    <div className="wl-controls">
      <button aria-label={label} onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={17} fill="currentColor" /> : <Pause size={17} fill="currentColor" />}
      </button>
      <button onClick={() => finish(true)}>{en ? 'Skip' : 'Bỏ qua'}</button>
    </div>
    <div className="wl-track" aria-hidden="true"><span ref={bar} /></div>
  </div>
}

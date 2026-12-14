import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { catalog } from '@/shared/lib/catalog'
import './hero-motion.css'

type NetworkPreferences = EventTarget & {saveData?: boolean}

function MotionPlayer({visible}: {visible: boolean}) {
  const video = useRef<HTMLVideoElement>(null)
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const media = video.current
    if (!media || failed) return
    if (!visible || paused) {
      if (media.hasAttribute('src')) media.pause()
      return
    }

    // Attaching the source here keeps offscreen and data-saving visits free of video requests.
    if (!media.hasAttribute('src')) media.src = '/media/tu-hien-loop.mp4'
    let current = true
    media.play().catch(() => { if (current) setPaused(true) })
    return () => { current = false }
  }, [visible, paused, failed])

  if (failed) return null
  const label = paused ? 'Phát ảnh động' : 'Tạm dừng ảnh động'
  return <>
    <video ref={video} className={'vl-cover-motion' + (ready ? ' is-ready' : '')}
      style={{objectPosition: catalog.heroImage?.focus}}
      aria-hidden="true" muted playsInline loop preload="none" disablePictureInPicture
      onPlaying={() => setReady(true)} onError={() => setFailed(true)} />
    {visible && (ready || paused) && <button type="button" className="vl-motion-toggle"
      aria-label={label} title={label} onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
    </button>}
  </>
}

export default function HeroMotion() {
  const sensor = useRef<HTMLSpanElement>(null)
  const [permitted, setPermitted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!sensor.current || !window.matchMedia || !window.IntersectionObserver) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const network = (navigator as Navigator & {connection?: NetworkPreferences}).connection
    let inView = false
    function update() {
      setPermitted(!motion.matches && !network?.saveData)
      setVisible(inView && !document.hidden)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    observer.observe(sensor.current)
    update()
    motion.addEventListener('change', update)
    network?.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', update)
      network?.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return <>
    <span ref={sensor} aria-hidden="true" className="vl-motion-sensor" />
    {permitted && <MotionPlayer visible={visible} />}
  </>
}

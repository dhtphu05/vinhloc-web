import { AbsoluteFill, Composition, Img, registerRoot, staticFile, useCurrentFrame } from 'remotion'
import { Halls } from './Halls'

const length = 180
const ease = (time: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, time)))) / 2

function Arrival() {
  const t = useCurrentFrame() / (length - 1)
  const pan = ease(t * .83 + .13)
  return <AbsoluteFill>
    <Img src={staticFile('atlas-cua-bien-tu-hien.webp')} style={{
      position: 'absolute', height: '100%', left: '50%',
      transform: `translateX(${-32 - 10 * pan}%) scale(${1.14 - .16 * pan})`,
      transformOrigin: '36% 54%',
    }}/>
    <Img src={staticFile('tu-hien-hero.webp')} style={{
      position: 'absolute', height: '100%', left: '50%', opacity: ease((t - .37) / .23),
      transform: `translateX(${-30 - 10 * pan}%) scale(${1.21 - .2 * pan})`,
      transformOrigin: '40% 55%',
    }}/>
  </AbsoluteFill>
}

function Sea() {
  const t = useCurrentFrame() / (length - 1)
  const pan = ease(t * .87 + .11)
  return <AbsoluteFill>
    <Img src={staticFile('ham-rong-card.webp')} style={{
      position: 'absolute', height: '100%', left: '50%',
      transform: `translate(${-44 - 9 * pan}%, ${-3 * Math.sin(t * Math.PI)}%) rotate(3.3deg) scale(${1.27 - .2 * pan})`,
      transformOrigin: '50% 38%',
    }}/>
    <svg viewBox="0 0 720 1280" style={{ position:'absolute', width:'100%' }}>
      {[0, 1, 2].map(i => {
        const x = 196 + 62 * i + 214 * t
        const y = 126 + 16 * Math.sin(5 * t + i) + (i === 1 ? -20 : i * 9)
        const wing = 6 * Math.sin(24 * t + i * 3) - 4
        return <path key={i} transform={`translate(${x} ${y}) scale(${1 - i * .15})`}
          fill="#182e3e" opacity=".72" d={`M-14 ${wing} Q-3 -3 0 0 Q4 -4 13 ${wing} Q4 -1 0 3 Q-5 -1 -14 ${wing}`}/>
      })}
    </svg>
  </AbsoluteFill>
}

function DiemTruong() {
  const t = useCurrentFrame() / (length - 1)
  return <Halls t={t} pan={ease(t * .85 + .12)}/>
}

function Films() {
  return Object.entries({ p01: Arrival, p02: Sea, p05: DiemTruong }).map(([id, component]) =>
    <Composition key={id} id={id} component={component} width={720} height={1280} fps={30} durationInFrames={length}/>
  )
}

registerRoot(Films)

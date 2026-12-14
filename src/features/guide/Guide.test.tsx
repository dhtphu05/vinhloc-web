import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { statSync } from 'node:fs'
import { catalog, getStories } from '@/shared/lib/catalog'
import { GuideProvider, GuideButton, GuidePlayer } from './Guide'
import copy from '../../../data/demo/narrations.json'
import meta from '../../../data/demo/audio-meta.json'

afterEach(()=>vi.restoreAllMocks())

it('pairs two full recordings and transcripts with the lead story at every QR stop',()=>{
  const ids = catalog.places.filter(p=>p.qrEnabled).map(p=>p.id).sort()
  expect(Object.keys(copy).sort()).toEqual(ids)
  expect(Object.keys(meta)).toHaveLength(30)
  for (const [id,script] of Object.entries(copy)) {
    expect(script.storyId).toBe(getStories(id)[0].id)
    for (const lang of ['vi','en'] as const) {
      expect(script[lang].length).toBeGreaterThan(300)
      const key = id.toLowerCase()+'-'+lang
      const {seconds,bars} = meta[key as keyof typeof meta]
      expect(seconds).toBeGreaterThanOrEqual(35)
      expect(seconds).toBeLessThanOrEqual(60)
      expect(bars).toHaveLength(48)
      expect(statSync('src/features/guide/audio/'+key+'.mp3').size).toBeGreaterThan(200000)
    }
  }
})

it('plays on demand, shares one track, seeks, changes language and keeps the text on failure',async ()=>{
  const play = vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue()
  const pause = vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
  const {container,unmount} = render(<GuideProvider placeId="P01" en={false}>
    <GuideButton/><GuidePlayer/>
  </GuideProvider>)
  const audio = container.querySelector('audio')!
  expect(audio).not.toHaveAttribute('src')
  const click = (name:string)=>fireEvent.click(screen.getAllByRole('button',{name})[0])
  click('Nghe thuyết minh')
  expect(play).toHaveBeenCalledOnce()
  expect(audio.src).toContain('p01-vi')
  Object.defineProperty(audio,'readyState',{value:4})
  Object.defineProperty(audio,'paused',{value:false})
  fireEvent.playing(audio)
  click('Tiến 10 giây')
  expect(audio.currentTime).toBe(10)
  click('Lùi 10 giây')
  expect(audio.currentTime).toBe(0)
  fireEvent.change(screen.getByRole('slider'),{target:{value:'15'}})
  expect(audio.currentTime).toBe(15)
  click('Tốc độ 1×')
  expect(audio.playbackRate).toBe(1.25)
  click('EN · English audio')
  expect(pause).toHaveBeenCalled()
  const english = container.querySelector('audio')!
  expect(english).not.toHaveAttribute('src')
  play.mockRejectedValueOnce(new Error())
  click('Nghe thuyết minh')
  expect(english.src).toContain('p01-en')
  expect(await screen.findByText(/Chọn Bản chữ/)).toHaveAttribute('role','status')
  click('Bản chữ')
  expect(screen.getByText(copy.P01.en)).toBeVisible()
  unmount()
})

it('applies a seek before loading, pauses, retries and resets on completion',()=>{
  const play = vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
  const view = (en:boolean)=><GuideProvider placeId="P01" en={en}><GuidePlayer/></GuideProvider>
  const {container,rerender,unmount} = render(view(false))
  const audio = container.querySelector('audio')!
  const click = (name:string)=>fireEvent.click(screen.getByRole('button',{name}))
  click('Tiến 10 giây')
  click('Nghe thuyết minh')
  fireEvent.loadedMetadata(audio)
  expect(audio.currentTime).toBe(10)
  fireEvent.playing(audio)
  click('Tạm dừng thuyết minh')
  fireEvent.pause(audio)
  click('Nghe thuyết minh')
  fireEvent.error(audio)
  click('Thử nghe lại')
  expect(play).toHaveBeenCalledTimes(3)
  fireEvent.ended(audio)
  expect(screen.getByRole('slider')).toHaveValue('0')
  rerender(view(true))
  expect(screen.getByRole('button',{name:'EN · English audio'})).toHaveAttribute('aria-pressed','true')
  expect(container.querySelector('audio')).not.toHaveAttribute('src')
  unmount()
})

it('keeps playback controls in sync when the interface catches up to the selected voice',()=>{
  vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue()
  const view = (en:boolean)=><GuideProvider placeId="P01" en={en}><GuidePlayer/></GuideProvider>
  const {container,rerender} = render(view(false))
  fireEvent.click(screen.getByRole('button',{name:'EN · English audio'}))
  fireEvent.click(screen.getByRole('button',{name:'Nghe thuyết minh'}))
  const english = container.querySelector('audio')!
  fireEvent.playing(english)
  fireEvent.timeUpdate(english,{target:{currentTime:9}})
  rerender(view(true))
  expect(container.querySelector('audio')).toBe(english)
  expect(screen.getByRole('slider')).toHaveValue('9')
  expect(screen.getByRole('button',{name:'Pause narration'})).toBeVisible()
})

import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {MemoryRouter, Route, Routes} from 'react-router-dom'
import {beforeEach, afterEach, it, expect, vi} from 'vitest'
import CheckInPage from '@/pages/CheckInPage'
import {resetDemo} from './demoMemory'
import {journeyKey} from '@/shared/lib/experience'
import {journeyStore} from './useJourney'
import {catalog} from '@/shared/lib/catalog'
import {filmFor} from '@/features/welcome/films'
import {fieldPrompt} from './fieldPrompt'

const post = vi.fn()
const preview = vi.fn()
function open() {
  return render(<MemoryRouter initialEntries={['/q/cua-bien-tu-hien']}><Routes>
    <Route path="/q/:slug" element={<CheckInPage />} />
  </Routes></MemoryRouter>)
}
beforeEach(async()=>{
  await resetDemo()
  post.mockReset()
  preview.mockReset().mockResolvedValue(Response.json({number:126}))
  vi.stubGlobal('fetch',(url:string,options?:RequestInit)=>options?.method==='POST'?post(url,options):preview(url,options))
  vi.stubGlobal('matchMedia',()=>({matches:true}))
})
afterEach(()=>vi.unstubAllGlobals())

it('gives each QR its own observation and a playable clip',()=>{
  const stops=catalog.places.filter(p=>p.qrEnabled)
  expect(stops).toHaveLength(15)
  for(const p of stops){
    expect(filmFor(p.id)?.src).toMatch(/\.mp4$/)
    expect(fieldPrompt(p.id,false)).toBeTruthy()
    expect(fieldPrompt(p.id,true)).toBeTruthy()
  }
})

it('keeps the shared ordinal separate from a personal stamp through reload',async()=>{
  post.mockResolvedValue(Response.json({number:127}))
  const view=open()
  expect(await screen.findByText('#126')).toBeVisible()
  expect(screen.getByText('Lượt check-in tiếp theo')).toBeVisible()
  expect(preview.mock.calls[0][0]).toBe('/api/demo-stamps/next?placeId=P01')
  expect(journeyStore.read().stamps).toEqual([])
  expect(post).not.toHaveBeenCalled()
  expect(screen.getByText(/Tìm.*thuyền/i)).toBeVisible()
  fireEvent.click(screen.getByRole('button',{name:'Để lại dấu chân'}))
  await screen.findByText('127')
  expect(screen.queryByText('#126')).toBeNull()
  expect(screen.getByText('Bạn là người thứ')).toBeVisible()
  expect(screen.getByText('check-in tại')).toBeVisible()
  expect(screen.getByRole('heading',{level:1})).toHaveTextContent('Cửa biển Tư Hiền')
  expect(screen.getByText('Dấu #01')).toBeVisible()
  const [url,opts]=post.mock.calls[0]
  expect(url).toBe('/api/demo-stamps')
  expect(JSON.parse(opts.body)).toEqual({placeId:'P01',requestId:expect.stringMatching(/^[a-f0-9-]{36}$/)})
  view.unmount()
  open()
  expect(screen.getByText('127')).toBeVisible()
  expect(post).toHaveBeenCalledTimes(1)
  expect(preview).toHaveBeenCalledOnce()
})

it('allows retry after network failure with the same request ID and no duplicate stamp',async()=>{
  post.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(Response.json({number:9}))
  open()
  fireEvent.click(screen.getByRole('button',{name:'Để lại dấu chân'}))
  fireEvent.click(await screen.findByRole('button',{name:'Thử lại'}))
  await screen.findByText('9')
  expect(post.mock.calls[1][1].body).toEqual(post.mock.calls[0][1].body)
  expect(journeyStore.read().stamps).toHaveLength(1)
})

it('does not add old stamps without asking, or restore a stamp cleared while waiting',async()=>{
  localStorage.setItem(journeyKey,JSON.stringify({schemaVersion:1,stamps:[{placeId:'P01',createdAt:new Date().toISOString(),number:4}]}))
  let done!:(response:Response)=>void
  post.mockImplementation(()=>new Promise(resolve=>{done=resolve}))
  const ui=open()
  expect(post).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button',{name:'Nhận số tại điểm'}))
  await waitFor(()=>expect(post).toHaveBeenCalledOnce())
  ui.unmount()
  await resetDemo()
  done(Response.json({number:5}))
  expect(journeyStore.read().stamps).toHaveLength(0)
})

it('explains when only the personal stamp is available and accepts a number from a second tab',async()=>{
  post.mockResolvedValue(new Response(null,{status:404}))
  open()
  fireEvent.click(screen.getByRole('button',{name:'Để lại dấu chân'}))
  expect(await screen.findByText('Bản này chỉ lưu dấu cá nhân.')).toBeVisible()
  const stamp=journeyStore.read().stamps[0]
  await journeyStore.updatePointNumber(stamp,19)
  expect(await screen.findByText('19')).toBeVisible()
  expect(screen.queryByText('Bản này chỉ lưu dấu cá nhân.')).toBeNull()
})

it('lets a visitor explore the whole stop before deciding to collect a stamp',async()=>{
  post.mockResolvedValue(Response.json({number:128}))
  open()
  const explore=()=>screen.getByRole('button',{name:'Khám phá ngay'})
  fireEvent.click(explore())
  expect(screen.getByRole('region',{name:'Chuyện tại điểm'})).toBeVisible()
  expect(screen.getByRole('region',{name:'Món ngon trong vùng'})).toBeVisible()
  expect(screen.getByRole('link',{name:'Xem Biển Hàm Rồng'})).toBeVisible()
  expect(screen.queryByText('Dấu #01')).toBeNull()
  fireEvent.click(screen.getAllByRole('button',{name:'Về màn chào'})[0])
  await waitFor(()=>expect(explore()).toHaveFocus())
  expect(journeyStore.read().stamps).toEqual([])
  expect(post).not.toHaveBeenCalled()
  fireEvent.click(explore())
  fireEvent.click(screen.getByRole('button',{name:'Để lại dấu chân'}))
  expect(await screen.findByText('128')).toBeVisible()
  expect(screen.getByText('Dấu #01')).toBeVisible()
  expect(post).toHaveBeenCalledOnce()
})

it('distinguishes this QR from nearby choices and opens the guide from the last chapter',async()=>{
  open()
  fireEvent.click(screen.getByRole('button',{name:'Khám phá ngay'}))
  const end = screen.getByRole('region',{name:'Khám phá tiếp'})
  expect(end).toHaveTextContent('Tại Cửa biển Tư Hiền')
  fireEvent.click(screen.getByRole('button',{name:/Điểm khác ở Vinh Lộc/}))
  expect(await screen.findByRole('dialog',{name:'Vinh Lộc'})).toBeVisible()
  expect(screen.getByRole('link',{name:/Nhà hàng/})).toBeVisible()
  expect(post).not.toHaveBeenCalled()
})

it('marks only visible chapters for animation and keeps chapter controls usable with reduced motion',()=>{
  const disconnect = vi.fn()
  vi.stubGlobal('IntersectionObserver',class {
    constructor(private callback:IntersectionObserverCallback){}
    observe(target:Element){
      this.callback([{target,isIntersecting:target.classList.contains('reel-story')} as IntersectionObserverEntry],this as unknown as IntersectionObserver)
    }
    disconnect = disconnect
  })
  const view=open()
  fireEvent.click(screen.getByRole('button',{name:'Khám phá ngay'}))
  const story=screen.getByRole('region',{name:'Chuyện tại điểm'})
  const album=screen.getByRole('region',{name:'Kỷ niệm'})
  const reel=story.parentElement!
  const scrollTo=vi.fn()
  reel.scrollTo=scrollTo
  expect(story).toHaveAttribute('data-active')
  expect(album).not.toHaveAttribute('data-active')
  fireEvent.click(screen.getByRole('button',{name:'Xem kỷ niệm'}))
  expect(scrollTo).toHaveBeenCalledWith({top:0,behavior:'instant'})
  expect(album).toHaveFocus()
  fireEvent.scroll(reel)
  fireEvent.click(screen.getByRole('button',{name:'Khám phá món ngon'}))
  fireEvent.click(screen.getByRole('button',{name:'Món tiếp theo'}))
  expect(screen.getByRole('heading',{name:'Ốc chiều'})).toBeVisible()
  fireEvent.click(screen.getByRole('button',{name:'Đi đâu tiếp?'}))
  expect(screen.getByRole('region',{name:'Khám phá tiếp'})).toHaveFocus()
  view.unmount()
  expect(disconnect).toHaveBeenCalled()
})

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { getPlaceById } from '@/shared/lib/catalog'
import Memories from './Memories'
import { memoryPosts } from './posts'

const place = getPlaceById('P01')!
const posts = memoryPosts.filter(post => post.placeId === place.id)

function mount(en = false, initialIndex = 0, onCreate?: (button:HTMLButtonElement)=>void) {
  const router = createMemoryRouter([{path:'/stop', element:
    <Memories place={place} en={en} initialIndex={initialIndex} variant={en?'place':'reel'} onCreate={onCreate} />,
  }], {initialEntries:['/stop?lang=vi#story']})
  render(<RouterProvider router={router} />)
  return router
}

it('hiện mẫu ở đúng điểm, đổi thẻ hai chiều và trả nút tạo ảnh cho trình chỉnh sửa', () => {
  const create = vi.fn()
  mount(false, 1, create)
  expect(screen.getByRole('heading',{name:'Những người từng ghé'})).toBeVisible()
  expect(screen.getByRole('button',{name:'Mở kỷ niệm của '+posts[1].name})).toBeVisible()
  fireEvent.click(screen.getByRole('button',{name:'Kỷ niệm tiếp theo'}))
  expect(screen.getByRole('button',{name:'Mở kỷ niệm của '+posts[2].name})).toHaveAccessibleDescription(expect.stringContaining(posts[2].vi))
  expect(screen.queryByRole('link')).toBeNull()
  fireEvent.click(screen.getByRole('button',{name:'Kỷ niệm trước'}))
  const button = screen.getByRole('button',{name:'Tạo kỷ niệm của bạn'})
  fireEvent.click(button)
  expect(create).toHaveBeenCalledWith(button)
  expect(button.closest('[data-memory]')).toHaveAttribute('data-memory','1')
})

it('mở toàn màn hình, chuyển bằng phím, quay lại đúng thẻ bằng nút Back', async () => {
  const router = mount()
  fireEvent.click(screen.getByRole('button',{name:/Mở kỷ niệm/}))
  const viewer = await screen.findByRole('dialog')
  expect(within(viewer).getByText('Kỷ niệm mẫu')).toBeVisible()
  expect(router.state.location).toMatchObject({pathname:'/stop',search:'?lang=vi',hash:'#story'})
  fireEvent.keyDown(viewer,{key:'ArrowRight'})
  expect(within(viewer).getByRole('link')).toHaveAttribute('href', posts[1].image && posts[1].credit)
  await act(() => router.navigate(-1))
  await waitFor(() => expect(screen.getByRole('button',{name:'Mở kỷ niệm của '+posts[1].name})).toHaveFocus())
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('dùng lại trình xem cho trang điểm bằng tiếng Anh và theo dõi thao tác cuộn ngang', async () => {
  mount(true,-1)
  const strip = screen.getByRole('button',{name:/Open memory/}).closest('.mem-strip')!
  Object.defineProperty(strip,'clientWidth',{value:350})
  fireEvent.scroll(strip,{target:{scrollLeft:666}})
  const trigger = screen.getByRole('button',{name:/Open memory/})
  expect(trigger).toHaveAccessibleDescription(expect.stringContaining(posts[2].en))
  fireEvent.click(trigger)
  const viewer = await screen.findByRole('dialog')
  fireEvent.keyDown(viewer,{key:'ArrowLeft'})
  expect(within(viewer).getByRole('img')).toHaveAccessibleName(posts[1].image && posts[1].altEn)
  fireEvent.click(within(viewer).getByRole('button',{name:'Close memory'}))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

it('mở bảng kỷ niệm mẫu, đọc một thẻ ở cuối rồi trở về đúng ảnh đã chọn',async ()=>{
  const router = mount()
  const all = screen.getByRole('button',{name:/36 người chia sẻ.*Xem tất cả/})
  fireEvent.click(all)
  const board = await screen.findByRole('dialog')
  expect(within(board).getByText('Kỷ niệm mẫu')).toBeVisible()
  const cards = within(board).getAllByRole('listitem')
  expect(cards).toHaveLength(36)
  const last = within(cards[35]).getByRole('button')
  expect(last).toHaveTextContent(posts[35].name)
  fireEvent.click(last)
  await waitFor(()=>expect(router.state.location.state.memoryViewer).toBe(place.id))
  expect(screen.getByRole('dialog')).toHaveTextContent(posts[35].vi)
  await act(()=>router.navigate(-1))
  await waitFor(()=>expect(last).toHaveFocus())
  await act(()=>router.navigate(-1))
  await waitFor(()=>expect(all).toHaveFocus())
  expect(all.closest('[data-memory]')).toHaveAttribute('data-memory','35')
  fireEvent.click(screen.getByRole('button',{name:'Kỷ niệm tiếp theo'}))
  expect(all.closest('[data-memory]')).toHaveAttribute('data-memory','0')
})

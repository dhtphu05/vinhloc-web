import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './routes'
import { catalog } from '@/shared/lib/catalog'

const tourPath = '/tuyen/' + catalog.route.slug
beforeEach(() => { vi.spyOn(window, 'scrollTo').mockImplementation(() => {}) })
afterEach(() => vi.restoreAllMocks())

describe('Điều hướng ứng dụng', () => {
  it.each([
    ['/', 'Dấu chân Vinh Lộc'],
    [tourPath, 'Tư Hiền, nơi đầm gặp biển'],
    ['/tuyen/tuyen-khong-ton-tai', 'Không tìm thấy trang này.'],
    ['/hanh-trinh','Hành trình của tôi'],
    ['/q/cua-bien-tu-hien','Cửa biển Tư Hiền'],
    ['/diem/cua-bien-tu-hien','Cửa biển Tư Hiền'],
    ['/gioi-thieu', 'Dấu chân Vinh Lộc']
  ])('mở trực tiếp %s',async (path,title) => {
    const router = createMemoryRouter(AppRoutes,{initialEntries:[path]})
    render(<RouterProvider router={router}/>)
    expect(await screen.findByRole('heading',{level:1,name:title})).toBeVisible()
  })
  it.each([
    [tourPath, 'Tư Hiền, nơi đầm gặp biển'],
    ['/demo-qr', 'Bắt đầu từ mã QR'],
    ['/hanh-trinh', 'Hành trình của tôi'],
  ])('mở %s từ nội dung của trang chủ', async (path, title) => {
    const router = createMemoryRouter(AppRoutes, {initialEntries:['/']})
    render(<RouterProvider router={router} />)
    const main = within(screen.getByRole('main'))
    const link = main.getAllByRole('link').find(item => item.getAttribute('href') === path)
    expect(link).toHaveAccessibleName(/.+/)
    fireEvent.click(link!)
    expect(await screen.findByRole('heading', {level:1, name:title})).toBeVisible()
    expect(router.state.location.pathname).toBe(path)
  })

  it('trở về landing sau khi nhận dấu và thấy số dấu đã lưu', async () => {
    const router = createMemoryRouter(AppRoutes, {initialEntries:['/q/cua-bien-tu-hien']})
    render(<RouterProvider router={router} />)
    fireEvent.click(await screen.findByRole('button', {name:'Để lại dấu chân'}))
    await screen.findByText('Dấu #01', {exact:true})
    const home = within(screen.getByRole('banner')).getByRole('link', {name:'Dấu chân Vinh Lộc'})
    fireEvent.click(home)
    expect(await screen.findByRole('heading', {level:1, name:'Dấu chân Vinh Lộc'})).toBeVisible()
    expect(router.state.location.pathname).toBe('/')
    expect(within(screen.getByRole('main')).getByRole('link', {name:/Hành trình của tôi.*1 dấu đã lưu/})).toHaveAttribute('href', '/hanh-trinh')
  })
})

it('giữ điều hướng khi một vùng nội dung tải lỗi',async () => {
  const frame = AppRoutes[0]
  const content = frame.children![0]
  const routes = [{element:frame.element, children:[{errorElement:content.errorElement, children:[{
    path:'tai-lai', loader:() => {throw new Response(null,{status:503})}, element:<p />
  }]}]}]
  const router = createMemoryRouter(routes,{initialEntries:['/tai-lai']})
  render(<RouterProvider router={router}/>)
  expect(await screen.findByRole('heading',{name:'Nội dung chưa tải được'})).toBeVisible()
  expect(screen.getByRole('button',{name:'Thử lại'})).toBeVisible()
  expect(screen.getByRole('link',{name:'Về trang chủ'})).toHaveAttribute('href','/')
  expect(screen.getByRole('banner')).toBeVisible()
})

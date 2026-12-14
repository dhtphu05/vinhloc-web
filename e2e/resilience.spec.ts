import { expect } from '@playwright/test'
import { test } from './fixtures'

test('QR tắt hoặc sai slug vẫn có đường tiếp tục', async ({page, activate}) => {
  await page.goto('/q/cau-tu-hien')
  await expect(page.getByText('Điểm này chưa mở nhận dấu.')).toBeVisible()
  await expect(page.getByRole('button',{name:'Để lại dấu chân'})).toHaveCount(0)
  await page.goto('/q/khong-co-diem')
  await activate(page.getByRole('link',{name:'Về bản đồ'}))
  await expect(page).toHaveURL(/\/ban-do$/)
})
test('Hỏng storage giữ nguyên dữ liệu và vẫn đọc được địa điểm', async ({page, activate}) => {
  const key = 'dau-chan-vinh-loc:demo:journey:v1'
  await page.addInitScript(key => localStorage.setItem(key,'{"schemaVersion":99,"stamps":[]}'),key)
  await page.goto('/q/cua-bien-tu-hien')
  await expect(page.getByRole('button',{name:'Để lại dấu chân'})).toHaveCount(0)
  await activate(page.getByRole('link',{name:'Xem địa điểm'}))
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).schemaVersion,key)).toBe(99)
})
test('Chặn lưu và ảnh lỗi vẫn nhận được dấu trong phiên', async ({page, activate}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {throw new DOMException('Storage denied','SecurityError')}
  })
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.route('**/images/*.webp',route => route.abort())
  await page.goto('/q/cua-bien-tu-hien')
  await activate(page.getByRole('button',{name:'Để lại dấu chân'}))
  await expect(page.getByText('Dấu này chỉ giữ trong lần mở này.')).toBeVisible()
  await expect(page.getByRole('button',{name:'Thêm ảnh của bạn'})).toBeVisible()
})
test('Bàn phím mở menu mobile, Escape trả focus', async ({page}) => {
  await page.setViewportSize({width:390,height:844})
  await page.goto('/')
  const menu = page.getByRole('button',{name:'Mở menu'})
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
})

test('Bố cục đọc và thao tác khi phóng to chữ và giao diện 200%', async ({page}) => {
  await page.setViewportSize({width:1280,height:900})
  for (const path of ['/','/tuyen/tu-hien-ham-rong-diem-truong','/ban-do','/diem/cua-bien-tu-hien','/q/cua-bien-tu-hien','/hanh-trinh']) {
    await page.goto(path)
    await page.evaluate(() => {document.documentElement.style.zoom='200%'})
    await expect(page.getByRole('heading',{level:1})).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  }
})

test('Ảnh bìa lỗi, nút thử lại nằm dưới tiêu đề và có thể khôi phục ảnh', async ({page, activate}) => {
  await page.setViewportSize({width:360,height:800})
  const unavailable = '**/images/tu-hien-hero*.webp'
  await page.route(unavailable, route => route.abort())
  await page.goto('/tuyen/tu-hien-ham-rong-diem-truong')
  const retry = page.getByRole('button',{name:'Thử lại ảnh'})
  await expect(retry).toBeInViewport()
  const title = await page.getByRole('heading',{level:1}).boundingBox()
  const action = await retry.boundingBox()
  expect(action!.y).toBeGreaterThan(title!.y + title!.height)
  await page.unroute(unavailable)
  await activate(retry)
  await expect(page.locator('.vl-cover img')).toBeVisible()
  await expect(retry).toHaveCount(0)
})

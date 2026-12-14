import { expect, type Page } from '@playwright/test'
import { test } from './fixtures'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { readFile, writeFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'

const origin = process.env.QR_E2E_ORIGIN || 'https://vinhloc.example'
const capture = process.env.CAPTURE_SCREENS === '1' && !!process.env.QR_E2E_ORIGIN

async function scan(page: Page, name: string, slug: string) {
  const image = page.getByRole('img', { name: 'Mã QR tới ' + name })
  await expect(image).toBeVisible()
  const data = Buffer.from((await image.getAttribute('src'))!.split(',')[1], 'base64')
  const png = PNG.sync.read(data)
  const code = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
  expect(code?.data).toBe(origin + '/q/' + slug)
  if (capture && slug === 'cua-bien-tu-hien') {
    const project = test.info().project.name
    await page.screenshot({path:'docs/kiem-thu/bo-qr-' + project + '.png', animations:'disabled'})
    if (project === 'desktop') await writeFile('docs/kiem-thu/ma-qr-tu-hien.png', data)
  }
  await page.goto(code!.data)
  const intro = page.locator('.ck-photo-mat')
  await expect(intro).toBeVisible()
  if (capture) {
    await expect.poll(() => intro.locator('video').evaluate(el => (el as HTMLVideoElement).currentTime)).toBeGreaterThan(slug === 'cua-bien-tu-hien' ? 3.75 : 2.6)
    await page.screenshot({path:'docs/kiem-thu/chao-' + slug + '-' + test.info().project.name + '.png'})
  }
  await intro.getByRole('button',{name:'Bỏ qua',exact:true}).click()
}

test('Giải mã lần lượt ba PNG, lưu Story và đi hết tuyến', async ({page, context, baseURL, activate}) => {
  test.setTimeout(75_000)
  // A reserved hostname keeps the scan portable in CI without requiring LAN access.
  if (!process.env.QR_E2E_ORIGIN) {
    await context.route(origin + '/**', async route => {
      const url = new URL(route.request().url())
      const response = await route.fetch({url:baseURL + url.pathname + url.search})
      await route.fulfill({response})
    })
  }
  await page.goto(origin)
  await activate(page.getByRole('link', {name:'Mở bộ mã QR'}))
  await expect(page.getByRole('heading', {name:'Bắt đầu từ mã QR'})).toBeVisible()
  const audit = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
  expect(audit.violations.map(v => v.id)).toEqual([])
  await scan(page, 'Cửa biển Tư Hiền', 'cua-bien-tu-hien')
  await activate(page.getByRole('button', {name:'Để lại dấu chân'}))
  await expect(page.getByText('Dấu #01', {exact:true})).toBeVisible()
  await page.reload()
  await expect(page.getByText('Dấu #01', {exact:true})).toBeVisible()
  await activate(page.getByRole('button', {name:'Thêm ảnh của bạn'}))
  const dialog = page.getByRole('dialog')
  await activate(dialog.getByRole('button', {name:'Dùng ảnh mẫu Cầu Tư Hiền'}))
  await dialog.getByLabel(/Lời nhắn/).fill('Có hẹn ở cửa Tư Hiền')
  const [download] = await Promise.all([
    page.waitForEvent('download'), activate(dialog.getByRole('link', {name:'Lưu ảnh'})),
  ])
  expect(download.suggestedFilename()).toBe('dau-chan-tu-hien-01.jpg')
  const output = await readFile((await download.path())!)
  expect(output.subarray(0,3).toString('hex')).toBe('ffd8ff')
  await page.goBack()
  await activate(page.getByRole('link', {name:'Tìm đặc sản',exact:true}))
  await activate(page.getByRole('link', {name:/^Tôm chua/}).first())
  await expect(dialog.getByRole('heading', {name:'Tôm chua'})).toBeVisible()
  await expect(dialog.getByRole('link').first()).toBeVisible()
  if (capture) {
    await dialog.locator('img').evaluate((image: HTMLImageElement) => image.decode())
    await page.screenshot({path:'docs/kiem-thu/tom-chua-' + test.info().project.name + '.png', animations:'disabled'})
  }
  await activate(dialog.getByRole('button', {name:'Đóng chi tiết'}))
  await activate(page.getByRole('link', {name:'Hành trình của tôi', exact:true}))
  const stops = [
    ['Biển Hàm Rồng', 'bien-ham-rong', 'Dấu #02'],
    ['Đình làng Diêm Trường', 'dinh-diem-truong', 'Dấu #03'],
  ]
  for (const [name, slug, stamp] of stops) {
    await activate(page.getByRole('link', {name:'Mở QR của ' + name}))
    await scan(page, name, slug)
    await activate(page.getByRole('button', {name:'Để lại dấu chân'}))
    await expect(page.getByText(stamp, {exact:true})).toBeVisible()
    if (slug === 'bien-ham-rong') {
      await expect(page.getByRole('link',{name:'Xem Đình làng Diêm Trường'})).toHaveAttribute('href','/diem/dinh-diem-truong')
      await activate(page.getByRole('link', {name:'Hành trình của tôi', exact:true}))
    }
  }
  await activate(page.getByRole('link', {name:'Xem trọn hành trình'}))
  await expect(page.getByText('3/3 điểm', {exact:true})).toBeVisible()
  if (test.info().project.name === 'mobile') {
    const tabY = (await page.locator('.vl-tabs').boundingBox())!.y
    const reset = (await page.getByRole('button',{name:'Làm lại demo'}).boundingBox())!
    expect(reset.y + reset.height).toBeLessThanOrEqual(tabY)
  }
  if (capture) {
    await page.locator('.ck-cover-photo').evaluate(async el => {
      const image = new Image()
      image.src = getComputedStyle(el).backgroundImage.slice(5,-2)
      await image.decode()
    })
    await page.screenshot({path:'docs/kiem-thu/hoan-tat-' + test.info().project.name + '.png', animations:'disabled'})
  }
  await page.goto(origin + '/q/cua-bien-tu-hien')
  await activate(page.getByRole('button',{name:'Bỏ qua',exact:true}))
  await expect(page.getByText('Dấu #01', {exact:true})).toBeVisible()
  await expect(page.getByRole('button', {name:'Để lại dấu chân'})).toHaveCount(0)
  // Finish proxied photo requests before WebKit disposes their responses.
  if (!process.env.QR_E2E_ORIGIN) await context.unrouteAll({behavior:'wait'})
})

test('Mã thử trên máy trình chiếu mở đúng tuyến và ngôn ngữ trên máy khách', async ({page,context,baseURL})=>{
  const path = '/demo-qr?tuyen=cua-tu-hien-va-lang-bien-vinh-hien&lang=en'
  await page.goto(path)
  const image = page.getByRole('img',{name:'QR code for Cửa biển Tư Hiền'})
  await page.locator('.dq-ticket').waitFor()
  if (await page.getByRole('textbox').count()) {
    const originInput = page.getByRole('textbox')
    await originInput.fill('https://vinhloc.example')
    await originInput.press('Enter')
  }
  await expect(image).toBeVisible()
  const bytes = Buffer.from((await image.getAttribute('src'))!.split(',')[1],'base64')
  const decoded = PNG.sync.read(bytes)
  const code = jsQR(new Uint8ClampedArray(decoded.data),decoded.width,decoded.height)!
  const url = new URL(code.data)
  expect(url.pathname + url.search).toBe(path.replace('/demo-qr','/q/cua-bien-tu-hien'))
  await context.clearCookies()
  await page.evaluate(()=>localStorage.clear())
  await page.goto(baseURL+url.pathname+url.search)
  await expect(page.getByRole('button',{name:'Leave a footprint'})).toBeVisible()
  await expect(page.getByText('Stop 01 / 04')).toBeVisible()
})

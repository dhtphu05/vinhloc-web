import { expect, type Page } from '@playwright/test'
import { test } from './fixtures'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

async function capture(page:Page, name:string) {
  await page.evaluate(() => document.fonts.ready)
  if (process.env.CAPTURE_SCREENS === '1' && test.info().project.name === 'desktop') {
    await mkdir('docs/kiem-thu', {recursive:true})
    await page.screenshot({path:`docs/kiem-thu/${name}.png`,animations:'disabled'})
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
}

async function checkAccessibility(page:Page) {
  const result = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
  expect(result.violations.map(v => [v.id,...v.nodes.map(n => [n.target,n.failureSummary])])).toEqual([])
}

test('Chế độ tối, vùng chạm và cỡ chữ lớn trên điện thoại', async ({page, activate}) => {
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'})
  for (const [path,name] of [['/','home'],['/demo-qr','bo-qr'],['/hanh-trinh','hanh-trinh'],['/ban-do','ban-do'],['/diem/cua-bien-tu-hien','diem'],['/q/cua-bien-tu-hien','qr']]) {
    await page.goto(path)
    await expect(page.getByRole('heading',{level:1})).toBeVisible()
    await page.locator('img').first().evaluate((image:HTMLImageElement) => image.decode())
    if (name === 'home') await capture(page,'home-390-toi')
    await checkAccessibility(page)
    const tabs = page.getByRole('navigation',{name:'Lối tắt'})
    for (const link of await tabs.getByRole('link').all()) {
      const rect = await link.boundingBox()
      expect(Math.min(rect!.width,rect!.height)).toBeGreaterThanOrEqual(44)
    }
    await page.evaluate(() => {document.documentElement.style.fontSize='200%'})
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    if (name === 'home') {
      const heading = page.getByRole('heading',{level:1})
      const lines = await heading.evaluate(el => el.clientHeight / parseFloat(getComputedStyle(el).lineHeight))
      expect(lines).toBeLessThan(3)
    }
  }
  await page.setViewportSize({width:320,height:640})
  await activate(page.getByRole('button',{name:'Để lại dấu chân'}))
  // The receipt ignores a second tap at the same position for 300 ms.
  const addPhoto = page.getByRole('button',{name:'Thêm ảnh của bạn'})
  await addPhoto.scrollIntoViewIfNeeded()
  await page.waitForTimeout(310)
  await activate(addPhoto)
  const frame = page.getByRole('button',{name:'Chọn ảnh cho khung xem trước'})
  await expect(frame).toBeVisible()
  const gap = await frame.evaluate(el => el.querySelector('span')!.getBoundingClientRect().top - el.querySelector('svg')!.getBoundingClientRect().bottom)
  expect(gap).toBeGreaterThanOrEqual(0)
})

test('Landing, QR và Story ở các khung nghiệm thu', async ({page, activate}) => {
  test.setTimeout(60_000)
  for (const [w,h] of [[1440,900],[768,1024],[390,844],[320,640]]) {
    await page.setViewportSize({width:w,height:h})
    await page.goto('/')
    await page.locator('img').first().evaluate((image: HTMLImageElement) => image.decode())
    await expect(page.getByRole('link',{name:'Xem bản đồ',exact:true}).first()).toBeInViewport()
    await capture(page,'home-'+w)
    if (w === 1440 && process.env.CAPTURE_SCREENS === '1' && test.info().project.name === 'desktop') {
      await page.locator('img').evaluateAll(async images => {
        await Promise.all(images.map(async node => {
          const image = node as HTMLImageElement
          image.loading = 'eager'
          await image.decode()
        }))
      })
      await page.screenshot({path:'docs/kiem-thu/home-complet.png', fullPage:true, animations:'disabled'})
    }
    await checkAccessibility(page)
  }
  for (const [width,height] of [[360,800],[390,844]]) {
    await page.setViewportSize({width,height})
    await page.goto('/q/cua-bien-tu-hien')
    if (width === 360) await activate(page.getByRole('button',{name:'Bỏ qua',exact:true}))
    await expect(page.getByRole('button',{name:'Để lại dấu chân'})).toBeInViewport()
    await capture(page,'qr-'+width)
  }
  await activate(page.getByRole('button',{name:'Để lại dấu chân'}))
  await expect(page.getByRole('button',{name:'Khám phá câu chuyện'})).toBeInViewport()
  await capture(page,'qr-da-luu')
  await checkAccessibility(page)
  await activate(page.getByRole('button',{name:'Thêm ảnh của bạn'}))
  await page.locator('input[type=file]').setInputFiles(resolve('public/images/tu-hien-card.webp'))
  await page.getByLabel(/Lời nhắn/).fill('Một buổi ghé Tư Hiền')
  await expect(page.getByRole('link',{name:'Lưu ảnh'})).toBeVisible()
  await capture(page,'story')
  await checkAccessibility(page)
  await page.goBack()
  await activate(page.getByRole('link',{name:'Tìm đặc sản'}))
  await expect(page.getByRole('heading',{name:'Tìm đặc sản'})).toBeFocused()
  await expect(page.locator('.xp-offer-group').first()).toHaveCSS('opacity','1')
  await capture(page,'dac-san')
  await checkAccessibility(page)
  await page.goto('/hanh-trinh')
  await capture(page,'hanh-trinh')
  await checkAccessibility(page)
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/ban-do')
  await expect(page.getByRole('heading',{name:'Bản đồ Vinh Lộc'})).toBeVisible()
  if (process.env.CAPTURE_SCREENS === '1') await page.locator('.leaflet-tile-loaded').first().waitFor()
  await capture(page,'ban-do')
  await checkAccessibility(page)
  await page.goto('/diem/cua-bien-tu-hien')
  await page.locator('.xp-place-visual img').evaluate((image:HTMLImageElement) => image.decode())
  await capture(page,'diem-tu-hien')
  await page.setViewportSize({width:390,height:844})
  await capture(page,'diem-tu-hien-mobile')
  await checkAccessibility(page)
})

test('Nội dung chính hoạt động trong khi chờ ảnh và khi giảm chuyển động', async ({page, activate}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  let release: () => void = () => {}
  const pending = new Promise<void>(resolve => {release=resolve})
  await page.route('**/images/*.webp',async route => {await pending; await route.abort().catch(() => {})})
  try {
    await page.goto('/',{waitUntil:'domcontentloaded'})
    await expect(page.getByRole('link',{name:'Xem bản đồ',exact:true}).first()).toBeInViewport()
    await activate(page.getByRole('link',{name:'Xem bản đồ',exact:true}).first())
    await expect(page.getByRole('link',{name:/Cửa biển Tư Hiền/}).first()).toBeVisible()
  } finally {release()}
})

test('Cuộn đến tuyến, mở một ảnh địa điểm và quay lại trang tuyến', async ({page, activate}) => {
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/tuyen/tu-hien-ham-rong-diem-truong')
  await activate(page.getByRole('link',{name:'Ba điểm dừng',exact:true}))
  await expect(page.getByRole('heading',{name:'Ba điểm dừng'})).toBeInViewport()
  await activate(page.locator('.vl-stop').nth(1))
  await expect(page.getByRole('heading',{level:1})).toHaveText('Biển Hàm Rồng')
  await page.goBack()
  await expect(page.getByRole('heading',{name:'Ba điểm dừng'})).toBeVisible()
})

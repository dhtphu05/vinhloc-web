import { expect } from '@playwright/test'
import { test } from './fixtures'

const first = '/q/cua-bien-tu-hien'

test('Từ landing đến bản đồ và Cửa biển Tư Hiền', async ({page, activate}) => {
  await page.goto('/')
  await expect(page.getByRole('heading',{level:1, name:'Dấu chân Vinh Lộc'})).toBeVisible()
  const map = page.getByRole('link',{name:'Xem bản đồ',exact:true}).first()
  await expect(map).toBeInViewport()
  await activate(map)
  await expect(page).toHaveURL(/\/ban-do/)
  await activate(page.getByRole('link',{name:/Cửa biển Tư Hiền/}).first())
  await expect(page.getByRole('heading',{level:1})).toHaveText('Cửa biển Tư Hiền')
})

test('QR nhận dấu một lần, hành trình và thiết bị riêng', async ({page,browser, activate}) => {
  await page.goto(first)
  await activate(page.getByRole('button',{name:'Bỏ qua',exact:true}))
  await expect(page.getByRole('button',{name:'Để lại dấu chân'})).toBeVisible()
  await page.reload()
  await activate(page.getByRole('button',{name:'Để lại dấu chân'}))
  await expect(page.getByText('Đã lưu vào hành trình của bạn.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Điểm này đã có trong hành trình của bạn.')).toBeVisible()
  await expect(page.getByText(/Dấu #01/i).first()).toBeVisible()
  await activate(page.getByRole('link',{name:/Tìm đặc sản/}).first())
  await expect(page).toHaveURL(/chon=mua/)
  await page.goBack()
  await expect(page.getByText(/Dấu #01/i).first()).toBeVisible()
  await page.goto('/q/bien-ham-rong')
  await activate(page.getByRole('button',{name:'Bỏ qua',exact:true}))
  await activate(page.getByRole('button',{name:'Để lại dấu chân'}))
  await expect(page.getByText(/Dấu #02/i).first()).toBeVisible()
  await page.goto('/hanh-trinh')
  await expect(page.getByText('2/3 điểm',{exact:true})).toBeVisible()
  const fresh = await browser.newContext()
  try {
    const second = await fresh.newPage()
    await second.goto(new URL(first,page.url()).href)
    await second.getByRole('button',{name:'Bỏ qua',exact:true}).click()
    await expect(second.getByRole('button',{name:'Để lại dấu chân'})).toBeVisible()
  } finally {await fresh.close()}
})

test('Story xuất đúng JPEG và Back về màn dấu', async ({page, activate}) => {
  await page.goto(first)
  await activate(page.getByRole('button',{name:'Bỏ qua',exact:true}))
  await activate(page.getByRole('button',{name:'Để lại dấu chân'}))
  await activate(page.getByRole('button',{name:'Thêm ảnh của bạn'}))
  const dialog = page.getByRole('dialog')
  const data = await page.evaluate(() => {
    const c=document.createElement('canvas')
    c.width=180;c.height=100
    const g=c.getContext('2d')!
    g.fillStyle='#728b85';g.fillRect(0,0,180,100)
    return c.toDataURL('image/png').split(',')[1]
  })
  await dialog.locator('input[type=file]').setInputFiles({name:'anh.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')})
  await dialog.getByLabel(/Lời nhắn/).fill('Gặp nhau ở cửa biển')
  const save = dialog.getByRole('link',{name:'Lưu ảnh'})
  await expect(save).toBeVisible()
  await expect(save).toHaveAttribute('download','dau-chan-tu-hien-01.jpg')
  const dimensions = await save.evaluate(async (a: HTMLAnchorElement) => {
    const r=await fetch(a.href)
    const blob=await r.blob()
    const img = new Image()
    img.src=a.href
    await img.decode()
    return [blob.type,img.naturalWidth,img.naturalHeight]
  })
  expect(dimensions).toEqual(['image/jpeg',1080,1920])
  await page.goBack()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button',{name:'Thêm ảnh của bạn'})).toBeFocused()
})

test('Khám phá qua ảnh chụp tại điểm, đổi bằng bàn phím và mở đúng địa danh', async ({page, activate}) => {
  const satelliteRequests: string[] = []
  page.on('request', request => {
    if (/atlas-tuy-van\.webp|atlas-tu-hien-2026-12-07\.webp|sentinel-2|copernicus/i.test(request.url())) {
      satelliteRequests.push(request.url())
    }
  })
  await page.goto('/')
  const firstChoice = page.getByRole('button', {name:'Cửa biển Tư Hiền', exact:true})
  await expect(firstChoice).toHaveAttribute('aria-pressed', 'true')
  const hero = page.getByRole('region', {name:'Khám phá Vinh Lộc'})
  const initialImage = hero.getByRole('img')
  await expect(initialImage).toBeInViewport()
  await expect(initialImage).toHaveAttribute('src', '/images/tu-hien-card.webp')
  await expect(hero.getByRole('link', {name:/Khoitran1957/})).toBeVisible()
  for (const [name, slug] of [['Biển Hàm Rồng','bien-ham-rong'], ['Chùa Thánh Duyên','chua-thanh-duyen']]) {
    const choice = page.getByRole('button', {name, exact:true})
    await choice.focus()
    await page.keyboard.press('Enter')
    await expect(choice).toHaveAttribute('aria-pressed', 'true')
    await expect(firstChoice).toHaveAttribute('aria-pressed', 'false')
    await expect(hero.getByRole('link', {name, exact:true})).toHaveAttribute('href', '/diem/' + slug)
    await expect(hero.getByRole('link', {name:/Minhkknd/})).toBeVisible()
  }
  await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
  expect(satelliteRequests).toEqual([])
  await activate(hero.getByRole('link', {name:'Chùa Thánh Duyên', exact:true}))
  await expect(page.getByRole('heading', {level:1, name:'Chùa Thánh Duyên'})).toBeVisible()
})

test('Chọn trải nghiệm đi biển từ trang chủ để mở điểm Hàm Rồng', async ({page, activate}) => {
  await page.goto('/')
  const day = page.getByRole('region', {name:'Một ngày ở Vinh Lộc'})
  const visit = day.locator('a[href="/diem/bien-ham-rong"]')
  await expect(visit).toBeVisible()
  await expect(visit).toHaveAccessibleName(/.+/)
  await activate(visit)
  await expect(page.getByRole('heading', {level:1, name:'Biển Hàm Rồng'})).toBeVisible()
})

test('Đổi ảnh bằng cuộn ngang và đi tới hành trình từ thanh dưới', async ({page, activate}) => {
  await page.setViewportSize({width:1440,height:900})
  await page.emulateMedia({colorScheme:'dark', reducedMotion:'reduce'})
  await page.goto('/')
  const hero = page.getByRole('region',{name:'Khám phá Vinh Lộc'})
  const strip = hero.getByRole('group',{name:'Ảnh địa danh'})
  await strip.evaluate(node => { node.scrollLeft = node.scrollWidth })
  await expect(hero.getByRole('button',{name:'Núi Túy Vân'})).toHaveAttribute('aria-pressed','true')
  await expect(hero.getByRole('link',{name:'Núi Túy Vân'})).toHaveAttribute('href','/diem/nui-tuy-van')
  await page.setViewportSize({width:390,height:844})
  await strip.evaluate(node => { node.scrollLeft = node.clientWidth })
  await expect(hero.getByRole('button',{name:'Biển Hàm Rồng'})).toHaveAttribute('aria-pressed','true')
  await expect(hero.getByRole('link',{name:'Biển Hàm Rồng'})).toHaveAttribute('href','/diem/bien-ham-rong')
  await activate(hero.getByRole('button',{name:'Ảnh trước'}))
  await expect(hero.getByRole('button',{name:'Cửa biển Tư Hiền'})).toHaveAttribute('aria-pressed','true')
  const tabs = page.getByRole('navigation',{name:'Lối tắt'})
  const journey = tabs.getByRole('link',{name:'Hành trình'})
  await expect(journey).toBeInViewport()
  await activate(journey)
  await expect(journey).toHaveAttribute('aria-current','page')
  await expect(page.getByRole('heading',{level:1})).toHaveText('Hành trình của tôi')
  await activate(tabs.getByRole('link',{name:'Bản đồ'}))
  await expect(page).toHaveURL(/\/ban-do$/)
  await expect(tabs.getByRole('link',{name:'Bản đồ'})).toHaveAttribute('aria-current','page')
})

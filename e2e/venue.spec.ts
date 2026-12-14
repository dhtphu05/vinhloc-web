import { expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { test } from './fixtures'

test('Chọn ảnh, phóng to và trở lại hồ sơ trên cả hai cỡ màn hình', async ({page,activate}) => {
  await page.goto('/diem/homestay-thuy-tu')
  const heading = page.getByRole('heading',{level:1})
  await expect(heading).toHaveText('Homestay Thủy Tú')
  await expect(page.getByRole('link',{name:/Gọi 0865/})).toBeInViewport()
  await activate(page.getByRole('button',{name:'Xem ảnh 2'}))
  const enlarge = page.getByRole('button',{name:'Phóng to ảnh'})
  await activate(enlarge)
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img')).toHaveAttribute('alt',/Phòng nghỉ/)
  await activate(dialog.getByRole('button',{name:'Ảnh tiếp theo'}))
  await expect(dialog.getByRole('img')).toHaveAttribute('alt',/trống đồng/)
  await page.setViewportSize({width:844,height:390})
  await expect.poll(() => dialog.evaluate(el =>
    el.querySelector('img')!.getBoundingClientRect().bottom <= el.querySelector('.vn-controls')!.getBoundingClientRect().top,
  )).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button',{name:'Xem ảnh 3'})).toHaveAttribute('aria-pressed','true')
  await expect(page.getByRole('link',{name:/360/})).toHaveAttribute('href',/^https:\/\/vr360.huecit.vn/)
})

test('Mở nguồn ảnh thật và giá riêng, kiểm tra chữ lớn, chế độ tối và tương phản', async ({page}) => {
  await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'})
  await page.goto('/diem/nha-nghi-nguyet-anh')
  await expect(page.getByRole('link',{name:/Ảnh tại cơ sở/})).toHaveAttribute('href',/^https:\/\/vn.trip.com/)
  await expect(page.getByRole('link',{name:/324.074/})).toHaveAttribute('href',/^https:\/\/staynow.vn/)
  await expect(page.getByText(/Ảnh khu vực|minh họa/)).toHaveCount(0)
  await expect(page.getByRole('link',{name:/Gọi/})).toHaveAttribute('href','tel:0948516085')
  await page.setViewportSize({width:320,height:700})
  for (const slug of ['hoa-sen-quan','khach-san-loc-binh','quan-en-nem-lui']) {
    await page.goto('/diem/'+slug)
    await expect(page.locator('.vn-info')).toBeVisible()
    await page.evaluate(() => {document.documentElement.style.fontSize='200%'})
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    expect(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
  }
})

test('Ảnh tại chỗ có thể xem trực tiếp và đổi ảnh khi vuốt trong trình xem', async ({page,activate}) => {
  await page.goto('/diem/hai-san-be-than')
  const cover = page.locator('.vn-strip img').first()
  await expect.poll(() => cover.evaluate((i:HTMLImageElement)=>i.naturalWidth)).toBeGreaterThan(300)
  await activate(page.getByRole('button',{name:'Phóng to ảnh'}))
  const photo = page.getByRole('dialog').getByRole('img')
  const touches = [{identifier:1,clientX:240,clientY:100}]
  await photo.dispatchEvent('touchstart',{touches,changedTouches:touches})
  await photo.dispatchEvent('touchend',{changedTouches:[{identifier:1,clientX:100,clientY:110}]})
  await expect(photo).toHaveAttribute('alt',/từ trên cao/)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Xem ảnh 2'})).toHaveAttribute('aria-pressed','true')
})

test('Ảnh bổ sung chỉ nằm trong album đúng cơ sở trên thiết bị này', async ({page}) => {
  await page.goto('/diem/quan-bun-trong')
  const input = page.getByLabel('Chọn ảnh tại cơ sở')
  await input.setInputFiles({name:'bad.jpg',mimeType:'image/jpeg',buffer:Buffer.from('broken')},{timeout:3000})
  await expect(page.getByRole('alert')).toContainText('Không đọc được ảnh')
  const png = await page.screenshot()
  await input.setInputFiles(['a','b'].map(name=>({name:name+'.png',mimeType:'image/png',buffer:png})))
  await expect(page.getByRole('button',{name:'Xem ảnh 2'})).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button',{name:'Xem ảnh 2'})).toBeVisible()
  await page.goto('/diem/nha-hang-thai-son')
  await expect(page.getByText('Chưa có ảnh tại cơ sở')).toBeVisible()
  await page.goto('/diem/quan-bun-trong')
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'Xóa ảnh đã thêm'}).click()
  await expect(page.getByText('Chưa có ảnh tại cơ sở')).toBeVisible()
})

test('Ảnh cộng đồng bị chặn vẫn đọc được album đã lưu trên máy', async ({page}) => {
  await page.route('https://lh3.googleusercontent.com/**', route=>route.abort())
  await page.goto('/diem/quan-en-nem-lui')
  await expect(page.getByText('Chưa tải được ảnh.')).toBeVisible()
  await expect(page.getByRole('button',{name:'Thử tải lại'})).toBeVisible()
  await expect(page.getByRole('button',{name:'Thêm ảnh tại đây'})).toBeEnabled()
  await page.getByLabel('Chọn ảnh tại cơ sở').setInputFiles({
    name:'test.png',mimeType:'image/png',buffer:await page.screenshot(),
  })
  await expect(page.getByRole('button',{name:'Xóa ảnh đã thêm'})).toBeVisible()
  await page.reload()
  await expect(page.locator('.vn-strip img[src^="blob:"]')).toBeVisible()
  await expect(page.getByRole('link',{name:/Gọi 0988/})).toBeVisible()
})

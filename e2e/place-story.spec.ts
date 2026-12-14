import { expect } from '@playwright/test'
import { test } from './fixtures'

test('Đọc chuyện, xem đặc sản và tiếp tục theo tuyến ven biển bằng tiếng Anh', async ({page,activate}) => {
  const tour = 'cua-tu-hien-va-lang-bien-vinh-hien'
  await page.goto('/diem/cua-bien-tu-hien?tuyen=' + tour + '&lang=en#cau-chuyen')
  await expect(page.getByRole('heading',{name:'What to look for'})).toBeInViewport()
  await expect(page.getByRole('img',{name:/Diagram · Cầu Hai Lagoon/})).toBeVisible()
  await expect(page.locator('.xp-story').first()).toHaveAttribute('open','')
  await activate(page.getByRole('link',{name:'Local food',exact:true}))
  await activate(page.getByRole('link',{name:/Tôm chua/}).first())
  const sheet = page.getByRole('dialog')
  await expect(sheet.getByRole('heading',{name:'Sales information'})).toBeVisible()
  await expect(sheet.getByRole('link',{name:'Directions'})).toHaveCount(0)
  await activate(sheet.getByRole('link',{name:'Read the story'}))
  await activate(page.getByRole('link',{name:/Viewpoint.*Tư Hiền Bridge/}))
  const url = new URL(page.url())
  expect(url.pathname).toBe('/diem/cau-tu-hien')
  expect(url.searchParams.get('tuyen')).toBe(tour)
  expect(url.searchParams.get('lang')).toBe('en')
  await expect(page.getByRole('link',{name:/Open demo QR/})).toHaveCount(0)
})

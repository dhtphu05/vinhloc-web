import {expect} from '@playwright/test'
import {test} from './fixtures'

test.beforeEach(async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.route(/^https:\/\/(api\.mapbox\.com|tile\.openstreetmap\.org)\//,route=>{
    const path=new URL(route.request().url()).pathname
    if(path.includes('/styles/v1/') && !path.includes('/tiles/')) return route.fulfill({
      json:{version:8,sources:{},layers:[{id:'water',type:'background',paint:{'background-color':'#ace2fc'}}]},
    })
    return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>'})
  })
})

test('Tìm quanh mốc và chuyển sang chỉ đường khi GPS bị chặn',async({page,activate})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:undefined}))
  await page.goto('/ban-do')
  await activate(page.getByRole('button',{name:'Gần tôi'}))
  await expect(page.getByText(/Chưa lấy được vị trí/)).toBeVisible()
  await page.getByRole('combobox',{name:'Chọn mốc tìm kiếm'}).selectOption('P01')
  await activate(page.getByRole('button',{name:'1 km',exact:true}))
  const results=page.locator('.v2-results button')
  const count=await results.count()
  await expect(results.first()).toContainText('466 m')
  await activate(page.getByRole('button',{name:'5 km',exact:true}))
  await expect.poll(()=>results.count()).toBeGreaterThan(count)
  await activate(results.first())
  await activate(page.getByRole('button',{name:'Chỉ đường',exact:true}))
  await expect(page.getByRole('button',{name:'Điểm xuất phát'})).toHaveText('Cửa biển Tư Hiền')
  await expect(page.getByRole('button',{name:'Xem lộ trình'})).toBeEnabled()
})

test('Lên lịch qua ba điểm, vẽ đường và lưu lại trên máy',async({page,activate})=>{
  const requests:string[]=[]
  await page.route('**/directions/v5/**',route=>{
    const path=new URL(route.request().url()).pathname
    requests.push(path)
    const coordinates=path.split('/').at(-1)!.split(';').map(pair=>pair.split(',').map(Number))
    return route.fulfill({json:{code:'Ok',routes:[{duration:720,distance:4200,geometry:{type:'LineString',coordinates},
      legs:[1,2].map(()=>({distance:2100,duration:360,steps:[{distance:182,maneuver:{instruction:'Đi về hướng Bắc'}}]}))}]}})
  })
  await page.goto('/ban-do?diem=P02')
  await expect(page.locator('.xp-marker-selected')).toBeInViewport()
  const vector=await page.locator('.xp-vector').count()
  await activate(page.getByRole('button',{name:'Thêm điểm',exact:true}))
  const sheet=page.locator('.v2-plan')
  const tap=(name:string)=>activate(sheet.getByRole('button',{name,exact:true}))
  await tap('Điểm xuất phát')
  await tap('Cửa biển Tư Hiền')
  await tap('Thêm điểm dừng')
  await tap('Chợ Vinh Hiền')
  await tap('Xe đạp')
  expect(requests).toEqual([])
  await tap('Xem lộ trình')
  await expect(sheet).toContainText('12 phút')
  expect(requests[0]).toContain('/cycling/107.910466,16.352463;107.9050789,16.3676532;107.8931335,16.3469297')
  await expect(sheet).toBeInViewport({ratio:1})
  await expect(page.locator('.xp-vector')).toHaveCount(vector)
  if (!vector) await expect(page.locator('.leaflet-overlay-pane path')).toBeVisible()
  await tap('Các chặng')
  await expect(sheet).toContainText('Đi về hướng Bắc')
  await tap('Đóng lộ trình')
  await page.reload()
  await activate(page.getByRole('button',{name:/Lộ trình/}))
  await expect(sheet).toContainText('Chợ Vinh Hiền')
  await expect(sheet).toContainText('Biển Hàm Rồng')
  expect(requests).toHaveLength(1)
})

test('Chỉ tra cứu địa chỉ khi gửi yêu cầu, dùng kết quả làm mốc tạm',async({page,activate})=>{
  let calls=0
  await page.route('**/search/geocode/v6/forward?*',route=>{
    calls++
    return route.fulfill({json:{features:[{properties:{full_address:'Đường Tư Hiền, Huế'},geometry:{coordinates:[107.910466,16.352463]}}]}})
  })
  await page.goto('/ban-do')
  const query=page.getByRole('searchbox',{name:'Tìm địa điểm'})
  await query.fill('Đường Tư Hiền, Huế')
  expect(calls).toBe(0)
  await query.press('Enter')
  await activate(page.locator('.v2-address-hit').first())
  await expect(page.locator('.v2-results button').first()).toContainText('Cửa biển Tư Hiền')
  expect(calls).toBe(1)
})

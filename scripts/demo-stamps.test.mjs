// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { demoStamps } from './demo-stamps.ts'
import { configureExperience } from '../src/shared/lib/configureExperience.ts'

const servers = []
let directory
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'vl-stamps-'))
  vi.stubEnv('VINHLOC_DEMO_DATA_DIR',directory)
})
afterEach(async () => {
  for (const server of servers.splice(0)) await new Promise(resolve => server.close(resolve))
  rmSync(directory,{force:true,recursive:true})
  vi.unstubAllEnvs()
})

async function start(preview = false) {
  const plugin = demoStamps(configureExperience({}))
  const config = {root:process.cwd(),build:{outDir:directory}}
  const middleware = []
  const hook = preview ? plugin.configurePreviewServer : plugin.configureServer
  hook({config,middlewares:{use:handler=>middleware.push(handler)}})
  const server = createServer((req,res) => middleware[0](req,res,()=>res.writeHead(404).end()))
  servers.push(server)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  const post = (body, headers = {}, method = 'POST') => fetch(origin+'/api/demo-stamps',{
    method, headers:{origin,'content-type':'application/json',...headers},
    body:typeof body === 'string' ? body : JSON.stringify(body),
  })
  const next = (query, options) => fetch(origin+'/api/demo-stamps/next'+query,options)
  return {post,next}
}

it('xem số tiếp theo từng điểm mà không tạo kho dữ liệu hoặc giữ chỗ', async () => {
  const {post,next} = await start()
  const first = {placeId:'P01',requestId:randomUUID()}
  const response = await next('?placeId=P01')
  expect(response.status).toBe(200)
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual({number:1})
  expect(readdirSync(directory)).toEqual([])
  expect(await (await post(first)).json()).toEqual({number:1})
  expect(await (await next('?placeId=P01')).json()).toEqual({number:2})
  expect(await (await next('?placeId=P01')).json()).toEqual({number:2})
  expect(await (await next('?placeId=P15')).json()).toEqual({number:1})
  expect(await (await post({...first,requestId:randomUUID()})).json()).toEqual({number:2})
})

it('chỉ cho xem số bằng GET với một mã điểm QR hợp lệ', async () => {
  const {next} = await start()
  for (const query of ['', '?placeId=', '?placeId=P19', '?placeId=unknown', '?placeId=P01&placeId=P15', '?placeId=P01&phone=no']) {
    expect((await next(query)).status).toBe(400)
  }
  expect((await next('?placeId=P01',{method:'POST'})).status).toBe(405)
  expect((await next('?placeId=P01',{headers:{origin:'https://elsewhere.example'}})).status).toBe(403)
  expect(readdirSync(directory)).toEqual([])
})

it('cấp số theo điểm cho nhiều máy và dùng lại số sau khởi động lại', async () => {
  const {post} = await start()
  const first = {placeId:'P01',requestId:randomUUID()}
  const results = await Promise.all(Array.from({length:8},()=>post(first).then(r=>r.json())))
  expect(results).toEqual(Array(8).fill({number:1}))
  const numbers = await Promise.all(Array.from({length:8},async()=>{
    const response = await post({...first,requestId:randomUUID()})
    return (await response.json()).number
  }))
  expect(numbers.toSorted((a,b)=>a-b)).toEqual([2,3,4,5,6,7,8,9])
  const {post:restarted} = await start()
  expect(await (await restarted(first)).json()).toEqual({number:1})
  expect(await (await restarted({...first,requestId:randomUUID()})).json()).toEqual({number:10})
  expect(await (await restarted({...first,placeId:'P15'})).json()).toEqual({number:1})
})

it('từ chối nguồn, kích cỡ, dữ liệu chưa hợp lệ và QR tắt trước khi cấp số',async()=>{
  const {post} = await start()
  const valid = {placeId:'P01',requestId:randomUUID()}
  expect((await post(undefined,{},'GET')).status).toBe(405)
  expect((await post(valid,{origin:'https://elsewhere.example'})).status).toBe(403)
  expect((await post(valid,{'content-type':'text/plain'})).status).toBe(415)
  expect((await post('x'.repeat(2048))).status).toBe(413)
  for (const invalid of ['{',null,{}, {...valid,placeId:'P19'}, {...valid,placeId:'unknown'}, {...valid,requestId:'u'}, {...valid,phone:'no'}]) {
    expect((await post(invalid)).status).toBe(400)
  }
  expect(await (await post(valid)).json()).toEqual({number:1})
})

it('chỉ bật trên demo tự do và kiểm tra bản dựng cho preview',async()=>{
  for(const env of [{VITE_APP_MODE:'pilot'},...['A','B','C'].map(VITE_EXPERIENCE_VARIANT=>({VITE_EXPERIENCE_VARIANT}))]) {
    expect(demoStamps(configureExperience(env))).toBe(false)
  }
  const {post,next} = await start(true)
  const valid = {placeId:'P01',requestId:randomUUID()}
  expect((await post(valid)).status).toBe(404)
  expect((await next('?placeId=P01')).status).toBe(404)
  const plugin = demoStamps(configureExperience({}))
  plugin.generateBundle.call({emitFile:({fileName,source})=>writeFileSync(join(directory,fileName),source)})
  expect(await (await post(valid)).json()).toEqual({number:1})
  expect(await (await next('?placeId=P01')).json()).toEqual({number:2})
  rmSync(join(directory,'demo-stamp-places.json'))
  expect((await next('?placeId=P01')).status).toBe(404)
})

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import { z } from 'zod'

const marker = 'demo-stamp-places.json'
const input = z.strictObject({placeId:z.string(),requestId:z.uuidv4().toLowerCase()})
const maxBytes = 256

function stampPlaces(root: string) {
  const catalog = JSON.parse(readFileSync(join(root,'data/demo/catalog.json'),'utf8'))
  const places: {id:string; qrEnabled:boolean; access?:string}[] = catalog.places
  return places.filter(p=>p.qrEnabled && p.access !== 'paused').map(p=>p.id)
}

async function nextNumber(directory: string, placeId: string) {
  const file = join(directory,'demo-stamps.sqlite')
  if (!existsSync(file)) return {number:1}
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(file,{readOnly:true})
  try {
    return db.prepare('SELECT COALESCE(MAX(number),0)+1 AS number FROM stamps WHERE place=?').get(placeId)
  } finally {
    db.close()
  }
}

// A single SQLite write serializes allocation across tabs, dev and preview processes.
// Retrying the same request returns the original ordinal, even after a restart.
async function issue(directory: string, {placeId,requestId}: z.infer<typeof input>) {
  const { DatabaseSync } = await import('node:sqlite')
  mkdirSync(directory,{recursive:true,mode:0o700})
  const db = new DatabaseSync(join(directory,'demo-stamps.sqlite'))
  try {
    db.exec(`PRAGMA busy_timeout = 2000;
      CREATE TABLE IF NOT EXISTS stamps (
        place TEXT NOT NULL, request TEXT NOT NULL, number INTEGER NOT NULL,
        PRIMARY KEY (place,request), UNIQUE (place,number)
      ) STRICT;`)
    return db.prepare(`INSERT INTO stamps(place,request,number)
      SELECT ?, ?, COALESCE(MAX(number),0)+1 FROM stamps WHERE place=?
      ON CONFLICT(place,request) DO UPDATE SET request=excluded.request
      RETURNING number`).get(placeId,requestId,placeId)
  } finally {
    db.close()
  }
}

function reject(res: ServerResponse, status: number) {
  res.writeHead(status).end('{}')
}

async function parse(req: IncomingMessage, res: ServerResponse, readOnly: boolean) {
  const protocol = 'encrypted' in req.socket && req.socket.encrypted ? 'https://' : 'http://'
  if (req.method !== (readOnly ? 'GET' : 'POST')) return reject(res,405)
  const {host,origin} = req.headers
  if (!host || (!readOnly && !origin)) return reject(res,403)
  if (origin !== undefined && origin !== protocol + host) return reject(res,403)
  if (readOnly) {
    const params = new URL(req.url ?? '',protocol + 'localhost').searchParams
    const placeId = params.get('placeId')
    if (!placeId || params.size !== 1) return reject(res,400)
    return {placeId}
  }
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') return reject(res,415)
  let body = ''
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > maxBytes) return reject(res,413)
    body += chunk.toString()
  }
  const parsed = input.safeParse(JSON.parse(body))
  if (!parsed.success) return reject(res,400)
  return parsed.data
}

function register(server: ViteDevServer | PreviewServer, preview: boolean) {
  const {root,build} = server.config
  const manifest = resolve(root,build.outDir,marker)
  const directory = process.env.VINHLOC_DEMO_DATA_DIR || join(homedir(),'.local/share/dau-chan-vinh-loc')
  let second = 0
  let requests = 0
  server.middlewares.use(async (req,res,next) => {
    const readOnly = req.url?.split('?',1)[0] === '/api/demo-stamps/next'
    if (!readOnly && req.url !== '/api/demo-stamps') return next()
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    // The server can stay running while its build switches to pilot or research.
    if (preview && !existsSync(manifest)) return reject(res,404)
    const now = Math.floor(Date.now()/1000)
    if (now !== second) { second = now; requests = 0 }
    if (++requests > 90) return reject(res,429)
    const data = await parse(req,res,readOnly).catch(()=>reject(res,400))
    if (!data) return
    try {
      const allowed: string[] = preview ? JSON.parse(readFileSync(manifest,'utf8')) : stampPlaces(root)
      if (!allowed.includes(data.placeId)) return reject(res,400)
      const result = 'requestId' in data ? await issue(directory,data) : await nextNumber(directory,data.placeId)
      res.end(JSON.stringify(result))
    } catch (error) {
      console.error('Không thể cấp số lượt lưu dấu trong bản thử.',error)
      reject(res,503)
    }
  })
}

export function demoStamps({demo,research}: {demo:boolean; research:boolean}): Plugin | false {
  if (!demo || research) return false
  return {
    name:'demo-stamps',
    generateBundle() {
      this.emitFile({type:'asset',fileName:marker,source:JSON.stringify(stampPlaces(process.cwd()))})
    },
    configureServer(server) { register(server,false) },
    configurePreviewServer(server) { register(server,true) },
  }
}

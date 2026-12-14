import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { validateCatalog } from '../src/shared/lib/catalog-schema.ts'

const project = new URL('../', import.meta.url)

export function catalogPath(mode) {
  if (mode !== 'demo' && mode !== 'pilot') throw new Error('Chế độ hợp lệ là demo hoặc pilot')
  const location = mode === 'demo' ? 'data/demo/catalog.json' : 'data/public-catalog.json'
  return fileURLToPath(new URL(location, project))
}

export function validateCatalogFile(mode) {
  const filename = catalogPath(mode)
  const data = validateCatalog(JSON.parse(readFileSync(filename, 'utf8')), mode)
  const assets = [data.heroImage, ...data.places.flatMap(row => [row.image, ...(row.venue?.gallery ?? [])]), ...data.offerings.map(row => row.image),
    ...data.stories.map(row => row.audio)]
  for (const asset of assets.filter(Boolean)) {
    if (!existsSync(new URL('public' + asset.src, project))) throw new Error('Thiếu tệp đã duyệt ' + asset.src)
  }
  return data
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const modes = process.argv[2] ? [process.argv[2]] : ['demo', 'pilot']
  for (const mode of modes) {
    const data = validateCatalogFile(mode)
    console.log('Catalog ' + mode + ' hợp lệ · ' + data.places.length + ' địa điểm, ' + data.offerings.length + ' gợi ý.')
  }
}

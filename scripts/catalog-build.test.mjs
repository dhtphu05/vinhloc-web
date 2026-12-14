// @vitest-environment node
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { build } from 'vite'
import { validateCatalogFile, catalogPath } from './validate-catalog.mjs'

vi.mock('node:fs', { spy: true })
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('kiểm catalog tại bước build', () => {
  it.each(['demo','pilot'])('chỉ đóng gói JSON %s đang được chọn bởi Vite', async mode => {
    vi.stubEnv('VITE_APP_MODE', mode)
    const result = await build({
      logLevel: 'silent',
      build: {
        write: false,
        copyPublicDir: false,
        rollupOptions: {
          input: resolve('src/shared/lib/catalog.ts'),
          preserveEntrySignatures: 'strict',
        },
      },
    })
    const chunks = result.output.filter(item => item.type === 'chunk')
    const files = chunks.flatMap(chunk => Object.keys(chunk.modules))
    const code = chunks.map(chunk => chunk.code).join('\n')
    expect(files.filter(path => path.endsWith('.json'))).toEqual([catalogPath(mode)])
    expect(code).not.toContain('verification_action')
    expect(code.includes('Hộ minh họa A')).toBe(mode === 'demo')
    expect(code.includes('nguyet-anh-guesthouse')).toBe(mode === 'demo')
    expect(files.some(path => path.includes('zod') || path.includes('Du-lieu-Dau-chan'))).toBe(false)
  })

  it('từ chối chế độ ngoài cấu hình', () => {
    expect(() => catalogPath('production')).toThrow(/demo hoặc pilot/)
  })

  it('từ chối trường nội bộ, quyền ảnh thiếu và đường dẫn ra ngoài assets', () => {
    const baseline = validateCatalogFile('demo')
    for (const patch of [
      { internalPermissionSlip: 'private.pdf' },
      { approvedAt: null },
      { license: '' },
      { src: '/images/../private/file.webp' },
    ]) {
      const data = {...baseline, heroImage:{...baseline.heroImage, ...patch}}
      vi.mocked(readFileSync).mockReturnValueOnce(JSON.stringify(data))
      expect(() => validateCatalogFile('demo')).toThrow()
    }
  })

  it('từ chối ảnh đã khai báo nhưng thiếu tệp', () => {
    vi.mocked(existsSync).mockReturnValueOnce(false)
    expect(() => validateCatalogFile('demo')).toThrow(/Thiếu tệp đã duyệt/)
  })
})

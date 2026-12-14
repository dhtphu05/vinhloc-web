import { describe, expect, it } from 'vitest'
import { configureExperience } from './experience'

describe('phiên trải nghiệm', () => {
  it('bản mặc định thử luồng đầy đủ và tách dấu khỏi pilot', () => {
    const demo = configureExperience({})
    const pilot = configureExperience({VITE_APP_MODE:'pilot'})
    expect(demo).toMatchObject({ demo: true, allowStamp: true, allowStory: true, personalized: true, research: false })
    expect(pilot.journeyKey).toBe('dau-chan-vinh-loc:journey:v1')
    expect(demo.journeyKey).not.toBe(pilot.journeyKey)
  })
  it.each([['A', false, false], ['B', true, false], ['C', true, true]] as const)('phiên %s áp đúng phép đo', (variant, allowStamp, personalized) => {
    const during = configureExperience({VITE_EXPERIENCE_VARIANT:variant})
    const after = configureExperience({VITE_EXPERIENCE_VARIANT:variant,VITE_RESEARCH_PHASE:'after'})
    expect(during).toMatchObject({allowStamp, personalized, allowStory:false, research:true})
    expect(after).toMatchObject({allowStamp:true,allowStory:true,researchAfter:true})
    expect(after.journeyKey).toBe(during.journeyKey)
    expect(during.journeyKey).toContain(variant)
  })
  it('báo lỗi cấu hình không hợp lệ ngay lúc nạp', () => {
    expect(() => configureExperience({VITE_APP_MODE:'other'})).toThrow()
    expect(() => configureExperience({VITE_SITE_URL:'http://example.org'})).toThrow()
    expect(() => configureExperience({VITE_SITE_URL:'https://example.org/'})).not.toThrow()
    expect(() => configureExperience({VITE_EXPERIENCE_VARIANT:'D'})).toThrow()
    expect(() => configureExperience({VITE_RESEARCH_PHASE:'typo'})).toThrow()
  })
})

describe('đổi giai đoạn trên cùng thiết bị nghiên cứu', () => {
  it('giữ cùng nhóm dấu sau phép đo và xóa tham số tổ chức khỏi URL', async () => {
    const { vi } = await import('vitest')
    vi.stubEnv('VITE_EXPERIENCE_VARIANT', 'A')
    try {
      window.history.replaceState(null,'','/q/cua-bien-tu-hien?phase=after')
      vi.resetModules()
      const after = await import('./experience')
      expect(after.allowStory).toBe(true)
      expect(window.location.search).toBe('')
      vi.resetModules()
      expect((await import('./experience')).allowStamp).toBe(true)
      window.history.replaceState(null,'','/q/cua-bien-tu-hien?phase=during')
      vi.resetModules()
      const during = await import('./experience')
      expect(during.allowStory).toBe(false)
      expect(during.journeyKey).toEqual(after.journeyKey)
    } finally {
      vi.unstubAllEnvs()
      sessionStorage.clear()
      window.history.replaceState(null,'','/')
      vi.resetModules()
    }
  })
})

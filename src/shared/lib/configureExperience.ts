export type ExperienceEnv = {
  VITE_SITE_URL?: string
  VITE_APP_MODE?: string
  VITE_EXPERIENCE_VARIANT?: string
  VITE_RESEARCH_PHASE?: string
}

export function configureExperience(env: ExperienceEnv) {
  const mode = env.VITE_APP_MODE || 'demo'
  const variant = env.VITE_EXPERIENCE_VARIANT || 'C'
  const phase = env.VITE_RESEARCH_PHASE || 'during'
  if (mode !== 'demo' && mode !== 'pilot') throw new Error('Chế độ dữ liệu không hợp lệ.')
  if (variant !== 'A' && variant !== 'B' && variant !== 'C') throw new Error('Biến thể nghiên cứu không hợp lệ.')
  if (phase !== 'during' && phase !== 'after') throw new Error('Giai đoạn nghiên cứu không hợp lệ.')

  if (env.VITE_SITE_URL) {
    const url = new URL(env.VITE_SITE_URL)
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
      throw new Error('VITE_SITE_URL phải là tên miền HTTPS của dự án.')
    }
  }

  const research = Boolean(env.VITE_EXPERIENCE_VARIANT)
  const researchAfter = research && phase === 'after'
  const demo = mode === 'demo'
  const scope = research ? `:${mode}:research:${variant}` : demo ? ':demo' : ''
  return {
    demo, research, researchAfter, variant,
    allowStamp: !research || researchAfter || variant !== 'A',
    allowStory: !research || researchAfter,
    personalized: !research || variant === 'C',
    journeyKey: `dau-chan-vinh-loc${scope}:journey:v1`
  }
}

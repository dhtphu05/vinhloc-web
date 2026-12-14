import { configureExperience, type ExperienceEnv } from './configureExperience'
export { configureExperience } from './configureExperience'

// The observer opens the second QR on the same device once the timed task ends.
function observerPhase(env: ExperienceEnv): string | undefined {
  if (!env.VITE_EXPERIENCE_VARIANT) return env.VITE_RESEARCH_PHASE
  const key = `dau-chan-vinh-loc:${env.VITE_APP_MODE || 'demo'}:${env.VITE_EXPERIENCE_VARIANT}:phase`
  const url = new URL(window.location.href)
  const phase = url.searchParams.get('phase')
  if (phase === 'after' || phase === 'during') {
    try { window.sessionStorage.setItem(key, phase) } catch { /* This page still uses the selected phase. */ }
    url.searchParams.delete('phase')
    window.history.replaceState(window.history.state, '', url)
    return phase
  }
  try {return window.sessionStorage.getItem(key) || env.VITE_RESEARCH_PHASE}
  catch {return env.VITE_RESEARCH_PHASE}
}

const env: ExperienceEnv = {
  VITE_APP_MODE: import.meta.env.VITE_APP_MODE,
  VITE_EXPERIENCE_VARIANT: import.meta.env.VITE_EXPERIENCE_VARIANT,
  VITE_RESEARCH_PHASE: import.meta.env.VITE_RESEARCH_PHASE
}
export const {demo, research, variant, researchAfter, allowStamp, allowStory, personalized, journeyKey} =
  configureExperience({...env, VITE_RESEARCH_PHASE:observerPhase(env)})

export const showPhotoEdition = import.meta.env.VITE_APP_MODE !== 'pilot' && !import.meta.env.VITE_EXPERIENCE_VARIANT

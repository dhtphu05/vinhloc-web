import { cpSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { loadEnv } from 'vite'
import { demoStamps } from './scripts/demo-stamps'
import { configureExperience } from './src/shared/lib/configureExperience'

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN'])
  const mapboxToken = (env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '').trim()
  const catalogMode = env.VITE_APP_MODE || 'demo'
  const experience = configureExperience(env)
  return {
    plugins: [react(), tailwindcss(), demoStamps(experience), catalogMode === 'pilot' && {
      name:'pilot-public-assets',
      apply:'build',
      writeBundle({dir}) {
        if (!dir) return
        cpSync('public',dir,{recursive:true,filter:path => !/^(co-so-|mon-).*\.webp$/.test(basename(path))})
        const credits = readFileSync('public/images/credits.html','utf8')
        writeFileSync(resolve(dir,'images/credits.html'),credits.replace(/<!-- demo-venues -->[\s\S]*?<!-- end-demo-venues -->/, ''))
      },
    }],
    build: {copyPublicDir:catalogMode === 'demo',rollupOptions:{output:{
      manualChunks(id) {
        if (id.endsWith('/data/demo/catalog.json') || id.endsWith('/data/public-catalog.json')) return 'catalog'
      },
    }}},
    define: {
      'import.meta.env.MAPBOX_PUBLIC_TOKEN': JSON.stringify(mapboxToken.startsWith('pk.') ? mapboxToken : ''),
    },
    resolve: { alias: {
      ...(!experience.demo || experience.research ? {
        '@/features/guide/Guide': resolve('src/features/guide/noGuide.ts'),
        '@/features/memories/Memories': resolve('src/features/check-in/noReel.ts'),
        '@/features/check-in/LocalGuide': resolve('src/features/check-in/noReel.ts'),
        '@/features/check-in/StopReel': resolve('src/features/check-in/noReel.ts'),
        '@/features/check-in/PointNumber': resolve('src/features/check-in/noReel.ts'),
      } : {}),
      '@/features/welcome/assets': resolve(catalogMode === 'demo' && !env.VITE_EXPERIENCE_VARIANT
        ? 'src/features/welcome/assets.ts' : 'src/features/welcome/empty.ts'),
      '@': resolve('src'),
      '@catalog': resolve(catalogMode === 'pilot' ? 'data/public-catalog.json' : 'data/demo/catalog.json')
    }},
    server: {fs:{deny:['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/Du-lieu-Dau-chan-Vinh-Loc.json','**/Dau-chan-Vinh-Loc-Dac-ta-trien-khai.md']}},
    test: {
      environment: 'jsdom', setupFiles:['./src/test/setup.ts'],
      include:['src/**/*.{test,spec}.{ts,tsx}', 'scripts/**/*.test.mjs'],
      coverage:{provider:'v8', include:['src/**/*.{ts,tsx}'], exclude:['src/**/*.{test,spec}.{ts,tsx}','src/test/**','src/main.tsx','src/**/*.d.ts'], thresholds:{lines:80, functions:80, branches:80, statements:80}}
    }
  }
})

import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir:'e2e', fullyParallel:true, workers:3,
  use:{baseURL:'http://127.0.0.1:4185',trace:'retain-on-failure',viewport:{width:1440,height:900}},
  projects:[
    {name:'desktop',use:{browserName:'chromium'}},
    {name:'mobile',use:{...devices['iPhone 13'],browserName:'webkit'}},
  ],
  webServer:{
    env:{VINHLOC_DEMO_DATA_DIR:'test-results/demo-stamps'},
    command:'npm run preview -- --host 127.0.0.1 --port 4185 --strictPort',
    url:'http://127.0.0.1:4185',reuseExistingServer:false
  }
})

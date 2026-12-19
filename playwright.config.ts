import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'tests/browser',workers:1,timeout:30000,expect:{timeout:6000},
 reporter:[['list'],['json',{outputFile:'audit/phase5/browser-results.json'}]],
 use:{baseURL:'http://127.0.0.1:4173/ecoscope/',browserName:'chromium',channel:'chrome',headless:true},
 projects:[{name:'desktop',use:{viewport:{width:1440,height:1000}}},{name:'mobile',use:{viewport:{width:375,height:812}}}],
 webServer:process.env.ECOSCOPE_PREVIEW_READY?undefined:{command:'node scripts/serve-preview.mjs',url:'http://127.0.0.1:4173/ecoscope/',reuseExistingServer:false,timeout:15000},
 outputDir:'test-results'});

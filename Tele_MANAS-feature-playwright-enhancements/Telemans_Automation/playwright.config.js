// playwright.config.js
const { defineConfig, devices } = require('@playwright/test');
const dotenv = require('dotenv');
dotenv.config({ path: './ENV.env' });


// Report naming with date-time and run type
const now = new Date();

const date =
  String(now.getDate()).padStart(2, '0') + '-' +
  String(now.getMonth() + 1).padStart(2, '0') + '-' +
  String(now.getFullYear()).slice(-2);

const time =
  String(now.getHours()).padStart(2, '0') + '-' +
  String(now.getMinutes()).padStart(2, '0') + '-' +
  String(now.getSeconds()).padStart(2, '0');

const runType = process.env.TEST_TYPE || 'Sanity';

module.exports = defineConfig({
  //  Allow 2 workers total → each project gets 1 to run serially, but projects run parallel
  workers: 2,

  reporter: [
    ['html', { outputFolder: 'playwright-html-report', open: 'never' }],

    // JSON REPORT (FOR POWER BI)
    ['json', {
      outputFile: `reports-json/TeleManas_${runType}_${date}_${time}.json`
    }],

    //  SINGLE ORTONI REPORT 
    ['ortoni-report', {
      outputFolder: 'ortoni-report',
      filename: `TeleManas_${runType}_${date}_${time}.html`,
      open: 'never',
      shardMode: true,         // <--- KEY: allow merging runs
      projectName: 'TeleMANAS Suite Execution',
      authorName: 'Tele_Manas Team',
      testType: 'Combined Counselor & MHP Automation',

      meta: {
        project: 'TeleMANAS Playwright Automation',
        description: 'Counselor & MHP Flow Sanity Execution',
        executed: new Date().toLocaleString(),
      },

      testHistory: {
        enabled: true,
        storageDir: 'ortoni-report',
        dbFileName: 'ortoni-history.db'
      }
    }]
  ],

  timeout: 300000,
  use: {
    headless: false,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    navigationTimeout: 40000,
    actionTimeout: 40000,
    expect: 40000
  },

  projects: [
    {
      name: 'Counsellor Flow',
      testDir: './tests/Counsellor_flow',
      testMatch: '*.spec.js',
      workers: 1, //  SERIAL execution in this flow
      use: {
        ...devices['Desktop Chrome'],
        viewport: null,
        deviceScaleFactor: undefined,
        launchOptions: { args: ['--start-maximized'] },
      }
    },
    {
      name: 'MHP Flow',
      testDir: './tests/MHP_flow',
      testMatch: '*.spec.js',
      workers: 1, //  SERIAL execution in this flow
      use: {
        ...devices['Desktop Chrome'],
        viewport: null,
        deviceScaleFactor: undefined,
        launchOptions: { args: ['--start-maximized'] },
      }
    }
  ]
});


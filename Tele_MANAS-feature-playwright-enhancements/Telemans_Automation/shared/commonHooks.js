// shared/commonHooks.js
const { test } = require('@playwright/test');
const PoManager = require('../pages/PoManager');

/**
 * BEFORE EACH TEST (all flows)
 * - Navigates to app
 * - Logs in (Counselor or MHP depending on test)
 *
 * Uses a flag on test title to decide which login to use:
 * - Tests containing "[MHP]" use MHP login page
 * - All others use Counselor login page
 *
 * You can change this routing logic to suit your naming convention.
 */
const setupBeforeEach = async ({ page, context }, testInfo) => {
  const po = new PoManager(page, context);

  // Decide which login to use based on test title or project name
  const isMHP =
    testInfo.project.name === 'MHP_Flow' ||
    testInfo.title.includes('MHP');

  let loginPage;

  if (isMHP) {
    // 🔹 MHP login
    loginPage = po.getMHPLoginPage(page, context);
    await loginPage.navigate();          // Uses its own URL internally
    await loginPage.login();             // Uses its own credentials internally
    console.log(' MHP login completed (beforeEach)');
  } else {
    // 🔹 Counselor login
    loginPage = po.getLoginPage(page);
    await loginPage.navigate();
    await loginPage.login();
    console.log(' Counselor login completed (beforeEach)');
  }

  // Store for later use
  page._poManager = po;
  page._loginPage = loginPage;
  page._isMHP = isMHP;
};

/**
 * AFTER EACH TEST (all flows)
 * - Logs out (Counselor or MHP)
 * - Does NOT fail test if logout fails
 */
const setupAfterEach = async ({ page }) => {
  const loginPage = page._loginPage;

  if (!loginPage) {
    console.warn(' loginPage not found on page (afterEach). Skipping logout.');
    return;
  }

  try {
    await loginPage.logout();
    console.log(' Logout completed (afterEach)');
  } catch (error) {
    console.warn(' Logout warning (afterEach):', error.message);
    // Do not rethrow – test result is decided by test body, not logout
  }
};

module.exports = { test, setupBeforeEach, setupAfterEach };
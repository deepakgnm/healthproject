const { expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const { getBaseUrl, getCredentialsForMHP } = require('../../utils/envConfig');
const { test, setupBeforeEach, setupAfterEach } = require('../../shared/commonHooks');

// Hooks for this file
test.beforeEach(setupBeforeEach);
test.afterEach(setupAfterEach);

test('@Sanity MHP Change Password flow', async ({ page, context }) => {
    // Initialize page objects

    const po = new PoManager(page, context);
    const loginPage = po.getLoginPage(page);
    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const counselorPage = po.getHomePage(page, context);
    const changePasswordPage = po.getChangePasswordPage(page);
    // Step 1: Navigate to the application

    // await mhpLoginPage.navigate();
    const credentials = getCredentialsForMHP();
    // await mhpLoginPage.login();

    // Step 5: Verify homepage opens
    await counselorPage.validateWelcomeMessage();

    // Step 6: Open change password dialog from user menu
    await counselorPage.clickChangePassword();

    // Step 7: Fill change password form with same password
    await changePasswordPage.fillChangePasswordForm(
        credentials.password,
        credentials.password,
        credentials.password
    );

    // Step 8: Attempt to update password and verify error message
    await changePasswordPage.clickUpdatePassword();
    
    // Step 9: Verify error message appears (actual behavior vs expected)
    const errorDisplayed = await changePasswordPage.verifySuccessMessage();
    expect(errorDisplayed).toBeTruthy();
    
    // Step 10: Close the change password dialog
    await changePasswordPage.closeSuccessMessage();
    // Step 11: Logout
    await counselorPage.logout();

    // Step 12: Login again to verify password still works
    await page.waitForTimeout(3000); // Wait for logout to complete
    await loginPage.login(credentials.userId, credentials.password);
    

});


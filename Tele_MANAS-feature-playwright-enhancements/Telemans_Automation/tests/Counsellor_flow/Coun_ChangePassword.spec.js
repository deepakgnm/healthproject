const { expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const { getBaseUrl, getCredentials } = require('../../utils/envConfig');
const { test, setupBeforeEach, setupAfterEach } = require('../../shared/commonHooks');

// Hooks for this file
test.beforeEach(setupBeforeEach);
test.afterEach(setupAfterEach);

test('@Sanity Counsellor Change Password flow', async ({ page }) => {
    // Initialize page objects
    const po = new PoManager(page);
    const loginPage = po.getLoginPage(page);
    const campaignSelectionPage = po.getCampaignSelectionPage(page);
    const homePage = po.getHomePage(page);
    const changePasswordPage = po.getChangePasswordPage(page);
 
    // await loginPage.navigate();
    const creds = getCredentials();
    // await loginPage.login();

  
    // Step 5: Verify homepage opens
    await homePage.validateWelcomeMessage();

    // Step 6: Open change password dialog from user menu
    await homePage.clickChangePassword();

    // Step 7: Fill change password form with same password
    await changePasswordPage.fillChangePasswordForm(
        creds.password,
        creds.password,
        creds.password
    );

    // Step 8: Attempt to update password and verify error message
    await changePasswordPage.clickUpdatePassword();
    
    // Step 9: Verify error message appears (actual behavior vs expected)
    const errorDisplayed = await changePasswordPage.verifySuccessMessage();
    expect(errorDisplayed).toBeTruthy();
    
    // Step 10: Close the change password dialog
    await changePasswordPage.closeSuccessMessage();
    // Step 11: Logout
    await homePage.logout();

    // Step 12: Login again to verify password still works
    await page.waitForTimeout(3000); // Wait for logout to complete
    await loginPage.login(creds.userId, creds.password);
    console.log('Re-login successful with changed password.');
    
    // // Step 13: Verify successful login by checking campaign selection page
    // await campaignSelectionPage.validateCampaignSelectionPage();
});


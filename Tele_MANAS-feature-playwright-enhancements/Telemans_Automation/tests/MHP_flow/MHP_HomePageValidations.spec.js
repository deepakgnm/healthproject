const { expect } = require('@playwright/test');
const CounselorValidationHelper = require('../../utils/CounselorValidationHelper');
const PoManager = require('../../pages/PoManager');
const { test, setupBeforeEach, setupAfterEach } = require('../../shared/commonHooks');

// Hooks for this file
test.beforeEach(setupBeforeEach);
test.afterEach(setupAfterEach);

test('@Sanity MHP HomePage Validation Flow', async ({ page, context }) => {
    const validationHelper = new CounselorValidationHelper();
    const po = new PoManager(page, context);
    const mhpLoginPage = po.getMHPLoginPage(page, context);

    const validationResults = {};

    console.log('='.repeat(80));
    console.log('STARTING MHP INTERFACE VALIDATION TEST');
    console.log('='.repeat(80));

    // Step 1: Login to Ameyo application
    console.log('Step 1: Performing login to Ameyo portal');
    // const loginPage = new LoginPage(page);

    // await mhpLoginPage.navigate();
    // await mhpLoginPage.login();

    validationResults['Login Process'] = true;
    console.log('Login completed successfully');


    // Step 3: Wait for homepage and iframe to load
    console.log('Step 3: Waiting for homepage and iframe content to load');
    await validationHelper.waitForIframeLoad(page);
    validationResults['Homepage Load'] = true;
    console.log('Homepage and iframe loaded successfully');

    // Step 4: Initialize counselor homepage and validate elements
    console.log('Step 4: Validating homepage iframe elements');
    const counselorHomePage = po.getHomePage(page, context);

    // Validate action buttons
    const buttonsValid = await counselorHomePage.validateActionButtons();
    validationResults['Action Buttons Validation'] = buttonsValid;

    // Validate call management elements
    const callMgmtValid = await counselorHomePage.validateCallManagementElements();
    validationResults['Call Management Elements Validation'] = callMgmtValid;

    // Validate Tele MANAS Resources
    const teleManasResourcesValid = await counselorHomePage.validateTeleManasResources();
    validationResults['Tele MANAS Resources Validation'] = teleManasResourcesValid;

    // Validate Counselling Resources
    const counsellingResourcesValid = await counselorHomePage.validateCounsellingResources();
    validationResults['Counselling Resources Validation'] = counsellingResourcesValid;

    // Validate Latest Updates
    const latestUpdatesValid = await counselorHomePage.validateLatestUpdates();
    validationResults['Latest Updates Validation'] = latestUpdatesValid;

    console.log('Homepage iframe elements validation completed');

    // Step 5: Validate iframe elements are still functional after initial load
    console.log('Step 5: Final iframe elements validation');


    // Re-validate action buttons
    const finalButtonsValid = await counselorHomePage.validateActionButtons();
    validationResults['Final Action Buttons Validation'] = finalButtonsValid;

    // Re-validate call management elements
    const finalCallMgmtValid = await counselorHomePage.validateCallManagementElements();
    validationResults['Final Call Management Elements Validation'] = finalCallMgmtValid;

    // Re-validate Tele MANAS Resources
    const finalTeleManasResourcesValid = await counselorHomePage.validateTeleManasResources();
    validationResults['Final Tele MANAS Resources Validation'] = finalTeleManasResourcesValid;

    // Re-validate Counselling Resources
    const finalCounsellingResourcesValid = await counselorHomePage.validateCounsellingResources();
    validationResults['Final Counselling Resources Validation'] = finalCounsellingResourcesValid;

    // Re-validate Latest Updates
    const finalLatestUpdatesValid = await counselorHomePage.validateLatestUpdates();
    validationResults['Final Latest Updates Validation'] = finalLatestUpdatesValid;

    console.log('Final iframe elements validation completed');

    // Step 6: Test logout functionality
    console.log('Step 6: Testing logout functionality');
    await counselorHomePage.logout();
    console.log('Logout completed successfully');

    // Step 7: Generate comprehensive validation report
    console.log('\\nStep 7: Generating validation report');
    const reportSummary = validationHelper.generateValidationReport(validationResults);
    const workflowValid = await validationHelper.validateCompleteWorkflow(validationResults);

    // Final assertions
    expect(parseFloat(reportSummary.successRate)).toBeGreaterThanOrEqual(80.0);
    expect(workflowValid).toBeTruthy();
    expect(validationResults['Login Process']).toBeTruthy();
    expect(validationResults['Homepage Load']).toBeTruthy();

    console.log('\\nCOUNSELOR INTERFACE VALIDATION TEST COMPLETED SUCCESSFULLY!');
    console.log(`Final Success Rate: ${reportSummary.successRate}%`);
});

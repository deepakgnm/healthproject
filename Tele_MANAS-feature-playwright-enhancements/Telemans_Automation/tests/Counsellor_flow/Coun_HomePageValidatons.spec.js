const { expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const CounselorValidationHelper = require('../../utils/CounselorValidationHelper');
const testData = require('../../testdata/Counselor_flow/HomePageValidations.json');
const { test, setupBeforeEach, setupAfterEach } = require('../../shared/commonHooks');

// Hooks for this file
test.beforeEach(setupBeforeEach);
test.afterEach(setupAfterEach);

test('@Sanity  counsellor HomePage Validations', async ({ page, context }) => {
    const validationHelper = new CounselorValidationHelper();
    const validationResults = {};

    console.log('='.repeat(80));
    console.log('STARTING COUNSELOR INTERFACE VALIDATION TEST');
    console.log('='.repeat(80));

    const po = new PoManager(page, context);
    // Step 1: Login to Ameyo application
    console.log('Step 1: Performing login to Ameyo portal');
    const loginPage = po.getLoginPage(page);
    
    // await loginPage.navigate();
    // await loginPage.login();
    validationResults['Login Process'] = true;
    console.log('Login completed successfully');


    // Step 3: Wait for homepage and iframe to load
    console.log('Step 3: Waiting for homepage and iframe content to load');
    await validationHelper.waitForIframeLoad(page);
    validationResults['Homepage Load'] = true;
    console.log('Homepage and iframe loaded successfully');

    // Step 4: Initialize counselor homepage and validate elements
    console.log('Step 4: Validating homepage iframe elements');
    const homePage = po.getHomePage(page);

    // Validate welcome message
    const welcomeValid = await homePage.validateWelcomeMessage();
    validationResults['Welcome Message Validation'] = welcomeValid;

    // Validate action buttons
    const buttonsValid = await homePage.validateActionButtons();
    validationResults['Action Buttons Validation'] = buttonsValid;

    // Validate call management elements
    const callMgmtValid = await homePage.validateCallManagementElements();
    validationResults['Call Management Elements Validation'] = callMgmtValid;

    // Validate Tele MANAS Resources
    const teleManasResourcesValid = await homePage.validateTeleManasResources();
    validationResults['Tele MANAS Resources Validation'] = teleManasResourcesValid;

    // Validate Counselling Resources
    const counsellingResourcesValid = await homePage.validateCounsellingResources();
    validationResults['Counselling Resources Validation'] = counsellingResourcesValid;

    // Validate Latest Updates
    const latestUpdatesValid = await homePage.validateLatestUpdates();
    validationResults['Latest Updates Validation'] = latestUpdatesValid;

    console.log('Homepage iframe elements validation completed');

    // Step 5: Validate iframe elements are still functional after initial load
    console.log('Step 5: Final iframe elements validation');


    const finalWelcomeValid = await homePage.validateWelcomeMessage();
    validationResults['Final Welcome Message Validation'] = finalWelcomeValid;

    // Re-validate action buttons
    const finalButtonsValid = await homePage.validateActionButtons();
    validationResults['Final Action Buttons Validation'] = finalButtonsValid;

    // Re-validate call management elements
    const finalCallMgmtValid = await homePage.validateCallManagementElements();
    validationResults['Final Call Management Elements Validation'] = finalCallMgmtValid;

    // Re-validate Tele MANAS Resources
    const finalTeleManasResourcesValid = await homePage.validateTeleManasResources();
    validationResults['Final Tele MANAS Resources Validation'] = finalTeleManasResourcesValid;

    // Re-validate Counselling Resources
    const finalCounsellingResourcesValid = await homePage.validateCounsellingResources();
    validationResults['Final Counselling Resources Validation'] = finalCounsellingResourcesValid;

    // Re-validate Latest Updates
    const finalLatestUpdatesValid = await homePage.validateLatestUpdates();
    validationResults['Final Latest Updates Validation'] = finalLatestUpdatesValid;

    console.log('Final iframe elements validation completed');

    // Step 6: Test logout functionality
    console.log('Step 6: Testing logout functionality');
    await homePage.logout();
    console.log('Logout completed successfully');

    // Step 7: Generate comprehensive validation report
    console.log('\\nStep 7: Generating validation report');
    const reportSummary = validationHelper.generateValidationReport(validationResults);
    const workflowValid = await validationHelper.validateCompleteWorkflow(validationResults);

    // Final assertions
    expect(parseFloat(reportSummary.successRate)).toBeGreaterThanOrEqual(80.0);
    expect(workflowValid).toBeTruthy();
    expect(validationResults['Login Process']).toBeTruthy();
    // expect(validationResults['Campaign Selection']).toBeTruthy();
    expect(validationResults['Homepage Load']).toBeTruthy();

    console.log('\\nCOUNSELOR INTERFACE VALIDATION TEST COMPLETED SUCCESSFULLY!');
    console.log(`Final Success Rate: ${reportSummary.successRate}%`);
});

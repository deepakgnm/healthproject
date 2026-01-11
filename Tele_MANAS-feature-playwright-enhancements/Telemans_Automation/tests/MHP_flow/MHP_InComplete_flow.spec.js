const { expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const testData = require('../../testdata/MHP_flow/testData_Emergency.json');
const { test, setupBeforeEach, setupAfterEach } = require('../../shared/commonHooks');

// Hooks for this file
test.beforeEach(setupBeforeEach);
test.afterEach(setupAfterEach);

test('@Sanity MHP - Incomplete call Flow', async ({ page, context }) => {
    // Initialize page objects
    const po = new PoManager(page, context);
    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const crmAutomationPage = po.getCRMAutomationPage(page, context);

  
    
    let telemanasId;
    let callId;

    // Step 1-4: Login to Ameyo
    // await mhpLoginPage.navigate();
    // await mhpLoginPage.login();

    // Step 5: Get iframe src URL
    const iframeSrc = await mhpLoginPage.getIframeSrc();
    expect(iframeSrc).toBeTruthy();
    
    // Step 6: Open CRM automation and start call
    const crmPage = await crmAutomationPage.navigate();
    await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);

    const po1 = new PoManager(page,context, crmPage);

    // Step 7: Create new caller profile 
    const callerProfile= po1.getMHPCallerProfilePage(crmPage, context);
    await callerProfile.createProfileForIncomplete();

    await callerProfile.selectIncomplete();

    const mhpCallHistoryPage = po1.getMHPCallHistoryPage(page, context);

    await mhpCallHistoryPage.disconnectFromApplication();
    
    // Step 24-25: Validate call history
    const callHistoryData = await mhpCallHistoryPage.validateCallHistoryForIncomplete({
        telemanasId: telemanasId,
        callClassification: testData.callClassification
    });

    await mhpCallHistoryPage.checkIncompleteStatus();
    
    // expect(callHistoryData.telemanasId.trim()).toBe(telemanasId);
    // expect(callHistoryData.callClassification.trim()).toBe(testData.callClassification);
    
    // Step 26: Get and store call ID
    callId = await mhpCallHistoryPage.getCallId();
    expect(callId).toBeTruthy();
    
    console.log(`Test completed successfully:
        Call ID: ${callId}`);

    // await mhpLoginPage.logout();


});
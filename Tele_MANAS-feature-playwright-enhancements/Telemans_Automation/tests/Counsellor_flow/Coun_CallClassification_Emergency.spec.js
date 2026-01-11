const { expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const testData = require('../../testdata/Counselor_flow/testData_Emergency.json');
const { test, setupBeforeEach, setupAfterEach } = require('../../shared/commonHooks');

// Hooks for this file
test.beforeEach(setupBeforeEach);
test.afterEach(setupAfterEach);

test('@Sanity Counsellor Call Classification - Emergency Flow', async ({ page, context }) => {
    let iframeSrc;
    let telemanasId;
    let callId;
 
    const po = new PoManager(page, context);
    // Step 1: Login to Ameyo application
    const loginPage = po.getLoginPage(page);
   
    // await loginPage.navigate();
    // await loginPage.login();

    // Step 2: Select voice campaign
    const campaignPage = po.getCampaignSelectionPage(page);
   

    // Step 3: Extract iframe src
    iframeSrc = await campaignPage.extractIframeSrc();
    expect(iframeSrc).toBeTruthy();

    // Step 4: Navigate to CRM automation and start call
    const crmPage = po.getCRMAutomationPage(page, context);
    const crmTab = await crmPage.navigate();
    await crmPage.startCall(iframeSrc, testData.phoneNumber);

    // Get the iframe for subsequent operations
    const frame = crmPage.getFrame();

    const po1 = new PoManager(page, context, frame, crmTab);

    // Step 5: Create new caller profile
    const callerProfilePage = po1.getCallerProfilePage(frame, crmTab);
    await callerProfilePage.createNewCaller();
    await callerProfilePage.fillCallerDetails(testData.callerProfile);
    await callerProfilePage.saveProfile();
    await callerProfilePage.closeProfile();

    // Step 6: Select complaints
    const complaintsPage = po1.getComplaintsPage(frame, crmTab);
    await complaintsPage.selectMultipleComplaints([
        testData.complaints.complaint1,
        testData.complaints.complaint2
    ]);

    // Step 7: Fill call classification, complaints text, and save
    await complaintsPage.selectCallClassification(testData.callClassification);
    await complaintsPage.fillComplaintsAndInterventions(testData.complaintsText);
    await complaintsPage.saveCaseDetails();

    // Step 8: Fill call details and get Telemanas ID
    const callDetailsPage = po1.getCallDetailsPage(frame, crmTab);
    await callDetailsPage.fillCallSuccessful(testData.callDetails.callSuccessful);
    await callDetailsPage.fillTrailCall(testData.callDetails.trailCall);
    await callDetailsPage.clickNext();

    // Extract Telemanas ID from Call Details page
    telemanasId = await callDetailsPage.getTelemanasId();
    if (!telemanasId) {
        console.log('Warning: Could not extract Telemanas ID from UI, will validate from call history');
    }

    // Step 9: Fill referral info (on separate page after navigation)

    await callDetailsPage.fillReferralInfo(testData.referralInfo.type, testData.referralInfo.details);
    await callDetailsPage.clickReferralNext();



    // Step 10: Fill callback details
    const callbackPage = po1.getCallbackPage(frame, crmTab);
    await callbackPage.selectTrailCallback();
    await callbackPage.selectConsent();
    await callbackPage.selectRandomDateTime();
    await callbackPage.fillReason(testData.callback.reason);
    await callbackPage.scheduleCallback();

    // Step 11: Fill source of information
    await callbackPage.selectSourceOfInformation(testData.sourceOfInformation);

    // Step 12: Fill merits
    await callbackPage.fillMerits();

    // Step 13: Save and disconnect
    await callbackPage.saveAndSubmit();
    await callbackPage.disconnect();
    // Step 14: Validate call history - switch back to Ameyo portal tab
    await page.bringToFront();
    await page.waitForTimeout(2000); // Allow tab switch to complete

    const callHistoryPage = po1.getCallHistoryPage(page);
    await callHistoryPage.navigateToCallHistory();
    await callHistoryPage.refreshCallHistory();
    await callHistoryPage.openLatestCall();

    // Step 15: Validate Telemanas ID and Call Classification
    // If we couldn't get Telemanas ID earlier, extract it from call history
    if (!telemanasId) {
        const dialog = await callHistoryPage.getFrame().then(f => f.locator('[role="dialog"]'));
        const idText = await dialog.locator('text=Tele MANAS ID:').locator('..').textContent();
        telemanasId = idText.replace('Tele MANAS ID:', '').trim();
        console.log(`Extracted Telemanas ID from call history: ${telemanasId}`);
    }

    const isTelemanasIdValid = await callHistoryPage.validateTelemanasId(telemanasId);
    expect(isTelemanasIdValid).toBeTruthy();

    const isClassificationValid = await callHistoryPage.validateCallClassification(testData.callClassification);
    expect(isClassificationValid).toBeTruthy();

    // Step 16: Extract and store Call ID
    callId = await callHistoryPage.getCallId();
    expect(callId).toBeTruthy();

    console.log('='.repeat(60));
    console.log('EMERGENCY CLASSIFICATION TEST COMPLETED SUCCESSFULLY');
    console.log(`Telemanas ID: ${telemanasId}`);
    console.log(`Call ID: ${callId}`);
    console.log(`Call Classification: ${testData.callClassification}`);
    console.log(`Caller Name: ${testData.callerProfile.name}`);
    console.log(`Emergency Complaints: ${testData.complaints.complaint1}, ${testData.complaints.complaint2}`);
    console.log('='.repeat(60));

    // // Step 17: Logout from application
    // await loginPage.logout();
    // console.log('Successfully logged out from Ameyo application');
});

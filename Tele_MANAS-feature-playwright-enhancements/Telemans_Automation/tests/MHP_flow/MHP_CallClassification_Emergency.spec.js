const { expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const testData = require('../../testdata/MHP_flow/testData_Emergency.json');
const { test, setupBeforeEach, setupAfterEach } = require('../../shared/commonHooks');

// Hooks for this file
test.beforeEach(setupBeforeEach);
test.afterEach(setupAfterEach);

test('@Sanity MHP Call Classification - Emergency Flow', async ({ page, context }) => {
    // Initialize page objects
    const po = new PoManager(page, context);

    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const crmAutomationPage = po.getCRMAutomationPage(page, context);
    const mhpCallerProfilePage = po.getMHPCallerProfilePage(page, context);

  
    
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
    await callerProfile.createNewCallerProfile();
    await callerProfile.setCallClassification(testData.callClassification);
    await callerProfile.fillCallerDetails(testData.callerData);


  // Step 9: Validate caller details
    const callerDetails = await callerProfile.validateCallerDetails();
    expect(callerDetails.name).toBe(testData.callerData.name);
    expect(callerDetails.telemanasId).toBeTruthy();
    telemanasId = callerDetails.telemanasId;
    
    // Step 10-11: Test video call initiation and consent
    const isVideoCallEnabled = await callerProfile.initiateVideoCall();
    expect(isVideoCallEnabled).toBe(true);
    

    const mhpCaseDetailsPage = po1.getMHPCaseDetailsPage(crmPage, context);
    // Step 12: Fill chief complaints
    await mhpCaseDetailsPage.fillChiefComplaints(testData.chiefComplaints);
    
    // Step 13: Fill history
    await mhpCaseDetailsPage.fillHistory(testData.historyData);
    
    // Step 14: Fill treatment history
    await mhpCaseDetailsPage.fillTreatmentHistory(testData.treatmentHistory);
    
    // Step 15: Fill MSE findings
    await mhpCaseDetailsPage.fillMSEFindings(testData.mseFindings);
    
    // Step 16: Save and proceed to clinical impression
    await mhpCaseDetailsPage.saveAndProceed();


    const mhpClinicalImpressionPage = po1.getMHPClinicalImpressionPage(crmPage, context);
    const mhpCallHistoryPage = po1.getMHPCallHistoryPage(page, context);
    
    // Step 17: Fill clinical impressions with ICD validations
    await mhpClinicalImpressionPage.fillClinicalImpressions(testData.clinicalImpressions);
    
    // Step 18: Fill plan of management
    await mhpClinicalImpressionPage.fillPlanOfManagement(testData.planOfManagement);
    
    // Step 19: Fill call details
    await mhpClinicalImpressionPage.fillCallDetails(testData.callDetails);
    await mhpClinicalImpressionPage.callDetailsNext();
    
    // Step 20: Fill referral info
    await mhpClinicalImpressionPage.fillReferralInfo(testData.referralInfo);
    
    // Step 21: Schedule callback
    await mhpClinicalImpressionPage.scheduleCallback(testData.callbackData);

    await mhpClinicalImpressionPage.validateCallPreview(testData);

    
    // Step 22: Preview and save case
    await mhpClinicalImpressionPage.previewAndSave();
    
    // Step 23: Disconnect from application
    await mhpCallHistoryPage.disconnectFromApplication();
    
    // Step 24-25: Validate call history
    const callHistoryData = await mhpCallHistoryPage.validateCallHistory({
        telemanasId: telemanasId,
        callClassification: testData.callClassification
    });
    
    expect(callHistoryData.telemanasId.trim()).toBe(telemanasId);
    expect(callHistoryData.callClassification.trim()).toBe(testData.callClassification);
    
    // Step 26: Get and store call ID
    callId = await mhpCallHistoryPage.getCallId();
    expect(callId).toBeTruthy();
    
    console.log(`Test completed successfully:
        Tele MANAS ID: ${telemanasId}
        Call Classification: ${testData.callClassification}
        Call ID: ${callId}`);

    // await mhpLoginPage.logout();

});
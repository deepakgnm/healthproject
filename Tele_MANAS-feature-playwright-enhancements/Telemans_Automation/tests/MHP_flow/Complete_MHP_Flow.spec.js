const { test, expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const testDataE = require('../../testdata/MHP_flow/testData_Emergency.json');
const testDataR = require('../../testdata/MHP_flow/testData_Routine.json');
const testDataI = require('../../testdata/MHP_flow/testData_Information.json');
const testDataP = require('../../testdata/MHP_flow/testData_Prank.json');
const testData_OnBehalf = require('../../testdata/MHP_flow/testData_OnBehalf.json');
const testData_HCW = require('../../testdata/MHP_flow/testData_HCW.json');
const { getCredentialsForMHP } = require('../../utils/envConfig');
const CounselorValidationHelper = require('../../utils/CounselorValidationHelper');


let context;
let page;
let po;

test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    po = new PoManager(page, context);
    const mhpLoginPage = po.getMHPLoginPage(page);
    await mhpLoginPage.navigate();
    await mhpLoginPage.login();


});

test('@Sanity MHP Call Classification - Emergency Flow', async () => {

    let telemanasId;
    let callId;

    const testData = testDataE;

    try {

        // Initialize page objects
        const po = new PoManager(page, context);

        const crmAutomationPage = po.getCRMAutomationPage(page, context);

        const mhpLoginPage = po.getMHPLoginPage(page);

        // Step 5: Get iframe src URL
        const iframeSrc = await mhpLoginPage.getIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 6: Open CRM automation and start call
        const crmPage = await crmAutomationPage.navigate();
        await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);


        const po1 = new PoManager(page, context, crmPage);

        // Step 7: Create new caller profile

        const callerProfile = po1.getMHPCallerProfilePage(crmPage, context);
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

        await crmPage.close(); // Close CRM tab to return to Ameyo portal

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

        await mhpCallHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in MHP Emergency Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }

});

test('@Sanity MHP Call Classification - Routine Flow', async () => {

    let telemanasId;
    let callId;
    const testData = testDataR;

    try {

        // Initialize page objects
        const po = new PoManager(page, context);
        const mhpLoginPage = po.getMHPLoginPage(page, context);
        const crmAutomationPage = po.getCRMAutomationPage(page, context);

        // Step 5: Get iframe src URL
        const iframeSrc = await mhpLoginPage.getIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 6: Open CRM automation and start call
        const crmPage = await crmAutomationPage.navigate();
        await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);

        const po1 = new PoManager(page, context, crmPage);

        // Step 7: Create new caller profile 

        const callerProfile = po1.getMHPCallerProfilePage(crmPage, context);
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
        await crmPage.close(); // Close CRM tab to return to Ameyo portal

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

        await mhpCallHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in MHP Routine Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }

});

test('@Sanity MHP Call Classification - Information Flow', async () => {
    // Initialize page objects
    const po = new PoManager(page, context);

    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const crmAutomationPage = po.getCRMAutomationPage(page, context);

    try {

        let telemanasId;
        let callId;
        const testData = testDataI;

        // Step 5: Get iframe src URL
        const iframeSrc = await mhpLoginPage.getIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 6: Open CRM automation and start call
        const crmPage = await crmAutomationPage.navigate();
        await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);

        const po1 = new PoManager(page, context, crmPage);

        // Step 7: Create new caller profile 

        const callerProfile = po1.getMHPCallerProfilePage(crmPage, context);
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


        // Step 14: Fill treatment history
        await mhpCaseDetailsPage.fillTreatmentHistory(testData.treatmentHistory);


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

        // await mhpClinicalImpressionPage.validateCallPreview(testData);

        await mhpClinicalImpressionPage.Preview();

        // Step 22: Preview and save case
        await mhpClinicalImpressionPage.previewAndSave();

        // Step 23: Disconnect from application
        await mhpCallHistoryPage.disconnectFromApplication();
        await crmPage.close(); // Close CRM tab to return to Ameyo portal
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

        await mhpCallHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in MHP Information Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity MHP Call Classification - Prank Flow', async () => {
    // Initialize page objects

    const po = new PoManager(page, context);

    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const crmAutomationPage = po.getCRMAutomationPage(page, context);


    try {

        let telemanasId;
        let callId;
        const testData = testDataP;


        // Step 5: Get iframe src URL
        const iframeSrc = await mhpLoginPage.getIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 6: Open CRM automation and start call
        const crmPage = await crmAutomationPage.navigate();
        await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);

        const po1 = new PoManager(page, context, crmPage);

        // Step 7: Create new caller profile 

        const callerProfile = po1.getMHPCallerProfilePage(crmPage, context);
        await callerProfile.createNewCallerProfile();
        await callerProfile.setClassificationPrank(testData.callClassification);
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

        // Step 14: Fill treatment history
        await mhpCaseDetailsPage.fillTreatmentHistory(testData.treatmentHistory);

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

        // await mhpClinicalImpressionPage.validateCallPreview(testData);
        await mhpClinicalImpressionPage.Preview();
        // // Step 22: Preview and save case
        await mhpClinicalImpressionPage.previewAndSave();

        // Step 23: Disconnect from application
        await mhpCallHistoryPage.disconnectFromApplication();
        await crmPage.close(); // Close CRM tab to return to Ameyo portal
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

        await mhpCallHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in MHP prank Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity MHP OnBehalf flow ', async () => {
    // Initialize page objects
    const po = new PoManager(page, context);
    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const crmAutomationPage = po.getCRMAutomationPage(page, context);


    try {

        let telemanasId;
        let callId;
        const testData = testData_OnBehalf;


        // Step 5: Get iframe src URL
        const iframeSrc = await mhpLoginPage.getIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 6: Open CRM automation and start call
        const crmPage = await crmAutomationPage.navigate();
        await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);

        const po1 = new PoManager(page, context, crmPage);

        // Step 7: Create new caller profile 

        const callerProfile = po1.getMHPCallerProfilePage(crmPage, context);
        await callerProfile.createNewCallerProfile();
        await callerProfile.setCallClassification(testData.callClassification);
        await callerProfile.fillOnBehalfDetails(testData.callerData);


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
        await crmPage.close(); // Close CRM tab to return to Ameyo portal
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

        await mhpCallHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in MHP onBehalf Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity MHP Health Care Worker flow', async () => {
    // Initialize page objects
    const po = new PoManager(page, context);
    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const crmAutomationPage = po.getCRMAutomationPage(page, context);

    try {

        let telemanasId;
        let callId;
        const testData = testData_HCW;
        // Step 5: Get iframe src URL
        const iframeSrc = await mhpLoginPage.getIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 6: Open CRM automation and start call
        const crmPage = await crmAutomationPage.navigate();
        await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);

        const po1 = new PoManager(page, context, crmPage);

        // Step 7: Create new caller profile

        const callerProfile = po1.getMHPCallerProfilePage(crmPage, context);
        await callerProfile.createNewCallerProfile();
        await callerProfile.setCallClassification(testData.callClassification);
        await callerProfile.fillHealthCareWorkerDetails(testData.callerData);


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
        await crmPage.close(); // Close CRM tab to return to Ameyo portal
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

        await mhpCallHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in MHP Health care worker Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity MHP - Incomplete call Flow', async () => {
    // Initialize page objects
    const po = new PoManager(page, context);
    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const crmAutomationPage = po.getCRMAutomationPage(page, context);

    try {

        let telemanasId;
        let callId;
        const testData = testDataE;

        // Step 5: Get iframe src URL
        const iframeSrc = await mhpLoginPage.getIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 6: Open CRM automation and start call
        const crmPage = await crmAutomationPage.navigate();
        await crmAutomationPage.startCall(iframeSrc, testData.phoneNumber);

        const po1 = new PoManager(page, context, crmPage);

        // Step 7: Create new caller profile 
        const callerProfile = po1.getMHPCallerProfilePage(crmPage, context);
        await callerProfile.createProfileForIncomplete();

        await callerProfile.selectIncomplete();

        const mhpCallHistoryPage = po1.getMHPCallHistoryPage(page, context);

        await mhpCallHistoryPage.disconnectFromApplication();
        await crmPage.close(); // Close CRM tab to return to Ameyo portal

        // Step 24-25: Validate call history
        const callHistoryData = await mhpCallHistoryPage.validateCallHistoryForIncomplete({
            telemanasId: telemanasId,
            callClassification: testData.callClassification
        });

        await mhpCallHistoryPage.checkIncompleteStatus();

        // Step 26: Get and store call ID
        callId = await mhpCallHistoryPage.getCallId();
        expect(callId).toBeTruthy();

        console.log(`Test completed successfully:
        Call ID: ${callId}`);

        await mhpCallHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in MHP Incomplete Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }

});

test('@Sanity MHP Interface Validation Flow', async () => {
    const validationHelper = new CounselorValidationHelper();
    const po = new PoManager(page, context);
    const mhpLoginPage = po.getMHPLoginPage(page, context);

    try {
        const validationResults = {};

        console.log('='.repeat(80));
        console.log('STARTING MHP INTERFACE VALIDATION TEST');
        console.log('='.repeat(80));

        // Step 1: Login to Ameyo application
        console.log('Step 1: Performing login to Ameyo portal');

        await mhpLoginPage.navigate();
        await mhpLoginPage.login();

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

        // Step 7: Generate comprehensive validation report
        console.log('Step 7: Generating validation report');
        const reportSummary = validationHelper.generateValidationReport(validationResults);
        const workflowValid = await validationHelper.validateCompleteWorkflow(validationResults);

        // Final assertions
        expect(parseFloat(reportSummary.successRate)).toBeGreaterThanOrEqual(80.0);
        expect(workflowValid).toBeTruthy();
        expect(validationResults['Login Process']).toBeTruthy();
        expect(validationResults['Homepage Load']).toBeTruthy();

        console.log('\\nCOUNSELOR INTERFACE VALIDATION TEST COMPLETED SUCCESSFULLY!');
        console.log(`Final Success Rate: ${reportSummary.successRate}%`);

    } catch (error) {
        console.error('System Error in MHP HomePage Validations Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity MHP Change Password flow', async () => {
    // Initialize page objects

    const po = new PoManager(page, context);
    const loginPage = po.getLoginPage(page);
    const mhpLoginPage = po.getMHPLoginPage(page, context);
    const counselorPage = po.getHomePage(page, context);
    const changePasswordPage = po.getChangePasswordPage(page);

    try {

        const credentials = getCredentialsForMHP();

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

    } catch (error) {
        console.error('System Error in MHP Change Password Flow Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            await mhpLoginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test.afterAll(async () => {
    const homePage = po.getHomePage(page);
    await homePage.logout();
    await context.close();
});


const { test, expect } = require('@playwright/test');
const PoManager = require('../../pages/PoManager');
const testDataE = require('../../testdata/Counselor_flow/testData_Emergency.json');
const testDataR = require('../../testdata/Counselor_flow/testData_Routine.json');
const testDataI = require('../../testdata/Counselor_flow/testData_Information.json');
const testDataP = require('../../testdata/Counselor_flow/testData_Prank.json');
const testData_OnBehalf = require('../../testdata/Counselor_flow/testData_OnBehalf.json');
const testData_HCW = require('../../testdata/Counselor_flow/testData_HCW.json');
const { getCredentials } = require('../../utils/envConfig');
const CounselorValidationHelper = require('../../utils/CounselorValidationHelper');


let context;
let page;
let po;

test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    po = new PoManager(page, context);
    const loginPage = po.getLoginPage(page);
    await loginPage.navigate();
    await loginPage.login();


});

test('@Sanity Counsellor Call Classification - Emergency Flow', async () => {

    let telemanasId;
    let callId;
    const testData = testDataE;

    try {
        const po = new PoManager(page, context);

        // Step 2: Select campaign
        const campaignPage = po.getCampaignSelectionPage(page);

        // Step 3: Extract iframe src
        const iframeSrc = await campaignPage.extractIframeSrc();
        expect(iframeSrc).toBeTruthy();

        // Step 4: Navigate to CRM & start call
        const crmPage = po.getCRMAutomationPage(page, context);
        const crmTab = await crmPage.navigate();
        await crmPage.startCall(iframeSrc, testData.phoneNumber);

        // Step 5: Resolve iframe frame (single iframe)
        const frame = crmPage.getFrame();
        const po1 = new PoManager(page, context, frame, crmTab);

        // Step 5: Caller profile
        const callerProfilePage = po1.getCallerProfilePage(frame, crmTab);
        await callerProfilePage.createNewCaller();
        await callerProfilePage.fillCallerDetails(testData.callerProfile);
        await callerProfilePage.saveProfile();
        await callerProfilePage.closeProfile();

        // Step 6: Complaints
        const complaintsPage = po1.getComplaintsPage(frame, crmTab);
        await complaintsPage.selectMultipleComplaints([
            testData.complaints.complaint1,
            testData.complaints.complaint2
        ]);

        await complaintsPage.selectCallClassification(testData.callClassification);
        await complaintsPage.fillComplaintsAndInterventions(testData.complaintsText);
        await complaintsPage.saveCaseDetails();

        // Step 7: Call details
        const callDetailsPage = po1.getCallDetailsPage(frame, crmTab);
        await callDetailsPage.fillCallSuccessful(testData.callDetails.callSuccessful);
        await callDetailsPage.fillTrailCall(testData.callDetails.trailCall);
        await callDetailsPage.clickNext();

        telemanasId = await callDetailsPage.getTelemanasId();

        await callDetailsPage.fillReferralInfo(
            testData.referralInfo.type,
            testData.referralInfo.details
        );
        await callDetailsPage.clickReferralNext();

        // Step 8: Callback
        const callbackPage = po1.getCallbackPage(frame, crmTab);
        await callbackPage.selectTrailCallback();
        await callbackPage.selectConsent();
        await callbackPage.selectRandomDateTime();
        await callbackPage.fillReason(testData.callback.reason);
        await callbackPage.scheduleCallback();

        await callbackPage.selectSourceOfInformation(
            testData.sourceOfInformation
        );
        await callbackPage.fillMerits();
        await callbackPage.saveAndSubmit();
        await callbackPage.disconnect();

        await crmTab.close(); // Close CRM tab to return to Ameyo portal
        // Step 9: Call history validation
        // await page.bringToFront();
        await page.waitForTimeout(2000);

        const callHistoryPage = po1.getCallHistoryPage(page);
        await callHistoryPage.navigateToCallHistory();
        await callHistoryPage.refreshCallHistory();
        await callHistoryPage.openLatestCall();

        if (!telemanasId) {
            const dialog = await callHistoryPage
                .getFrame()
                .then(f => f.locator('[role="dialog"]'));
            const idText = await dialog
                .locator('text=Tele MANAS ID:')
                .locator('..')
                .textContent();
            telemanasId = idText.replace('Tele MANAS ID:', '').trim();
        }

        expect(await callHistoryPage.validateTelemanasId(telemanasId)).toBeTruthy();
        expect(
            await callHistoryPage.validateCallClassification(
                testData.callClassification
            )
        ).toBeTruthy();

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

        await callHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity Counsellor Call Classification - Routine Flow', async () => {
    let iframeSrc;
    let telemanasId;
    let callId;
    const testData = testDataR;

    try {

        const po = new PoManager(page, context);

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
        await complaintsPage.selectCallClassification("Routine");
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

        await crmTab.close(); // Close CRM tab to return to Ameyo portal

        // Step 14: Validate call history - switch back to Ameyo portal tab
        // await page.bringToFront();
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
        console.log('ROUTINE CLASSIFICATION TEST COMPLETED SUCCESSFULLY');
        console.log(`Telemanas ID: ${telemanasId}`);
        console.log(`Call ID: ${callId}`);
        console.log(`Call Classification: ${testData.callClassification}`);
        console.log(`Caller Name: ${testData.callerProfile.name}`);
        console.log(`Routine Complaints: ${testData.complaints.complaint1}, ${testData.complaints.complaint2}`);
        console.log('='.repeat(60));

        await callHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity Counsellor Call Classification - Information Flow', async () => {
    let iframeSrc;
    let telemanasId;
    let callId;

    const testData = testDataI;

    try {
        // Step 1: Login to Ameyo application
        const po = new PoManager(page, context);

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
        await complaintsPage.selectCallClassification("Information");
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

        await crmTab.close(); // Close CRM tab to return to Ameyo portal
        // Step 14: Validate call history - switch back to Ameyo portal tab
        // await page.bringToFront();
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
        console.log('INFORMATION CLASSIFICATION TEST COMPLETED SUCCESSFULLY');
        console.log(`Telemanas ID: ${telemanasId}`);
        console.log(`Call ID: ${callId}`);
        console.log(`Call Classification: ${testData.callClassification}`);
        console.log(`Caller Name: ${testData.callerProfile.name}`);
        console.log(`Information Request: ${testData.complaints.complaint1}, ${testData.complaints.complaint2}`);
        console.log('='.repeat(60));

        await callHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }

});

test('@Sanity Counsellor Call Classification - Prank Flow', async () => {
    let iframeSrc;
    let telemanasId;
    let callId;
    const testData = testDataP;

    try {

        const po = new PoManager(page, context);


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
        await complaintsPage.selectCallClassification("Prank");
        await complaintsPage.selectPrankType();
        await complaintsPage.fillComplaintsAndInterventions(testData.complaintsText);
        await complaintsPage.saveCaseDetails();

        // Step 8: Fill call details and get Telemanas ID
        const callDetailsPage = po1.getCallDetailsPage(frame, crmTab);
        await callDetailsPage.fillCallSuccessful(testData.callDetails.callSuccessful);
        await callDetailsPage.fillTrailCall(testData.callDetails.trailCall);

        // Extract Telemanas ID from Call Details page
        telemanasId = await callDetailsPage.getTelemanasId();
        if (!telemanasId) {
            console.log('Warning: Could not extract Telemanas ID from UI, will validate from call history');
        }

        const callbackPage = po1.getCallbackPage(frame, crmTab);
        // Step 9: Save and disconnect using prank-specific method
        await callbackPage.saveAndSubmit('prank');
        await callbackPage.disconnect();

        await crmTab.close(); // Close CRM tab to return to Ameyo portal

        // Step 10: Validate call history - switch back to Ameyo portal tab
        // await page.bringToFront();
        await page.waitForTimeout(2000); // Allow tab switch to complete

        const callHistoryPage = po1.getCallHistoryPage(page);
        await callHistoryPage.navigateToCallHistory();
        await callHistoryPage.refreshCallHistory();
        await callHistoryPage.openLatestCall();

        // Step 11: Validate Telemanas ID and Call Classification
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

        // Step 12: Extract and store Call ID
        callId = await callHistoryPage.getCallId();
        expect(callId).toBeTruthy();

        console.log('='.repeat(60));
        console.log('PRANK CLASSIFICATION TEST COMPLETED SUCCESSFULLY');
        console.log(`Telemanas ID: ${telemanasId}`);
        console.log(`Call ID: ${callId}`);
        console.log(`Call Classification: ${testData.callClassification}`);
        console.log(`Caller Name: ${testData.callerProfile.name}`);
        console.log(`Prank Call Handled: ${testData.complaints.complaint1}, ${testData.complaints.complaint2}`);
        console.log('='.repeat(60));

        await callHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity Counsellor OnBehalf flow ', async () => {
    let iframeSrc;
    let telemanasId;
    let callId;
    const testData = testData_OnBehalf;

    try {
        const po = new PoManager(page, context);

        // // Step 2: Select voice campaign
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
        await callerProfilePage.createNewCaller('on behalf');
        await callerProfilePage.fillOnBehalfDetails(testData.callerProfile);
        await callerProfilePage.saveProfile();
        await callerProfilePage.closeProfile();

        // Step 6: Select complaints
        const complaintsPage = po1.getComplaintsPage(frame, crmTab);
        await complaintsPage.selectMultipleComplaints([
            testData.complaints.complaint1,
            testData.complaints.complaint2
        ]);

        // Step 7: Fill call classification, complaints text, and save
        await complaintsPage.selectCallClassification("Routine");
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

        await crmTab.close(); // Close CRM tab to return to Ameyo portal

        // Step 14: Validate call history - switch back to Ameyo portal tab
        // await page.bringToFront();
        await page.waitForTimeout(2000); // Allow tab switch to complete

        const callHistoryPage = po.getCallHistoryPage(page);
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
        console.log('On Behalf TEST COMPLETED SUCCESSFULLY');
        console.log(`Telemanas ID: ${telemanasId}`);
        console.log(`Call ID: ${callId}`);
        console.log(`Call Classification: ${testData.callClassification}`);
        console.log(`Caller Name: ${testData.callerProfile.name}`);
        console.log(`Routine Complaints: ${testData.complaints.complaint1}, ${testData.complaints.complaint2}`);
        console.log('='.repeat(60));

        await callHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity Counsellor Health Care Worker Flow', async () => {
    let iframeSrc;
    let telemanasId;
    let callId;
    const testData = testData_HCW;

    try {

        const po = new PoManager(page, context);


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
        await callerProfilePage.createNewCaller('Health Care Worker');
        await callerProfilePage.fillHealthCareWorkerDetails(testData.callerProfile);
        await callerProfilePage.saveProfile();
        await callerProfilePage.closeProfile();

        // Step 6: Select complaints
        const complaintsPage = po1.getComplaintsPage(frame, crmTab);
        await complaintsPage.selectMultipleComplaints([
            testData.complaints.complaint1,
            testData.complaints.complaint2
        ]);

        // Step 7: Fill call classification, complaints text, and save
        await complaintsPage.selectCallClassification("Routine");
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

        await crmTab.close(); // Close CRM tab to return to Ameyo portal

        // Step 14: Validate call history - switch back to Ameyo portal tab
        // await page.bringToFront();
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
        console.log('Health Care Worker TEST COMPLETED SUCCESSFULLY');
        console.log(`Telemanas ID: ${telemanasId}`);
        console.log(`Call ID: ${callId}`);
        console.log(`Call Classification: ${testData.callClassification}`);
        console.log(`Caller Name: ${testData.callerProfile.name}`);
        console.log(`Routine Complaints: ${testData.complaints.complaint1}, ${testData.complaints.complaint2}`);
        console.log('='.repeat(60));

        await callHistoryPage.CloseCallHistoryPage();

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity Counsellor Incomplete call flow ', async () => {
    let iframeSrc;
    let telemanasId;
    let callId;
    const testData = testDataR;

    try {
        const po = new PoManager(page, context);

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

        const callerProfilePage = po1.getCallerProfilePage(frame, page);

        await callerProfilePage.createProfileForIncomplete();

        const complaintsPage = po1.getComplaintsPage(frame, page);
        // Step 7: Fill call classification, complaints text, and save
        await complaintsPage.selectCallClassification(testData.callClassification);
        await complaintsPage.fillComplaintsAndInterventions(testData.complaintsText);
        await complaintsPage.saveCaseDetailsForIncomplete();

        await callerProfilePage.selectIncomplete();

        const callbackPage = po1.getCallbackPage(frame, crmTab);

        await callbackPage.disconnect();

        await crmTab.close(); // Close CRM tab to return to Ameyo portal

        // Step 14: Validate call history - switch back to Ameyo portal tab
        // await page.bringToFront();
        await page.waitForTimeout(2000); // Allow tab switch to complete

        const callHistoryPage = po.getCallHistoryPage(page);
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
        console.log('Incomplete TEST COMPLETED SUCCESSFULLY');
        console.log(`Telemanas ID: ${telemanasId}`);
        console.log(`Call ID: ${callId}`);
        console.log(`Call Classification: ${testData.callClassification}`);
        console.log(`Caller Name: ${testData.callerProfile.name}`);
        console.log(`Routine Complaints: ${testData.complaints.complaint1}, ${testData.complaints.complaint2}`);
        console.log('='.repeat(60));

        await callHistoryPage.CloseCallHistoryPage();
    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity  counsellor HomePage Validations', async () => {
    const validationHelper = new CounselorValidationHelper();
    const validationResults = {};

    try {

        console.log('='.repeat(80));
        console.log('STARTING COUNSELOR INTERFACE VALIDATION TEST');
        console.log('='.repeat(80));

        const po = new PoManager(page, context);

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

        // Re-validate welcome message after wait
        await page.waitForTimeout(2000);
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


        // Step 7: Generate comprehensive validation report
        console.log('\\nStep 7: Generating validation report');
        const reportSummary = validationHelper.generateValidationReport(validationResults);
        const workflowValid = await validationHelper.validateCompleteWorkflow(validationResults);

        // Final assertions
        expect(parseFloat(reportSummary.successRate)).toBeGreaterThanOrEqual(80.0);
        expect(workflowValid).toBeTruthy();


        console.log('\\nCOUNSELOR INTERFACE VALIDATION TEST COMPLETED SUCCESSFULLY!');
        console.log(`Final Success Rate: ${reportSummary.successRate}%`);

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
        } catch (cleanupError) {
            console.log('Cleanup failed:', cleanupError.message);
        }

        throw error; // Re-throw to fail the test
    }
});

test('@Sanity Counsellor Change Password flow', async () => {
    // Initialize page objects
    const po = new PoManager(page);
    const loginPage = po.getLoginPage(page);
    const homePage = po.getHomePage(page);
    const changePasswordPage = po.getChangePasswordPage(page);

    const creds = getCredentials();

    try {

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

    } catch (error) {
        console.error('System Error in Test:', error.message);
        console.error('Full Error Stack:', error.stack);

        // Ensure cleanup on failure
        try {
            await page.bringToFront();
            const loginPage = new PoManager(page, context).getLoginPage(page);
            await loginPage.logout();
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

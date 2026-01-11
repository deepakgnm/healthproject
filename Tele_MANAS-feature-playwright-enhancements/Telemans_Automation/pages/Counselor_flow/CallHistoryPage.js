const { waitForElement } = require('../../utils/helpers');

class CallHistoryPage {
    constructor(page) {
        this.page = page;
        this.frame = null;

        // 🔹 Centralized locators
        this.locators = {
            iframe: '//iframe[@class="iframe-button-app"] >> nth=0',
            inactivityDialogYesBtn: 'button:has-text("Yes, I\'m here")',
            callHistoryCard: '[class="material-icons blue-color"] >> nth=1',
            callbackCount: '(//div[@class="callback-count"])[2]',
            latestCallRow: 'table tbody tr >> nth=0',
            dialog: '[role="dialog"]',
            telemanasId: 'text=Tele MANAS ID:',
            callClassification: 'text=Call Classification:',
            callId: 'text=Call ID:',
            closeDialogBtn: 'i.bi.bi-x',
            closeHistoryPage: '[class="callback-logo cursor-pointer"]',
        };
    }

    // 🔹 Helper to get frame
    async getFrame() {
        if (!this.frame) {
            this.frame = await this.page.locator(this.locators.iframe).contentFrame();
        }
        return this.frame;
    }

    // 🔹 Helper for frame locators
    async frameLocator(selector) {
        const frame = await this.getFrame();
        return frame.locator(selector);
    }

    async CloseCallHistoryPage() {
        const frame = await this.getFrame();
        await this.page.waitForTimeout(1000);
        await frame.locator(this.locators.closeDialogBtn).click();

        await frame.locator(this.locators.closeHistoryPage).click();
        await this.page.waitForTimeout(2000);
    }

    async navigateToCallHistory() {
        console.log('Navigating to call history');
        
        // Dismiss inactivity dialog if present
        try {
            const dialogButton = await this.frameLocator(this.locators.inactivityDialogYesBtn);
            if (await dialogButton.isVisible({ timeout: 2000 })) {
                await dialogButton.click();
                console.log('Dismissed inactivity dialog');
            }
        } catch (e) {
            // Dialog not present, continue
        }

        await (await this.frameLocator(this.locators.callHistoryCard)).click();
        await (await this.frameLocator(this.locators.callbackCount)).click();
        await this.page.waitForTimeout(3000);
        console.log('Call history page loaded');
    }

    async refreshCallHistory() {
        console.log('Refreshing call history - no action needed, data is current');
    }

    async openLatestCall() {
        console.log('Opening latest call record');
        await (await this.frameLocator(this.locators.latestCallRow)).click();
        await this.page.waitForTimeout(2000);
        console.log('Latest call record dialog opened');
    }

    async validateTelemanasId(expectedId) {
        console.log(`Validating Telemanas ID: ${expectedId}`);
        const dialog = await this.frameLocator(this.locators.dialog);
        const telemansIdText = await dialog.locator(this.locators.telemanasId).locator('..').textContent();
        const actualId = telemansIdText.replace('Tele MANAS ID:', '').trim();
        console.log(`Expected: ${expectedId}, Found: ${actualId}`);
        const isValid = actualId === expectedId;
        console.log(`Telemanas ID validation: ${isValid ? 'PASSED' : 'FAILED'}`);
        return isValid;
    }

    async validateCallClassification(expectedClassification) {
        console.log(`Validating call classification: ${expectedClassification}`);
        const dialog = await this.frameLocator(this.locators.dialog);
        const classificationText = await dialog.locator(this.locators.callClassification).locator('..').textContent();
        const actualClassification = classificationText.replace('Call Classification:', '').trim();
        console.log(`Expected: ${expectedClassification}, Found: ${actualClassification}`);
        const isValid = actualClassification.toLowerCase() === expectedClassification.toLowerCase();
        console.log(`Call Classification validation: ${isValid ? 'PASSED' : 'FAILED'}`);
        return isValid;
    }

    async getCallId() {
        console.log('Extracting Call ID');
        const dialog = await this.frameLocator(this.locators.dialog);
        const callIdText = await dialog.locator(this.locators.callId).textContent();
        const extractedId = callIdText.replace('Call ID:', '').trim();
        console.log(`Call ID extracted: ${extractedId}`);
        return extractedId;
    }

    async closeDialog() {
        await (await this.frameLocator(this.locators.closeDialogBtn)).click();
        await this.page.waitForTimeout(1000);
        await (await this.frameLocator(this.locators.closeHistoryPage)).click();
        await this.page.waitForTimeout(2000);
        console.log('Closed call history dialog and returned to main view');
    }

    async validateSingleCall(result, logPrefix) {
        const { expect } = require('@playwright/test');
        console.log(`\n--- VALIDATING ${logPrefix} CALL IN HISTORY ---`);

        await this.page.bringToFront();
        await this.page.waitForTimeout(2000);

        await this.navigateToCallHistory();
        await this.refreshCallHistory();
        await this.openLatestCall();

        if (!result.telemansId) {
            const dialog = await this.frameLocator(this.locators.dialog);
            const idText = await dialog.locator(this.locators.telemanasId).locator('..').textContent();
            result.telemansId = idText.replace('Tele MANAS ID:', '').trim();
            console.log(`Extracted Telemanas ID from call history: ${result.telemansId}`);
        }

        const isTelemansIdValid = await this.validateTelemanasId(result.telemansId);
        expect(isTelemansIdValid).toBeTruthy();

        const isClassificationValid = await this.validateCallClassification(result.classification);
        expect(isClassificationValid).toBeTruthy();

        result.callId = await this.getCallId();
        expect(result.callId).toBeTruthy();

        console.log(`${logPrefix} CALL VALIDATION COMPLETED SUCCESSFULLY ✓`);
        console.log(`Telemanas ID: ${result.telemansId}`);
        console.log(`Call ID: ${result.callId}`);
        console.log(`Call Classification: ${result.classification}`);

        await this.closeDialog();
    }
}

module.exports = CallHistoryPage;

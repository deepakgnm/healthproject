const { waitForElement } = require('../../utils/helpers');

class CallDetailsPage {
    constructor(frame, page) {
        this.frame = frame;
        this.page = page;

        // 🔹 Centralized locators
        this.locators = {
            callSuccessfulYes: 'input[formcontrolname="callResulationType"][value="Yes"]',
            trailCallYes: '#customRadioInline12',
            callDetailsNext: 'button[data-msg="Call Details Next"]',
            telemanasId: 'p:has(span.labelNew:has-text("Tele MANAS ID:")) >> span.sec-color',
            referralCheckbox: '#mat-mdc-checkbox-3-input',
            referralDetails: '#otherReason',
            referralNext: '[data-msg="Referral Next"]',
        };
    }

    // 🔹 Helper for frame locators
    frameLocator(selector) {
        return this.frame.locator(selector);
    }

    async fillCallSuccessful(value = 'Yes') {
        console.log(`Setting call successful to: ${value}`);
        // Currently only supports Yes
        await this.frameLocator(this.locators.callSuccessfulYes).click();
        await this.page.waitForTimeout(500);
        console.log('Call successful status set');
    }

    async fillTrailCall(value = 'Yes') {
        console.log(`Setting trail call to: ${value}`);
        // Currently only supports Yes
        await this.frameLocator(this.locators.trailCallYes).click();
        await this.page.waitForTimeout(500);
        console.log('Trail call status set');
    }

    async clickNext() {
        console.log('Moving to Referral section');
        await this.frameLocator(this.locators.callDetailsNext).click();
        await this.page.waitForTimeout(1000);
    }

    async getTelemanasId() {
        console.log('Extracting Telemanas ID from Call Details page');
        try {
            await this.page.waitForTimeout(1000);
            const idText = await this.frameLocator(this.locators.telemanasId).textContent();
            console.log(`Telemanas ID: ${idText}`);
            return idText.trim();
        } catch (e) {
            console.log('Could not extract Telemanas ID yet');
            return null;
        }
    }

    async fillReferralInfo(type, details) {
        console.log(`Filling referral info: ${type}`);
        await this.frameLocator(this.locators.referralCheckbox).click();
        await this.page.waitForTimeout(500);
        await this.frameLocator(this.locators.referralDetails).fill(details);
        console.log('Referral information filled');
    }

    async clickReferralNext() {
        console.log('Clicking Next button from Referral section');
        await this.frameLocator(this.locators.referralNext).click();
        await this.page.waitForTimeout(1000);
        console.log('Moved to Callback section');
    }
}

module.exports = CallDetailsPage;


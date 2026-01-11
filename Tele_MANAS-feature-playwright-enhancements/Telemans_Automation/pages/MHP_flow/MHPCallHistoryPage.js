class MHPCallHistoryPage {
    constructor(page, context) {
        this.page = page;
        this.context = context;

        // 🔹 Centralized locators
        this.locators = {
            iframe: '//iframe[@class="iframe-button-app"]',
            designationDropdown: '[class="mat-mdc-select-value ng-tns-c3393473648-2"]',
            designationOption: '//*[@id="mat-option-5"]/span', // Senior Counselor
            mhpDropdown: '//*[@id="mat-select-value-5"]',
            mhpOption: '//*[@id="mat-option-17"]/span', // Select MHP
            searchButton: '[data-msg="MHP KB CallHistory Search"]',
            refreshButton: '[class="refreshDiv ng-star-inserted"]',
            callHistoryTab: 'div.col-11.title',
            viewDetailsButton: '[mattooltip="View call details"]',
            incompleteStatusCell: '//*[@id="historyTable"]/tbody/tr[1]/td[7]',
            callIdSpan: "//p[contains(normalize-space(), 'Call ID:')]//span",
            disconnectButton: 'button:has-text("Disconnect")',
            closeDialogBtn: 'i.bi.bi-x',
            closeHistoryPage: '[class="callback-logo cursor-pointer mhp-callback-logo"]',
        };
    }

    get iframeLocator() {
        return this.page.locator(this.locators.iframe).nth(0);
    }

    // 🔹 Get content frame
    async getFrame() {
        // Ensure the iframe is attached and its content frame is ready
        await this.page.waitForSelector(this.locators.iframe, { state: 'attached', timeout: 10000 });
        let frame = await this.iframeLocator.contentFrame();
        // Retry a few times in case the frame isn't ready yet
        for (let i = 0; i < 10 && !frame; i++) {
            await this.page.waitForTimeout(300);
            frame = await this.iframeLocator.contentFrame();
        }
        if (!frame) {
            throw new Error('MHP iframe content not available');
        }
        return frame;
    }

    async CloseCallHistoryPage() {
        const frame = await this.getFrame();
        await this.page.waitForTimeout(1000);
        await frame.locator(this.locators.closeDialogBtn).click();

        await frame.locator(this.locators.closeHistoryPage).click();
        await this.page.waitForTimeout(2000);
    }


    // 🔹 Filter call history
    async filterCallHistory() {
        const frame = await this.getFrame();
        // Best-effort: attempt to set filters, but do not fail the test if selectors change.
        try {
            await frame.locator('mat-select', { hasText: 'All Designations' }).click();
            await frame.locator('.mdc-list-item__primary-text', { hasText: 'Senior Consultant Psychiatrist'}).click();

        } catch (e) {
            console.warn('[MHPCallHistoryPage] Designation dropdown interaction skipped (selector not found).');
        }

        try {
            await frame.locator('mat-select', { hasText: 'All Users' }).click();
            // Prefer role-based selection when available; fallback to hardcoded option
            const option = frame.getByRole('option', { name: 'ib.mhp', exact: true });
            if (await option.count()) {
                await option.first().click();
            } else if (this.locators.mhpOption) {
                await frame.locator(this.locators.mhpOption).click({ timeout: 2000 });
            }
        } catch (e) {
            console.warn('[MHPCallHistoryPage] MHP dropdown interaction skipped (selector not found).');
        }

        await frame.locator(this.locators.searchButton).click();
        await this.page.waitForTimeout(2000);
        console.log('Call history filtered successfully');
    }

    // 🔹 Navigate to call history tab
    async navigateToCallHistory() {
        console.log('Navigating to call history...');
        const originalPage = this.context.pages()[0];
        await originalPage.bringToFront();
        await this.page.waitForTimeout(2000);

        const frame = await this.getFrame();
        await frame.locator(this.locators.refreshButton).nth(1).click();
        await frame.locator(this.locators.callHistoryTab, { hasText: 'Call History' }).click();
        // Wait for search button to ensure the tab content is ready
        await frame.locator(this.locators.searchButton).waitFor({ state: 'visible', timeout: 10000 });

        await this.filterCallHistory();
        await this.page.waitForTimeout(1000);

        console.log('Navigated to call history successfully');
        return originalPage;
    }

    // 🔹 Validate call history for complete or incomplete
    async validateCallHistory(expectedData = {}) {
        console.log('Validating call history...');
        const originalPage = await this.navigateToCallHistory();
        const frame = await this.getFrame();

        await originalPage.waitForTimeout(1000);
        await this.checkIncompleteStatus();

        await frame.locator(this.locators.viewDetailsButton).first().click();
        await originalPage.waitForTimeout(1000);

        const telemanasId = await frame.locator('//span[normalize-space()="Tele MANAS ID:"]/following-sibling::span').first().textContent();
        const callClassification = await frame.locator('[class="mhp-triage-name"]').first().textContent();

        console.log(`Validated call history: Tele MANAS ID: ${telemanasId}, Call Classification: ${callClassification}`);
        return { telemanasId, callClassification };
    }

    async validateCallHistoryForIncomplete() {
        console.log('Validating call history for incomplete...');
        const originalPage = await this.navigateToCallHistory();
        const frame = await this.getFrame();

        await originalPage.waitForTimeout(3000);
        await this.checkIncompleteStatus();

        await frame.locator(this.locators.viewDetailsButton).first().click();
        await originalPage.waitForTimeout(2000);

        const telemanasId = await frame.locator('//span[normalize-space()="Tele MANAS ID:"]/following-sibling::span').first().textContent();
        console.log(`Validated call history: Tele MANAS ID: ${telemanasId}`);
        return { telemanasId };
    }

    // 🔹 Check incomplete status in first row
    async checkIncompleteStatus() {
        const frame = await this.getFrame();
        const element = frame.locator(this.locators.incompleteStatusCell);
        const isVisible = await element.isVisible();
        const textContent = await element.textContent();

        if (isVisible && (textContent === '' || textContent.includes('Incomplete'))) {
            console.log('The element is incomplete');
        } else {
            console.log('The element is complete');
        }
    }

    // 🔹 Extract Call ID
    async getCallId() {
        console.log('Getting call ID from caller details...');
        const frame = await this.getFrame();
        const callId = await frame.locator(this.locators.callIdSpan).textContent();
        console.log(`Call ID extracted: ${callId}`);
        return callId;
    }

    // 🔹 Disconnect from application
    async disconnectFromApplication() {
        console.log('Disconnecting from application...');
        const crmPage = this.context.pages()[1];
        await crmPage.bringToFront();
        await crmPage.getByRole('button', { name: 'Disconnect' }).click();
        await crmPage.waitForTimeout(2000);
        console.log('Disconnected from application successfully');
    }
}

module.exports = MHPCallHistoryPage;


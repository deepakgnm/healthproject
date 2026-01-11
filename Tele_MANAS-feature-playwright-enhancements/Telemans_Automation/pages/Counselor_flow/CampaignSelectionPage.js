const { waitForElement } = require('../../utils/helpers');
import { expect } from '@playwright/test';

class CampaignSelectionPage {
    constructor(page) {
        this.page = page;
        // Locators
        this.frameLocator1=page.locator('//iframe[@class="iframe-button-app"]').nth(0).contentFrame();
        this.voiceCampaignTab = () => this.page.getByText('Voice Campaign');
        this.stateDropdown = () => this.page.locator('select');
        this.campaignDropdown = () => this.page.getByRole('textbox', { name: 'Select Voice Campaign' });
        this.nextButton = () => this.page.getByRole('button', { name: 'Next' });
        this.campaignSelectionHeading = () => this.page.getByRole('heading', { name: 'Campaign Selection' });
        this.greetingHeader = () => this.frameLocator1.locator('div.header-content h3:has-text("Good Morning, MHP Automation user")');
        this.callHistorySection = () => this.frameLocator1.locator('.col-11.title').filter({ hasText: 'Call History' }).first();

    }

    async selectVoiceCampaign() {
        console.log('Voice Campaign');
        await this.voiceCampaignTab().click();
    }

    async validateMHPLogin(){
        // Check if the element is visible
        await expect(this.greetingHeader()).toBeVisible();
    }


    async validateCampaignSelectionPage() {
        console.log('Validating campaign selection page is visible');
        await this.page.waitForTimeout(5000);
        const isVisible = await this.campaignSelectionHeading().isVisible();
        console.log('Campaign selection page validation:', isVisible);
        return isVisible;
    }

    async selectCampaign(campaignName) {
        console.log(`Selecting campaign: ${campaignName}`);
        await this.campaignDropdown().click();
        await this.page.getByRole('treeitem', { name: campaignName }).click();
        console.log(`Campaign ${campaignName} selected`);
    }

    async clickNext() {
        console.log('Clicking Next button');
        await this.nextButton().click();

        await this.page.waitForTimeout(25000);
        // Wait for iframe to load
        console.log('Navigated to home page');
    }

    async extractIframeSrc() {
        console.log('Extracting iframe source URL');

        await this.callHistorySection().waitFor({ state: 'visible', timeout: 600000 });
        // await this.callHistorySection().waitFor({ waitUntil: 'domcontentloaded', timeout: 600000 });
        // await this.page.waitForTimeout(40000);
        const iframeSrc = await this.page.evaluate(() => {
            const iframe = document.querySelector('.iframe-button-app');
            return iframe ? iframe.src : null;
        });
        console.log(`Iframe src extracted: ${iframeSrc}`);
        return iframeSrc;
    }
}

module.exports = CampaignSelectionPage;

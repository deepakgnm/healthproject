import { expect } from '@playwright/test';

class HomePage {
    constructor(page) {
        this.page = page;
        
        // Main navigation locators
        this.homeNavigation = () => this.page.locator('a').filter({ hasText: 'Home' });
        this.callHistoryNavigation = () => this.page.locator('a').filter({ hasText: 'Call Details' });
        
        // Knowledge Base iframe locators
        this.knowledgeBaseIframe = () => this.page.frameLocator('iframe[class="iframe-button-app"]');
        
        // Homepage elements within iframe
        this.welcomeHeading = () => this.knowledgeBaseIframe().getByText('Good Afternoon, IB Counsellor Automation');
        this.changePasswordButton = () => this.knowledgeBaseIframe().getByRole('button', { name: 'Change Password' });
        this.joinSupportMeetingLink = () => this.knowledgeBaseIframe().getByRole('button', { name: 'Join Support Meeting' });
        
        // Call management elements
        this.callHistorySection = () => this.knowledgeBaseIframe().locator('.col-11.title').filter({ hasText: 'Call History' }).first();
        this.callbacksSection = () => this.knowledgeBaseIframe().getByText('Callbacks').first();
        this.phoneDialerInput = () => this.knowledgeBaseIframe().getByRole('textbox', { name: 'Enter 10 digit phone number' });
        this.phoneDialerCallButton = () => this.knowledgeBaseIframe().getByRole('button', { name: 'Call' });
        
        // Tele MANAS Resources section
        this.teleManasResourcesTitle = () => this.knowledgeBaseIframe().getByText('Tele MANAS Resources');
        this.faqLink = () => this.knowledgeBaseIframe().locator('p:has-text("Frequently Asked Questions")');
        this.userGuidelinesLink = () => this.knowledgeBaseIframe().locator('p:has-text("Tele MANAS User Software Guidelines")');
        this.trainingVideoEnglishLink = () => this.knowledgeBaseIframe().locator('p:has-text("Counselling Training Video (English)")');
        this.trainingVideoHindiLink = () => this.knowledgeBaseIframe().locator('p:has-text("Counselling Training Video (Hindi)")');
        this.teleManasWebsiteLink = () => this.knowledgeBaseIframe().locator('p:has-text("Tele MANAS Website")');
        
        // Counselling Resources section
        this.counsellingResourcesTitle = () => this.knowledgeBaseIframe().getByText('Counselling Resources');
        this.courseContentLink = () => this.knowledgeBaseIframe().locator('p:has-text("Course content for Tele MANAS Counsellors")');
        this.pointOfCareGuideLink = () => this.knowledgeBaseIframe().locator('p:has-text("Point of Care Guide for Tele MANAS Counsellors")');
        
        // Latest Updates section
        this.latestUpdatesTitle = () => this.knowledgeBaseIframe().getByText('Latest Updates');
        this.versionInfo = () => this.knowledgeBaseIframe().locator('p:has-text("Version")');
        
        // User dropdown and logout
         // Logout locators
        this.userNameLink = () => this.page.locator('//a[@automationid="userNameLink"]');
        this.logoutIcon = () => this.page.locator('i.material-icons', { hasText: 'power_settings_new' });
  
        this.changePasswordMenuOption = () => this.page.locator('/html/body/app-root/app-kb-home/app-kb-dashboard/div/div/div[1]/div[2]/button/span[2]');
    }

    get iframeLocator() {
        return this.page.locator('//iframe[@class="iframe-button-app"]').nth(0);
    }

    async validateWelcomeMessage() {
        console.log('Validating welcome message display');
        const welcomeMessage = await this.welcomeHeading().isVisible();
        if (welcomeMessage) {
            console.log('Welcome message is visible and personalized');
        } else {
            console.log('Welcome message not found');
        }
        return welcomeMessage;
    }

    async validateActionButtons() {
        console.log('Validating action buttons functionality');
        const changePasswordVisible = await this.changePasswordButton().isVisible();
        const joinSupportVisible = await this.joinSupportMeetingLink().isVisible();
        
        if (changePasswordVisible && joinSupportVisible) {
            console.log('Action buttons (Change Password, Join Support Meeting) are visible');
        } else {
            console.log('Some action buttons are missing');
        }
        return changePasswordVisible && joinSupportVisible;
    }

    async clickChangePassword() {
        const frame = await this.iframeLocator.contentFrame();
        console.log('Clicking change password from user dropdown');
        const changePasswordButton = await frame.locator('button[data-msg="KB-Change Password"]');
        await changePasswordButton.waitFor({ state: 'visible', timeout: 100000 });
        await changePasswordButton.click();
        console.log('Change password dialog opened');
    }

    async logout() {
        console.log('Logging out from user dropdown');
        await this.userNameLink().click();
        await this.logoutIcon().click();
        console.log('Logout clicked');
    }

    
    async validateMHPLogin(){
        // Check if the element is visible
        const frame = await this.iframeLocator.contentFrame();
        console.log('Validating MHP after Password Change Login');
        const changePasswordButton = await frame.locator('button[data-msg="KB-Change Password"]');
        await expect(changePasswordButton).toBeVisible();
    }

    async validateCallManagementElements() {
        console.log('Validating call management interface elements');
        const callHistoryVisible = await this.callHistorySection().isVisible();
        const callbacksVisible = await this.callbacksSection().isVisible();
        const dialerInputVisible = await this.phoneDialerInput().isVisible();
        
        if (callHistoryVisible && callbacksVisible && dialerInputVisible) {
            console.log('Call management elements (History, Callbacks, Dialer) are visible');
        } else {
            console.log('Some call management elements are missing');
        }
        return callHistoryVisible && callbacksVisible && dialerInputVisible;
    }

    async validateTeleManasResources() {
        console.log('Validating Tele MANAS Resources section');
        const titleVisible = await this.teleManasResourcesTitle().isVisible();
        const faqVisible = await this.faqLink().isVisible();
        const guidelinesVisible = await this.userGuidelinesLink().isVisible();
        const videoEnglishVisible = await this.trainingVideoEnglishLink().isVisible();
        const videoHindiVisible = await this.trainingVideoHindiLink().isVisible();
        const websiteVisible = await this.teleManasWebsiteLink().isVisible();
        
        if (titleVisible && faqVisible && guidelinesVisible && videoEnglishVisible && videoHindiVisible && websiteVisible) {
            console.log('All Tele MANAS Resources links are visible (FAQ, Guidelines, Training Videos, Website)');
        } else {
            console.log('Some Tele MANAS Resources links are missing');
        }
        return titleVisible && faqVisible && guidelinesVisible && videoEnglishVisible && videoHindiVisible && websiteVisible;
    }

    async validateCounsellingResources() {
        console.log('Validating Counselling Resources section');
        const titleVisible = await this.counsellingResourcesTitle().isVisible();
        const courseContentVisible = await this.courseContentLink().isVisible();
        const pointOfCareVisible = await this.pointOfCareGuideLink().isVisible();
        
        if (titleVisible && courseContentVisible && pointOfCareVisible) {
            console.log('All Counselling Resources links are visible (Course Content, Point of Care Guide)');
        } else {
            console.log('Some Counselling Resources links are missing');
        }
        return titleVisible && courseContentVisible && pointOfCareVisible;
    }

    async validateLatestUpdates() {
        console.log('Validating Latest Updates section');
        const titleVisible = await this.latestUpdatesTitle().isVisible();
        const versionVisible = await this.versionInfo().isVisible();
        
        if (titleVisible && versionVisible) {
            console.log('Latest Updates section is visible with version information');
        } else {
            console.log('Latest Updates section is missing');
        }
        return titleVisible && versionVisible;
    }

    async navigateBackToHome() {
        console.log('Navigating back to Home page');
        await this.homeNavigation().click();
        console.log('Successfully navigated back to Home');
    }

}

module.exports = HomePage;
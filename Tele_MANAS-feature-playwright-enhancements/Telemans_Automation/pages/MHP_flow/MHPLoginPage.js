const { waitForElement } = require('../../utils/helpers');
const { getBaseUrl, getCredentialsForMHP} = require('../../utils/envConfig');


class MHPLoginPage {
    constructor(page, context) {
        this.page = page;
        this.context = context;
        
        // Locators
        this.frameLocator1=page.locator('//iframe[@class="iframe-button-app"]').nth(0).contentFrame();
        this.userIdInput = () => this.page.getByRole('textbox', { name: 'User ID' });
        this.passwordInput = () => this.page.getByRole('textbox', { name: 'Password' });
        this.loginButton = () => this.page.getByRole('button', { name: 'Login' });
        this.forceLoginOkButton = () => this.page.getByRole('button', { name: 'Ok' });

        this.userNameLink = () => this.page.locator('[automationid="userNameLink"]');
        this.logoutIcon = () => this.page.locator('li[automationid="logoutBtn"] a');
        this.callHistorySection = () => this.frameLocator1.locator('.col-11.title').filter({ hasText: 'Call History' }).first();

    }

    
    async navigate(url) {
        const finalUrl = url || getBaseUrl();
        await this.page.goto(finalUrl);
    }

    async login(userId, password) {
        const creds = getCredentialsForMHP();
        const finalUser = userId || creds.userId;
        const finalPass = password || creds.password;

        await this.userIdInput().fill(finalUser);
        await this.passwordInput().fill(finalPass);
        await this.loginButton().click();

         //Handle force login dialog if appears
        try {
            await this.forceLoginOkButton().click({ timeout: 5000 });
        } catch (e) {}
        // Wait for login to complete
        console.log('Login completed successfully');
    
    }


    async getIframeSrc() {
        console.log('Getting iframe src URL');
        await this.callHistorySection().waitFor({ state: 'visible', timeout: 600000 });

        const iframeSrc = await this.page.evaluate(() => {
            const iframe = document.querySelector('iframe.iframe-button-app');
            return iframe ? iframe.src : null;
        });
        
        console.log(`Found iframe src: ${iframeSrc}`);
        return iframeSrc;
    }

 

    async logout() {
        console.log('Logging out from Ameyo application');
        try {
            await this.userNameLink().click();
            await this.page.waitForTimeout(1000);
            await this.logoutIcon().click();
            await this.page.waitForTimeout(2000);
            console.log('Logout successful');
        } catch (error) {
            console.error('Error during logout:', error.message);
            throw error;
        }
    }
}

module.exports = MHPLoginPage;
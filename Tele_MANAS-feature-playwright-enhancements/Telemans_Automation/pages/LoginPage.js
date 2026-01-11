const { waitForElement } = require('../utils/helpers');
const { getBaseUrl, getCredentials } = require('../utils/envConfig');

class LoginPage {
    constructor(page) {
        this.page = page;
        
        // Locators
        this.userIdInput = () => this.page.getByRole('textbox', { name: 'User ID' });
        this.passwordInput = () => this.page.getByRole('textbox', { name: 'Password' });
        this.loginButton = () => this.page.getByRole('button', { name: 'Login' });
        this.forceLoginOkButton = () => this.page.getByRole('button', { name: 'Ok' });
        
        // Logout locators
        this.userNameLink = () => this.page.locator('//a[@automationid="userNameLink"]');
        this.logoutIcon = () => this.page.locator('i.material-icons', { hasText: 'power_settings_new' });
    }


    async navigate(url) {
        const finalUrl = url || getBaseUrl();
        await this.page.goto(finalUrl);
    }

    async login(userId, password) {
        const creds = getCredentials();
        const finalUser = userId || creds.userId;
        const finalPass = password || creds.password;

        await this.userIdInput().fill(finalUser);
        await this.passwordInput().fill(finalPass);
        await this.loginButton().click();

         //Handle force login dialog if appears
        try {
            await this.forceLoginOkButton().click({ timeout: 5000 });
        } catch (e) {}
        console.log('Login successful');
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

module.exports = LoginPage;

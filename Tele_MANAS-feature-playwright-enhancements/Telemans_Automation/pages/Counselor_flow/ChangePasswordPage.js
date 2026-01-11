class ChangePasswordPage {
    constructor(page) {
        this.page = page;

        this.iframeLocator = page.locator('//iframe[@class="iframe-button-app"]').nth(0).contentFrame();
        this.currentPasswordField = this.iframeLocator.locator('[id="oldPassword"]');
        this.newPasswordField = this.iframeLocator.locator('[id="newPassword"]');
        this.confirmPasswordField = this.iframeLocator.locator('[id="confirmPassword"]');
        this.SavePasswordButton = this.iframeLocator.locator('[id="change-password_Save"]');
        this.OkButton = this.iframeLocator.locator('[id="confirmBtn"]'); // Generic close button
    }

    async fillChangePasswordForm(currentPassword, newPassword, confirmPassword) {
        console.log('Filling change password form');
        await this.currentPasswordField.fill(currentPassword);
        await this.newPasswordField.fill(newPassword);
        await this.confirmPasswordField.fill(confirmPassword);
    }

    async clickUpdatePassword() {
        console.log('Clicking update password button');
        await this.SavePasswordButton.click();
    }

    async verifySuccessMessage() {
        console.log('Verifying success message appears');
        await this.OkButton.waitFor({ state: 'visible', timeout: 5000 });
        const isVisible = await this.OkButton.isVisible();
        console.log('Success message visibility:', isVisible);
        return isVisible;
    }

    async closeSuccessMessage() {
        console.log('Closing success message');
        await this.OkButton.click();
    }
}

module.exports = ChangePasswordPage;
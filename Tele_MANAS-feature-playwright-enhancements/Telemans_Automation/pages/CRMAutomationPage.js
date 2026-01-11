const { waitForElement } = require('../utils/helpers');
const { CrmUrl } = require('../utils/envConfig');
class CRMAutomationPage {
    constructor(page, context) {
        this.page = page;
        this.context = context;
        
        // Locators
        this.kbUrlInput = () => this.page.getByRole('textbox', { name: 'KB Page URL:' });
        this.phoneNumberInput = () => this.page.getByRole('textbox', { name: 'Phone Number:' });
        this.startCallButton = () => this.page.getByRole('button', { name: 'Start Call' });
        this.disconnectButton = () => this.page.getByRole('button', { name: 'Disconnect' });
    }

    getFrame() {
        return this.page.frameLocator('iframe').nth(1);
    }

    async navigate(Url) {
        console.log('Opening new tab for CRM Automation');
        const newPage = await this.context.newPage();
        this.page = newPage;
        const finalUrl = Url || CrmUrl();
        await newPage.goto(finalUrl, { waitUntil: 'domcontentloaded', timeout: 600000 });
        console.log('CRM Automation page loaded');
        return newPage;
    }

    async startCallAfter(){
        const pages = this.context.pages();
        await pages[1].bringToFront();
        await this.startCallButton().click();

        await this.handlePrankPopup();

    }

    async startCall(kbUrl, phoneNumber) {
        console.log(`Starting call with phone number: ${phoneNumber}`);
        await this.kbUrlInput().fill(kbUrl);
        await this.phoneNumberInput().fill(phoneNumber);
        await this.page.waitForTimeout(2000);
        await this.startCallButton().click();

        await this.page.waitForTimeout(5000); // Wait for iframe to load

        // Handle prank popup if it appears
        await this.handlePrankPopup();
        
        console.log('Call started successfully');
    }



    async handlePrankPopup() {
        console.log('Checking for prank popup...');
        try {
            // Get the iframe frame first
            const frame = this.getFrame();
            
            // Check for counselor prank popup first
            const counselorPrankPopupButton = frame.locator('[data-msg="CRM Prank popup-proceed"]');
            
            if (await counselorPrankPopupButton.isVisible({ timeout: 40000 })) {
                console.log('Counselor prank popup detected - clicking proceed');
                await counselorPrankPopupButton.click();
                await this.page.waitForTimeout(1000);
                console.log('Counselor prank popup handled successfully');
                return;
            }
            
            // Check for MHP prank popup
            const mhpPrankPopupButton = frame.locator('[data-msg="MHP-CRM Prank popup-proceed"]');
            
            if (await mhpPrankPopupButton.isVisible({ timeout: 40000 })) {
                console.log('MHP prank popup detected - clicking proceed');
                await mhpPrankPopupButton.click();
                await this.page.waitForTimeout(1000);
                console.log('MHP prank popup handled successfully');
                return;
            }
            
            console.log('No prank popup appeared');
        } catch (error) {
            console.log('No prank popup found or already handled');
        }
    }



    async disconnectAndPrepareNext() {
        console.log('\n--- PREPARING FOR NEXT CALL ---');
        
        // Wait for any pending operations
        await this.page.waitForTimeout(3000);
        
        // Refresh the CRM tab to reset state
        await this.page.reload();
        await this.page.waitForTimeout(2000);
        
        console.log('Ready for next call classification test');
    }
}

module.exports = CRMAutomationPage;

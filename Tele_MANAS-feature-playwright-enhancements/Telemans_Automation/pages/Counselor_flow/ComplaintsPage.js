const { waitForElement } = require('../../utils/helpers');

class ComplaintsPage {
    constructor(frame, page) {
        this.frame = frame;
        this.page = page;

        // 🔹 Centralized locators
        this.locators = {
            classificationDropdown: 'mat-select[formcontrolname="callClassificationType"]',
            emergencyOption: 'mat-option >> text=Emergency',
            routineOption: 'mat-option >> text=Routine',
            informationOption: 'mat-option >> text=Information',
            prankOption: 'mat-option >> text=Prank',
            prankTypeDropdown: '#prankType',
            complaintsTextarea: '#textareaID',
            caseDetailsNextBtn: 'button[data-msg="Case Details Next Steps"]',
            okButton: 'button:has-text("OK")',
            confirmBtn: '//*[@id="confirmBtn"]',
            callDetailsTab: 'text=Call Details',
        };
    }

    // 🔹 Select complaints
    async selectComplaint(complaintText) {
        console.log(`Selecting complaint: ${complaintText}`);
        await this.frame.getByText(complaintText).click();
        console.log(`Complaint selected: ${complaintText}`);
    }

    async selectMultipleComplaints(complaints) {
        console.log(`Selecting ${complaints.length} complaints`);
        for (const complaint of complaints) {
            await this.selectComplaint(complaint);
        }
        console.log('All complaints selected');
    }

    // 🔹 Call classification
    async selectCallClassification(classification) {
        console.log(`Selecting call classification: ${classification}`);
        await this.frame.locator(this.locators.classificationDropdown).click();
        await this.page.waitForTimeout(500);

        const optionMap = {
            emergency: this.locators.emergencyOption,
            routine: this.locators.routineOption,
            information: this.locators.informationOption,
            prank: this.locators.prankOption,
        };

        const selector = optionMap[classification.toLowerCase()] || `mat-option:has-text("${classification}")`;
        await this.frame.locator(selector).click();
        console.log(`Call classification set to: ${classification}`);
    }

    async selectPrankType() {
        console.log('Selecting prank type: Harmless Prank');
        await this.frame.locator(this.locators.prankTypeDropdown).selectOption({ label: 'Harmless Prank' });
        console.log('Prank type selected');
    }

    // 🔹 Fill complaints & interventions
    async fillComplaintsAndInterventions(text) {
        console.log('Filling complaints and interventions');
        await this.frame.locator(this.locators.complaintsTextarea).fill(text);
        console.log('Complaints and interventions filled');
    }

    // 🔹 Save case details
    async saveCaseDetails() {
        console.log('Saving case details');
        await this.frame.locator(this.locators.caseDetailsNextBtn).click();
        await this.page.waitForTimeout(2000);

        await this.clickOkButton();
        console.log('Case details saved, moved to Call Details section');
    }

    async saveCaseDetailsForIncomplete() {
        console.log('Saving case details (Incomplete flow)');
        await this.frame.locator(this.locators.caseDetailsNextBtn).click();
        await this.page.waitForTimeout(2000);

        await this.frame.locator(this.locators.confirmBtn).click();
        await this.clickOkButton();
        console.log('Case details saved, moved to Call Details section');
    }

    // 🔹 Helper to click OK button (handles iframe or main page)
    async clickOkButton() {
        try {
            const okButtonInFrame = this.frame.locator(this.locators.okButton);
            await okButtonInFrame.waitFor({ timeout: 3000 });
            await okButtonInFrame.click();
            console.log('Clicked OK on confirmation dialog (iframe)');
        } catch (e1) {
            try {
                const okButtonOnPage = this.page.locator(this.locators.okButton);
                await okButtonOnPage.waitFor({ timeout: 3000 });
                await okButtonOnPage.click();
                console.log('Clicked OK on confirmation dialog (main page)');
            } catch (e2) {
                console.log('No OK dialog appeared');
            }
        }
    }

    // 🔹 Extract Telemanas ID
    async getTelemansId() {
        console.log('Extracting Telemanas ID');
        await this.frame.locator(this.locators.callDetailsTab).waitFor({ timeout: 5000 });

        try {
            const telemansId = await this.frame.locator('text=/\\d{12}/').first().textContent();
            console.log(`Telemanas ID extracted: ${telemansId}`);
            return telemansId.trim();
        } catch (e) {
            console.log('Could not extract Telemanas ID from UI, will validate later in call history');
            return null;
        }
    }
}

module.exports = ComplaintsPage;


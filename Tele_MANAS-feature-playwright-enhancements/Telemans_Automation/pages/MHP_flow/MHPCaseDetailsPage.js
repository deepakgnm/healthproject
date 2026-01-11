class MHPCaseDetailsPage {
    constructor(page, context) {
        this.page = page;
        this.context = context;

        // 🔹 Centralized selectors
        this.selectors = {
            iframe: 'iframe:nth-of-type(2)',

            // Chief Complaints
            addNewComplaint: '+ Add new Complaint',
            complaintInput: (i) => `#chiefcomplaint${i}`,
            onsetSelect: (i) => `#onset${i}`,
            durationInput: (i) => `#durationVal${i}`,
            durationUnitSelect: (i) => `#durationUnit${i}`,

            // History Section
            historyHeading: 'History *',
            presentingComplaints: '#complaintsAndInterventions',
            pastHistory: '#significantPastHistory',
            familyHistory: '#familyHistory',
            personalHistory: '#personalHistory',

            // Treatment History
            treatmentHeading: 'Treatment History',
            medicationName: '#medicationName0',
            medicationDosage: '#medicationDosage0',
            medicationDuration: '#medicationDuration0',
            medicationDurationUnit: '#medicationdurationUnit0',
            medicationFrequency: '#medicationFrequency0',
            medicationRemarks: '#medicationRemarks0',
            generalRemarksPlaceholder: /general remarks/i,

            // MSE Findings
            mseHeading: 'MSE Findings *',
            currentObservation: '#currentObservation',

            // Save & Proceed
            saveAndProceedButton: 'Save & Proceed'
        };
    }

    // 🔹 Get frame
    async getFrame() {
        return this.page.locator(this.selectors.iframe).contentFrame();
    }

    // 🔹 Fill Chief Complaints
    async fillChiefComplaints(chiefComplaints) {
        const frame = await this.getFrame();
        console.log('Filling Chief Complaints...');

        for (let i = 0; i < chiefComplaints.length; i++) {
            const { complaint, onset, duration, select } = chiefComplaints[i];
            console.log(`Adding Chief Complaint ${i + 1}`);

            if (i > 0) {
                await frame.getByText(this.selectors.addNewComplaint, { exact: true }).click();
            }

            await frame.locator(this.selectors.complaintInput(i)).fill(complaint);
            await this.page.waitForTimeout(500);

            await frame.locator(this.selectors.onsetSelect(i)).click();
            await frame.getByRole('option', { name: onset, exact: true }).click();

            await frame.locator(this.selectors.durationInput(i)).fill(duration);

            await frame.locator(this.selectors.durationUnitSelect(i)).click();
            await frame.getByRole('option', { name: select, exact: true }).click();

            console.log(`✓ Chief Complaint ${i + 1} filled successfully`);
        }
    }

    // 🔹 Fill History
    async fillHistory(historyData) {
        const frame = await this.getFrame();
        console.log('Filling history section...');

        await frame.getByRole('heading', { name: this.selectors.historyHeading }).click();
        await this.page.waitForTimeout(1000);

        await frame.locator(this.selectors.presentingComplaints).fill(historyData.presentingComplaints);
        await frame.locator(this.selectors.pastHistory).fill(historyData.pastHistory);
        await frame.locator(this.selectors.familyHistory).fill(historyData.familyHistory);
        await frame.locator(this.selectors.personalHistory).fill(historyData.personalHistory);

        console.log('History section filled successfully');
    }

    // 🔹 Fill Treatment History
    async fillTreatmentHistory(treatmentData) {
        const frame = await this.getFrame();
        console.log('Filling Treatment History...');

        await frame.getByRole('heading', { name: this.selectors.treatmentHeading }).click();
        await this.page.waitForTimeout(500);

        await frame.locator(this.selectors.medicationName).fill(treatmentData.name);
        await frame.locator(this.selectors.medicationDosage).fill(treatmentData.dosage);
        await frame.locator(this.selectors.medicationDuration).fill(treatmentData.duration);

        await frame.locator(this.selectors.medicationDurationUnit).click();
        await frame.getByRole('option', { name: treatmentData.select, exact: true }).click();

        await frame.locator(this.selectors.medicationFrequency).fill(treatmentData.freq);
        await frame.locator(this.selectors.medicationRemarks).fill(treatmentData.remarks);

        if (treatmentData.generalRemarks) {
            const generalRemarks = frame.getByPlaceholder(this.selectors.generalRemarksPlaceholder);
            if (await generalRemarks.count()) {
                await generalRemarks.fill(treatmentData.generalRemarks);
            }
        }

        console.log('✓ Treatment History filled successfully');
    }

    // 🔹 Fill MSE Findings
    async fillMSEFindings(mseFindings) {
        const frame = await this.getFrame();
        console.log('Filling MSE findings...');

        await frame.getByRole('heading', { name: this.selectors.mseHeading }).click();
        await this.page.waitForTimeout(1000);

        await frame.locator(this.selectors.currentObservation).fill(mseFindings);

        console.log('MSE findings filled successfully');
    }

    // 🔹 Save & Proceed
    async saveAndProceed() {
        const frame = await this.getFrame();
        console.log('Saving case details and proceeding...');

        await frame.getByRole('button', { name: this.selectors.saveAndProceedButton }).click();
        await this.page.waitForTimeout(3000);

        console.log('Case details saved successfully');
    }
}

module.exports = MHPCaseDetailsPage;

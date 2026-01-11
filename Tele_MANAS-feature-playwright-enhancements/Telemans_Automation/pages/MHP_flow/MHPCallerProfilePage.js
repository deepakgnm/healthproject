const { on } = require('events');
const { waitForElement } = require('../../utils/helpers');

class MHPCallerProfilePage {
    constructor(page, context) {
        this.page = page;
        this.context = context;
    }

    // Centralized locators
    get locators() {
        return {
            iframe: 'iframe',
            callHistory: '[class="kb-callhistory ng-star-inserted"]',
            saveDemographic: '[data-msg="MHP-Demographic Save"]',
            incompleteClosure: '[data-msg="MHP-Incomplete Closure"]',
            incompleteYes: '[id="incomplete-closure_Yes"]',
            dispositionCodeName: '//*[@id="dispositionCodeName"]/div',
            trialCallOption: 'mat-option >> text=Trial call',
            incompleteSave: '//*[@id="incomplete-closure_Save"]',
            confirmBtn: '//*[@id="confirmBtn"]',
            mhpPrankProceed: '[data-msg="MHP-CRM Prank popup-proceed"]',
            generalPrankProceed: '[role="button"][name="Proceed"]',
            createNewProfile: '+ Create New Caller Profile',
            callClassificationDropdown: '#mat-select-value-1',
            prankSubDropdown: '[id="mat-select-value-3"]',
            prankSubOption: '[class="mdc-list-item__primary-text"]',
            prankReasonArea: '[id="FormControlTextarea1_area"]',
            selfRadio: '[role="radio"][name="Self"]',
            nameField: '#name',
            ageField: '#age',
            genderDropdown: '#gender',
            stateDropdown: '#state',
            districtCombobox: '[role="combobox"][name="Select", exact=true]',
            cityField: '#city',
            saveProceedBtn: '[role="button"][name="Save & Proceed"]',
            callerForOnBehalf: 'id="callerForOnBehalf"',
            callerNameField: '#callerName',
            onBehalfRadio: '[role="radio"][name="On Behalf"]',
            callerGenderDropdown: '#caller-gender',
            relationshipDropdown: '#rwcSeeker',
            districtOnBehalf: '#district',
            hcwRadio: '[role="radio"][name="Health Care Worker"]',
            workingAtField: '#workingAt',
            typeOfHcwDropdown: '#typeOfHCW',
            validationName: '//span[normalize-space()="Name:"]/following-sibling::span',
            validationTelemanasId: '//span[normalize-space()="Tele MANAS ID:"]/following-sibling::span',
            validationAgeGender: '//span[normalize-space()="Age, Gender:"]/following-sibling::span',
            validationLocation: '//span[normalize-space()="Location:"]/following-sibling::span',
            initiateVideoCallBtn: '[role="button"][name="Initiate Video Call"]',
            consentCheckbox: '#valid',
            yesShareLinkBtn: '[role="button"][name="Yes, share link"]',
            noCancelBtn: '[role="button"][name="No, cancel"]'
        };
    }

    async getFrame() {
        return this.page.locator(this.locators.iframe).nth(1).contentFrame();
    }  

    async createProfileForIncomplete() {
        const frame = await this.getFrame();
        await frame.locator(this.locators.callHistory).first().click();
        console.log('Selecting existing caller for Incomplete flow');
        await frame.locator(this.locators.saveDemographic).click();
        console.log('Saved caller profile for Incomplete flow');
    }

    async selectIncomplete(){
        const frame = await this.getFrame();
        await frame.locator(this.locators.incompleteClosure, { state: 'visible' }).click();
        console.log('Selected Incomplete closure caller profile');

        await frame.locator(this.locators.incompleteYes).click();
        await frame.locator(this.locators.dispositionCodeName).click();
        await frame.locator(this.locators.trialCallOption).click();
        await frame.locator(this.locators.incompleteSave).click();
        await frame.locator(this.locators.confirmBtn).click();
    }

    async createNewCallerProfile() {
        console.log('Creating new caller profile...');
        const frame = await this.getFrame();
        // Open the dropdown
        await frame.getByText(this.locators.createNewProfile).click();
        console.log('✓ New Caller Profile clicked');
    }

    async setCallClassification(classification) {
        console.log(`Setting call classification to: ${classification}`);
        const frame = await this.getFrame();
        
        await frame.locator(this.locators.callClassificationDropdown).click();
        await frame.getByText(classification).click();
        console.log(`Call classification set to: ${classification}`);
    }

    async setClassificationPrank(classification){
        
        const frame = await this.getFrame();    
        await frame.locator(this.locators.callClassificationDropdown).click();
        await frame.getByText(classification).click()

        await frame.locator(this.locators.prankSubDropdown).click();

        await frame.locator(this.locators.prankSubOption).nth(1).click();
        await frame.locator(this.locators.prankReasonArea).fill('Testing prank reason');
        console.log(`Call classification set to: ${classification}`);
    }

    async fillCallerDetails(callerData) {
        console.log('Filling caller details...');
        const frame = await this.getFrame();
        
        // Select calling as "Self"
        await frame.getByRole('radio', { name: 'Self' }).check();
        console.log('Selected calling as Self');
        
        // Fill name
        await frame.locator(this.locators.nameField).fill(callerData.name);
        console.log(`Filled name: ${callerData.name}`);
        
        // Fill age
        await frame.locator(this.locators.ageField).fill(callerData.age);
        console.log(`Filled age: ${callerData.age}`);
        
        // Select gender
        await frame.locator(this.locators.genderDropdown).click();
        await frame.getByRole('option', { name: callerData.gender, exact: true }).click();
        console.log(`Selected gender: ${callerData.gender}`);
        
        // Select state
        await frame.locator(this.locators.stateDropdown).click();
        await frame.getByRole('option', { name: callerData.state }).click();
        console.log(`Selected state: ${callerData.state}`);
        
        // Select district
        await frame.getByRole('combobox', { name: 'Select', exact: true }).click();
        await frame.getByRole('option', { name: callerData.district }).click();
        console.log(`Selected district: ${callerData.district}`);
        
        // Fill city
        await frame.locator(this.locators.cityField).fill(callerData.city);
        console.log(`Filled city: ${callerData.city}`);
        
        // Select rural/urban
        await frame.getByRole('radio', { name: callerData.ruralUrban }).click();
        console.log(`Selected rural/urban: ${callerData.ruralUrban}`);
        
        // Save and proceed
        await frame.getByRole('button', { name: 'Save & Proceed' }).click();
        console.log('Clicked Save & Proceed');
        
        // Wait for save confirmation
        await this.page.waitForTimeout(2000);
    }

    async fillonBehalfCallerDetails(callerData) {
        console.log('Filling on-behalf caller details...');
        const frame = await this.getFrame(); 

        await frame.locator(this.locators.callerForOnBehalf).click();

        await frame.locator(this.locators.callerNameField).fill(callerData.callerName);
    }
  
    async fillOnBehalfDetails(onbehalfData) {
        console.log('Filling On-Behalf caller details...');
        const frame = await this.getFrame();

        // Select calling as "On Behalf"
        await frame.getByRole('radio', { name: 'On Behalf' }).check();
        console.log('Selected calling as On Behalf');

        // Caller name
        await frame.locator(this.locators.callerNameField).fill(onbehalfData.callerName);
        console.log(`Filled caller name: ${onbehalfData.callerName}`);

        // Caller gender
        await frame.locator(this.locators.callerGenderDropdown).click();

        // Select "Male"
        await frame.getByRole('option', { name: onbehalfData.callerGender, exact: true }).click();

        // Relationship
        await frame.locator(this.locators.relationshipDropdown).click();
        await frame.getByRole('option', { name: onbehalfData.callerRelation, exact: true }).click();
        console.log(`Selected relationship: ${onbehalfData.callerRelation}`);

        // Care seeker name
        await frame.locator(this.locators.nameField).fill(onbehalfData.name);
        console.log(`Filled care seeker name: ${onbehalfData.name}`);

        // Care seeker age
        await frame.locator(this.locators.ageField).fill(onbehalfData.age);
        console.log(`Filled care seeker age: ${onbehalfData.age}`);

        // Care seeker gender
        await frame.locator(this.locators.genderDropdown).click();
        await frame.getByRole('option', { name: onbehalfData.gender, exact: true }).click();
        console.log(`Selected care seeker gender: ${onbehalfData.gender}`);

        // State
        await frame.locator(this.locators.stateDropdown).click();
        await frame.getByRole('option', { name: onbehalfData.state }).click();
        console.log(`Selected state: ${onbehalfData.state}`);

        // District
        await frame.locator(this.locators.districtOnBehalf).click();
        await frame.getByRole('option', { name: onbehalfData.district }).click();
        console.log(`Selected district: ${onbehalfData.district}`);

        // City
        await frame.locator(this.locators.cityField).fill(onbehalfData.city);
        console.log(`Filled city: ${onbehalfData.city}`);

        // Rural / Urban
        await frame.getByRole('radio', { name: onbehalfData.ruralUrban }).click();
        console.log(`Selected rural/urban: ${onbehalfData.ruralUrban}`);

        // Save & Proceed
        await frame.getByRole('button', { name: 'Save & Proceed' }).click();
        console.log('Clicked Save & Proceed');

        await this.page.waitForTimeout(2000);
    }

    async fillHealthCareWorkerDetails(healthCareWorkerData) {
        console.log('Filling Health Care Worker details...');
        const frame = await this.getFrame();

        // Select calling as "Health Care Worker"
        await frame.getByRole('radio', { name: 'Health Care Worker' }).check();
        console.log('Selected calling as Health Care Worker');

        // Caller name
        await frame.locator(this.locators.callerNameField).fill(healthCareWorkerData.callerName);
        console.log(`Filled caller name: ${healthCareWorkerData.callerName}`);

        // Working at
        await frame.locator(this.locators.workingAtField).fill(healthCareWorkerData.workingAt);
        console.log(`Filled working at: ${healthCareWorkerData.workingAt}`);

        // Type of HCW
        await frame.locator(this.locators.typeOfHcwDropdown).click();
        await frame.getByRole('option', { name: healthCareWorkerData.typeOfHCW, exact: true }).click();
        console.log(`Selected HCW type: ${healthCareWorkerData.typeOfHCW}`);

        // Care seeker name
        await frame.locator(this.locators.nameField).fill(healthCareWorkerData.name);
        console.log(`Filled care seeker name: ${healthCareWorkerData.name}`);

        // Care seeker age
        await frame.locator(this.locators.ageField).fill(healthCareWorkerData.age);
        console.log(`Filled care seeker age: ${healthCareWorkerData.age}`);

        // Care seeker gender
        await frame.locator(this.locators.genderDropdown).click();
        await frame.getByRole('option', { name: healthCareWorkerData.gender, exact: true }).click();
        console.log(`Selected care seeker gender: ${healthCareWorkerData.gender}`);

        // State
        await frame.locator(this.locators.stateDropdown).click();
        await frame.getByRole('option', { name: healthCareWorkerData.state }).click();
        console.log(`Selected state: ${healthCareWorkerData.state}`);

        // District
        await frame.locator(this.locators.districtOnBehalf).click();
        await frame.getByRole('option', { name: healthCareWorkerData.district }).click();
        console.log(`Selected district: ${healthCareWorkerData.district}`);

        // City
        await frame.locator(this.locators.cityField).fill(healthCareWorkerData.city);
        console.log(`Filled city: ${healthCareWorkerData.city}`);

        // Rural / Urban
        await frame.getByRole('radio', { name: healthCareWorkerData.ruralUrban }).click();
        console.log(`Selected rural/urban: ${healthCareWorkerData.ruralUrban}`);

        // Save & Proceed
        await frame.getByRole('button', { name: 'Save & Proceed' }).click();
        console.log('Clicked Save & Proceed');

        await this.page.waitForTimeout(2000);
    }

    async validateCallerDetails() {
        console.log('Validating caller details...');
        const frame = await this.getFrame();
        
        // Get caller details
        const name = await frame.locator(this.locators.validationName).textContent();
        const telemanasId = await frame.locator(this.locators.validationTelemanasId).textContent();
        const ageGender = await frame.locator(this.locators.validationAgeGender).textContent();
        const location = await frame.locator(this.locators.validationLocation).textContent();
        
        console.log(`Validated caller details:
            Name: ${name}
            Tele MANAS ID: ${telemanasId}
            Age, Gender: ${ageGender}
            Location: ${location}`);
            
        return { name, telemanasId, ageGender, location };
    }

    async initiateVideoCall() {
        console.log('Initiating video call...');
        const frame = await this.getFrame();
        
        await frame.getByRole('button', { name: 'Initiate Video Call' }).click();
        
        // Handle consent dialog
        await frame.locator(this.locators.consentCheckbox).click(); // Check consent checkbox
        console.log('Consent checkbox checked - "Yes, Share Link" should now be enabled');
        
        // Validate that "Yes, share link" is enabled
        const yesShareButton = frame.getByRole('button', { name: 'Yes, share link' });
        const isEnabled = await yesShareButton.isEnabled();
        console.log(`"Yes, Share Link" enabled: ${isEnabled}`);
        
        // Click "No, Cancel" to close dialog
        await frame.getByRole('button', { name: 'No, cancel' }).click();
        console.log('Video call dialog closed');
        
        return isEnabled;
    }
}

module.exports = MHPCallerProfilePage;

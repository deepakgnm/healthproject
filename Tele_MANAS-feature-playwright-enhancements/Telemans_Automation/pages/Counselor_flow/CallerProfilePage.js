const { waitForElement } = require('../../utils/helpers');

class CallerProfilePage {
    constructor(frame, page) {
        this.frame = frame;
        this.page = page;
    }

    // Locators
    createNewCallerButton() {
        return this.frame.getByText('+ Create New Caller Profile');
    }

    selfRadio() {
        return this.frame.locator('[value="Self"]');
    }

    onBehalfRadio() {
        return this.frame.locator('[value="On behalf of someone"]');
    }

    healthCareWorkerRadio() {
        return this.frame.locator('[value="Health Care Worker"]');
    }

    nameInput() {
        return this.frame.locator('input[type="text"]').first();
    }

    ageInput() {
        return this.frame.locator('input[type="text"]').nth(1);
    }

    genderSelect() {
        return this.frame.locator('select').first();
    }

    stateSelect() {
        return this.frame.locator('select').nth(1);
    }

    districtSelect() {
        return this.frame.locator('select').nth(2);
    }

    cityInput() {
        return this.frame.locator('input[type="text"]').nth(2);
    }

    // OnBehalf specific locators
    callerNameInput() {
        return this.frame.locator('[id="callerName"]');
    }

    callerGenderSelect() {
        return this.frame.locator('#callerGender');
    }

    relationshipSelect() {
        return this.frame.locator('#rwcSeeker');
    }

    careSeekerNameInput() {
        return this.frame.locator('[id="name"]');
    }

    careSeekerAgeInput() {
        return this.frame.locator('[id="age"]');
    }

    careSeekerGenderSelect() {
        return this.frame.locator('#gender');
    }

    careSeekerStateSelect() {
        return this.frame.locator('#state');
    }

    careSeekerDistrictSelect() {
        return this.frame.locator('#district');
    }

    careSeekerCityInput() {
        return this.frame.locator('[id="city"]');
    }

    // HealthCareWorker specific locators
    workingAtInput() {
        return this.frame.locator('[id="workingAt"]');
    }

    typeOfHCWSelect() {
        return this.frame.locator('#typeOfHCW');
    }

    ruralRadio() {
        return this.frame.getByText('Rural').first();
    }

    saveButton() {
        return this.frame.getByRole('button', { name: 'Save' });
    }

    closeButton() {
        return this.frame.locator('em.iconmiddle.fa.fa-chevron-left');
    }

    selectExistingCaller() {
        return this.frame.locator('[data-msg="Select Caller Screen"]').first();
    }

    closeCallerProfile(){
        return this.frame.locator('[class="iconmiddle fa fa-chevron-left"]')
    }

    incompleteButton(){
        return this.frame.locator('[id="caller-profile-table_Incomplete closure"]')
    }

    yesButton(){
        return this.frame.locator('[id="incomplete-closure_Yes"]')
    }
    reasonButton(){
        return this.frame.locator('//*[@id="mat-select-value-3"]')
    }

    trailButton(){
        return this.frame.locator('mat-option >> text=Trial call')
    }

    saveTrailReason(){
        return this.frame.locator('//*[@id="incomplete-closure_Save"]')
    }

    incompleteOk(){
        return this.frame.locator('//*[@id="confirmBtn"]')
    }


    async createProfileForIncomplete() {

        await this.selectExistingCaller().click();
        console.log('Selecting existing caller for Incomplete flow');
        await this.closeCallerProfile().click();
        console.log('Closed caller profile for Incomplete flow');

    }
    async selectIncomplete(){
        
        await this.incompleteButton().click();
        console.log('Selected Incomplete closure caller profile');

        await this.yesButton().click();
        await this.reasonButton().click();
        await this.trailButton().click();
        await this.saveTrailReason().click();
        await this.incompleteOk().click();
    }


    async createNewCaller(callerType = 'Self') {
        console.log('Creating new caller profile');
        await this.createNewCallerButton().click();
        
        switch (callerType.toLowerCase()) {
            case 'self':
                await this.selfRadio().click();
                console.log('Selected calling as Self');
                break;
            case 'onbehalf':
            case 'on behalf':
                await this.onBehalfRadio().click();
                console.log('Selected calling as On Behalf');
                break;
            case 'healthcare':
            case 'health care worker':
                await this.healthCareWorkerRadio().click();
                console.log('Selected calling as Health Care Worker');
                break;
            default:
                console.warn(`Unknown caller type: ${callerType}, defaulting to Self`);
                await this.selfRadio().click();
                console.log('Selected calling as Self (default)');
        }
    } 

    async fillOnBehalfDetails(onbehalfData) {
        console.log(`Filling caller details: ${onbehalfData.name}`);
        await this.callerNameInput().fill(onbehalfData.callerName);
        await this.callerGenderSelect().selectOption({ label: onbehalfData.callerGender });
        await this.relationshipSelect().selectOption({ label: onbehalfData.callerRelation });
        await this.careSeekerNameInput().fill(onbehalfData.name);
        await this.careSeekerAgeInput().fill(onbehalfData.age);
        await this.careSeekerGenderSelect().selectOption({ label: onbehalfData.gender });
        await this.careSeekerStateSelect().selectOption({ label: onbehalfData.state });
        await this.careSeekerDistrictSelect().selectOption({ label: onbehalfData.district });
        await this.careSeekerCityInput().fill(onbehalfData.city);
        await this.ruralRadio().click();
    }


 

    async fillHealthCareWorkerDetails(healthCareWorkerData) {
        await this.callerNameInput().fill(healthCareWorkerData.callerName);
        await this.workingAtInput().fill(healthCareWorkerData.workingAt);
        await this.typeOfHCWSelect().selectOption({ label: healthCareWorkerData.typeOfHCW });
        await this.careSeekerNameInput().fill(healthCareWorkerData.name);
        await this.careSeekerAgeInput().fill(healthCareWorkerData.age);
        await this.careSeekerGenderSelect().selectOption({ label: healthCareWorkerData.gender });
        await this.careSeekerStateSelect().selectOption({ label: healthCareWorkerData.state });
        await this.careSeekerDistrictSelect().selectOption({ label: healthCareWorkerData.district });
        await this.careSeekerCityInput().fill(healthCareWorkerData.city);
        await this.ruralRadio().click();
    }   

    async fillCallerDetails(callerData) {
        console.log(`Filling caller details: ${callerData.name}`);
        await this.nameInput().fill(callerData.name);
        await this.ageInput().fill(callerData.age);
        await this.genderSelect().selectOption(callerData.gender);
        await this.stateSelect().selectOption(callerData.state);
        await this.districtSelect().selectOption(callerData.district);
        await this.cityInput().fill(callerData.city);
        await this.ruralRadio().click();
        console.log('Caller details filled successfully');
    }

 
    async saveProfile() {
        console.log('Saving caller profile');
        await this.saveButton().click();
        // await this.page.waitForTimeout(2000);
        console.log('Caller profile saved');
    }

    async closeProfile() {
        console.log('Closing caller profile');
        await this.closeButton().click();
        console.log('Caller profile closed');
    }
}

module.exports = CallerProfilePage;

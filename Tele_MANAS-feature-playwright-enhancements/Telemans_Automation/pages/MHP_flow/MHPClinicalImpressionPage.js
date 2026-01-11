import { expect } from '@playwright/test';

class MHPClinicalImpressionPage {
  constructor(page) {
    this.page = page;
  }

  /* ======================
     Frame
  ====================== */
  get frame() {
    return this.page.locator('iframe').nth(1).contentFrame();
  }

  /* ======================
     Locators (ALL HERE)
  ====================== */

  // Diagnosis
  diagnosisDropdown() {
    return this.frame.locator('#diagnosisCode');
  }

  diagnosisOption(name) {
    return this.frame.getByRole('option', { name, exact: true });
  }

  impressionInput(index) {
    return this.frame.locator(`#impression${index}`);
  }

  autocompletePanel() {
    return this.frame.locator('.mat-mdc-autocomplete-panel');
  }

  autocompleteOption(text) {
    return this.autocompletePanel().locator('mat-option').filter({ hasText: text });
  }

  icdCodeField() {
    return this.frame.locator('#icdCode');
  }

  // Plan of Management
  planOfManagementTab() {
    return this.frame.getByText('Plan of Management');
  }

  interventionInput() {
    return this.frame.locator('#intervention');
  }

  specialInstructionsInput() {
    return this.frame.locator('#planSpecialInstructions');
  }

  planSaveButton() {
    return this.frame.locator('#impression-and-intervention_Save\\ \\&\\ Proceed');
  }

  // Call Details
  callSuccessfulYes() {
    return this.frame.getByRole('radio', { name: 'Yes' }).first();
  }

  trialCallYes() {
    return this.frame.locator('[data-msg="MHP-Trial Call Yes Radio Click"]');
  }

  callDetailsNextButton() {
    return this.frame.locator('[data-msg="MHP-Call Details Proceed"]');
  }

  // Referral
  referralOtherCheckbox() {
    return this.frame.locator('#mat-mdc-checkbox-4-input');
  }

  referralReasonInput() {
    return this.frame.locator('#otherReason');
  }

  referralNextButton() {
    return this.frame.locator('[data-msg="MHP-Referral Proceed"]');
  }

  // Schedule Callback – Locators
  scheduleCallbackDropdown() {
    return this.frame.locator('#scheduleCallBack');
  }

  trialCallbackOption() {
    return this.frame.getByRole('option', { name: 'Trial Callback', exact: true });
  }

  callbackConsentCheckbox() {
    return this.frame.locator(
      'xpath=/html/body/app-root/app-telemanas/div/app-left-right/app-common-next-step/div/div/div/div[2]/div[2]/div[3]/div[1]/form/div[2]/mat-checkbox/div/div/input'
    );
  }

  scheduleDateInput() {
    return this.frame.locator('#scheduleDate');
  }

  scheduleTimeInput() {
    return this.frame.locator('#scheduleTime');
  }

  callbackSuggestionTextarea() {
    return this.frame.locator(
      'xpath=/html/body/app-root/app-telemanas/div/app-left-right/app-common-next-step/div/div/div/div[2]/div[2]/div[3]/div[1]/form/div[4]/div/div[1]/textarea'
    );
  }

  scheduleCallbackSubmitButton() {
    return this.frame.locator(
      'xpath=/html/body/app-root/app-telemanas/div/app-left-right/app-common-next-step/div/div/div/div[2]/div[2]/div[3]/div[1]/form/div[6]/button[2]'
    );
  }


  // Preview / Save
  previewButton() {
    return this.frame.getByRole('button', { name: 'Preview' });
  }

  saveAndCloseButton() {
    return this.frame.getByRole('button', { name: 'Save & Close' });
  }

  /* ======================
    Preview / Common
  ====================== */

  callerDetailsSection() {
    return this.frame.locator('.callerDetails');
  }

  callerNameValue() {
    return this.callerDetailsSection()
      .locator("xpath=.//p[span[normalize-space()='Name:']]/span[2]")
      .first();
  }

  callerAgeGenderValue() {
    return this.callerDetailsSection()
      .locator("xpath=.//p[span[normalize-space()='Age, Gender:']]/span[2]")
      .first();
  }

  callerLocationValue() {
    return this.callerDetailsSection()
      .locator("xpath=.//p[span[normalize-space()='Location:']]/span[2]")
      .first();
  }

  /* ======================
    Chief Complaints
  ====================== */
  chiefComplaintRows() {
    return this.frame.locator(
      "h3:has-text('Chief Complaints') >> xpath=following::table[1]//tbody/tr"
    );
  }

  chiefComplaintText(row) {
    return row.locator('#chiefcomplaint');
  }

  chiefComplaintOnset(row) {
    return row.locator('#onsetName');
  }

  chiefComplaintDuration(row) {
    return row.locator('#duration');
  }

  /* ======================
    History
  ====================== */
  historyValue(title) {
    return this.frame.locator(
      `//h5[normalize-space()='${title}']/following-sibling::p`
    );
  }

  /* ======================
    Treatment History
  ====================== */
  medicationName() {
    return this.frame.locator('#medicationName');
  }

  medicationDosage() {
    return this.frame.locator('#medicationDosage');
  }

  medicationDuration() {
    return this.frame.locator('#medicationDuration');
  }

  medicationFrequency() {
    return this.frame.locator('#medicationFrequency');
  }

  medicationRemarks() {
    return this.frame.locator('#medicationRemarks');
  }

  generalRemarks() {
    return this.frame.locator(
      "//h5[contains(text(),'General remarks')]/following-sibling::p"
    );
  }

  /* ======================
    MSE
  ====================== */
  mseFindingsValue() {
    return this.frame.locator(
      "h3:has-text('MSE Findings') >> xpath=following::p[1]"
    );
  }

  /* ======================
    Clinical Impression
  ====================== */
  clinicalImpressionRow() {
    return this.frame.locator(
      "h3:has-text('Clinical Impression') >> xpath=following::tbody/tr"
    );
  }

  diagnosisDescription() {
    return this.clinicalImpressionRow().locator('#diagnosisDescription');
  }

  clinicalImpressionText() {
    return this.clinicalImpressionRow().locator('#impression');
  }

  icdCodeText() {
    return this.clinicalImpressionRow().locator('#icdCode');
  }

  /* ======================
    Plan / Referral / Callback
  ====================== */
  interventionName() {
    return this.frame.locator('.intervention-name');
  }

  specialInstructions() {
    return this.frame.locator("p:has-text('Special Instructions') + p");
  }

  referralReason() {
    return this.frame.locator('.reason-text');
  }

  callbackSuggestions() {
    return this.frame.locator("p:has-text('Further suggestions') span");
  }


  /* ======================
     Actions / Methods
  ====================== */

  async fillClinicalImpressions(impressions) {
    for (let i = 0; i < impressions.length; i++) {
      const { type, clinicalImpression, validateICD } = impressions[i];

      await this.diagnosisDropdown().click();
      await this.diagnosisOption(type).click();

      await this.impressionInput(i).fill(clinicalImpression);

      await this.autocompletePanel().waitFor({ state: 'visible' });

      const optionText = validateICD
        ? `${clinicalImpression} - ${validateICD}`
        : clinicalImpression;

      await this.autocompleteOption(optionText).first().click();

      await expect(this.icdCodeField()).toBeVisible();

      const icdValue = await this.icdCodeField().inputValue();
      validateICD
        ? await expect(icdValue).toBe(validateICD)
        : await expect(icdValue).toBe('');
    }
  }

  async fillPlanOfManagement(data) {
    await this.planOfManagementTab().click();
    await this.interventionInput().fill(data.psychologicalInterventions);
    await this.specialInstructionsInput().fill(data.specialInstructions);
    await this.planSaveButton().click();
  }

  async fillCallDetails(data) {
    if (data.callSuccessful) {
      await this.callSuccessfulYes().click();
    }
    if (data.trialCall) {
      await this.trialCallYes().click();
    }
  }

  async callDetailsNext() {
    await this.callDetailsNextButton().click();
  }

  async fillReferralInfo(data) {
    await this.referralOtherCheckbox().click();
    await this.referralReasonInput().fill(data.details);
    await this.referralNextButton().click();
  }

  async scheduleCallback(callbackData) {
    console.log('Scheduling callback...');

    await this.scheduleCallbackDropdown().click();
    await this.trialCallbackOption().click();

    await this.callbackConsentCheckbox().click();
    await this.page.waitForTimeout(500);
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const day = String(tomorrow.getDate()).padStart(2, '0');
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const year = tomorrow.getFullYear();

    await this.scheduleDateInput().fill(`${day}/${month}/${year}`);
    await this.page.waitForTimeout(1000);
    await this.scheduleTimeInput().fill('06:30');
    await this.page.waitForTimeout(1500);

    await this.callbackSuggestionTextarea().fill(callbackData.suggestions);

    await this.scheduleCallbackSubmitButton().click();

    console.log('Callback scheduled successfully');
  }



  async previewAndSave() {
    // await this.previewButton().click();
    await this.saveAndCloseButton().click();
  }

  async Preview(){
    await this.previewButton().click();
    await this.page.waitForTimeout(1000);
  }

  async validateCallPreview(testData) {

    await this.previewButton().click();

    /* ===============================
      Caller Details
    =============================== */
    await expect(this.callerNameValue())
      .toHaveText(new RegExp(testData.callerData.name, 'i'));

    await expect(this.callerAgeGenderValue())
      .toHaveText(`${testData.callerData.age}, ${testData.callerData.gender}`);

    await expect(this.callerLocationValue())
      .toContainText(testData.callerData.state);

    /* ===============================
      Chief Complaints
    =============================== */
    const rows = this.chiefComplaintRows();
    await expect(rows).toHaveCount(testData.chiefComplaints.length);

    for (let i = 0; i < testData.chiefComplaints.length; i++) {
      const row = rows.nth(i);
      await expect(this.chiefComplaintText(row))
        .toHaveText(testData.chiefComplaints[i].complaint);

      await expect(this.chiefComplaintOnset(row))
        .toHaveText(testData.chiefComplaints[i].onset);

      await expect(this.chiefComplaintDuration(row))
        .toHaveText(
          `${testData.chiefComplaints[i].duration} ${testData.chiefComplaints[i].select}`
        );
    }

    /* ===============================
      History
    =============================== */
    await expect(this.historyValue('History of Presenting Complaints'))
      .toHaveText(testData.historyData.presentingComplaints);

    await expect(this.historyValue('Significant Past History'))
      .toHaveText(testData.historyData.pastHistory);

    await expect(this.historyValue('Family History'))
      .toHaveText(testData.historyData.familyHistory);

    await expect(this.historyValue('Personal History'))
      .toHaveText(testData.historyData.personalHistory);

    /* ===============================
      Treatment History
    =============================== */
    await expect(this.medicationName())
      .toHaveText(testData.treatmentHistory.name);

    await expect(this.medicationDosage())
      .toHaveText(testData.treatmentHistory.dosage);

    await expect(this.medicationDuration())
      .toHaveText(
        `${testData.treatmentHistory.duration} ${testData.treatmentHistory.select}`
      );

    await expect(this.medicationFrequency())
      .toHaveText(testData.treatmentHistory.freq);

    await expect(this.medicationRemarks())
      .toHaveText(testData.treatmentHistory.remarks);

    await expect(this.generalRemarks())
      .toHaveText(testData.treatmentHistory.generalRemarks);

    /* ===============================
      MSE Findings
    =============================== */
    await expect(this.mseFindingsValue())
      .toHaveText(testData.mseFindings);

    /* ===============================
      Clinical Impression
    =============================== */
    await expect(this.diagnosisDescription())
      .toHaveText(testData.clinicalImpressions[0].type);

    await expect(this.clinicalImpressionText())
      .toHaveText(testData.clinicalImpressions[0].clinicalImpression);

    await expect(this.icdCodeText())
      .toHaveText(testData.clinicalImpressions[0].validateICD);

    /* ===============================
      Plan / Referral / Callback
    =============================== */
    await expect(this.interventionName())
      .toHaveText(testData.planOfManagement.psychologicalInterventions);

    await expect(this.specialInstructions())
      .toHaveText(testData.planOfManagement.specialInstructions);

    await expect(this.referralReason())
      .toHaveText(testData.referralInfo.details);

    await expect(this.callbackSuggestions())
      .toHaveText(testData.callbackData.suggestions);
  }

}

module.exports = MHPClinicalImpressionPage;

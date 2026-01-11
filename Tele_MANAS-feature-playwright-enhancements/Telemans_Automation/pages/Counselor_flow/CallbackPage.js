class CallbackPage {
  constructor(frame, page) {
    this.frame = frame;
    this.page = page;
  }

  /* =====================================================
     LOCATORS – SINGLE PLACE ONLY
  ===================================================== */

  scheduleCallbackDropdown() {
    return this.frame.locator('#scheduleCallBack');
  }

  consentCheckbox() {
    return this.frame.locator('[id="mat-mdc-checkbox-19-input"]');
  }

  scheduleDateInput() {
    return this.frame.locator('#scheduleDate');
  }

  scheduleTimeInput() {
    return this.frame.locator('#scheduleTime');
  }

  callbackReasonTextarea() {
    return this.frame.locator('#callBackReason');
  }

  scheduleButton() {
    return this.frame.locator('button[data-msg="Callback Schedule"]');
  }

  callbackNextButton() {
    return this.frame.locator('button[data-msg="Callback Next"]');
  }

  sourceCheckbox() {
    return this.frame.locator('#mat-mdc-checkbox-33-input');
  }

  sourceOtherTextarea() {
    return this.frame.locator('#sourceOfInfDesc');
  }

  sourceNextButton() {
    return this.frame.locator('button[data-msg="SourceOf Information Next"]');
  }

  meritAlcoholText() {
    return this.frame.getByText('ALCOHOL AND TOBACCO ABUSE');
  }

  meritYesRadio() {
    return this.frame.locator('#meritYes1');
  }

  saveAndCloseButton() {
    return this.frame.locator('button[data-msg="Save And Close"]');
  }

  saveAndClosePrankButton() {
    return this.frame.locator('[data-msg="Save And Close For Prank"]');
  }

  saveCloseConfirmButton() {
    return this.frame.locator('button[data-msg="SAVE & CLOSE CALL Pop Up Yes"]');
  }

  disconnectButton() {
    return this.page.locator('button').filter({ hasText: 'Disconnect' });
  }

  /* =====================================================
     METHODS – LOGIC UNCHANGED
  ===================================================== */

  async selectTrailCallback() {
    console.log('Selecting trail callback');
    await this.scheduleCallbackDropdown().selectOption({ label: 'Trial Callback' });
    await this.page.waitForTimeout(500);
    console.log('Trail callback selected');
  }

  async selectConsent() {
    console.log('Selecting consent');
    await this.consentCheckbox().check();
    await this.page.waitForTimeout(500);
    console.log('Consent given');
  }

  async selectRandomDateTime() {
    console.log('Selecting random date and time');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const day = String(tomorrow.getDate()).padStart(2, '0');
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const year = tomorrow.getFullYear();

    await this.scheduleDateInput().fill(`${day}/${month}/${year}`);
    await this.page.waitForTimeout(500);

    await this.scheduleTimeInput().fill('04:30 PM');
    await this.page.waitForTimeout(500);

    console.log('Date and time selected');
  }

  async fillReason(reason) {
    console.log(`Filling callback reason: ${reason}`);
    await this.callbackReasonTextarea().fill(reason);
    console.log('Callback reason filled');
  }

  async scheduleCallback() {
    console.log('Scheduling callback');
    await this.scheduleButton().click();
    await this.page.waitForTimeout(1000);

    await this.callbackNextButton().click({ timeout: 10000 });
    await this.page.waitForTimeout(1000);

    console.log('Callback scheduled and moved to next section');
  }

  async selectSourceOfInformation(source) {
    console.log(`Selecting source of information: ${source}`);

    await this.sourceCheckbox().scrollIntoViewIfNeeded();
    await this.sourceCheckbox().click();
    await this.page.waitForTimeout(500);

    if (source.toLowerCase() === 'others') {
      await this.sourceOtherTextarea().fill('Testing');
    }

    await this.sourceNextButton().click();
    await this.page.waitForTimeout(1000);

    console.log('Source of information selected');
  }

  async fillMerits() {
    console.log('Filling MERIT section');

    await this.meritAlcoholText().click();
    await this.meritYesRadio().click();
    await this.page.waitForTimeout(500);

    console.log('MERIT section filled');
  }

  async saveAndSubmit(callType = 'regular') {
    console.log(`Saving and submitting form for ${callType} call`);

    if (callType.toLowerCase() === 'prank') {
      await this.saveAndClosePrankButton().click();
    } else {
      await this.saveAndCloseButton().click();
    }

    await this.page.waitForTimeout(1000);

    try {
      if (await this.saveCloseConfirmButton().isVisible({ timeout: 2000 })) {
        await this.saveCloseConfirmButton().click();
        console.log('Confirmed save and close');
        await this.page.waitForTimeout(2000);
      }
    } catch (e) {
      // no dialog
    }

    console.log(`Form saved and submitted for ${callType} call`);
  }

  async disconnect() {
    console.log('Disconnecting call');
    await this.disconnectButton().click();
    await this.page.waitForTimeout(2000);
    console.log('Call disconnected');
  }
}

module.exports = CallbackPage;


//Common flow pages
const LoginPage  = require('../pages/LoginPage');
const CRMAutomationPage  = require('../pages/CRMAutomationPage');

// Counselor flow pages
const CampaignSelectionPage  = require('../pages/Counselor_flow/CampaignSelectionPage');
const HomePage = require('./Counselor_flow/HomePage');
const CallerProfilePage = require('../pages/Counselor_flow/CallerProfilePage');
const ComplaintsPage = require('../pages/Counselor_flow/ComplaintsPage');
const ChangePasswordPage = require('../pages/Counselor_flow/ChangePasswordPage');
const CallDetailsPage = require('../pages/Counselor_flow/CallDetailsPage');
const CallbackPage = require('../pages/Counselor_flow/CallbackPage');
const CallHistoryPage = require('../pages/Counselor_flow/CallHistoryPage');

// MHP flow pages
const MHPLoginPage = require('../pages/MHP_flow/MHPLoginPage');
const MHPCallerProfilePage = require('../pages/MHP_flow/MHPCallerProfilePage');
const MHPCaseDetailsPage = require('../pages/MHP_flow/MHPCaseDetailsPage');
const MHPClinicalImpressionPage = require('../pages/MHP_flow/MHPClinicalImpressionPage');
const MHPCallHistoryPage = require('../pages/MHP_flow/MHPCallHistoryPage');

class PoManager {

    constructor(page,context,frame=null, crmTab = null) {
        this.page = page;
        this.context = context;
        this.frame = frame;
        this.crmTab = crmTab;


        // Common / Login
        this.loginPage = new LoginPage(page);
        this.campaignSelectionPage = new CampaignSelectionPage(page);
        this.crmAutomationPage = new CRMAutomationPage(page, context);

        // Counselor flow
        this.homePage = new HomePage(page);
        this.callerProfilePage = new CallerProfilePage(frame, crmTab);
        this.complaintsPage = new ComplaintsPage(frame, crmTab);
        this.changePasswordPage = new ChangePasswordPage(page);
        this.callDetailsPage = new CallDetailsPage(frame, crmTab);
        this.callbackPage = new CallbackPage(frame, crmTab);
        this.callHistoryPage = new CallHistoryPage(page);

        // MHP flow
        this.mhpLoginPage = new MHPLoginPage(page,context);
        this.mhpCallerProfilePage = new MHPCallerProfilePage(frame,context);
        this.mhpCaseDetailsPage = new MHPCaseDetailsPage(frame,context);
        this.mhpClinicalImpressionPage = new MHPClinicalImpressionPage(frame,context);
        this.mhpCallHistoryPage = new MHPCallHistoryPage(page,context);
    }

    // Getters – Common
    getLoginPage() { return this.loginPage; }
    getCampaignSelectionPage() { return this.campaignSelectionPage; }
    getCRMAutomationPage() { return this.crmAutomationPage; }

    // Getters – Counselor flow
    getHomePage() { return this.homePage; }
    getCallerProfilePage() { return this.callerProfilePage; }
    getComplaintsPage() { return this.complaintsPage; }
    getChangePasswordPage() { return this.changePasswordPage; }
    getCallDetailsPage() { return this.callDetailsPage; }
    getCallbackPage() { return this.callbackPage; }
    getCallHistoryPage() { return this.callHistoryPage; }

    // Getters – MHP flow
    getMHPLoginPage() { return this.mhpLoginPage; }
    getMHPCallerProfilePage() { return this.mhpCallerProfilePage; }
    getMHPCaseDetailsPage() { return this.mhpCaseDetailsPage; }
    getMHPClinicalImpressionPage() { return this.mhpClinicalImpressionPage; }
    getMHPCallHistoryPage() { return this.mhpCallHistoryPage; }

}

module.exports = PoManager ;



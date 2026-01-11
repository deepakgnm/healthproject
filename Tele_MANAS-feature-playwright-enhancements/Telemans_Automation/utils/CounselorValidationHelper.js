const helpers = require('../utils/helpers');

class CounselorValidationHelper {
    constructor() {
        console.log('CounselorValidationHelper initialized');
    }

    async waitForIframeLoad(page, timeout = 10000) {
        console.log('Waiting for iframe content to load');
        // Use a more specific selector for the Knowledge Base iframe
        await helpers.waitForElement(page, 'iframe.iframe-button-app', timeout);
        
        // Wait additional time for iframe content to fully load
        await page.waitForTimeout(20000);
        console.log('Iframe content loaded successfully');
    }

    async validateElementVisibility(page, selector, elementName) {
        console.log(`Validating visibility of ${elementName}`);
        
        try {
            const element = page.locator(selector);
            const isVisible = await element.isVisible();
            
            if (isVisible) {
                console.log(`${elementName} is visible`);
            } else {
                console.log(`${elementName} is not visible`);
            }
            
            return isVisible;
        } catch (error) {
            console.log(` Error validating ${elementName}: ${error.message}`);
            return false;
        }
    }

    async validateInteractiveElement(page, selector, elementName) {
        console.log(`Validating interactivity of ${elementName}`);
        
        try {
            const element = page.locator(selector);
            const isVisible = await element.isVisible();
            const isEnabled = await element.isEnabled();
            
            if (isVisible && isEnabled) {
                console.log(`${elementName} is visible and interactive`);
            } else {
                console.log(`${elementName} has interaction issues - Visible: ${isVisible}, Enabled: ${isEnabled}`);
            }
            
            return isVisible && isEnabled;
        } catch (error) {
            console.log(`Error validating ${elementName}: ${error.message}`);
            return false;
        }
    }

    generateValidationReport(results) {
        console.log('\\n' + '='.repeat(80));
        console.log('COUNSELOR INTERFACE VALIDATION REPORT');
        console.log('='.repeat(80));
        
        const totalTests = Object.keys(results).length;
        const passedTests = Object.values(results).filter(result => result === true).length;
        const failedTests = totalTests - passedTests;
        
        console.log(`Total Validations: ${totalTests}`);
        console.log(`Passed: ${passedTests}`);
        console.log(`Failed: ${failedTests}`);
        console.log(`Success Rate: ${((passedTests/totalTests) * 100).toFixed(1)}%`);
        
        console.log('\\nDetailed Results:');
        Object.entries(results).forEach(([test, result]) => {
            const status = result ? 'PASS' : 'FAIL';
            console.log(`  ${status} - ${test}`);
        });
        
        console.log('='.repeat(80));
        
        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            successRate: ((passedTests/totalTests) * 100).toFixed(1)
        };
    }

    async validateCompleteWorkflow(results) {
        console.log('\\nValidating complete counselor workflow...');
        
        const criticalTests = [
            'Homepage Load',
            'Action Buttons Validation', 
            'Call Management Elements Validation',
            'Tele MANAS Resources Validation',
            'Counselling Resources Validation',
            'Latest Updates Validation'
        ];
        
        const criticalPassed = criticalTests.every(test => 
            Object.keys(results).some(key => key.includes(test) && results[key])
        );
        
        if (criticalPassed) {
            console.log('Complete counselor workflow validation PASSED');
        } else {
            console.log('Complete counselor workflow validation FAILED - Critical functionality issues detected');
        }
        
        return criticalPassed;
    }
}

module.exports = CounselorValidationHelper;
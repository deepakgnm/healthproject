/**
 * Helper utility functions for test automation
 */

/**
 * Wait for an element to be visible and ready
 * @param {Page} page - Playwright page object
 * @param {Function|string} locator - Function that returns a locator or CSS/text selector string
 * @param {number} timeout - Timeout in milliseconds
 */
async function waitForElement(page, locator, timeout = 30000) {
    try {
        if (typeof locator === 'function') {
            await locator().waitFor({ state: 'visible', timeout });
        } else {
            await page.locator(locator).waitFor({ state: 'visible', timeout });
        }
        return true;
    } catch (error) {
        console.error(`Element not found within ${timeout}ms`);
        throw error;
    }
}

/**
 * Wait for a specified amount of time
 * @param {number} ms - Milliseconds to wait
 */
async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Take a screenshot
 * @param {Page} page - Playwright page object
 * @param {string} filename - Screenshot filename
 */
async function takeScreenshot(page, filename) {
    await page.screenshot({ path: `screenshots/${filename}.png`, fullPage: true });
    console.log(`Screenshot saved: ${filename}.png`);
}

/**
 * Extract text from an element
 * @param {Locator} locator - Playwright locator
 */
async function getTextContent(locator) {
    return await locator.textContent();
}

/**
 * Retry an action multiple times
 * @param {Function} action - Action to retry
 * @param {number} retries - Number of retries
 * @param {number} delay - Delay between retries in ms
 */
async function retryAction(action, retries = 3, delay = 1000) {
    for (let i = 0; i < retries; i++) {
        try {
            return await action();
        } catch (error) {
            if (i === retries - 1) throw error;
            console.log(`Retry ${i + 1}/${retries} failed, retrying...`);
            await sleep(delay);
        }
    }
}

/**
 * Generate random string
 * @param {number} length - Length of string
 */
function generateRandomString(length = 10) {
    return Math.random().toString(36).substring(2, length + 2);
}

/**
 * Format date for input fields
 * @param {Date} date - Date object
 */
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

module.exports = {
    waitForElement,
    sleep,
    takeScreenshot,
    getTextContent,
    retryAction,
    generateRandomString,
    formatDate
};

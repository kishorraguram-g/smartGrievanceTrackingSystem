require('chromedriver');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5173';
const DEFAULT_TIMEOUT = 15000;
const REPORT_FILE = path.join(__dirname, 'test-report.txt');

let _driver;

function log(message) {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const formattedMessage = `[${timestamp}] ${message}`;
    console.log(formattedMessage);
    fs.appendFileSync(REPORT_FILE, formattedMessage + '\n');
}

async function setup() {
    const options = new chrome.Options();
    options.addArguments('--start-maximized');
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--remote-allow-origins=*');

    _driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

    return _driver;
}

async function teardown() {
    if (_driver) await _driver.quit().catch(e => {});
}

async function login(email, password) {
    log(`Attempting login for: ${email}`);
    await _driver.get(`${BASE_URL}/login`);

    const emailInput = await _driver.wait(
        until.elementLocated(By.css('input[type="email"]')),
        DEFAULT_TIMEOUT
    );

    await emailInput.sendKeys(email);
    await _driver.findElement(By.css('input[type="password"]')).sendKeys(password);
    await _driver.findElement(By.css('button[type="submit"]')).click();

    await _driver.wait(until.urlContains('/dashboard'), DEFAULT_TIMEOUT);
    log(`✅ Login successful for: ${email}`);
}

async function logout() {
    log('Attempting logout...');
    try {
        const logoutBtn = await _driver.wait(
            until.elementLocated(By.xpath('//button[.//span[contains(text(),"Logout")]]')),
            8000
        );
        await _driver.executeScript("arguments[0].click();", logoutBtn);
        await _driver.wait(until.urlContains('/login'), DEFAULT_TIMEOUT);
        log('✅ Logout successful');
    } catch (e) {
        log('❌ Logout failed: ' + (e.name === 'TimeoutError' ? 'Timed out' : e.message));
    }
}

module.exports = { 
    setup, 
    teardown, 
    login, 
    logout, 
    log, 
    BASE_URL,
    By,
    until
};
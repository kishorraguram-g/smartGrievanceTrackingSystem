const { setup, teardown, login, logout, log, By, until } = require('./common');

async function run() {
    log('--- STARTING STAFF TEST ---');
    const driver = await setup();

    try {
        // 1. Login
        await login('staffcse@sece.ac.in', 'password');

        // 2. View Dashboard / Assigned Grievances
        log('Testing: Viewing Staff Dashboard and Assigned Grievances');
        await driver.wait(until.elementLocated(By.css('.staff-dashboard')), 10000);
        await driver.wait(until.elementLocated(By.xpath('//h3[contains(text(), "Assigned Grievances")]')), 10000);
        log('✅ Staff Dashboard and Assigned Grievances Loaded');

        // 3. Logout
        await logout();
        log('--- STAFF TEST COMPLETED SUCCESSFULLY ---');

    } catch (e) {
        log('❌ STAFF TEST FAILED: ' + e.message);
        process.exit(1);
    } finally {
        await teardown();
    }
}

run();
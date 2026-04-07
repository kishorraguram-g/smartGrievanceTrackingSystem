const { setup, teardown, login, logout, log, By, until } = require('./common');

async function run() {
    log('--- STARTING HOD TEST ---');
    const driver = await setup();

    try {
        // 1. Login
        await login('hodcse@test.com', 'password');

        // 2. View Dashboard / Department Grievances
        log('Testing: Viewing HOD Dashboard and Department Grievances');
        await driver.wait(until.elementLocated(By.css('.hod-dashboard')), 15000);
        
        // Corrected header text based on HodDashboard.jsx
        await driver.wait(until.elementLocated(By.xpath('//button[contains(text(), "Escalated Grievances")]')), 10000);
        await driver.wait(until.elementLocated(By.xpath('//h3[contains(text(), "Department Grievances")]')), 10000);
        
        log('✅ HOD Dashboard and Grievances Loaded');

        // 3. Logout
        await logout();
        log('--- HOD TEST COMPLETED SUCCESSFULLY ---');

    } catch (e) {
        log('❌ HOD TEST FAILED: ' + e.message);
        process.exit(1);
    } finally {
        await teardown();
    }
}

run();
const { setup, teardown, login, logout, log, By, until } = require('./common');

async function run() {
    log('--- STARTING ADMIN TEST ---');
    const driver = await setup();

    try {
        // 1. Login
        await login('admin@test.com', 'password');

        // 2. View Dashboard / System Stats
        log('Testing: Viewing Admin Dashboard');
        await driver.wait(until.elementLocated(By.css('.admin-dashboard')), 15000);
        
        // Corrected header text based on AdminDashboard.jsx
        await driver.wait(until.elementLocated(By.xpath('//h3[contains(text(), "All Users")]')), 10000);
        
        log('✅ Admin Dashboard and User Records Loaded');

        // 3. Logout
        await logout();
        log('--- ADMIN TEST COMPLETED SUCCESSFULLY ---');

    } catch (e) {
        log('❌ ADMIN TEST FAILED: ' + e.message);
        process.exit(1);
    } finally {
        await teardown();
    }
}

run();
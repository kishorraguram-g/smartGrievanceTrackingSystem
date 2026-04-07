const { setup, teardown, login, logout, log, By, until, BASE_URL } = require('./common');

async function run() {
    log('--- STARTING STUDENT TEST ---');
    const driver = await setup();

    try {
        // 1. Login
        await login('ragu.r2023cse@sece.ac.in', '1234567890');

        // 2. View Dashboard / Grievances
        log('Testing: Viewing Student Dashboard');
        await driver.wait(until.elementLocated(By.css('.student-dashboard')), 10000);
        log('✅ Student Dashboard Loaded');

        // 3. Create Grievance
        log('Testing: Creating a new Grievance');
        await driver.get(`${BASE_URL}/create-grievance`);
        
        const titleInput = await driver.wait(until.elementLocated(By.css('input[placeholder*="Missing Grades"]')), 15000);
        await titleInput.sendKeys("Automated Test: " + new Date().toLocaleTimeString());

        const categorySelect = await driver.findElement(By.css('select'));
        await categorySelect.sendKeys('Infrastructure');

        const descriptionTextarea = await driver.findElement(By.css('textarea'));
        await descriptionTextarea.sendKeys('This is an automated test from the SGTS Selenium test suite.');

        const submitBtn = await driver.findElement(By.css('button[type="submit"]'));
        await submitBtn.click();

        // 4. Verify Creation (Redirect back to dashboard)
        await driver.wait(until.urlContains('/dashboard'), 10000);
        await driver.wait(until.elementLocated(By.css('.student-dashboard')), 10000);
        log('✅ Student Grievance Created successfully');

        // 5. Logout
        await logout();
        log('--- STUDENT TEST COMPLETED SUCCESSFULLY ---');

    } catch (e) {
        log('❌ STUDENT TEST FAILED: ' + e.message);
        process.exit(1);
    } finally {
        await teardown();
    }
}

run();
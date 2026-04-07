const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const reportFile = path.join(__dirname, 'test-report.txt');

function log(message) {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const formatted = `[${timestamp}] ${message}`;
    console.log(formatted);
    fs.appendFileSync(reportFile, formatted + '\n');
}

// Clear old report
if (fs.existsSync(reportFile)) {
    fs.unlinkSync(reportFile);
}

log('=========================================');
log('🚀 STARTING FULL SYSTEM TEST SUITE');
log('=========================================');

const testFiles = [
    'student.test.js',
    'staff.test.js',
    'hod.test.js',
    'admin.test.js'
];

let overallPassed = 0;

testFiles.forEach(file => {
    log(`🏃 Running ${file}...`);
    try {
        // We run these synchronously to keep the log output in order in this file
        // Note: each test manages its own driver session (setup/teardown)
        execSync(`node ${file}`, { stdio: 'inherit' });
        overallPassed++;
        log(`✅ Finished ${file} successfully.`);
    } catch (error) {
        log(`❌ Error running ${file}. Check current logs above for details.`);
    }
    log('-----------------------------------------');
});

log('=========================================');
log(`🏆 TEST SUITE SUMMARY: ${overallPassed}/${testFiles.length} PASSED`);
log('=========================================');

if (overallPassed === testFiles.length) {
    process.exit(0);
} else {
    process.exit(1);
}

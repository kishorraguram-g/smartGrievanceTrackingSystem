const cron = require('node-cron');
const Grievance = require('../models/Grievance');

const startEscalationEngine = () => {
  // Run everyday at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      console.log('Running Automatic Escalation Engine...');
      
      const tenDaysAgo = new Date();
      tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

      // Find grievances that are still Submitted/Received/In Progress
      // and haven't been updated in 10 days
      const expiredGrievances = await Grievance.find({
        status: { $in: ['Submitted', 'Received', 'In Progress'] },
        updatedAt: { $lt: tenDaysAgo }
      });

      if (expiredGrievances.length > 0) {
        for (let g of expiredGrievances) {
          g.status = 'Auto Escalated';
          g.escalation_reason = 'Neglected - Staff inactive for 10 days';
          await g.save();
          console.log(`[ESCALATED] Grievance ${g._id} auto-escalated to HOD`);
        }
      }
    } catch (error) {
      console.error('Error in Escalation Engine:', error);
    }
  });

  console.log('Escalation Engine scheduled.');
}

module.exports = startEscalationEngine;

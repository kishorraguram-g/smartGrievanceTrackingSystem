const cron = require('node-cron');
const Grievance = require('../models/Grievance');
const sendEmail = require('./email');

const startEscalationEngine = () => {
  // Run everyday at midnight "0 0 * * *"
  // For testing purposes, you could use "*/5 * * * *" to run every 5 mins
  cron.schedule('0 0 * * *', async () => {
    try {
      console.log('Running Automatic Escalation Engine check...');
      
      const now = new Date();

      // Find unresolved grievances that passed their deadline and are still at level 1
      const expiredGrievancesL1 = await Grievance.find({
        status: { $in: ['Submitted', 'In Review'] },
        escalationLevel: 1,
        deadline: { $lt: now }
      }).populate('studentId', 'name email');

      if (expiredGrievancesL1.length > 0) {
        for (let g of expiredGrievancesL1) {
          // Escalate to Level 2 (HoD)
          g.escalationLevel = 2;
          g.isEscalated = true;
          // Set new deadline: 5 days for HoD to clear it from now
          g.deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); 
          g.history.push({
            action: 'Automated Escalation',
            remarks: 'Escalated to HoD due to breach of Level 1 resolution SLA deadline (3 Days)'
          });
          await g.save();

          console.log(`[ESCALATED] Grievance ${g._id} escalated to Level 2 (HoD)`);

          // Notify Student via email
          if (g.studentId?.email) {
             await sendEmail({
               email: g.studentId.email,
               subject: 'Grievance Escalation Notice - SGTS',
               message: `Hello ${g.studentId.name},\n\nYour grievance titled "${g.title}" has been automatically escalated to the Head of Department (Level 2) because it was not resolved within the standard 3-day SLA.\n\nWe apologize for the delay and assure you it is now prioritized.\n\nRegards,\nSmart Grievance Tracking System`
             }).catch(err => console.error(err));
          }
        }
      }

      // Check for Level 2 breaches (escalate to Admin)
      const expiredGrievancesL2 = await Grievance.find({
        status: { $in: ['Submitted', 'In Review'] },
        escalationLevel: 2,
        deadline: { $lt: now }
      }).populate('studentId', 'name email');

      if (expiredGrievancesL2.length > 0) {
        for (let g of expiredGrievancesL2) {
          g.escalationLevel = 3;
          g.history.push({
            action: 'Automated Escalation',
            remarks: 'Escalated to Administrator due to breach of Level 2 resolution SLA deadline (5 Days)'
          });
          // Remove further deadline
          g.deadline = null;
          await g.save();

          console.log(`[ESCALATED] Grievance ${g._id} escalated to Level 3 (Admin)`);
        }
      }

    } catch (error) {
     console.error('Error in Escalation Engine:', error);
    }
  });

  console.log('Escalation Engine scheduled and running (cron job initialized).');
}

module.exports = startEscalationEngine;

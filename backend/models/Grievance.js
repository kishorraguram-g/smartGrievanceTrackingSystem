const mongoose = require('mongoose');

const grievanceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { 
    type: String, 
    enum: [
      'Submitted', 
      'Received', 
      'In Progress', 
      'Resolved', 
      'Escalated to HOD', 
      'Reassigned', 
      'Auto Escalated', 
      'Closed'
    ], 
    default: 'Submitted' 
  },
  category: { type: String, required: true },
  student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  assigned_staff_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Could be staff or hod
  department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  documentUrl: { type: String }, // Optional attachment
  escalation_reason: { type: String } // Why it was escalated (manual) or neglected (auto)
}, { timestamps: true });

module.exports = mongoose.model('Grievance', grievanceSchema);
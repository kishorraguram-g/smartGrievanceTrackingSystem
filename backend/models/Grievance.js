const mongoose = require('mongoose');

const grievanceSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['Academic', 'Infrastructure', 'Harassment', 'Hostel', 'Other'],
    required: true,
  },
  documentUrl: {
    type: String, // Up to 5MB file URL
  },
  status: {
    type: String,
    enum: ['Submitted', 'In Review', 'Resolved', 'Closed'],
    default: 'Submitted',
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Currently assigned staff/admin
  },
  escalationLevel: {
    type: Number,
    enum: [1, 2, 3], // 1=Advisor, 2=HoD, 3=Admin
    default: 1,
  },
  history: [
    {
      action: String, // e.g., 'Status Changed to In Review', 'Escalated to L2'
      actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      timestamp: { type: Date, default: Date.now },
      remarks: String
    }
  ],
  isEscalated: {
    type: Boolean,
    default: false,
  },
  deadline: {
    type: Date, // When the timer triggers escalation
  }
}, { timestamps: true });

// Pre-save hook to calculate deadline (3 days from now by default for L1)
grievanceSchema.pre('save', function(next) {
  if (this.isNew && !this.deadline) {
    // 3 days deadline for Level 1 advisor resolution
    this.deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  }
  next();
});

const Grievance = mongoose.model('Grievance', grievanceSchema);
module.exports = Grievance;

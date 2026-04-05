const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String }, // Optional for google users if implemented
  role: {
    type: String,
    enum: ['admin', 'hod', 'staff', 'student'],
    required: true,
    sparse: true
  },
  department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  rollno: { type: String, unique: true, sparse: true },
  otp: { type: String },
  otpExpires: { type: Date },
}, { timestamps: true });

// PRE-SAVE: Hash password
userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  this.password = await bcrypt.hash(this.password, 10);
});

module.exports = mongoose.model('User', userSchema);

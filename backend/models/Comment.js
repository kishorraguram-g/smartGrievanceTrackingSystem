const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  grievance_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Grievance', required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);

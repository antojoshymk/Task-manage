const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, index: true },
  description: { type: String },
  status: { type: String, enum: ['Pending','In Progress','Completed'], default: 'Pending', index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);

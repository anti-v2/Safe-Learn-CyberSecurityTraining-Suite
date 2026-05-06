const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: String, required: true },
  explanation: { type: String, default: '' },
  points: { type: Number, default: 10 },
}, { _id: true });

const moduleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Module title is required'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  content: {
    type: String,
    required: [true, 'Module content is required'],
  },
  type: {
    type: String,
    enum: ['lesson', 'simulation'],
    required: true,
    default: 'lesson',
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },
  tags: [{ type: String, lowercase: true, trim: true }],
  questions: [questionSchema],
  order: { type: Number, default: 0 },     // Controls display order
  isPublished: { type: Boolean, default: false },
  estimatedMinutes: { type: Number, default: 15 },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Index for searching
moduleSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Module', moduleSchema);

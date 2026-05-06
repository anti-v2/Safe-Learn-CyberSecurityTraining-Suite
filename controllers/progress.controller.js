const User = require('../models/User.model');

// GET /api/progress  — get current user's progress
const getProgress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('progress.moduleId', 'title type difficulty estimatedMinutes');

    res.json({ success: true, progress: user.progress });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/progress  — update progress after completing a module
const updateProgress = async (req, res) => {
  try {
    const { moduleId, score } = req.body;
    if (!moduleId) {
      return res.status(400).json({ success: false, message: 'moduleId is required.' });
    }

    const user = await User.findById(req.user._id);
    const existing = user.progress.find(p => p.moduleId.toString() === moduleId);

    if (existing) {
      // Only update if new score is higher
      if (score > existing.score) {
        existing.score = score;
        existing.completedAt = new Date();
      }
      existing.completed = true;
    } else {
      user.progress.push({ moduleId, completed: true, score: score || 0, completedAt: new Date() });
    }

    await user.save();
    res.json({ success: true, message: 'Progress updated.', progress: user.progress });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getProgress, updateProgress };

const Module = require('../models/Module.model');

// GET /api/modules
const getModules = async (req, res) => {
  try {
    const { type, difficulty, search, all } = req.query;
    // Admins/instructors can pass ?all=true to see unpublished modules
    const isPrivileged = req.user && (req.user.role === 'admin' || req.user.role === 'instructor');
    const filter = (all === 'true' && isPrivileged) ? {} : { isPublished: true };

    if (type) filter.type = type;
    if (difficulty) filter.difficulty = difficulty;
    if (search) filter.$text = { $search: search };

    const modules = await Module.find(filter)
      .select('-content -questions')
      .sort({ order: 1, createdAt: 1 })
      .populate('createdBy', 'name');

    res.json({ success: true, count: modules.length, modules });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/modules/:id
const getModuleById = async (req, res) => {
  try {
    const isPrivileged = req.user && (req.user.role === 'admin' || req.user.role === 'instructor');
    const filter = isPrivileged ? { _id: req.params.id } : { _id: req.params.id, isPublished: true };
    const module = await Module.findOne(filter).populate('createdBy', 'name');
    if (!module) return res.status(404).json({ success: false, message: 'Module not found.' });
    res.json({ success: true, module });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/modules
const createModule = async (req, res) => {
  try {
    const module = await Module.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, module });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT /api/modules/:id
const updateModule = async (req, res) => {
  try {
    const module = await Module.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!module) return res.status(404).json({ success: false, message: 'Module not found.' });
    res.json({ success: true, module });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE /api/modules/:id
const deleteModule = async (req, res) => {
  try {
    const module = await Module.findByIdAndDelete(req.params.id);
    if (!module) return res.status(404).json({ success: false, message: 'Module not found.' });
    res.json({ success: true, message: 'Module deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getModules, getModuleById, createModule, updateModule, deleteModule };

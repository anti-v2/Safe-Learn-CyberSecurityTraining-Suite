const express = require('express');
const { getModules, getModuleById, createModule, updateModule, deleteModule } = require('../controllers/module.controller');
const { verifyJWT, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', verifyJWT, getModules);
router.get('/:id', verifyJWT, getModuleById);
router.post('/', verifyJWT, requireRole('instructor', 'admin'), createModule);
router.put('/:id', verifyJWT, requireRole('instructor', 'admin'), updateModule);
router.delete('/:id', verifyJWT, requireRole('admin'), deleteModule);

module.exports = router;

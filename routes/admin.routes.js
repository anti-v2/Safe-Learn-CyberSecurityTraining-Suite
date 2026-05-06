const express = require('express');
const { listUsers, updateUser, deleteUser, getAnalytics } = require('../controllers/admin.controller');
const { verifyJWT, requireRole } = require('../middleware/auth.middleware');

const router = express.Router();

// All admin routes require admin role
router.use(verifyJWT, requireRole('admin'));

router.get('/users', listUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/analytics', getAnalytics);

module.exports = router;

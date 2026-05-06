const express = require('express');
const { getProgress, updateProgress } = require('../controllers/progress.controller');
const { verifyJWT } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', verifyJWT, getProgress);
router.post('/', verifyJWT, updateProgress);

module.exports = router;

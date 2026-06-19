// ============================================
// Auth Routes
// ============================================

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { registerValidation, loginValidation } = require('../utils/validators');

// POST /api/auth/register — Register new user
router.post('/register', registerValidation, validate, register);

// POST /api/auth/login — Login user
router.post('/login', loginValidation, validate, login);

// GET /api/auth/me — Get current user
router.get('/me', auth, getMe);

module.exports = router;

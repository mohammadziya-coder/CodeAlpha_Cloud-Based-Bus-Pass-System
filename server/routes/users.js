// ============================================
// User Routes
// ============================================

const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword } = require('../controllers/userController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { profileUpdateValidation, changePasswordValidation } = require('../utils/validators');

// All routes require authentication
router.use(auth);

// GET /api/users/profile — Get profile
router.get('/profile', getProfile);

// PUT /api/users/profile — Update profile
router.put('/profile', profileUpdateValidation, validate, updateProfile);

// PUT /api/users/change-password — Change password
router.put('/change-password', changePasswordValidation, validate, changePassword);

module.exports = router;

// ============================================
// Pass Routes
// ============================================

const express = require('express');
const router = express.Router();
const { applyForPass, getMyPasses, getPassById, renewPass } = require('../controllers/passController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { passApplicationValidation } = require('../utils/validators');

// All routes require authentication
router.use(auth);

// POST /api/passes/apply — Apply for new pass
router.post('/apply', passApplicationValidation, validate, applyForPass);

// GET /api/passes/my-passes — Get user's passes
router.get('/my-passes', getMyPasses);

// GET /api/passes/:id — Get pass by ID
router.get('/:id', getPassById);

// POST /api/passes/:id/renew — Renew expired pass
router.post('/:id/renew', renewPass);

module.exports = router;

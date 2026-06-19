// ============================================
// Pricing Routes
// ============================================

const express = require('express');
const router = express.Router();
const { getAllPricing, checkPrice, createPricing, updatePricing, deletePricing } = require('../controllers/pricingController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const validate = require('../middleware/validate');
const { pricingValidation } = require('../utils/validators');

// GET /api/pricing — Get all pricing (public)
router.get('/', getAllPricing);

// GET /api/pricing/check — Check specific price (public)
router.get('/check', checkPrice);

// POST /api/pricing — Create pricing (admin only)
router.post('/', auth, admin, pricingValidation, validate, createPricing);

// PUT /api/pricing/:id — Update pricing (admin only)
router.put('/:id', auth, admin, updatePricing);

// DELETE /api/pricing/:id — Delete pricing (admin only)
router.delete('/:id', auth, admin, deletePricing);

module.exports = router;

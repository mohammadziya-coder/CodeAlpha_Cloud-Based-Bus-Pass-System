// ============================================
// Bus Route Routes
// ============================================

const express = require('express');
const router = express.Router();
const { getAllRoutes, getRouteById, createRoute, updateRoute, deleteRoute } = require('../controllers/routeController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const validate = require('../middleware/validate');
const { routeValidation } = require('../utils/validators');

// GET /api/routes — Get all routes (public)
router.get('/', getAllRoutes);

// GET /api/routes/:id — Get single route (public)
router.get('/:id', getRouteById);

// POST /api/routes — Create route (admin only)
router.post('/', auth, admin, routeValidation, validate, createRoute);

// PUT /api/routes/:id — Update route (admin only)
router.put('/:id', auth, admin, updateRoute);

// DELETE /api/routes/:id — Delete route (admin only)
router.delete('/:id', auth, admin, deleteRoute);

module.exports = router;

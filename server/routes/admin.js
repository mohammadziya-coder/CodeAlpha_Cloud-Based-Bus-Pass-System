// ============================================
// Admin Routes
// ============================================

const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, getAllPasses, approvePass, rejectPass } = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// All admin routes require auth + admin middleware
router.use(auth, admin);

// GET /api/admin/stats — Dashboard statistics
router.get('/stats', getDashboardStats);

// GET /api/admin/users — Get all users
router.get('/users', getAllUsers);

// GET /api/admin/passes — Get all passes
router.get('/passes', getAllPasses);

// PUT /api/admin/passes/:id/approve — Approve pass
router.put('/passes/:id/approve', approvePass);

// PUT /api/admin/passes/:id/reject — Reject pass
router.put('/passes/:id/reject', rejectPass);

module.exports = router;

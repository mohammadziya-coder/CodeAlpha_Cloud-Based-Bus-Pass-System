// ============================================
// Pass Controller — Pass Application & Management
// ============================================

const Pass = require('../models/Pass');
const Pricing = require('../models/Pricing');
const Route = require('../models/Route');
const generateQRCode = require('../utils/generateQR');

/**
 * @desc    Apply for a new bus pass
 * @route   POST /api/passes/apply
 * @access  Private
 */
const applyForPass = async (req, res) => {
  try {
    const { routeId, passType } = req.body;
    const userId = req.user._id;

    // Verify route exists and is active
    const route = await Route.findById(routeId);
    if (!route || !route.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Route not found or is inactive'
      });
    }

    // Check for duplicate active/pending pass
    const existingPass = await Pass.findOne({
      userId,
      routeId,
      passType,
      status: { $in: ['pending', 'active'] }
    });

    if (existingPass) {
      return res.status(400).json({
        success: false,
        message: `You already have a ${existingPass.status} ${passType} pass for this route`
      });
    }

    // Get server-side validated price (prevents price manipulation)
    const pricing = await Pricing.findOne({ routeId, passType, isActive: true });
    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'No active pricing found for this route and pass type'
      });
    }

    // Create the pass with server-validated price
    const pass = await Pass.create({
      userId,
      routeId,
      passType,
      price: pricing.price, // Always use server-side price
      status: 'pending'
    });

    // Populate route info for response
    await pass.populate('routeId', 'routeNumber origin destination');

    res.status(201).json({
      success: true,
      message: 'Pass application submitted successfully. Awaiting admin approval.',
      data: { pass }
    });
  } catch (error) {
    console.error('ApplyForPass error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while applying for pass'
    });
  }
};

/**
 * @desc    Get all passes for the logged-in user
 * @route   GET /api/passes/my-passes
 * @access  Private
 */
const getMyPasses = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { userId: req.user._id };

    if (status) {
      query.status = status;
    }

    const passes = await Pass.find(query)
      .populate('routeId', 'routeNumber origin destination distance')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Pass.countDocuments(query);

    // Auto-expire passes that are past their expiry date
    const now = new Date();
    for (const pass of passes) {
      if (pass.status === 'active' && pass.expiryDate && pass.expiryDate < now) {
        pass.status = 'expired';
        await pass.save();
      }
    }

    res.json({
      success: true,
      data: {
        passes,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('GetMyPasses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get a single pass by ID
 * @route   GET /api/passes/:id
 * @access  Private
 */
const getPassById = async (req, res) => {
  try {
    const pass = await Pass.findOne({
      _id: req.params.id,
      userId: req.user._id
    })
      .populate('routeId', 'routeNumber origin destination distance stops')
      .populate('userId', 'name email phone')
      .populate('approvedBy', 'name');

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    res.json({
      success: true,
      data: { pass }
    });
  } catch (error) {
    console.error('GetPassById error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Renew an expired pass
 * @route   POST /api/passes/:id/renew
 * @access  Private
 */
const renewPass = async (req, res) => {
  try {
    const oldPass = await Pass.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!oldPass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    if (oldPass.status !== 'expired') {
      return res.status(400).json({
        success: false,
        message: 'Only expired passes can be renewed'
      });
    }

    // Get current pricing
    const pricing = await Pricing.findOne({
      routeId: oldPass.routeId,
      passType: oldPass.passType,
      isActive: true
    });

    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'No active pricing found for renewal'
      });
    }

    // Check for duplicate
    const existingActive = await Pass.findOne({
      userId: req.user._id,
      routeId: oldPass.routeId,
      passType: oldPass.passType,
      status: { $in: ['pending', 'active'] }
    });

    if (existingActive) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active or pending pass for this route'
      });
    }

    // Create renewal pass
    const newPass = await Pass.create({
      userId: req.user._id,
      routeId: oldPass.routeId,
      passType: oldPass.passType,
      price: pricing.price,
      status: 'pending'
    });

    await newPass.populate('routeId', 'routeNumber origin destination');

    res.status(201).json({
      success: true,
      message: 'Pass renewal submitted. Awaiting admin approval.',
      data: { pass: newPass }
    });
  } catch (error) {
    console.error('RenewPass error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = { applyForPass, getMyPasses, getPassById, renewPass };

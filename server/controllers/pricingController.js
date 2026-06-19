// ============================================
// Pricing Controller — Pricing Management
// ============================================

const Pricing = require('../models/Pricing');

/**
 * @desc    Get all pricing rules
 * @route   GET /api/pricing
 * @access  Public
 */
const getAllPricing = async (req, res) => {
  try {
    const { routeId, passType } = req.query;
    const query = {};

    if (routeId) query.routeId = routeId;
    if (passType) query.passType = passType;

    const pricing = await Pricing.find(query)
      .populate('routeId', 'routeNumber origin destination')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { pricing, total: pricing.length }
    });
  } catch (error) {
    console.error('GetAllPricing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get pricing for a specific route and pass type
 * @route   GET /api/pricing/check
 * @access  Public
 */
const checkPrice = async (req, res) => {
  try {
    const { routeId, passType } = req.query;

    if (!routeId || !passType) {
      return res.status(400).json({
        success: false,
        message: 'routeId and passType are required'
      });
    }

    const pricing = await Pricing.findOne({
      routeId,
      passType,
      isActive: true
    }).populate('routeId', 'routeNumber origin destination');

    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'No pricing found for this route and pass type'
      });
    }

    res.json({
      success: true,
      data: { pricing }
    });
  } catch (error) {
    console.error('CheckPrice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create pricing rule
 * @route   POST /api/pricing
 * @access  Admin
 */
const createPricing = async (req, res) => {
  try {
    const { routeId, passType, price, validityDays } = req.body;

    // Check for existing pricing (compound index will also catch this)
    const existing = await Pricing.findOne({ routeId, passType });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Pricing already exists for this route and pass type. Use update instead.'
      });
    }

    const pricing = await Pricing.create({
      routeId,
      passType,
      price,
      validityDays: validityDays || 30
    });

    await pricing.populate('routeId', 'routeNumber origin destination');

    res.status(201).json({
      success: true,
      message: 'Pricing created successfully',
      data: { pricing }
    });
  } catch (error) {
    console.error('CreatePricing error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Pricing already exists for this route and pass type'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update pricing rule
 * @route   PUT /api/pricing/:id
 * @access  Admin
 */
const updatePricing = async (req, res) => {
  try {
    const pricing = await Pricing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('routeId', 'routeNumber origin destination');

    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'Pricing not found'
      });
    }

    res.json({
      success: true,
      message: 'Pricing updated successfully',
      data: { pricing }
    });
  } catch (error) {
    console.error('UpdatePricing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Delete pricing rule
 * @route   DELETE /api/pricing/:id
 * @access  Admin
 */
const deletePricing = async (req, res) => {
  try {
    const pricing = await Pricing.findByIdAndDelete(req.params.id);

    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'Pricing not found'
      });
    }

    res.json({
      success: true,
      message: 'Pricing deleted successfully'
    });
  } catch (error) {
    console.error('DeletePricing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = { getAllPricing, checkPrice, createPricing, updatePricing, deletePricing };

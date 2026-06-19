// ============================================
// Route Controller — Bus Route Management
// ============================================

const Route = require('../models/Route');

/**
 * @desc    Get all routes
 * @route   GET /api/routes
 * @access  Public
 */
const getAllRoutes = async (req, res) => {
  try {
    const { active } = req.query;
    const query = {};

    // Filter by active status if specified
    if (active !== undefined) {
      query.isActive = active === 'true';
    }

    const routes = await Route.find(query).sort({ routeNumber: 1 });

    res.json({
      success: true,
      data: { routes, total: routes.length }
    });
  } catch (error) {
    console.error('GetAllRoutes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get a single route
 * @route   GET /api/routes/:id
 * @access  Public
 */
const getRouteById = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      data: { route }
    });
  } catch (error) {
    console.error('GetRouteById error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Create a new route
 * @route   POST /api/routes
 * @access  Admin
 */
const createRoute = async (req, res) => {
  try {
    const { routeNumber, origin, destination, stops, distance } = req.body;

    // Check for duplicate route number
    const existing = await Route.findOne({ routeNumber: routeNumber.toUpperCase() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A route with this number already exists'
      });
    }

    const route = await Route.create({
      routeNumber,
      origin,
      destination,
      stops: stops || [],
      distance
    });

    res.status(201).json({
      success: true,
      message: 'Route created successfully',
      data: { route }
    });
  } catch (error) {
    console.error('CreateRoute error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Update a route
 * @route   PUT /api/routes/:id
 * @access  Admin
 */
const updateRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      message: 'Route updated successfully',
      data: { route }
    });
  } catch (error) {
    console.error('UpdateRoute error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Delete a route
 * @route   DELETE /api/routes/:id
 * @access  Admin
 */
const deleteRoute = async (req, res) => {
  try {
    const route = await Route.findByIdAndDelete(req.params.id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    res.json({
      success: true,
      message: 'Route deleted successfully'
    });
  } catch (error) {
    console.error('DeleteRoute error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = { getAllRoutes, getRouteById, createRoute, updateRoute, deleteRoute };

// ============================================
// Admin Controller — Admin Operations & Analytics
// ============================================

const User = require('../models/User');
const Pass = require('../models/Pass');
const Route = require('../models/Route');
const generateQRCode = require('../utils/generateQR');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Admin
 */
const getDashboardStats = async (req, res) => {
  try {
    // Parallel queries for performance
    const [
      totalUsers,
      totalPasses,
      activePasses,
      pendingPasses,
      expiredPasses,
      rejectedPasses,
      totalRoutes,
      revenueData,
      monthlyData
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Pass.countDocuments(),
      Pass.countDocuments({ status: 'active' }),
      Pass.countDocuments({ status: 'pending' }),
      Pass.countDocuments({ status: 'expired' }),
      Pass.countDocuments({ status: 'rejected' }),
      Route.countDocuments({ isActive: true }),
      Pass.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: null, totalRevenue: { $sum: '$price' } } }
      ]),
      // Monthly revenue for the last 6 months
      Pass.aggregate([
        {
          $match: {
            status: 'active',
            approvedAt: {
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
            }
          }
        },
        {
          $group: {
            _id: {
              month: { $month: '$approvedAt' },
              year: { $year: '$approvedAt' }
            },
            revenue: { $sum: '$price' },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ])
    ]);

    // Pass type distribution
    const passTypeDistribution = await Pass.aggregate([
      { $match: { status: { $in: ['active', 'pending'] } } },
      { $group: { _id: '$passType', count: { $sum: 1 } } }
    ]);

    // Recent passes
    const recentPasses = await Pass.find()
      .populate('userId', 'name email')
      .populate('routeId', 'routeNumber origin destination')
      .sort({ createdAt: -1 })
      .limit(5);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Format monthly data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyRevenue = monthlyData.map(item => ({
      month: months[item._id.month - 1],
      year: item._id.year,
      revenue: item.revenue,
      passes: item.count
    }));

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalPasses,
          activePasses,
          pendingPasses,
          expiredPasses,
          rejectedPasses,
          totalRoutes,
          totalRevenue
        },
        passTypeDistribution,
        monthlyRevenue,
        recentPasses
      }
    });
  } catch (error) {
    console.error('GetDashboardStats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('GetAllUsers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Get all passes (admin view)
 * @route   GET /api/admin/passes
 * @access  Admin
 */
const getAllPasses = async (req, res) => {
  try {
    const { status, passType, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (passType) query.passType = passType;

    const passes = await Pass.find(query)
      .populate('userId', 'name email phone')
      .populate('routeId', 'routeNumber origin destination')
      .populate('approvedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Pass.countDocuments(query);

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
    console.error('GetAllPasses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Approve a pass request
 * @route   PUT /api/admin/passes/:id/approve
 * @access  Admin
 */
const approvePass = async (req, res) => {
  try {
    const pass = await Pass.findById(req.params.id);

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    if (pass.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve a pass with status: ${pass.status}`
      });
    }

    // Calculate validity dates
    const pricing = await require('../models/Pricing').findOne({
      routeId: pass.routeId,
      passType: pass.passType
    });
    
    const validityDays = pricing ? pricing.validityDays : 30;
    const startDate = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + validityDays);

    // Generate QR Code
    const qrCode = await generateQRCode({
      passId: pass.passId,
      userId: pass.userId,
      passType: pass.passType,
      routeId: pass.routeId,
      startDate,
      expiryDate
    });

    // Update pass
    pass.status = 'active';
    pass.startDate = startDate;
    pass.expiryDate = expiryDate;
    pass.qrCode = qrCode;
    pass.approvedAt = new Date();
    pass.approvedBy = req.user._id;
    await pass.save();

    await pass.populate('userId', 'name email');
    await pass.populate('routeId', 'routeNumber origin destination');

    res.json({
      success: true,
      message: 'Pass approved successfully',
      data: { pass }
    });
  } catch (error) {
    console.error('ApprovePass error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

/**
 * @desc    Reject a pass request
 * @route   PUT /api/admin/passes/:id/reject
 * @access  Admin
 */
const rejectPass = async (req, res) => {
  try {
    const { reason } = req.body;
    const pass = await Pass.findById(req.params.id);

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Pass not found'
      });
    }

    if (pass.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject a pass with status: ${pass.status}`
      });
    }

    pass.status = 'rejected';
    pass.rejectionReason = reason || 'No reason provided';
    pass.approvedBy = req.user._id;
    await pass.save();

    await pass.populate('userId', 'name email');
    await pass.populate('routeId', 'routeNumber origin destination');

    res.json({
      success: true,
      message: 'Pass rejected',
      data: { pass }
    });
  } catch (error) {
    console.error('RejectPass error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = { getDashboardStats, getAllUsers, getAllPasses, approvePass, rejectPass };

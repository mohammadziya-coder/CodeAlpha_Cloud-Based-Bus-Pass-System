// ============================================
// Pass Model — MongoDB Schema
// ============================================

const mongoose = require('mongoose');

const passSchema = new mongoose.Schema({
  passId: {
    type: String,
    unique: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  routeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: [true, 'Route ID is required']
  },
  passType: {
    type: String,
    enum: {
      values: ['monthly', 'student', 'general'],
      message: 'Pass type must be monthly, student, or general'
    },
    required: [true, 'Pass type is required']
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'expired', 'rejected'],
    default: 'pending',
    index: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  startDate: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  qrCode: {
    type: String,
    default: ''
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  approvedAt: {
    type: Date
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectionReason: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ──────────────────────────────────────
// Virtual: Check if pass is expired
// ──────────────────────────────────────
passSchema.virtual('isExpired').get(function () {
  if (!this.expiryDate) return false;
  return new Date() > this.expiryDate;
});

// ──────────────────────────────────────
// Virtual: Days remaining until expiry
// ──────────────────────────────────────
passSchema.virtual('daysRemaining').get(function () {
  if (!this.expiryDate) return null;
  const now = new Date();
  const diff = this.expiryDate - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
});

// ──────────────────────────────────────
// Pre-save: Generate unique pass ID
// ──────────────────────────────────────
passSchema.pre('save', async function (next) {
  if (!this.passId) {
    const year = new Date().getFullYear();
    const random = Math.random().toString(36).substring(2, 7).toUpperCase();
    const count = await mongoose.model('Pass').countDocuments();
    this.passId = `BP-${year}-${String(count + 1).padStart(5, '0')}-${random}`;
  }
  next();
});

// ──────────────────────────────────────
// Index for preventing duplicate active passes
// ──────────────────────────────────────
passSchema.index({ userId: 1, routeId: 1, passType: 1, status: 1 });

module.exports = mongoose.model('Pass', passSchema);

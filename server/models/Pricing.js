// ============================================
// Pricing Model — MongoDB Schema
// ============================================

const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema({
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
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  validityDays: {
    type: Number,
    required: [true, 'Validity days is required'],
    min: [1, 'Validity must be at least 1 day'],
    default: 30
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// ──────────────────────────────────────
// Compound unique index: Prevent duplicate pricing for same route + passType
// ──────────────────────────────────────
pricingSchema.index({ routeId: 1, passType: 1 }, { unique: true });

module.exports = mongoose.model('Pricing', pricingSchema);

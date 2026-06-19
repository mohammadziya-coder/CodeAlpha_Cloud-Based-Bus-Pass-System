// ============================================
// Route Model — MongoDB Schema
// ============================================

const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeNumber: {
    type: String,
    required: [true, 'Route number is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  origin: {
    type: String,
    required: [true, 'Origin is required'],
    trim: true
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true
  },
  stops: {
    type: [String],
    default: []
  },
  distance: {
    type: Number,
    required: [true, 'Distance is required'],
    min: [0.1, 'Distance must be greater than 0']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// ──────────────────────────────────────
// Virtual: Display name for the route
// ──────────────────────────────────────
routeSchema.virtual('displayName').get(function () {
  return `${this.routeNumber}: ${this.origin} → ${this.destination}`;
});

routeSchema.set('toJSON', { virtuals: true });
routeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Route', routeSchema);

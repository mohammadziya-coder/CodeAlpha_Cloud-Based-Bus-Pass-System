// ============================================
// Input Validators — express-validator rules
// ============================================

const { body } = require('express-validator');

/**
 * Validation rules for user registration
 */
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]{7,20}$/).withMessage('Invalid phone number format')
];

/**
 * Validation rules for user login
 */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
];

/**
 * Validation rules for pass application
 */
const passApplicationValidation = [
  body('routeId')
    .notEmpty().withMessage('Route is required')
    .isMongoId().withMessage('Invalid route ID'),
  body('passType')
    .notEmpty().withMessage('Pass type is required')
    .isIn(['monthly', 'student', 'general']).withMessage('Invalid pass type')
];

/**
 * Validation rules for route creation
 */
const routeValidation = [
  body('routeNumber')
    .trim()
    .notEmpty().withMessage('Route number is required'),
  body('origin')
    .trim()
    .notEmpty().withMessage('Origin is required'),
  body('destination')
    .trim()
    .notEmpty().withMessage('Destination is required'),
  body('distance')
    .notEmpty().withMessage('Distance is required')
    .isFloat({ min: 0.1 }).withMessage('Distance must be greater than 0')
];

/**
 * Validation rules for pricing creation
 */
const pricingValidation = [
  body('routeId')
    .notEmpty().withMessage('Route is required')
    .isMongoId().withMessage('Invalid route ID'),
  body('passType')
    .notEmpty().withMessage('Pass type is required')
    .isIn(['monthly', 'student', 'general']).withMessage('Invalid pass type'),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price cannot be negative'),
  body('validityDays')
    .optional()
    .isInt({ min: 1 }).withMessage('Validity must be at least 1 day')
];

/**
 * Validation rules for profile update
 */
const profileUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]{7,20}$/).withMessage('Invalid phone number format')
];

/**
 * Validation rules for password change
 */
const changePasswordValidation = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
];

module.exports = {
  registerValidation,
  loginValidation,
  passApplicationValidation,
  routeValidation,
  pricingValidation,
  profileUpdateValidation,
  changePasswordValidation
};

const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authController = require('../controllers/authController');
const protect = require('../middleware/auth');

const router = express.Router();

// ─── Signup ─────────────────────────────────────────────────
router.post(
  '/signup',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(['creator', 'solver'])
      .withMessage('Role must be creator or solver'),
  ],
  validate,
  authController.signup
);

// ─── Login ──────────────────────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  authController.login
);

// ─── Get Current User ───────────────────────────────────────
router.get('/me', protect, authController.getMe);

module.exports = router;

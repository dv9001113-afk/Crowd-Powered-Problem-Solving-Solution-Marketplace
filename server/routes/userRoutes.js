const express = require('express');
const protect = require('../middleware/auth');
const authorize = require('../middleware/roleAccess');
const userController = require('../controllers/userController');

const router = express.Router();

// ─── Public ─────────────────────────────────────────────────
router.get('/:id', userController.getUserProfile);
router.get('/:id/stats', userController.getUserStats);

// ─── Protected ──────────────────────────────────────────────
router.patch('/profile', protect, userController.updateProfile);

// ─── Admin Only ─────────────────────────────────────────────
router.get('/', protect, authorize('admin'), userController.getAllUsers);

module.exports = router;

const express = require('express');
const protect = require('../middleware/auth');
const gamificationController = require('../controllers/gamificationController');

const router = express.Router();

// ─── Public ─────────────────────────────────────────────────
router.get('/leaderboard', gamificationController.getLeaderboard);
router.get('/points-config', gamificationController.getPointsConfig);

// ─── Protected ──────────────────────────────────────────────
router.get('/my-badges', protect, gamificationController.getMyBadges);

module.exports = router;

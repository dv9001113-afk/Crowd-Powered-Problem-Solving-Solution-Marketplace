const User = require('../models/User');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/pagination');
const { POINTS, BADGE_RULES } = require('../utils/pointsEngine');

// ─────────────────────────────────────────────────────────────
// GET /api/gamification/leaderboard
// Returns top users sorted by points (paginated)
// ─────────────────────────────────────────────────────────────
exports.getLeaderboard = async (req, res, next) => {
  try {
    const total = await User.countDocuments();
    const { skip, limit, pagination } = paginate(req.query, total);

    const leaderboard = await User.find()
      .select('name avatar points badges stats')
      .sort({ points: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Add rank number to each entry
    const ranked = leaderboard.map((user, idx) => ({
      rank: skip + idx + 1,
      ...user,
    }));

    new ApiResponse(200, 'Leaderboard fetched', {
      leaderboard: ranked,
      pagination,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/gamification/points-config
// Returns the point values and badge rules (public reference)
// ─────────────────────────────────────────────────────────────
exports.getPointsConfig = async (_req, res, next) => {
  try {
    const badges = BADGE_RULES.map((b) => ({
      name: b.name,
      description: b.description,
    }));

    new ApiResponse(200, 'Gamification config', {
      pointValues: POINTS,
      badges,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/gamification/my-badges   (protected)
// ─────────────────────────────────────────────────────────────
exports.getMyBadges = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select(
      'badges points stats'
    );

    new ApiResponse(200, 'Your badges', {
      points: user.points,
      badges: user.badges,
      stats: user.stats,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

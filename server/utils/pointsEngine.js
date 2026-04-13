/**
 * Gamification / Points Engine
 *
 * Central place that defines point values and badge award rules.
 * Controllers call these helpers after relevant actions.
 */

const User = require('../models/User');

// ─── Point Values ─────────────────────────────────────────
const POINTS = {
  SUBMIT_SOLUTION: 10,
  RECEIVE_UPVOTE: 5,
  RECEIVE_DOWNVOTE: -2,
  POST_PROBLEM: 3,
  POST_COMMENT: 1,
  SOLUTION_ACCEPTED: 25,
};

// ─── Badge Definitions ────────────────────────────────────
const BADGE_RULES = [
  {
    name: 'First Solution',
    description: 'Submitted your first solution',
    check: (stats) => stats.solutionsSubmitted >= 1,
  },
  {
    name: 'Prolific Solver',
    description: 'Submitted 10 solutions',
    check: (stats) => stats.solutionsSubmitted >= 10,
  },
  {
    name: 'Problem Spotter',
    description: 'Posted 5 problems',
    check: (stats) => stats.problemsPosted >= 5,
  },
  {
    name: 'Community Favorite',
    description: 'Received 50 upvotes',
    check: (stats) => stats.upvotesReceived >= 50,
  },
  {
    name: 'Commentator',
    description: 'Posted 20 comments',
    check: (stats) => stats.commentsPosted >= 20,
  },
  {
    name: 'Rising Star',
    description: 'Earned 100 points',
    check: (_stats, points) => points >= 100,
  },
  {
    name: 'Elite Contributor',
    description: 'Earned 500 points',
    check: (_stats, points) => points >= 500,
  },
];

/**
 * Award points to a user and check for new badge eligibility.
 *
 * @param {String} userId
 * @param {String} action - key from POINTS map
 * @param {Object} [statUpdate] - Mongoose $inc payload for stats
 * @returns {Object} updated user (lean)
 */
const awardPoints = async (userId, action, statUpdate = {}) => {
  const pointValue = POINTS[action] || 0;

  const updatePayload = {
    $inc: {
      points: pointValue,
      ...statUpdate,
    },
  };

  const user = await User.findByIdAndUpdate(userId, updatePayload, {
    new: true,
  });

  if (!user) return null;

  // ── Check badge eligibility ────────────────────────────
  const existingBadgeNames = new Set(user.badges.map((b) => b.name));
  const newBadges = [];

  for (const rule of BADGE_RULES) {
    if (!existingBadgeNames.has(rule.name) && rule.check(user.stats, user.points)) {
      newBadges.push({ name: rule.name, description: rule.description });
    }
  }

  if (newBadges.length > 0) {
    user.badges.push(...newBadges);
    await user.save();
  }

  return user;
};

module.exports = { POINTS, BADGE_RULES, awardPoints };

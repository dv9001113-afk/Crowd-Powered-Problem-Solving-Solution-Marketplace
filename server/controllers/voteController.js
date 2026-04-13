const Vote = require('../models/Vote');
const Solution = require('../models/Solution');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { awardPoints } = require('../utils/pointsEngine');
const { computeRankScore } = require('../utils/rankingEngine');

// ─────────────────────────────────────────────────────────────
// POST /api/solutions/:solutionId/vote
// Body: { value: 1 } or { value: -1 }
//
// Handles three cases:
//  1. New vote → create
//  2. Same value → remove vote (toggle off)
//  3. Different value → flip vote
// ─────────────────────────────────────────────────────────────
exports.voteSolution = async (req, res, next) => {
  try {
    const { solutionId } = req.params;
    const { value } = req.body;

    if (![1, -1].includes(value)) {
      return next(new ApiError(400, 'Vote value must be 1 (upvote) or -1 (downvote)'));
    }

    const solution = await Solution.findById(solutionId);
    if (!solution) {
      return next(new ApiError(404, 'Solution not found'));
    }

    // Prevent self-voting
    if (solution.author.toString() === req.user._id.toString()) {
      return next(new ApiError(400, 'You cannot vote on your own solution'));
    }

    const existingVote = await Vote.findOne({
      user: req.user._id,
      solution: solutionId,
    });

    let message = '';

    if (!existingVote) {
      // ── Case 1: New vote ────────────────────────────────
      await Vote.create({ user: req.user._id, solution: solutionId, value });

      if (value === 1) {
        solution.upvotes += 1;
        // Award points to solution author
        await awardPoints(solution.author, 'RECEIVE_UPVOTE', {
          'stats.upvotesReceived': 1,
        });
      } else {
        solution.downvotes += 1;
        await awardPoints(solution.author, 'RECEIVE_DOWNVOTE', {
          'stats.downvotesReceived': 1,
        });
      }
      message = value === 1 ? 'Upvoted' : 'Downvoted';
    } else if (existingVote.value === value) {
      // ── Case 2: Toggle off (remove vote) ────────────────
      await existingVote.deleteOne();

      if (value === 1) {
        solution.upvotes = Math.max(0, solution.upvotes - 1);
      } else {
        solution.downvotes = Math.max(0, solution.downvotes - 1);
      }
      message = 'Vote removed';
    } else {
      // ── Case 3: Flip vote ───────────────────────────────
      existingVote.value = value;
      await existingVote.save();

      if (value === 1) {
        solution.upvotes += 1;
        solution.downvotes = Math.max(0, solution.downvotes - 1);
        await awardPoints(solution.author, 'RECEIVE_UPVOTE', {
          'stats.upvotesReceived': 1,
        });
      } else {
        solution.downvotes += 1;
        solution.upvotes = Math.max(0, solution.upvotes - 1);
        await awardPoints(solution.author, 'RECEIVE_DOWNVOTE', {
          'stats.downvotesReceived': 1,
        });
      }
      message = value === 1 ? 'Changed to upvote' : 'Changed to downvote';
    }

    solution.netVotes = solution.upvotes - solution.downvotes;
    solution.rankScore = computeRankScore(solution);
    await solution.save();

    new ApiResponse(200, message, {
      upvotes: solution.upvotes,
      downvotes: solution.downvotes,
      netVotes: solution.netVotes,
      rankScore: solution.rankScore,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/solutions/:solutionId/vote   (check current user's vote)
// ─────────────────────────────────────────────────────────────
exports.getUserVote = async (req, res, next) => {
  try {
    const vote = await Vote.findOne({
      user: req.user._id,
      solution: req.params.solutionId,
    });

    new ApiResponse(200, 'Vote status', {
      voted: !!vote,
      value: vote ? vote.value : 0,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

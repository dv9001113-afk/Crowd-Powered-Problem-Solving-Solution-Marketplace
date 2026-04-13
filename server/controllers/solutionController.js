const Solution = require('../models/Solution');
const Problem = require('../models/Problem');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/pagination');
const { awardPoints } = require('../utils/pointsEngine');
const { rankSolutions, computeRankScore } = require('../utils/rankingEngine');

// ─────────────────────────────────────────────────────────────
// POST /api/problems/:problemId/solutions
// ─────────────────────────────────────────────────────────────
exports.submitSolution = async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const { content } = req.body;

    // Verify problem exists and is open
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return next(new ApiError(404, 'Problem not found'));
    }
    if (problem.status === 'closed' || problem.status === 'archived') {
      return next(new ApiError(400, 'This problem is no longer accepting solutions'));
    }

    const solution = await Solution.create({
      problem: problemId,
      author: req.user._id,
      content,
      versionHistory: [{ content, changeNote: 'Initial submission' }],
    });

    // Increment problem's solution counter
    await Problem.findByIdAndUpdate(problemId, {
      $inc: { solutionCount: 1 },
    });

    // Award points
    await awardPoints(req.user._id, 'SUBMIT_SOLUTION', {
      'stats.solutionsSubmitted': 1,
    });

    new ApiResponse(201, 'Solution submitted', solution).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /api/solutions/:id   (author only — version tracked)
// ─────────────────────────────────────────────────────────────
exports.updateSolution = async (req, res, next) => {
  try {
    const solution = await Solution.findById(req.params.id);
    if (!solution) {
      return next(new ApiError(404, 'Solution not found'));
    }

    if (solution.author.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'Not authorized to update this solution'));
    }

    const { content, changeNote } = req.body;

    // Push current content to version history before overwriting
    solution.versionHistory.push({
      content,
      changeNote: changeNote || `Version ${solution.currentVersion + 1}`,
      editedAt: new Date(),
    });
    solution.content = content;
    solution.currentVersion += 1;

    // Recompute rank score
    solution.rankScore = computeRankScore(solution);

    await solution.save();

    // Award edit points
    await awardPoints(req.user._id, 'EDIT_SOLUTION', {
      'stats.solutionsEdited': 1,
    });

    new ApiResponse(200, 'Solution updated', solution).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE /api/solutions/:id   (author or admin)
// ─────────────────────────────────────────────────────────────
exports.deleteSolution = async (req, res, next) => {
  try {
    const solution = await Solution.findById(req.params.id);
    if (!solution) {
      return next(new ApiError(404, 'Solution not found'));
    }

    if (
      solution.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(new ApiError(403, 'Not authorized to delete this solution'));
    }

    // Decrement problem's solution counter
    await Problem.findByIdAndUpdate(solution.problem, {
      $inc: { solutionCount: -1 },
    });

    await solution.deleteOne();

    new ApiResponse(200, 'Solution deleted').send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/problems/:problemId/solutions
// Returns paginated solutions, optionally ranked
// ─────────────────────────────────────────────────────────────
exports.getSolutions = async (req, res, next) => {
  try {
    const { problemId } = req.params;

    const filter = { problem: problemId };
    const total = await Solution.countDocuments(filter);
    const { skip, limit, pagination } = paginate(req.query, total);

    let solutions = await Solution.find(filter)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // If ?ranked=true, re-sort by AI rank score
    if (req.query.ranked === 'true') {
      solutions = rankSolutions(solutions);
    }

    new ApiResponse(200, 'Solutions fetched', { solutions, pagination }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/solutions/:id
// ─────────────────────────────────────────────────────────────
exports.getSolution = async (req, res, next) => {
  try {
    const solution = await Solution.findById(req.params.id)
      .populate('author', 'name avatar')
      .populate('problem', 'title status')
      .lean();

    if (!solution) {
      return next(new ApiError(404, 'Solution not found'));
    }

    // Attach computed rank score
    solution.rankScore = computeRankScore(solution);

    new ApiResponse(200, 'Solution fetched', solution).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/solutions/:id/history
// Returns the full version history
// ─────────────────────────────────────────────────────────────
exports.getSolutionHistory = async (req, res, next) => {
  try {
    const solution = await Solution.findById(req.params.id).select(
      'versionHistory currentVersion'
    );

    if (!solution) {
      return next(new ApiError(404, 'Solution not found'));
    }

    new ApiResponse(200, 'Version history fetched', {
      currentVersion: solution.currentVersion,
      history: solution.versionHistory,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

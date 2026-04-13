const Problem = require('../models/Problem');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/pagination');
const { awardPoints } = require('../utils/pointsEngine');

// ─────────────────────────────────────────────────────────────
// POST /api/problems
// ─────────────────────────────────────────────────────────────
exports.createProblem = async (req, res, next) => {
  try {
    const { title, description, tags, deadline, difficulty, bountyPoints } = req.body;

    const problem = await Problem.create({
      title,
      description,
      tags,
      deadline,
      difficulty,
      bountyPoints,
      creator: req.user._id,
    });

    // Award gamification points
    await awardPoints(req.user._id, 'POST_PROBLEM', {
      'stats.problemsPosted': 1,
    });

    new ApiResponse(201, 'Problem created successfully', problem).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/problems
// Supports filters: tags, status, difficulty, deadline, search
// Supports sort: popular, newest, deadline
// ─────────────────────────────────────────────────────────────
exports.getProblems = async (req, res, next) => {
  try {
    const filter = {};

    // Tag filter (comma-separated)
    if (req.query.tags) {
      const tagList = req.query.tags.split(',').map((t) => t.trim().toLowerCase());
      filter.tags = { $in: tagList };
    }

    // Status filter
    if (req.query.status) {
      filter.status = req.query.status;
    }

    // Difficulty filter
    if (req.query.difficulty) {
      filter.difficulty = req.query.difficulty;
    }

    // Deadline filter — problems still open
    if (req.query.active === 'true') {
      filter.$or = [
        { deadline: null },
        { deadline: { $gte: new Date() } },
      ];
    }

    // Text search (title)
    if (req.query.search) {
      filter.title = { $regex: req.query.search, $options: 'i' };
    }

    // Count after filtering
    const total = await Problem.countDocuments(filter);
    const { skip, limit, pagination } = paginate(req.query, total);

    // Sorting
    let sortObj = { createdAt: -1 }; // default: newest
    if (req.query.sort === 'popular') {
      sortObj = { solutionCount: -1, viewCount: -1 };
    } else if (req.query.sort === 'deadline') {
      sortObj = { deadline: 1 };
    }

    const problems = await Problem.find(filter)
      .populate('creator', 'name avatar')
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean();

    new ApiResponse(200, 'Problems fetched', { problems, pagination }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/problems/:id
// ─────────────────────────────────────────────────────────────
exports.getProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } }, // increment view counter
      { new: true }
    )
      .populate('creator', 'name avatar email')
      .lean();

    if (!problem) {
      return next(new ApiError(404, 'Problem not found'));
    }

    new ApiResponse(200, 'Problem fetched', problem).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /api/problems/:id  (owner only)
// ─────────────────────────────────────────────────────────────
exports.updateProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return next(new ApiError(404, 'Problem not found'));
    }

    // Ownership check (admin can also update)
    if (
      problem.creator.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(new ApiError(403, 'Not authorized to update this problem'));
    }

    const allowedFields = [
      'title',
      'description',
      'tags',
      'deadline',
      'status',
      'difficulty',
      'bountyPoints',
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        problem[field] = req.body[field];
      }
    });

    await problem.save();

    new ApiResponse(200, 'Problem updated', problem).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE /api/problems/:id  (owner or admin)
// ─────────────────────────────────────────────────────────────
exports.deleteProblem = async (req, res, next) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return next(new ApiError(404, 'Problem not found'));
    }

    if (
      problem.creator.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(new ApiError(403, 'Not authorized to delete this problem'));
    }

    await problem.deleteOne();

    new ApiResponse(200, 'Problem deleted').send(res);
  } catch (error) {
    next(error);
  }
};

const Comment = require('../models/Comment');
const Problem = require('../models/Problem');
const Solution = require('../models/Solution');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/pagination');
const { awardPoints } = require('../utils/pointsEngine');

// ─────────────────────────────────────────────────────────────
// POST /api/comments
// Body: { body, commentableId, onModel, parentComment? }
// ─────────────────────────────────────────────────────────────
exports.addComment = async (req, res, next) => {
  try {
    const { body, commentableId, onModel, parentComment } = req.body;

    // Validate onModel target exists
    if (onModel === 'Problem') {
      const exists = await Problem.findById(commentableId);
      if (!exists) return next(new ApiError(404, 'Problem not found'));
    } else if (onModel === 'Solution') {
      const exists = await Solution.findById(commentableId);
      if (!exists) return next(new ApiError(404, 'Solution not found'));
    } else {
      return next(new ApiError(400, 'onModel must be "Problem" or "Solution"'));
    }

    // Handle threading depth
    let depth = 0;
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent) return next(new ApiError(404, 'Parent comment not found'));
      if (parent.commentable.toString() !== commentableId) {
        return next(new ApiError(400, 'Parent comment does not belong to this entity'));
      }
      depth = parent.depth + 1;
      if (depth > 5) {
        return next(new ApiError(400, 'Maximum nesting depth (5) exceeded'));
      }
    }

    const comment = await Comment.create({
      author: req.user._id,
      commentable: commentableId,
      onModel,
      body,
      parentComment: parentComment || null,
      depth,
    });

    // Increment comment counter on the parent entity
    if (onModel === 'Problem') {
      await Problem.findByIdAndUpdate(commentableId, {
        $inc: { commentCount: 1 },
      });
    } else {
      await Solution.findByIdAndUpdate(commentableId, {
        $inc: { commentCount: 1 },
      });
    }

    // Award points
    await awardPoints(req.user._id, 'POST_COMMENT', {
      'stats.commentsPosted': 1,
    });

    // Populate author before responding
    await comment.populate('author', 'name avatar');

    new ApiResponse(201, 'Comment added', comment).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/comments?commentableId=xxx&onModel=Problem
// Returns top-level comments with nested replies (2 levels)
// ─────────────────────────────────────────────────────────────
exports.getComments = async (req, res, next) => {
  try {
    const { commentableId, onModel } = req.query;

    if (!commentableId || !onModel) {
      return next(new ApiError(400, 'commentableId and onModel are required'));
    }

    // Count only top-level comments for pagination
    const filter = {
      commentable: commentableId,
      onModel,
      parentComment: null,
    };
    const total = await Comment.countDocuments(filter);
    const { skip, limit, pagination } = paginate(req.query, total);

    const comments = await Comment.find(filter)
      .populate('author', 'name avatar')
      .populate({
        path: 'replies',
        populate: [
          { path: 'author', select: 'name avatar' },
          {
            path: 'replies',
            populate: { path: 'author', select: 'name avatar' },
          },
        ],
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    new ApiResponse(200, 'Comments fetched', { comments, pagination }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /api/comments/:id   (author only)
// ─────────────────────────────────────────────────────────────
exports.updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return next(new ApiError(404, 'Comment not found'));

    if (comment.author.toString() !== req.user._id.toString()) {
      return next(new ApiError(403, 'Not authorized to edit this comment'));
    }

    comment.body = req.body.body || comment.body;
    comment.isEdited = true;
    await comment.save();

    await comment.populate('author', 'name avatar');

    new ApiResponse(200, 'Comment updated', comment).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE /api/comments/:id   (author or admin)
// ─────────────────────────────────────────────────────────────
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return next(new ApiError(404, 'Comment not found'));

    if (
      comment.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(new ApiError(403, 'Not authorized to delete this comment'));
    }

    // Decrement counter on parent entity
    if (comment.onModel === 'Problem') {
      await Problem.findByIdAndUpdate(comment.commentable, {
        $inc: { commentCount: -1 },
      });
    } else {
      await Solution.findByIdAndUpdate(comment.commentable, {
        $inc: { commentCount: -1 },
      });
    }

    // Also delete all child replies (cascade)
    await Comment.deleteMany({ parentComment: comment._id });
    await comment.deleteOne();

    new ApiResponse(200, 'Comment deleted').send(res);
  } catch (error) {
    next(error);
  }
};

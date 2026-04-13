const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const paginate = require('../utils/pagination');

// ─────────────────────────────────────────────────────────────
// GET /api/users/:id
// ─────────────────────────────────────────────────────────────
exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');

    if (!user) {
      return next(new ApiError(404, 'User not found'));
    }

    new ApiResponse(200, 'User profile fetched', user).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /api/users/profile  (protected — self only)
// ─────────────────────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    // Only allow these fields to be updated
    const allowedFields = ['name', 'bio', 'avatar'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    new ApiResponse(200, 'Profile updated successfully', user).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/users/:id/stats
// ─────────────────────────────────────────────────────────────
exports.getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name stats points badges'
    );

    if (!user) {
      return next(new ApiError(404, 'User not found'));
    }

    new ApiResponse(200, 'User stats fetched', user).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/users   (admin — paginated)
// ─────────────────────────────────────────────────────────────
exports.getAllUsers = async (req, res, next) => {
  try {
    const total = await User.countDocuments();
    const { skip, limit, pagination } = paginate(req.query, total);

    const users = await User.find()
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    new ApiResponse(200, 'Users fetched', { users, pagination }).send(res);
  } catch (error) {
    next(error);
  }
};

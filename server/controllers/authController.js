const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// ─────────────────────────────────────────────────────────────
// POST /api/auth/signup
// ─────────────────────────────────────────────────────────────
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Trim and normalize email
    const cleanEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return next(new ApiError(409, 'Email is already registered'));
    }

    // Create user (password hashed via pre-save hook)
    const user = await User.create({ name, email: cleanEmail, password, role });

    // Generate JWT
    const token = user.generateToken();

    // Strip password from response
    const userObj = user.toObject();
    delete userObj.password;

    new ApiResponse(201, 'User registered successfully', {
      user: userObj,
      token,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Trim and normalize email
    const cleanEmail = email.trim().toLowerCase();

    // Find user and explicitly include password field
    const user = await User.findOne({ email: cleanEmail }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password'));
    }

    // Compare passwords
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password'));
    }

    const token = user.generateToken();

    const userObj = user.toObject();
    delete userObj.password;

    new ApiResponse(200, 'Login successful', {
      user: userObj,
      token,
    }).send(res);
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/auth/me   (protected)
// ─────────────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    new ApiResponse(200, 'Current user fetched', user).send(res);
  } catch (error) {
    next(error);
  }
};

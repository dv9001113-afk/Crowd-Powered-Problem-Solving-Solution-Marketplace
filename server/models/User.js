const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * User Schema
 * Supports three roles: creator, solver, admin
 * Tracks gamification stats (points, badges) directly on the user document
 * for fast reads on leaderboard / profile pages.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: ['creator', 'solver', 'admin'],
      default: 'solver',
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },

    // ─── Gamification Stats ───────────────────────────────
    stats: {
      problemsPosted: { type: Number, default: 0 },
      solutionsSubmitted: { type: Number, default: 0 },
      upvotesReceived: { type: Number, default: 0 },
      downvotesReceived: { type: Number, default: 0 },
      commentsPosted: { type: Number, default: 0 },
    },
    points: {
      type: Number,
      default: 0,
    },
    badges: [
      {
        name: { type: String },
        description: { type: String },
        awardedAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ────────────────────────────────────────────────
userSchema.index({ email: 1 });
userSchema.index({ points: -1 }); // leaderboard queries

// ─── Pre-save: Hash password ────────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance Methods ───────────────────────────────────────

/** Compare candidate password with stored hash */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/** Generate signed JWT */
userSchema.methods.generateToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = mongoose.model('User', userSchema);

const mongoose = require('mongoose');

/**
 * Problem Schema
 * Represents a crowd-sourced problem posted by a creator.
 * Tracks tags, deadlines, and denormalized popularity metrics
 * for efficient filtering and sorting.
 */
const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Problem title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Problem description is required'],
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (v) => v.length <= 10,
        message: 'A problem can have at most 10 tags',
      },
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'closed', 'archived'],
      default: 'open',
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate',
    },
    bountyPoints: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ─── Denormalized counters for fast queries ──────────
    solutionCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ────────────────────────────────────────────────
problemSchema.index({ tags: 1 });
problemSchema.index({ status: 1 });
problemSchema.index({ creator: 1 });
problemSchema.index({ deadline: 1 });
problemSchema.index({ createdAt: -1 });
problemSchema.index({ solutionCount: -1, viewCount: -1 }); // popularity

// ─── Virtual: solutions ref ─────────────────────────────────
problemSchema.virtual('solutions', {
  ref: 'Solution',
  localField: '_id',
  foreignField: 'problem',
  justOne: false,
});

module.exports = mongoose.model('Problem', problemSchema);

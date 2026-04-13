const mongoose = require('mongoose');

/**
 * Solution Schema
 * Tracks solutions submitted for problems.
 * Maintains a version history array so every edit is preserved.
 * Denormalized vote counts enable efficient ranking without joins.
 */
const versionSchema = new mongoose.Schema(
  {
    content: { type: String, required: true },
    editedAt: { type: Date, default: Date.now },
    changeNote: { type: String, default: '' },
  },
  { _id: true }
);

const solutionSchema = new mongoose.Schema(
  {
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Solution content is required'],
      maxlength: [50000, 'Solution cannot exceed 50000 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },

    // ─── Version History ────────────────────────────────
    versionHistory: {
      type: [versionSchema],
      default: [],
    },
    currentVersion: {
      type: Number,
      default: 1,
    },

    // ─── Denormalized vote counts ───────────────────────
    upvotes: { type: Number, default: 0 },
    downvotes: { type: Number, default: 0 },
    netVotes: { type: Number, default: 0 }, // upvotes - downvotes

    // ─── Engagement counter ─────────────────────────────
    commentCount: { type: Number, default: 0 },

    // ─── AI Ranking Score (computed) ────────────────────
    rankScore: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ────────────────────────────────────────────────
solutionSchema.index({ problem: 1, author: 1 });
solutionSchema.index({ problem: 1, rankScore: -1 }); // ranked listing
solutionSchema.index({ author: 1 });
solutionSchema.index({ netVotes: -1 });

module.exports = mongoose.model('Solution', solutionSchema);

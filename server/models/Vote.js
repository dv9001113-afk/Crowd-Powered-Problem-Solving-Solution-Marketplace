const mongoose = require('mongoose');

/**
 * Vote Schema
 * One vote per user per solution, enforced by a unique compound index.
 * The `value` field is either +1 (upvote) or -1 (downvote).
 */
const voteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    solution: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Solution',
      required: true,
    },
    value: {
      type: Number,
      required: true,
      enum: [1, -1], // 1 = upvote, -1 = downvote
    },
  },
  { timestamps: true }
);

// ─── Unique compound index: one vote per user per solution ──
voteSchema.index({ user: 1, solution: 1 }, { unique: true });
voteSchema.index({ solution: 1 });

module.exports = mongoose.model('Vote', voteSchema);

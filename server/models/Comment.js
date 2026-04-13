const mongoose = require('mongoose');

/**
 * Comment Schema
 * Supports threaded/nested comments via the `parentComment` self-reference.
 * Works on both Problems and Solutions via the polymorphic
 * `onModel` + `commentable` pattern (discriminator key).
 */
const commentSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ─── Polymorphic reference ──────────────────────────
    commentable: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'onModel',
    },
    onModel: {
      type: String,
      required: true,
      enum: ['Problem', 'Solution'],
    },

    // ─── Content ────────────────────────────────────────
    body: {
      type: String,
      required: [true, 'Comment body is required'],
      maxlength: [5000, 'Comment cannot exceed 5000 characters'],
    },

    // ─── Threading ──────────────────────────────────────
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
    depth: {
      type: Number,
      default: 0,
      max: [5, 'Maximum comment nesting depth is 5'],
    },

    isEdited: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ────────────────────────────────────────────────
commentSchema.index({ commentable: 1, onModel: 1 });
commentSchema.index({ parentComment: 1 });
commentSchema.index({ author: 1 });

// ─── Virtual: child replies ─────────────────────────────────
commentSchema.virtual('replies', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'parentComment',
  justOne: false,
});

module.exports = mongoose.model('Comment', commentSchema);

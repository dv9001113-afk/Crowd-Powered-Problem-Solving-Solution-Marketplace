const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const commentController = require('../controllers/commentController');

const router = express.Router();

// ─── Public ─────────────────────────────────────────────────
router.get('/', commentController.getComments);

// ─── Protected ──────────────────────────────────────────────
router.post(
  '/',
  protect,
  [
    body('body').trim().notEmpty().withMessage('Comment body is required'),
    body('commentableId').notEmpty().withMessage('commentableId is required'),
    body('onModel')
      .isIn(['Problem', 'Solution'])
      .withMessage('onModel must be Problem or Solution'),
  ],
  validate,
  commentController.addComment
);

router.patch(
  '/:id',
  protect,
  [body('body').trim().notEmpty().withMessage('Comment body is required')],
  validate,
  commentController.updateComment
);

router.delete('/:id', protect, commentController.deleteComment);

module.exports = router;

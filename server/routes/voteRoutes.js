const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const voteController = require('../controllers/voteController');

const router = express.Router();

// ─── Protected ──────────────────────────────────────────────
router.post(
  '/solutions/:solutionId/vote',
  protect,
  [
    body('value')
      .isIn([1, -1])
      .withMessage('Vote value must be 1 (upvote) or -1 (downvote)'),
  ],
  validate,
  voteController.voteSolution
);

router.get(
  '/solutions/:solutionId/vote',
  protect,
  voteController.getUserVote
);

module.exports = router;

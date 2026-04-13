const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const problemController = require('../controllers/problemController');

const router = express.Router();

// ─── Public ─────────────────────────────────────────────────
router.get('/', problemController.getProblems);
router.get('/:id', problemController.getProblem);

// ─── Protected ──────────────────────────────────────────────
router.post(
  '/',
  protect,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('tags')
      .optional()
      .isArray({ max: 10 })
      .withMessage('Tags must be an array (max 10)'),
    body('difficulty')
      .optional()
      .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
      .withMessage('Invalid difficulty level'),
    body('bountyPoints')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Bounty points must be a non-negative integer'),
  ],
  validate,
  problemController.createProblem
);

router.patch('/:id', protect, problemController.updateProblem);
router.delete('/:id', protect, problemController.deleteProblem);

module.exports = router;

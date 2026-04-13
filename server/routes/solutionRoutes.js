const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const solutionController = require('../controllers/solutionController');

const router = express.Router();

// ─── Public ─────────────────────────────────────────────────
router.get('/problems/:problemId/solutions', solutionController.getSolutions);
router.get('/solutions/:id', solutionController.getSolution);
router.get('/solutions/:id/history', solutionController.getSolutionHistory);

// ─── Protected ──────────────────────────────────────────────
router.post(
  '/problems/:problemId/solutions',
  protect,
  [
    body('content')
      .trim()
      .notEmpty()
      .withMessage('Solution content is required'),
  ],
  validate,
  solutionController.submitSolution
);

router.patch(
  '/solutions/:id',
  protect,
  [
    body('content')
      .trim()
      .notEmpty()
      .withMessage('Solution content is required'),
  ],
  validate,
  solutionController.updateSolution
);

router.delete('/solutions/:id', protect, solutionController.deleteSolution);

module.exports = router;

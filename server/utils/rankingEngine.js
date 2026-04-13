/**
 * AI-Based Ranking Engine (Simulated)
 *
 * Scores each solution on a 0–100 scale using a weighted formula:
 *   rankScore = (W_votes * voteScore) + (W_engagement * engagementScore) + (W_recency * recencyScore)
 *
 * Weights (tunable):
 *   - Votes:      50 %
 *   - Engagement:  25 %
 *   - Recency:    25 %
 */

const WEIGHTS = {
  votes: 0.50,
  engagement: 0.25,
  recency: 0.25,
};

// How many days until a solution's recency score drops to ~0
const RECENCY_HALF_LIFE_DAYS = 14;

/**
 * Compute rank score for a single solution document.
 * @param {Object} solution - Mongoose solution document (plain or lean)
 * @returns {Number} score between 0 and 100
 */
const computeRankScore = (solution) => {
  // ── Vote component ──────────────────────────────────────
  // Use a logarithmic scale so early votes count more (diminishing returns).
  const rawNetVotes = (solution.upvotes || 0) - (solution.downvotes || 0);
  // Map net votes to 0-100; log1p handles 0 and negatives gracefully
  const voteScore = rawNetVotes > 0
    ? Math.min(Math.log1p(rawNetVotes) * 20, 100)
    : Math.max(-100, rawNetVotes * 5); // penalise negatives linearly

  // ── Engagement component (comments) ─────────────────────
  const comments = solution.commentCount || 0;
  const engagementScore = Math.min(Math.log1p(comments) * 25, 100);

  // ── Recency component ───────────────────────────────────
  const ageMs = Date.now() - new Date(solution.createdAt).getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  // Exponential decay: score = 100 * 0.5^(ageDays / halfLife)
  const recencyScore = 100 * Math.pow(0.5, ageDays / RECENCY_HALF_LIFE_DAYS);

  // ── Weighted sum ────────────────────────────────────────
  const score =
    WEIGHTS.votes * voteScore +
    WEIGHTS.engagement * engagementScore +
    WEIGHTS.recency * recencyScore;

  // Clamp to [0, 100]
  return Math.round(Math.max(0, Math.min(100, score)) * 100) / 100;
};

/**
 * Rank an array of solution documents in-place (descending by score).
 * Also sets `rankScore` on each document.
 * @param {Array} solutions
 * @returns {Array} sorted solutions
 */
const rankSolutions = (solutions) => {
  solutions.forEach((sol) => {
    sol.rankScore = computeRankScore(sol);
  });

  solutions.sort((a, b) => b.rankScore - a.rankScore);
  return solutions;
};

module.exports = { computeRankScore, rankSolutions };

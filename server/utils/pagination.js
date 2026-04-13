/**
 * Pagination helper.
 * Parses `page` and `limit` from query params,
 * returns skip/limit values and builds a pagination metadata object.
 *
 * @param {Object} query - Express req.query
 * @param {Number} totalDocs - Total document count (from Model.countDocuments)
 * @returns {{ skip, limit, pagination }}
 */
const paginate = (query, totalDocs) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(totalDocs / limit);

  const pagination = {
    currentPage: page,
    totalPages,
    totalDocs,
    limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };

  return { skip, limit, pagination };
};

module.exports = paginate;

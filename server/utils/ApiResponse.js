/**
 * Standardised API response wrapper.
 * Ensures every successful response follows the same shape:
 * { success: true, message, data }
 */
class ApiResponse {
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode;
    this.body = {
      success: true,
      message,
      data,
    };
  }

  /** Send the response via Express `res` object */
  send(res) {
    return res.status(this.statusCode).json(this.body);
  }
}

module.exports = ApiResponse;

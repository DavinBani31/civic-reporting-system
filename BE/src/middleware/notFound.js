const { AppError } = require("../utils/response");

module.exports = function notFound(req, res, next) {
  next(new AppError(`Endpoint ${req.originalUrl} tidak ditemukan.`, 404));
};

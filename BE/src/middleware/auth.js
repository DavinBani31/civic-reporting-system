const asyncHandler = require("../utils/asyncHandler");
const { verifyToken } = require("../utils/jwt");
const { AppError } = require("../utils/response");
const { query } = require("../config/db");

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    throw new AppError("Token autentikasi diperlukan.", 401);
  }

  const payload = verifyToken(token);
  if (!payload?.id) {
    throw new AppError("Token tidak valid atau sudah kedaluwarsa.", 401);
  }

  const users = await query(
    `SELECT id, username, email, phone, role, status, created_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [payload.id]
  );

  if (!users.length || users[0].status !== "active") {
    throw new AppError("Akun tidak aktif atau tidak ditemukan.", 401);
  }

  req.user = users[0];
  next();
});

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return next(new AppError("Autentikasi diperlukan.", 401));
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Anda tidak memiliki akses untuk aksi ini.", 403));
    }
    return next();
  };
};

module.exports = { authenticate, authorize };

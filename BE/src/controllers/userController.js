const asyncHandler = require("../utils/asyncHandler");
const { query } = require("../config/db");
const { AppError, sendSuccess } = require("../utils/response");
const { hashPassword } = require("../utils/password");
const { formatUser } = require("./authController");

const allowedRoles = ["user", "admin", "super_admin"];
const allowedStatuses = ["active", "inactive"];

const listUsers = asyncHandler(async (req, res) => {
  const filters = [];
  const params = [];

  if (req.query.role) {
    if (!allowedRoles.includes(req.query.role)) throw new AppError("Role user tidak valid.", 400);
    filters.push("role = ?");
    params.push(req.query.role);
  }

  if (req.query.search) {
    filters.push("(username LIKE ? OR email LIKE ?)");
    const keyword = `%${req.query.search}%`;
    params.push(keyword, keyword);
  }

  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const users = await query(
    `SELECT id, username, email, phone, role, status, created_at, updated_at
     FROM users
     ${where}
     ORDER BY created_at DESC`,
    params
  );

  sendSuccess(res, "Daftar user berhasil diambil.", { users });
});

const updateUser = asyncHandler(async (req, res) => {
  const users = await query("SELECT * FROM users WHERE id = ? LIMIT 1", [req.params.id]);
  if (!users.length) throw new AppError("User tidak ditemukan.", 404);

  const target = users[0];
  const fields = [];
  const params = [];
  const setField = (field, value) => {
    fields.push(`${field} = ?`);
    params.push(value);
  };

  if (req.body.username !== undefined || req.body.name !== undefined) {
    const username = String(req.body.username || req.body.name || "").trim();
    if (!username) throw new AppError("Nama user wajib diisi.", 400);
    setField("username", username);
  }

  if (req.body.email !== undefined) {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!email) throw new AppError("Email user wajib diisi.", 400);
    setField("email", email);
  }

  if (req.body.phone !== undefined) setField("phone", req.body.phone || null);

  if (req.body.role !== undefined) {
    if (!allowedRoles.includes(req.body.role)) throw new AppError("Role user tidak valid.", 400);
    setField("role", req.body.role);
  }

  if (req.body.status !== undefined) {
    if (!allowedStatuses.includes(req.body.status)) throw new AppError("Status user tidak valid.", 400);
    if (target.id === req.user.id && req.body.status === "inactive") {
      throw new AppError("Super admin tidak bisa menonaktifkan akun sendiri.", 400);
    }
    setField("status", req.body.status);
  }

  if (req.body.password) {
    if (String(req.body.password).length < 6) throw new AppError("Password minimal 6 karakter.", 400);
    setField("password", await hashPassword(req.body.password));
  }

  if (!fields.length) throw new AppError("Tidak ada data user yang diperbarui.", 400);

  params.push(target.id);
  await query(`UPDATE users SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);

  const updated = await query(
    `SELECT id, username, email, phone, role, status, created_at, updated_at
     FROM users
     WHERE id = ?`,
    [target.id]
  );

  sendSuccess(res, "User berhasil diperbarui.", { user: formatUser(updated[0]) });
});

const deleteUser = asyncHandler(async (req, res) => {
  const users = await query("SELECT * FROM users WHERE id = ? LIMIT 1", [req.params.id]);
  if (!users.length) throw new AppError("User tidak ditemukan.", 404);
  if (Number(req.params.id) === req.user.id) {
    throw new AppError("Super admin tidak bisa menghapus akun sendiri.", 400);
  }

  await query("DELETE FROM users WHERE id = ?", [req.params.id]);
  sendSuccess(res, "User berhasil dihapus.");
});

module.exports = { listUsers, updateUser, deleteUser };

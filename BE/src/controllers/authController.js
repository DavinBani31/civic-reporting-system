const asyncHandler = require("../utils/asyncHandler");
const { query } = require("../config/db");
const { AppError, sendSuccess } = require("../utils/response");
const { signToken } = require("../utils/jwt");
const { hashPassword, verifyPassword, isScryptHash } = require("../utils/password");

function formatUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    status: user.status,
    created_at: user.created_at,
  };
}

function issueToken(user) {
  return signToken({ id: user.id, role: user.role });
}

const register = asyncHandler(async (req, res) => {
  const { username, name, email, password, phone } = req.body;
  const displayName = String(username || name || "").trim();
  const normalizedEmail = String(email || "").trim().toLowerCase();

  if (!displayName || !normalizedEmail || !password) {
    throw new AppError("Nama, email, dan password wajib diisi.", 400);
  }

  if (String(password).length < 6) {
    throw new AppError("Password minimal 6 karakter.", 400);
  }

  const existingUsers = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [normalizedEmail]);
  if (existingUsers.length) {
    throw new AppError("Email sudah terdaftar.", 409);
  }

  const role = "user";
  const passwordHash = await hashPassword(password);
  const result = await query(
    `INSERT INTO users (username, email, password, phone, role, status)
     VALUES (?, ?, ?, ?, ?, 'active')`,
    [displayName, normalizedEmail, passwordHash, phone || null, role]
  );

  const users = await query(
    `SELECT id, username, email, phone, role, status, created_at
     FROM users
     WHERE id = ?`,
    [result.insertId]
  );
  const user = users[0];

  sendSuccess(res, "Registrasi berhasil.", { user: formatUser(user), token: issueToken(user) }, 201);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = String(email || "").trim().toLowerCase();

  if (!normalizedEmail || !password) {
    throw new AppError("Email dan password wajib diisi.", 400);
  }

  const users = await query("SELECT * FROM users WHERE email = ? LIMIT 1", [normalizedEmail]);
  if (!users.length) {
    throw new AppError("Email atau password tidak sesuai.", 401);
  }

  const user = users[0];
  if (user.status !== "active") {
    throw new AppError("Akun sedang tidak aktif.", 403);
  }

  const isValidPassword = await verifyPassword(password, user.password);
  if (!isValidPassword) {
    throw new AppError("Email atau password tidak sesuai.", 401);
  }

  if (!isScryptHash(user.password)) {
    await query("UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [
      await hashPassword(password),
      user.id,
    ]);
  }

  sendSuccess(res, "Login berhasil.", { user: formatUser(user), token: issueToken(user) });
});

const me = asyncHandler(async (req, res) => {
  sendSuccess(res, "Profil berhasil diambil.", { user: formatUser(req.user) });
});

const updateProfile = asyncHandler(async (req, res) => {
  const fields = [];
  const params = [];

  if (req.body.username !== undefined || req.body.name !== undefined) {
    const username = String(req.body.username || req.body.name || "").trim();
    if (!username) throw new AppError("Nama tidak boleh kosong.", 400);
    fields.push("username = ?");
    params.push(username);
  }

  if (req.body.phone !== undefined) {
    fields.push("phone = ?");
    params.push(req.body.phone || null);
  }

  if (req.body.password) {
    if (String(req.body.password).length < 6) {
      throw new AppError("Password minimal 6 karakter.", 400);
    }
    fields.push("password = ?");
    params.push(await hashPassword(req.body.password));
  }

  if (!fields.length) {
    throw new AppError("Tidak ada data profil yang diperbarui.", 400);
  }

  params.push(req.user.id);
  await query(`UPDATE users SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);

  const users = await query(
    `SELECT id, username, email, phone, role, status, created_at
     FROM users
     WHERE id = ?`,
    [req.user.id]
  );

  sendSuccess(res, "Profil berhasil diperbarui.", { user: formatUser(users[0]) });
});

module.exports = { register, login, me, updateProfile, formatUser };

const asyncHandler = require("../utils/asyncHandler");
const { query } = require("../config/db");
const { AppError, sendSuccess } = require("../utils/response");

const listCategories = asyncHandler(async (req, res) => {
  const categories = await query(
    `SELECT id, category_name, description, color, is_active, created_at
     FROM categories
     WHERE is_active = 1
     ORDER BY category_name ASC`
  );

  sendSuccess(res, "Kategori berhasil diambil.", { categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const categoryName = String(req.body.category_name || req.body.name || "").trim();
  if (!categoryName) throw new AppError("Nama kategori wajib diisi.", 400);

  const result = await query(
    `INSERT INTO categories (category_name, description, color)
     VALUES (?, ?, ?)`,
    [categoryName, req.body.description || null, req.body.color || "#2563eb"]
  );

  const rows = await query("SELECT * FROM categories WHERE id = ?", [result.insertId]);
  sendSuccess(res, "Kategori berhasil dibuat.", { category: rows[0] }, 201);
});

const updateCategory = asyncHandler(async (req, res) => {
  const rows = await query("SELECT * FROM categories WHERE id = ? LIMIT 1", [req.params.id]);
  if (!rows.length) throw new AppError("Kategori tidak ditemukan.", 404);

  const fields = [];
  const params = [];
  const setField = (field, value) => {
    fields.push(`${field} = ?`);
    params.push(value);
  };

  if (req.body.category_name !== undefined || req.body.name !== undefined) {
    const categoryName = String(req.body.category_name || req.body.name || "").trim();
    if (!categoryName) throw new AppError("Nama kategori wajib diisi.", 400);
    setField("category_name", categoryName);
  }
  if (req.body.description !== undefined) setField("description", req.body.description || null);
  if (req.body.color !== undefined) setField("color", req.body.color || "#2563eb");
  if (req.body.is_active !== undefined) setField("is_active", req.body.is_active ? 1 : 0);

  if (!fields.length) throw new AppError("Tidak ada data kategori yang diperbarui.", 400);

  params.push(req.params.id);
  await query(`UPDATE categories SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);

  const updated = await query("SELECT * FROM categories WHERE id = ?", [req.params.id]);
  sendSuccess(res, "Kategori berhasil diperbarui.", { category: updated[0] });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const rows = await query("SELECT id FROM categories WHERE id = ? LIMIT 1", [req.params.id]);
  if (!rows.length) throw new AppError("Kategori tidak ditemukan.", 404);

  await query("UPDATE categories SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [req.params.id]);
  sendSuccess(res, "Kategori berhasil dinonaktifkan.");
});

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };

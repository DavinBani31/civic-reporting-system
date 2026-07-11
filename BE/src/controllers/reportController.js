const asyncHandler = require("../utils/asyncHandler");
const { query } = require("../config/db");
const { AppError, sendSuccess } = require("../utils/response");

const allowedStatuses = ["pending", "in_review", "approved", "rejected", "resolved"];
const allowedPriorities = ["low", "normal", "high"];

function cleanPagination(req) {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 100);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function formatReport(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    username: row.username,
    user_email: row.user_email,
    category_id: row.category_id,
    category_name: row.category_name,
    title: row.title,
    description: row.description,
    image_url: row.image_url,
    status: row.status,
    priority: row.priority,
    address: row.address,
    district: row.district,
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    admin_response: row.admin_response,
    reviewed_by: row.reviewed_by,
    reviewer_name: row.reviewer_name,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function reportSelect() {
  return `
    SELECT reports.*, categories.category_name,
           users.username, users.email AS user_email,
           reviewer.username AS reviewer_name
    FROM reports
    LEFT JOIN categories ON categories.id = reports.category_id
    LEFT JOIN users ON users.id = reports.user_id
    LEFT JOIN users reviewer ON reviewer.id = reports.reviewed_by
  `;
}

function canAccessReport(user, report) {
  if (["admin", "super_admin"].includes(user.role)) return true;
  return report.user_id === user.id || ["approved", "resolved", "pending", "in_review", ""].includes(report.status);
}

async function findReportOrFail(id) {
  const rows = await query(`${reportSelect()} WHERE reports.id = ? LIMIT 1`, [id]);
  if (!rows.length) throw new AppError("Laporan tidak ditemukan.", 404);
  return rows[0];
}

const listPublicReports = asyncHandler(async (req, res) => {
  const reports = await query(
    `${reportSelect()}
     WHERE reports.status IN ('approved', 'resolved','in_review','rejected')
     ORDER BY reports.created_at DESC
     LIMIT 12`
  );

  sendSuccess(res, "Laporan publik berhasil diambil.", { reports: reports.map(formatReport) });
});

const listReportMap = asyncHandler(async (req, res) => {
  const reports = await query(
    `${reportSelect()}
     WHERE reports.status IN ('approved', 'resolved','in_review','pending','rejected')
       AND reports.latitude IS NOT NULL
       AND reports.longitude IS NOT NULL
     ORDER BY reports.created_at DESC
     LIMIT 200`
  );

  sendSuccess(res, "Titik laporan berhasil diambil.", { reports: reports.map(formatReport) });
});

const listReports = asyncHandler(async (req, res) => {
  const { page, limit, offset } = cleanPagination(req);
  const filters = [];
  const params = [];

  if (req.user.role === "user") {
    filters.push("(reports.user_id = ? OR reports.status IN ('approved', 'resolved','in_review','rejected'))");
    params.push(req.user.id);
  }

  if (req.query.mine === "1") {
    filters.push("reports.user_id = ?");
    params.push(req.user.id);
  }

  if (req.query.status) {
    if (!allowedStatuses.includes(req.query.status)) throw new AppError("Status laporan tidak valid.", 400);
    filters.push("reports.status = ?");
    params.push(req.query.status);
  }

  if (req.query.category_id) {
    filters.push("reports.category_id = ?");
    params.push(Number(req.query.category_id));
  }

  if (req.query.search) {
    filters.push("(reports.title LIKE ? OR reports.description LIKE ? OR reports.address LIKE ?)");
    const keyword = `%${req.query.search}%`;
    params.push(keyword, keyword, keyword);
  }

  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const reports = await query(
    `${reportSelect()} ${where}
     ORDER BY reports.created_at DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  sendSuccess(
    res,
    "Daftar laporan berhasil diambil.",
    { reports: reports.map(formatReport) },
    200,
    { page, limit, count: reports.length }
  );
});

const getReport = asyncHandler(async (req, res) => {
  const report = await findReportOrFail(req.params.id);
  if (!canAccessReport(req.user, report)) {
    throw new AppError("Anda tidak memiliki akses ke laporan ini.", 403);
  }

  const comments = await query(
    `SELECT comments.*, users.username, users.role
     FROM comments
     LEFT JOIN users ON users.id = comments.user_id
     WHERE comments.report_id = ?
     ORDER BY comments.created_at ASC`,
    [report.id]
  );

  sendSuccess(res, "Detail laporan berhasil diambil.", {
    report: formatReport(report),
    comments,
  });
});

const createReport = asyncHandler(async (req, res) => {
  const { saveBase64Image } = require("../utils/image");
  const title = String(req.body.title || "").trim();
  const description = String(req.body.description || "").trim();

  if (!title || !description) {
    throw new AppError("Judul dan deskripsi laporan wajib diisi.", 400);
  }

  const priority = req.body.priority || "normal";
  if (!allowedPriorities.includes(priority)) {
    throw new AppError("Prioritas laporan tidak valid.", 400);
  }

  const imageUrl = req.body.image ? await saveBase64Image(req.body.image) : req.body.image_url || null;
  const latitude = req.body.latitude === "" || req.body.latitude === undefined ? null : Number(req.body.latitude);
  const longitude = req.body.longitude === "" || req.body.longitude === undefined ? null : Number(req.body.longitude);

  const result = await query(
    `INSERT INTO reports
       (user_id, category_id, title, description, image_url, priority, address, district, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      req.body.category_id || null,
      title,
      description,
      imageUrl,
      priority,
      req.body.address || null,
      req.body.district || null,
      latitude,
      longitude,
    ]
  );

  const report = await findReportOrFail(result.insertId);
  sendSuccess(res, "Laporan berhasil dibuat.", { report: formatReport(report) }, 201);
});

const updateReport = asyncHandler(async (req, res) => {
  const { saveBase64Image } = require("../utils/image");
  const report = await findReportOrFail(req.params.id);
  const isAdmin = ["admin", "super_admin"].includes(req.user.role);

  if (!isAdmin && report.user_id !== req.user.id) {
    throw new AppError("Anda hanya bisa mengubah laporan milik sendiri.", 403);
  }

  if (!isAdmin && !["pending", "rejected"].includes(report.status)) {
    throw new AppError("Laporan yang sedang diproses tidak dapat diubah oleh pelapor.", 403);
  }

  const fields = [];
  const params = [];
  const setField = (field, value) => {
    fields.push(`${field} = ?`);
    params.push(value);
  };

  if (req.body.title !== undefined) setField("title", String(req.body.title).trim());
  if (req.body.description !== undefined) setField("description", String(req.body.description).trim());
  if (req.body.category_id !== undefined) setField("category_id", req.body.category_id || null);
  if (req.body.priority !== undefined) {
    if (!allowedPriorities.includes(req.body.priority)) throw new AppError("Prioritas laporan tidak valid.", 400);
    setField("priority", req.body.priority);
  }
  if (req.body.address !== undefined) setField("address", req.body.address || null);
  if (req.body.district !== undefined) setField("district", req.body.district || null);
  if (req.body.latitude !== undefined) setField("latitude", req.body.latitude === "" ? null : Number(req.body.latitude));
  if (req.body.longitude !== undefined) setField("longitude", req.body.longitude === "" ? null : Number(req.body.longitude));
  if (req.body.image !== undefined) setField("image_url", req.body.image ? await saveBase64Image(req.body.image) : null);
  if (req.body.image_url !== undefined) setField("image_url", req.body.image_url || null);

  if (isAdmin && req.body.status !== undefined) {
    if (!allowedStatuses.includes(req.body.status)) throw new AppError("Status laporan tidak valid.", 400);
    setField("status", req.body.status);
    setField("reviewed_by", req.user.id);
  }

  if (isAdmin && req.body.admin_response !== undefined) {
    setField("admin_response", req.body.admin_response || null);
    setField("reviewed_by", req.user.id);
  }

  if (!fields.length) throw new AppError("Tidak ada data laporan yang diperbarui.", 400);

  params.push(report.id);
  await query(`UPDATE reports SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, params);

  const updated = await findReportOrFail(report.id);
  sendSuccess(res, "Laporan berhasil diperbarui.", { report: formatReport(updated) });
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const report = await findReportOrFail(req.params.id);
  const { status, admin_response } = req.body;

  if (!allowedStatuses.includes(status)) {
    throw new AppError("Status laporan tidak valid.", 400);
  }

  await query(
    `UPDATE reports
     SET status = ?, admin_response = ?, reviewed_by = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [status, admin_response || null, req.user.id, report.id]
  );

  const updated = await findReportOrFail(report.id);
  sendSuccess(res, "Status laporan berhasil diperbarui.", { report: formatReport(updated) });
});

const deleteReport = asyncHandler(async (req, res) => {
  const report = await findReportOrFail(req.params.id);
  const isAdmin = ["admin", "super_admin"].includes(req.user.role);

  if (!isAdmin && report.user_id !== req.user.id) {
    throw new AppError("Anda hanya bisa menghapus laporan milik sendiri.", 403);
  }

  await query("DELETE FROM reports WHERE id = ?", [report.id]);
  sendSuccess(res, "Laporan berhasil dihapus.");
});

module.exports = {
  allowedStatuses,
  reportSelect,
  canAccessReport,
  findReportOrFail,
  formatReport,
  listPublicReports,
  listReportMap,
  listReports,
  getReport,
  createReport,
  updateReport,
  updateReportStatus,
  deleteReport,
};

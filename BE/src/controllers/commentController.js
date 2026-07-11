const asyncHandler = require("../utils/asyncHandler");
const { query } = require("../config/db");
const { AppError, sendSuccess } = require("../utils/response");
const { canAccessReport, findReportOrFail } = require("./reportController");

async function assertReportAccess(user, reportId) {
  const report = await findReportOrFail(reportId);
  if (!canAccessReport(user, report)) {
    throw new AppError("Anda tidak memiliki akses ke laporan ini.", 403);
  }
  return report;
}

const listCommentsByReport = asyncHandler(async (req, res) => {
  const report = await assertReportAccess(req.user, req.params.reportId);
  const comments = await query(
    `SELECT comments.*, users.username, users.role
     FROM comments
     LEFT JOIN users ON users.id = comments.user_id
     WHERE comments.report_id = ?
     ORDER BY comments.created_at ASC`,
    [report.id]
  );

  sendSuccess(res, "Komentar berhasil diambil.", { comments });
});

const createComment = asyncHandler(async (req, res) => {
  const report = await assertReportAccess(req.user, req.params.reportId);
  const commentText = String(req.body.comment_text || req.body.body || "").trim();

  if (!commentText) {
    throw new AppError("Komentar tidak boleh kosong.", 400);
  }

  const result = await query(
    `INSERT INTO comments (report_id, user_id, comment_text)
     VALUES (?, ?, ?)`,
    [report.id, req.user.id, commentText]
  );

  const comments = await query(
    `SELECT comments.*, users.username, users.role
     FROM comments
     LEFT JOIN users ON users.id = comments.user_id
     WHERE comments.id = ?`,
    [result.insertId]
  );

  sendSuccess(res, "Komentar berhasil dikirim.", { comment: comments[0] }, 201);
});

const updateComment = asyncHandler(async (req, res) => {
  const comments = await query("SELECT * FROM comments WHERE id = ? LIMIT 1", [req.params.id]);
  if (!comments.length) throw new AppError("Komentar tidak ditemukan.", 404);

  const comment = comments[0];
  const isAdmin = ["admin", "super_admin"].includes(req.user.role);
  if (!isAdmin && comment.user_id !== req.user.id) {
    throw new AppError("Anda hanya bisa mengubah komentar sendiri.", 403);
  }

  const commentText = String(req.body.comment_text || req.body.body || "").trim();
  if (!commentText) throw new AppError("Komentar tidak boleh kosong.", 400);

  await query("UPDATE comments SET comment_text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [commentText, comment.id]);
  sendSuccess(res, "Komentar berhasil diperbarui.");
});

const deleteComment = asyncHandler(async (req, res) => {
  const comments = await query("SELECT * FROM comments WHERE id = ? LIMIT 1", [req.params.id]);
  if (!comments.length) throw new AppError("Komentar tidak ditemukan.", 404);

  const comment = comments[0];
  const isAdmin = ["admin", "super_admin"].includes(req.user.role);
  if (!isAdmin && comment.user_id !== req.user.id) {
    throw new AppError("Anda hanya bisa menghapus komentar sendiri.", 403);
  }

  await query("DELETE FROM comments WHERE id = ?", [comment.id]);
  sendSuccess(res, "Komentar berhasil dihapus.");
});

module.exports = { listCommentsByReport, createComment, updateComment, deleteComment };

const asyncHandler = require("../utils/asyncHandler");
const { query } = require("../config/db");
const { sendSuccess } = require("../utils/response");

function normalizeStats(row) {
  return Object.fromEntries(
    Object.entries(row || {}).map(([key, value]) => [key, Number(value || 0)])
  );
}

const getStats = asyncHandler(async (req, res) => {
  const [reportStats] = await query(
    `SELECT
       COUNT(*) AS total_reports,
       COALESCE(SUM(status = 'pending'), 0) AS pending_reports,
       COALESCE(SUM(status = 'in_review'), 0) AS in_review_reports,
       COALESCE(SUM(status = 'approved'), 0) AS approved_reports,
       COALESCE(SUM(status = 'rejected'), 0) AS rejected_reports,
       COALESCE(SUM(status = 'resolved'), 0) AS resolved_reports
     FROM reports`
  );

  const [userStats] = await query(
    `SELECT
       COUNT(*) AS total_users,
       COALESCE(SUM(role = 'user'), 0) AS citizen_users,
       COALESCE(SUM(role = 'admin'), 0) AS admin_users,
       COALESCE(SUM(role = 'super_admin'), 0) AS super_admin_users
     FROM users`
  );

  const [commentStats] = await query("SELECT COUNT(*) AS total_comments FROM comments");
  const categories = await query(
    `SELECT categories.id, categories.category_name, categories.color, COUNT(reports.id) AS report_count
     FROM categories
     LEFT JOIN reports ON reports.category_id = categories.id
     WHERE categories.is_active = 1
     GROUP BY categories.id
     ORDER BY categories.category_name ASC`
  );

  sendSuccess(res, "Statistik berhasil diambil.", {
    reports: normalizeStats(reportStats),
    users: normalizeStats(userStats),
    comments: normalizeStats(commentStats),
    categories: categories.map((category) => ({
      ...category,
      report_count: Number(category.report_count || 0),
    })),
  });
});

module.exports = { getStats };

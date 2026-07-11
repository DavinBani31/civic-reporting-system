const express = require("express");
const {
  listPublicReports,
  listReportMap,
  listReports,
  getReport,
  createReport,
  updateReport,
  updateReportStatus,
  deleteReport,
} = require("../controllers/reportController");
const { listCommentsByReport, createComment } = require("../controllers/commentController");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/public", listPublicReports);
router.get("/map", listReportMap);

router.use(authenticate);
router.get("/", listReports);
router.post("/", createReport);
router.get("/:id", getReport);
router.put("/:id", updateReport);
router.patch("/:id/status", authorize("admin", "super_admin"), updateReportStatus);
router.delete("/:id", deleteReport);
router.get("/:reportId/comments", listCommentsByReport);
router.post("/:reportId/comments", createComment);

module.exports = router;

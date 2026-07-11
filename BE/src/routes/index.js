const express = require("express");
const authRoutes = require("./authRoutes");
const reportRoutes = require("./reportRoutes");
const commentRoutes = require("./commentRoutes");
const categoryRoutes = require("./categoryRoutes");
const userRoutes = require("./userRoutes");
const { getStats } = require("../controllers/statsController");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ success: true, message: "API sehat." });
});
router.get("/stats", getStats);
router.use("/auth", authRoutes);
router.use("/reports", reportRoutes);
router.use("/comments", commentRoutes);
router.use("/categories", categoryRoutes);
router.use("/users", userRoutes);

module.exports = router;

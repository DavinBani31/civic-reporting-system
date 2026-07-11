const express = require("express");
const {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", listCategories);
router.post("/", authenticate, authorize("admin", "super_admin"), createCategory);
router.put("/:id", authenticate, authorize("admin", "super_admin"), updateCategory);
router.delete("/:id", authenticate, authorize("admin", "super_admin"), deleteCategory);

module.exports = router;

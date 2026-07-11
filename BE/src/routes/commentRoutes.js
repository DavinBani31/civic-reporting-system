const express = require("express");
const { updateComment, deleteComment } = require("../controllers/commentController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);
router.put("/:id", updateComment);
router.delete("/:id", deleteComment);

module.exports = router;

const express = require("express");
const router = express.Router();

const {
  createComment,
  getComments,
  updateComment,
  deleteComment
} = require("../controllers/commentController");

const { protect } = require("../middleware/authMiddleware");

// Get comments
router.get("/:blogId", getComments);

// Add comment or reply
router.post("/:blogId", protect, createComment);

// Edit comment
router.put("/:commentId", protect, updateComment);

// Delete comment
router.delete("/:commentId", protect, deleteComment);

module.exports = router;
const express = require("express");
const router = express.Router();

const {
  createBlog,
  getAllBlogs,
  getMyBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  likeBlog,
  toggleBookmark,
  getMyBookmarks
} = require("../controllers/blogController");

const { protect } = require("../middleware/authMiddleware");

// Public feed
router.get("/", getAllBlogs);

// User's blogs
router.get("/mine", protect, getMyBlogs);

// User's bookmarks
router.get("/bookmarks", protect, getMyBookmarks);

// Create blog
router.post("/", protect, createBlog);

// Like / Unlike
router.post("/:id/like", protect, likeBlog);

// Bookmark / Remove bookmark
router.post("/:id/bookmark", protect, toggleBookmark);

// Single blog
router.get("/:id", getBlogById);

// Update blog
router.put("/:id", protect, updateBlog);

// Delete blog
router.delete("/:id", protect, deleteBlog);

module.exports = router;
const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getAllUsers,
  deleteUser,
  getAllBlogsAdmin,
  deleteBlogAdmin
} = require("../controllers/adminController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

// All routes require admin authentication
router.use(protect, adminOnly);

// Dashboard statistics
router.get("/dashboard", getDashboardStats);

// User management
router.get("/users", getAllUsers);
router.delete("/users/:userId", deleteUser);

// Blog management
router.get("/blogs", getAllBlogsAdmin);
router.delete("/blogs/:blogId", deleteBlogAdmin);

module.exports = router;
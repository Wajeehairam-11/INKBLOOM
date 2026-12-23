const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  updateMyProfile,
  getPublicProfile,
  updateProfilePicture
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Public profile
router.get("/profile/:username", getPublicProfile);

// Logged-in user's profile
router.get("/me", protect, getMyProfile);

// Update profile details
router.put("/me", protect, updateMyProfile);

// Update profile picture
router.put(
  "/me/avatar",
  protect,
  upload.single("image"),
  updateProfilePicture
);

module.exports = router;
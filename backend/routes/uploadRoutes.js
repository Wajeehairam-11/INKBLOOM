const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const { uploadCoverImage } = require("../controllers/uploadController");
const { updateProfilePicture } = require("../controllers/userController");

// Upload blog cover image
router.post(
  "/cover",
  protect,
  upload.single("image"),
  uploadCoverImage
);

module.exports = router;
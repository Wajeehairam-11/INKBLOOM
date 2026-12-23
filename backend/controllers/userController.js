const User = require("../models/User");
const Blog = require("../models/Blog");

// GET CURRENT USER PROFILE
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "-password -__v"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const [totalBlogs, publishedBlogs, draftBlogs, totalLikes] =
      await Promise.all([
        Blog.countDocuments({ author: user._id }),
        Blog.countDocuments({
          author: user._id,
          status: "published"
        }),
        Blog.countDocuments({
          author: user._id,
          status: "draft"
        }),
        Blog.aggregate([
          { $match: { author: user._id, status: "published" } },
          {
            $project: {
              likesCount: { $size: { $ifNull: ["$likes", []] } }
            }
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$likesCount" }
            }
          }
        ])
      ]);

    res.status(200).json({
      success: true,
      profile: {
        ...user.toObject(),
        stats: {
          totalBlogs,
          publishedBlogs,
          draftBlogs,
          totalLikes: totalLikes[0]?.total || 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile.",
      error: error.message
    });
  }
};

// UPDATE CURRENT USER PROFILE
const updateMyProfile = async (req, res) => {
  try {
    const { name, username, bio } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty."
        });
      }
      updates.name = name.trim();
    }

    if (username !== undefined) {
      const cleanUsername = username.trim().toLowerCase();

      if (!/^[a-z0-9_]{3,30}$/.test(cleanUsername)) {
        return res.status(400).json({
          success: false,
          message: "Username must be 3-30 characters and contain only letters, numbers, and underscores."
        });
      }

      const existingUser = await User.findOne({
        username: cleanUsername,
        _id: { $ne: req.user._id }
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Username is already taken."
        });
      }

      updates.username = cleanUsername;
    }

    if (bio !== undefined) {
      if (bio.length > 300) {
        return res.status(400).json({
          success: false,
          message: "Bio cannot exceed 300 characters."
        });
      }
      updates.bio = bio.trim();
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password -__v");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update profile.",
      error: error.message
    });
  }
};

// UPDATE PROFILE PICTURE
const updateProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile picture."
      });
    }

    const cloudinary = require("../config/cloudinary");
    const streamifier = require("streamifier");

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "inkbloom/profiles",
          resource_type: "image"
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: result.secure_url },
      { new: true }
    ).select("-password -__v");

    res.status(200).json({
      success: true,
      message: "Profile picture updated successfully!",
      avatar: user.avatar,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update profile picture.",
      error: error.message
    });
  }
};

// GET PUBLIC USER PROFILE
const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      username: req.params.username.toLowerCase()
    }).select("name username bio avatar createdAt");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const [blogs, totalBlogs, totalLikes] = await Promise.all([
      Blog.find({
        author: user._id,
        status: "published"
      })
        .sort({ publishedAt: -1 })
        .select("title slug excerpt coverImage category tags publishedAt views likes author")
        .populate("author", "name username avatar"),

      Blog.countDocuments({
        author: user._id,
        status: "published"
      }),

      Blog.aggregate([
        { $match: { author: user._id, status: "published" } },
        {
          $project: {
            likesCount: { $size: { $ifNull: ["$likes", []] } }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$likesCount" }
          }
        }
      ])
    ]);

    res.status(200).json({
      success: true,
      profile: {
        ...user.toObject(),
        stats: {
          totalBlogs,
          totalLikes: totalLikes[0]?.total || 0
        },
        blogs
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch public profile.",
      error: error.message
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getPublicProfile,
  updateProfilePicture
};
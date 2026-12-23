const User = require("../models/User");
const Blog = require("../models/Blog");
const Comment = require("../models/Comment");

// ADMIN DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      totalComments,
      totalLikes,
      totalBookmarks,
      recentUsers,
      recentBlogs
    ] = await Promise.all([
      User.countDocuments(),

      Blog.countDocuments(),

      Blog.countDocuments({ status: "published" }),

      Blog.countDocuments({ status: "draft" }),

      Comment.countDocuments(),

      Blog.aggregate([
        { $match: { status: "published" } },
        {
          $project: {
            count: { $size: { $ifNull: ["$likes", []] } }
          }
        },
        { $group: { _id: null, total: { $sum: "$count" } } }
      ]),

      Blog.aggregate([
        { $match: { status: "published" } },
        {
          $project: {
            count: { $size: { $ifNull: ["$bookmarks", []] } }
          }
        },
        { $group: { _id: null, total: { $sum: "$count" } } }
      ]),

      User.find()
        .select("name username email role createdAt")
        .sort({ createdAt: -1 })
        .limit(5),

      Blog.find()
        .select("title category status author createdAt")
        .populate("author", "name username")
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalBlogs,
        publishedBlogs,
        draftBlogs,
        totalComments,
        totalLikes: totalLikes[0]?.total || 0,
        totalBookmarks: totalBookmarks[0]?.total || 0
      },
      recentUsers,
      recentBlogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch admin dashboard statistics.",
      error: error.message
    });
  }
};

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find()
        .select("-password -__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      User.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
      error: error.message
    });
  }
};

// DELETE USER
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "Admin cannot delete their own account."
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot delete another admin account."
      });
    }

    await Promise.all([
      Blog.deleteMany({ author: userId }),
      Comment.deleteMany({ author: userId }),
      User.findByIdAndDelete(userId)
    ]);

    res.status(200).json({
      success: true,
      message: "User and associated content deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete user.",
      error: error.message
    });
  }
};

// GET ALL BLOGS FOR ADMIN
const getAllBlogsAdmin = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = {};

    if (["published", "draft"].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate("author", "name username email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Blog.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      blogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch blogs.",
      error: error.message
    });
  }
};

// DELETE BLOG AS ADMIN
const deleteBlogAdmin = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.blogId);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found."
      });
    }

    await Promise.all([
      Blog.findByIdAndDelete(blog._id),
      Comment.deleteMany({ blog: blog._id })
    ]);

    res.status(200).json({
      success: true,
      message: "Blog and its comments deleted successfully."
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete blog.",
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  deleteUser,
  getAllBlogsAdmin,
  deleteBlogAdmin
};
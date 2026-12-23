const Comment = require("../models/Comment");
const Blog = require("../models/Blog");

// ADD COMMENT OR REPLY
exports.createComment = async (req, res) => {
  try {
    const { content, parentComment } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty."
      });
    }

    const blog = await Blog.findOne({
      _id: req.params.blogId,
      status: "published"
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Published blog not found."
      });
    }

    if (parentComment) {
      const parent = await Comment.findOne({
        _id: parentComment,
        blog: blog._id
      });

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent comment not found."
        });
      }

      // Only one reply level is allowed.
      if (parent.parentComment) {
        return res.status(400).json({
          success: false,
          message: "Replies to replies are not supported."
        });
      }
    }

    const comment = await Comment.create({
      blog: blog._id,
      author: req.user._id,
      content: content.trim(),
      parentComment: parentComment || null
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("author", "name username avatar");

    res.status(201).json({
      success: true,
      message: parentComment
        ? "Reply added successfully!"
        : "Comment added successfully!",
      comment: populatedComment
    });

  } catch (error) {
    console.error("Create Comment Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to add comment."
    });
  }
};


// GET BLOG COMMENTS AND REPLIES
exports.getComments = async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.blogId,
      status: "published"
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Published blog not found."
      });
    }

    const comments = await Comment.find({
      blog: blog._id
    })
      .populate("author", "name username avatar")
      .sort({ createdAt: 1 })
      .lean();

    const commentMap = new Map();

    comments.forEach(comment => {
      comment.replies = [];
      commentMap.set(comment._id.toString(), comment);
    });

    const topLevelComments = [];

    comments.forEach(comment => {
      if (comment.parentComment) {
        const parent = commentMap.get(
          comment.parentComment.toString()
        );

        if (parent) {
          parent.replies.push(comment);
        }
      } else {
        topLevelComments.push(comment);
      }
    });

    res.status(200).json({
      success: true,
      total: comments.length,
      comments: topLevelComments
    });

  } catch (error) {
    console.error("Get Comments Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch comments."
    });
  }
};


// UPDATE OWN COMMENT
exports.updateComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty."
      });
    }

    const comment = await Comment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found."
      });
    }

    if (!comment.author.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this comment."
      });
    }

    comment.content = content.trim();

    await comment.save();

    const updatedComment = await Comment.findById(comment._id)
      .populate("author", "name username avatar");

    res.status(200).json({
      success: true,
      message: "Comment updated successfully!",
      comment: updatedComment
    });

  } catch (error) {
    console.error("Update Comment Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update comment."
    });
  }
};


// DELETE OWN COMMENT OR ADMIN COMMENT
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found."
      });
    }

    if (
      !comment.author.equals(req.user._id) &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this comment."
      });
    }

    await Comment.deleteMany({
      $or: [
        { _id: comment._id },
        { parentComment: comment._id }
      ]
    });

    res.status(200).json({
      success: true,
      message: "Comment and its replies deleted successfully."
    });

  } catch (error) {
    console.error("Delete Comment Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete comment."
    });
  }
};
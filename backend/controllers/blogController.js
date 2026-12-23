const Blog = require("../models/Blog");

const createSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// CREATE BLOG
exports.createBlog = async (req, res) => {
  try {
    const {
      title,
      excerpt,
      content,
      category,
      tags,
      coverImage,
      status
    } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, content and category are required."
      });
    }

    if (!["draft", "published"].includes(status || "draft")) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog status."
      });
    }

    const slug = `${createSlug(title)}-${Date.now()}`;

    const blog = await Blog.create({
      title: title.trim(),
      slug,
      excerpt,
      content,
      category,
      tags: Array.isArray(tags) ? tags : [],
      coverImage: coverImage || "",
      author: req.user._id,
      status: status || "draft",
      publishedAt: status === "published" ? new Date() : null
    });

    const populatedBlog = await Blog.findById(blog._id)
      .populate("author", "name username avatar");

    res.status(201).json({
      success: true,
      message: "Blog created successfully!",
      blog: populatedBlog
    });

  } catch (error) {
    console.error("Create Blog Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create blog."
    });
  }
};


// GET ALL PUBLISHED BLOGS
exports.getAllBlogs = async (req, res) => {
  try {
    const {
      search,
      category,
      page = 1,
      limit = 10,
      sort = "latest"
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = {
      status: "published"
    };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search && search.trim()) {
      filter.$text = {
        $search: search.trim()
      };
    }

    let sortOption = { publishedAt: -1 };

    if (sort === "oldest") {
      sortOption = { publishedAt: 1 };
    }

    if (sort === "popular") {
      sortOption = { likes: -1, views: -1 };
    }

    const total = await Blog.countDocuments(filter);

    const blogs = await Blog.find(filter)
      .populate("author", "name username avatar")
      .sort(sortOption)
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit)
      .lean();

    res.status(200).json({
      success: true,
      total,
      currentPage,
      totalPages: Math.ceil(total / pageLimit),
      blogs
    });

  } catch (error) {
    console.error("Get Blogs Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch blogs."
    });
  }
};


// GET LOGGED-IN USER'S BLOGS
exports.getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({
      author: req.user._id
    })
      .populate("author", "name username avatar")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      total: blogs.length,
      blogs
    });

  } catch (error) {
    console.error("My Blogs Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch your blogs."
    });
  }
};


// GET SINGLE BLOG
exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate("author", "name username avatar");

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found."
      });
    }

    const isOwner = blog.author._id.equals(req.user?._id);

    if (blog.status !== "published" && !isOwner) {
      return res.status(404).json({
        success: false,
        message: "Blog not found."
      });
    }

    if (blog.status === "published" && !isOwner) {
      await Blog.updateOne(
        { _id: blog._id },
        { $inc: { views: 1 } }
      );
      blog.views += 1;
    }

    res.status(200).json({
      success: true,
      blog
    });

  } catch (error) {
    console.error("Get Blog Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch blog."
    });
  }
};


// UPDATE BLOG
exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found."
      });
    }

    if (!blog.author.equals(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot edit this blog."
      });
    }

    const {
      title,
      excerpt,
      content,
      category,
      tags,
      coverImage,
      status
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty."
        });
      }

      blog.title = title.trim();
    }

    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (content !== undefined) blog.content = content;
    if (category !== undefined) blog.category = category;
    if (tags !== undefined) blog.tags = Array.isArray(tags) ? tags : [];
    if (coverImage !== undefined) blog.coverImage = coverImage;

    if (status !== undefined) {
      if (!["draft", "published"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid blog status."
        });
      }

      blog.status = status;

      if (status === "published" && !blog.publishedAt) {
        blog.publishedAt = new Date();
      }
    }

    if (title !== undefined) {
      blog.slug = `${createSlug(title)}-${Date.now()}`;
    }

    await blog.save();

    const updatedBlog = await Blog.findById(blog._id)
      .populate("author", "name username avatar");

    res.status(200).json({
      success: true,
      message: "Blog updated successfully!",
      blog: updatedBlog
    });

  } catch (error) {
    console.error("Update Blog Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update blog."
    });
  }
};


// DELETE BLOG
exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found."
      });
    }

    if (!blog.author.equals(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this blog."
      });
    }

    await blog.deleteOne();

    res.status(200).json({
      success: true,
      message: "Blog deleted successfully."
    });

  } catch (error) {
    console.error("Delete Blog Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete blog."
    });
  }
};
// LIKE BLOG
exports.likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      status: "published"
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Published blog not found."
      });
    }

    const userId = req.user._id;
    const alreadyLiked = blog.likes.some(
      id => id.equals(userId)
    );

    if (alreadyLiked) {
      await Blog.updateOne(
        { _id: blog._id },
        { $pull: { likes: userId } }
      );
    } else {
      await Blog.updateOne(
        { _id: blog._id },
        { $addToSet: { likes: userId } }
      );
    }

    const updatedBlog = await Blog.findById(blog._id);

    res.status(200).json({
      success: true,
      message: alreadyLiked ? "Like removed." : "Blog liked!",
      liked: !alreadyLiked,
      totalLikes: updatedBlog.likes.length
    });

  } catch (error) {
    console.error("Like Blog Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to like blog."
    });
  }
};


// BOOKMARK / REMOVE BOOKMARK
exports.toggleBookmark = async (req, res) => {
  try {
    const blog = await Blog.findOne({
      _id: req.params.id,
      status: "published"
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Published blog not found."
      });
    }

    const userId = req.user._id;
    const alreadyBookmarked = blog.bookmarks.some(
      id => id.equals(userId)
    );

    if (alreadyBookmarked) {
      await Blog.updateOne(
        { _id: blog._id },
        { $pull: { bookmarks: userId } }
      );
    } else {
      await Blog.updateOne(
        { _id: blog._id },
        { $addToSet: { bookmarks: userId } }
      );
    }

    const updatedBlog = await Blog.findById(blog._id);

    res.status(200).json({
      success: true,
      message: alreadyBookmarked
        ? "Bookmark removed."
        : "Blog bookmarked!",
      bookmarked: !alreadyBookmarked,
      totalBookmarks: updatedBlog.bookmarks.length
    });

  } catch (error) {
    console.error("Bookmark Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to bookmark blog."
    });
  }
};


// GET MY BOOKMARKS
exports.getMyBookmarks = async (req, res) => {
  try {
    const blogs = await Blog.find({
      bookmarks: req.user._id,
      status: "published"
    })
      .populate("author", "name username avatar")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      total: blogs.length,
      blogs
    });

  } catch (error) {
    console.error("Get Bookmarks Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch bookmarks."
    });
  }
};
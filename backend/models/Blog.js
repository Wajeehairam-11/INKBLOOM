const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Blog title is required"],
      trim: true,
      maxlength: 150
    },

    slug: {
      type: String,
      unique: true,
      required: true
    },

    excerpt: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ""
    },

    content: {
      type: String,
      required: [true, "Blog content is required"]
    },

    coverImage: {
      type: String,
      default: ""
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true
    },

    tags: [{
      type: String,
      trim: true
    }],

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft"
    },

    publishedAt: {
      type: Date,
      default: null
    },

    views: {
      type: Number,
      default: 0
    },

    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],

    bookmarks: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }]
  },
  {
    timestamps: true
  }
);

blogSchema.index({
  title: "text",
  excerpt: "text",
  content: "text",
  tags: "text"
});

module.exports = mongoose.model("Blog", blogSchema);
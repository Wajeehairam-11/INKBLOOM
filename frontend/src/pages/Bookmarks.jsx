import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bookmark,
  BookOpen,
  Clock3,
  Trash2,
  LoaderCircle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

import API from "../services/api";

function Bookmarks() {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/blogs/bookmarks");

      setBlogs(response.data.blogs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your bookmarks."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (blogId) => {
    try {
      setRemoving(blogId);

      await API.post(`/blogs/${blogId}/bookmark`);

      setBlogs((previous) =>
        previous.filter((blog) => blog._id !== blogId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove bookmark."
      );
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div className="bookmarks-loading">
        <LoaderCircle
          className="bookmarks-spinner"
          size={32}
        />
        <p>Loading your saved stories...</p>
      </div>
    );
  }

  return (
    <main className="bookmarks-page">
      <div className="bookmarks-container">

        {/* BACK BUTTON */}
        <button
          type="button"
          className="bookmarks-back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* PAGE HEADING */}
        <header className="bookmarks-heading">
          <span>YOUR PERSONAL COLLECTION</span>

          <h1>Saved Stories</h1>

          <p>
            Stories worth keeping, ideas worth revisiting.
          </p>

          <div className="bookmarks-count">
            <Bookmark size={17} />
            {blogs.length} Saved{" "}
            {blogs.length === 1 ? "Story" : "Stories"}
          </div>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="bookmarks-error">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {blogs.length === 0 ? (
          <section className="bookmarks-empty">
            <div className="bookmarks-empty-icon">
              <Bookmark size={38} />
            </div>

            <h2>Your collection is waiting</h2>

            <p>
              You haven't saved any stories yet.
              Explore INKBLOOM and bookmark stories
              you would love to read again.
            </p>

            <Link
              to="/"
              className="bookmarks-explore-btn"
            >
              Explore Stories
              <ArrowRight size={17} />
            </Link>
          </section>
        ) : (

          /* BOOKMARK GRID */
          <section className="bookmarks-grid">
            {blogs.map((blog) => (
              <article
                className="bookmark-card"
                key={blog._id}
              >

                {/* COVER IMAGE */}
                <Link
                  to={`/blog/${blog._id}`}
                  className="bookmark-cover"
                >
                  {blog.coverImage ? (
                    <img
                      src={blog.coverImage}
                      alt={blog.title}
                    />
                  ) : (
                    <div className="bookmark-placeholder">
                      <BookOpen size={35} />
                    </div>
                  )}
                </Link>

                {/* BLOG CONTENT */}
                <div className="bookmark-content">

                  <div className="bookmark-card-top">
                    <span className="bookmark-category">
                      {blog.category}
                    </span>

                    <button
                      type="button"
                      className="bookmark-remove"
                      onClick={() => handleRemove(blog._id)}
                      disabled={removing === blog._id}
                      title="Remove bookmark"
                    >
                      {removing === blog._id ? (
                        <LoaderCircle
                          size={18}
                          className="bookmarks-spinner"
                        />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>

                  {/* TITLE */}
                  <Link to={`/blog/${blog._id}`}>
                    <h2>{blog.title}</h2>
                  </Link>

                  {/* EXCERPT */}
                  <p className="bookmark-excerpt">
                    {blog.excerpt || "No description available."}
                  </p>

                  {/* AUTHOR */}
                  <div className="bookmark-author">
                    {blog.author?.avatar ? (
                      <img
                        src={blog.author.avatar}
                        alt={blog.author.name}
                      />
                    ) : (
                      <div className="bookmark-author-placeholder">
                        {blog.author?.name?.charAt(0) || "W"}
                      </div>
                    )}

                    <div>
                      <strong>
                        {blog.author?.name || "Writer"}
                      </strong>

                      <span>
                        @{blog.author?.username || "writer"}
                      </span>
                    </div>
                  </div>

                  {/* FOOTER */}
                  <div className="bookmark-card-footer">
                    <span>
                      <Clock3 size={14} />

                      {blog.publishedAt
                        ? new Date(
                            blog.publishedAt
                          ).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Recently published"}
                    </span>

                    <Link to={`/blog/${blog._id}`}>
                      Read Story
                      <ArrowRight size={15} />
                    </Link>
                  </div>

                </div>
              </article>
            ))}
          </section>
        )}

      </div>
    </main>
  );
}

export default Bookmarks;
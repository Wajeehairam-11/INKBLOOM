import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  Eye,
  Edit3,
  Trash2,
  FileText,
  Clock,
  LoaderCircle,
  BookOpen,
  ArrowLeft,
} from "lucide-react";
import API from "../services/api";

function MyBlogs() {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [deleting, setDeleting] = useState("");

  useEffect(() => {
    fetchMyBlogs();
  }, []);

  const fetchMyBlogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/blogs/mine");
      setBlogs(response.data.blogs || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your stories."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this story? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(id);

      await API.delete(`/blogs/${id}`);

      setBlogs((previous) =>
        previous.filter((blog) => blog._id !== id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete story."
      );
    } finally {
      setDeleting("");
    }
  };

  const filteredBlogs =
    filter === "all"
      ? blogs
      : blogs.filter((blog) => blog.status === filter);

  const publishedCount = blogs.filter(
    (blog) => blog.status === "published"
  ).length;

  const draftCount = blogs.filter(
    (blog) => blog.status === "draft"
  ).length;

  if (loading) {
    return (
      <div className="myblogs-loading">
        <LoaderCircle size={32} className="create-spinner" />
        <p>Loading your stories...</p>
      </div>
    );
  }

  return (
    <main className="myblogs-page">
      <div className="myblogs-container">

        {/* BACK BUTTON */}
        <button
          type="button"
          className="myblogs-back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* HEADER */}
        <div className="myblogs-header">
          <div>
            <span className="myblogs-eyebrow">
              YOUR WRITING SPACE
            </span>

            <h1>My Stories</h1>

            <p>
              Manage your stories, drafts and published writing.
            </p>
          </div>

          <Link
            to="/create-blog"
            className="myblogs-create-btn"
          >
            <Plus size={18} />
            Write New Story
          </Link>
        </div>

        {/* ERROR */}
        {error && (
          <div className="myblogs-error">
            {error}
          </div>
        )}

        {/* STATS */}
        <div className="myblogs-stats">
          <div className="myblogs-stat">
            <FileText size={21} />

            <div>
              <strong>{blogs.length}</strong>
              <span>Total Stories</span>
            </div>
          </div>

          <div className="myblogs-stat">
            <BookOpen size={21} />

            <div>
              <strong>{publishedCount}</strong>
              <span>Published</span>
            </div>
          </div>

          <div className="myblogs-stat">
            <Clock size={21} />

            <div>
              <strong>{draftCount}</strong>
              <span>Drafts</span>
            </div>
          </div>
        </div>

        {/* FILTERS */}
        <div className="myblogs-filters">
          {["all", "published", "draft"].map((item) => (
            <button
              key={item}
              type="button"
              className={
                filter === item ? "active-filter" : ""
              }
              onClick={() => setFilter(item)}
            >
              {item === "all"
                ? "All Stories"
                : item === "published"
                  ? "Published"
                  : "Drafts"}
            </button>
          ))}
        </div>

        {/* EMPTY STATE OR BLOG LIST */}
        {filteredBlogs.length === 0 ? (
          <div className="myblogs-empty">
            <BookOpen size={42} />

            <h2>No stories found</h2>

            <p>
              {filter === "all"
                ? "You haven't written any stories yet. Start writing today!"
                : `You don't have any ${filter} stories.`}
            </p>

            <Link to="/create-blog">
              Create Your First Story
            </Link>
          </div>
        ) : (
          <div className="myblogs-list">
            {filteredBlogs.map((blog) => (
              <article
                className="myblog-card"
                key={blog._id}
              >
                {/* COVER IMAGE */}
                <div className="myblog-image">
                  {blog.coverImage ? (
                    <img
                      src={blog.coverImage}
                      alt={blog.title}
                    />
                  ) : (
                    <div className="myblog-placeholder">
                      <BookOpen size={35} />
                    </div>
                  )}
                </div>

                {/* BLOG INFORMATION */}
                <div className="myblog-info">
                  <div className="myblog-topline">
                    <span className="myblog-category">
                      {blog.category}
                    </span>

                    <span
                      className={`myblog-status ${blog.status}`}
                    >
                      {blog.status}
                    </span>
                  </div>

                  <h2>{blog.title}</h2>

                  <p>
                    {blog.excerpt || "No description added."}
                  </p>

                  {/* META INFORMATION */}
                  <div className="myblog-meta">
                    <span>
                      {new Date(
                        blog.publishedAt || blog.createdAt
                      ).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>

                    <span>
                      {blog.views || 0} views
                    </span>

                    <span>
                      {blog.likes?.length || 0} likes
                    </span>
                  </div>

                  {/* ACTIONS */}
                  <div className="myblog-actions">
                    {blog.status === "published" && (
                      <Link to={`/blog/${blog._id}`}>
                        <Eye size={15} />
                        View
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/edit-blog/${blog._id}`)
                      }
                    >
                      <Edit3 size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="myblog-delete"
                      onClick={() => handleDelete(blog._id)}
                      disabled={deleting === blog._id}
                    >
                      {deleting === blog._id ? (
                        <LoaderCircle
                          size={15}
                          className="create-spinner"
                        />
                      ) : (
                        <Trash2 size={15} />
                      )}

                      {deleting === blog._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default MyBlogs;
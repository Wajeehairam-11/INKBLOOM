import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Heart,
  Bookmark,
  MessageCircle,
  ArrowLeft,
  Clock3,
  CalendarDays,
  Send,
  UserCircle,
  LoaderCircle,
  Trash2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function BlogDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [deletingComment, setDeletingComment] = useState(null);

  const currentUserId = user?._id || user?.id;

  useEffect(() => {
    fetchBlog();
    fetchComments();
  }, [id]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/blogs/${id}`);
      setBlog(response.data.blog || response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load this story."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await API.get(`/comments/${id}`);
      setComments(response.data.comments || response.data || []);
    } catch (err) {
      console.error("Comments loading error:", err);
    }
  };

  const handleLike = async () => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    try {
      setActionLoading(true);

      const response = await API.post(`/blogs/${id}/like`);
      setBlog(response.data.blog || response.data);

      await fetchBlog();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update like.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    if (actionLoading) return;

    try {
      setActionLoading(true);
      setError("");

      await API.post(`/blogs/${id}/bookmark`);

      const updatedResponse = await API.get(`/blogs/${id}`);
      const updatedBlog =
        updatedResponse.data.blog || updatedResponse.data;

      setBlog(updatedBlog);
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to bookmark story."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();

    if (!user) {
      window.location.href = "/login";
      return;
    }

    if (!commentText.trim()) return;

    try {
      setSubmitting(true);

      await API.post(`/comments/${id}`, {
        content: commentText.trim(),
      });

      setCommentText("");
      await fetchComments();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to post comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!user) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setDeletingComment(commentId);

      await API.delete(`/comments/${commentId}`);

      await fetchComments();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete comment."
      );
    } finally {
      setDeletingComment(null);
    }
  };

  const isLiked = blog?.likes?.some(
    (like) => String(like?._id || like) === String(currentUserId)
  );

  const isBookmarked = Boolean(
    blog?.bookmarks?.some((bookmark) => {
      const bookmarkId =
        typeof bookmark === "object"
          ? bookmark?._id
          : bookmark;

      return String(bookmarkId) === String(currentUserId);
    })
  );

  const author = blog?.author;

  const authorName =
    typeof author === "object"
      ? author?.name
      : "Unknown Author";

  const authorAvatar =
    typeof author === "object" ? author?.avatar : null;

  const readTime = Math.max(
    1,
    Math.ceil(
      (blog?.content || "").trim().split(/\s+/).length / 200
    )
  );

  if (loading) {
    return (
      <div className="details-loading">
        <LoaderCircle className="loading-spinner" size={32} />
        <p>Loading story...</p>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="details-error">
        <h2>Story unavailable</h2>
        <p>{error || "This story could not be found."}</p>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <main className="blog-details-page">
      <div className="details-container">

        <Link to="/" className="back-home">
          <ArrowLeft size={17} />
          Back to stories
        </Link>

        <article className="article-content">

          <div className="article-category">
            {blog.category}
          </div>

          <h1>{blog.title}</h1>

          {blog.excerpt && (
            <p className="article-excerpt">{blog.excerpt}</p>
          )}

          <div className="article-meta">

            <div className="article-author">
              {authorAvatar ? (
                <img src={authorAvatar} alt={authorName} />
              ) : (
                <UserCircle size={38} />
              )}

              <div>
                <strong>{authorName}</strong>
                <span>Author</span>
              </div>
            </div>

            <div className="article-date">

              <span>
                <CalendarDays size={15} />

                {new Date(
                  blog.publishedAt || blog.createdAt
                ).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>

              <span>
                <Clock3 size={15} />
                {readTime} min read
              </span>

            </div>
          </div>

          {blog.coverImage && (
            <div className="article-cover">
              <img src={blog.coverImage} alt={blog.title} />
            </div>
          )}

          <div className="article-body">
            {blog.content?.split("\n").map((paragraph, index) =>
              paragraph.trim() ? (
                <p key={index}>{paragraph}</p>
              ) : (
                <br key={index} />
              )
            )}
          </div>

          {blog.tags?.length > 0 && (
            <div className="article-tags">
              {blog.tags.map((tag, index) => (
                <span key={index}>#{tag}</span>
              ))}
            </div>
          )}

          <div className="article-actions">

            <button
              onClick={handleLike}
              disabled={actionLoading}
              className={isLiked ? "active-action" : ""}
            >
              <Heart
                size={19}
                fill={isLiked ? "currentColor" : "none"}
              />

              {blog.likes?.length || 0} Likes
            </button>

            <button
              onClick={handleBookmark}
              disabled={actionLoading}
              className={isBookmarked ? "active-action" : ""}
              title={
                isBookmarked ? "Remove bookmark" : "Save story"
              }
            >
              <Bookmark
                size={19}
                fill={isBookmarked ? "currentColor" : "none"}
              />

              {isBookmarked ? "Saved" : "Save Story"}
            </button>

            <span>
              <MessageCircle size={19} />
              {comments.length} Comments
            </span>

          </div>
        </article>

        <section className="comments-section">

          <h2>Join the conversation</h2>

          <p className="comments-subtitle">
            Share your thoughts about this story.
          </p>

          <form
            className="comment-form"
            onSubmit={handleComment}
          >
            <textarea
              placeholder={
                user
                  ? "Write your comment..."
                  : "Login to join the conversation..."
              }
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={!user}
              rows="3"
            />

            <button
              type="submit"
              disabled={
                !user || submitting || !commentText.trim()
              }
            >
              <Send size={16} />

              {submitting ? "Posting..." : "Post Comment"}
            </button>
          </form>

          {!user && (
            <p className="login-comment-note">
              <Link to="/login">Sign in</Link> to leave a comment.
            </p>
          )}

          <div className="comments-list">

            {comments.length === 0 ? (
              <div className="no-comments">
                <MessageCircle size={28} />
                <p>No comments yet. Start the conversation!</p>
              </div>
            ) : (
              comments.map((comment) => {

                const commentAuthorId =
                  typeof comment.author === "object"
                    ? comment.author?._id
                    : comment.author;

                const isOwnComment =
                  user &&
                  String(commentAuthorId) === String(currentUserId);

                return (
                  <div
                    className="comment-item"
                    key={comment._id}
                  >
                    <div className="comment-avatar">

                      {comment.user?.avatar ||
                      comment.author?.avatar ? (
                        <img
                          src={
                            comment.user?.avatar ||
                            comment.author?.avatar
                          }
                          alt=""
                        />
                      ) : (
                        <UserCircle size={30} />
                      )}

                    </div>

                    <div className="comment-content">

                      <strong>
                        {comment.user?.name ||
                          comment.author?.name ||
                          "User"}
                      </strong>

                      <p>{comment.content}</p>

                      <span>
                        {comment.createdAt
                          ? new Date(
                              comment.createdAt
                            ).toLocaleDateString("en-IN")
                          : ""}
                      </span>

                      {isOwnComment && (
                        <button
                          type="button"
                          className="delete-comment-btn"
                          onClick={() =>
                            handleDeleteComment(comment._id)
                          }
                          disabled={
                            deletingComment === comment._id
                          }
                          title="Delete comment"
                        >
                          <Trash2 size={15} />

                          {deletingComment === comment._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      )}

                    </div>
                  </div>
                );
              })
            )}

          </div>
        </section>
      </div>
    </main>
  );
}

export default BlogDetails;

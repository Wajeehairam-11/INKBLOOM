import { useEffect, useState } from "react";
import { Heart, Bookmark, Clock3, BookOpen } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function BlogCard({ blog }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [currentBlog, setCurrentBlog] = useState(blog);
  const [likeLoading, setLikeLoading] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  useEffect(() => {
    setCurrentBlog(blog);
  }, [blog]);

  const author = currentBlog.author || {};
  const date = currentBlog.publishedAt || currentBlog.createdAt;

  const currentUserId = user?._id || user?.id;

  const isLiked = currentBlog.likes?.some(
    (like) => String(like?._id || like) === String(currentUserId)
  );

  const isBookmarked = currentBlog.bookmarks?.some(
    (bookmark) =>
      String(bookmark?._id || bookmark) === String(currentUserId)
  );

  const readTime = Math.max(
    1,
    Math.ceil(
      (currentBlog.content || "").trim().split(/\s+/).length / 200
    )
  );

  const initials = (author.name || "Writer")
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLike = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (likeLoading) return;

    try {
      setLikeLoading(true);

      const response = await API.post(
        `/blogs/${currentBlog._id}/like`
      );

      if (response.data.blog) {
        setCurrentBlog(response.data.blog);
      } else {
        setCurrentBlog((previous) => {
          const likes = previous.likes || [];

          return {
            ...previous,
            likes: isLiked
              ? likes.filter(
                  (like) =>
                    String(like?._id || like) !== String(currentUserId)
                )
              : [...likes, currentUserId],
          };
        });
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to update like."
      );
    } finally {
      setLikeLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (bookmarkLoading) return;

    try {
      setBookmarkLoading(true);

      const response = await API.post(
        `/blogs/${currentBlog._id}/bookmark`
      );

      if (response.data.blog) {
        setCurrentBlog(response.data.blog);
      } else {
        setCurrentBlog((previous) => {
          const bookmarks = previous.bookmarks || [];

          return {
            ...previous,
            bookmarks: isBookmarked
              ? bookmarks.filter(
                  (item) =>
                    String(item?._id || item) !== String(currentUserId)
                )
              : [...bookmarks, currentUserId],
          };
        });
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to update bookmark."
      );
    } finally {
      setBookmarkLoading(false);
    }
  };

  return (
    <article className="blog-card">
      <Link to={`/blog/${currentBlog._id}`}>
        {currentBlog.coverImage ? (
          <img
            src={currentBlog.coverImage}
            alt={currentBlog.title}
            className="blog-image"
          />
        ) : (
          <div className="blog-image blog-image-placeholder">
            <BookOpen size={35} />
          </div>
        )}
      </Link>

      <div className="blog-content">
        <span className="blog-category">
          {currentBlog.category}
        </span>

        <Link
          to={`/blog/${currentBlog._id}`}
          className="blog-title"
        >
          {currentBlog.title}
        </Link>

        <p className="blog-description">
          {currentBlog.excerpt}
        </p>

        <div className="blog-author">
          {author.avatar ? (
            <img src={author.avatar} alt={author.name} />
          ) : (
            <div className="author-initials">{initials}</div>
          )}

          <div>
            <strong>{author.name || "Unknown Writer"}</strong>
            <small>
              {date
                ? new Date(date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : ""}
            </small>
          </div>
        </div>

        <div className="blog-footer">
          <span>
            <Clock3 size={14} /> {readTime} min read
          </span>

          <div className="blog-card-actions">
            <button
              type="button"
              onClick={handleLike}
              disabled={likeLoading}
              className={`blog-action-btn ${isLiked ? "active" : ""}`}
              title={isLiked ? "Unlike story" : "Like story"}
              aria-label={isLiked ? "Unlike story" : "Like story"}
            >
              <Heart
                size={17}
                fill={isLiked ? "currentColor" : "none"}
              />
              {currentBlog.likes?.length || 0}
            </button>

            <button
              type="button"
              onClick={handleBookmark}
              disabled={bookmarkLoading}
              className={`blog-action-btn ${isBookmarked ? "active" : ""}`}
              title={isBookmarked ? "Remove bookmark" : "Save story"}
              aria-label={
                isBookmarked ? "Remove bookmark" : "Save story"
              }
            >
              <Bookmark
                size={17}
                fill={isBookmarked ? "currentColor" : "none"}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default BlogCard;
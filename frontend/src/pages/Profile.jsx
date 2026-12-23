import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserCircle,
  Camera,
  Edit3,
  BookOpen,
  Eye,
  Heart,
  CalendarDays,
  LoaderCircle,
  Save,
  X,
  ArrowLeft,
} from "lucide-react";

import API from "../services/api";

function Profile() {
    const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    username: "",
    bio: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const [userResponse, blogsResponse] = await Promise.all([
        API.get("/users/me"),
        API.get("/blogs/mine"),
      ]);

      const userData =
  userResponse.data.profile ||
  userResponse.data.user ||
  userResponse.data;

      const blogData =
        blogsResponse.data.blogs || [];

      setUser(userData);
      setBlogs(blogData);

      setForm({
        name: userData.name || "",
        username: userData.username || "",
        bio: userData.bio || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await API.put("/users/me", {
        name: form.name.trim(),
        username: form.username.trim(),
        bio: form.bio.trim(),
      });

      const updatedUser =
        response.data.user || response.data;

      setUser(updatedUser);

      setForm({
        name: updatedUser.name || "",
        username: updatedUser.username || "",
        bio: updatedUser.bio || "",
      });

      setEditing(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5MB.");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const response = await API.put(
        "/users/me/avatar",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const updatedUser =
        response.data.user || response.data;

      if (updatedUser.avatar) {
        setUser(updatedUser);
      } else {
        await fetchProfile();
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to upload profile picture."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const publishedBlogs = blogs.filter(
    (blog) => blog.status === "published"
  );

  const totalViews = publishedBlogs.reduce(
    (total, blog) => total + (blog.views || 0),
    0
  );

  const totalLikes = publishedBlogs.reduce(
    (total, blog) => total + (blog.likes?.length || 0),
    0
  );

  if (loading) {
    return (
      <div className="profile-loading">
        <LoaderCircle className="profile-spinner" size={32} />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-loading">
        <h2>Unable to load profile</h2>
        <p>{error}</p>
        <Link to="/login">Sign In</Link>
      </div>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-container">
<button
  type="button"
  className="profile-back"
  onClick={() => navigate(-1)}
>
  <ArrowLeft size={18} />
  Back
</button>
        <div className="profile-heading">
          <span>YOUR INKBLOOM SPACE</span>
          <h1>My Profile</h1>
          <p>Your identity, your stories, your journey.</p>
        </div>

        {error && (
          <div className="profile-error">{error}</div>
        )}

        <section className="profile-card">

          <div className="profile-cover" />

          <div className="profile-main">

            <div className="profile-avatar-wrapper">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="profile-avatar"
                />
              ) : (
                <div className="profile-avatar profile-avatar-empty">
                  <UserCircle size={65} />
                </div>
              )}

              <label
                className="profile-camera"
                title="Change profile picture"
              >
                {uploading ? (
                  <LoaderCircle
                    size={17}
                    className="profile-spinner"
                  />
                ) : (
                  <Camera size={17} />
                )}

                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleAvatarUpload}
                  disabled={uploading}
                />
              </label>
            </div>

            <div className="profile-user-info">
              <div>
                <h2>{user.name}</h2>
                <span className="profile-username">
                  @{user.username}
                </span>
              </div>

              <button
                className="profile-edit-btn"
                onClick={() => setEditing(!editing)}
              >
                {editing ? <X size={16} /> : <Edit3 size={16} />}
                {editing ? "Cancel" : "Edit Profile"}
              </button>
            </div>

            <p className="profile-bio">
              {user.bio || "Your story begins here. Add a bio to introduce yourself."}
            </p>

            <div className="profile-joined">
              <CalendarDays size={15} />
              Joined{" "}
              {user.createdAt
                ? new Date(user.createdAt).toLocaleDateString(
                    "en-IN",
                    {
                      month: "long",
                      year: "numeric",
                    }
                  )
                : "—"}
            </div>

          </div>
        </section>

        {editing && (
          <section className="profile-edit-card">
            <h2>Edit Your Profile</h2>

            <form onSubmit={handleSave}>
              <label>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <label>Username</label>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                required
              />

              <label>About You</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Tell the community about yourself..."
                rows={4}
                maxLength={300}
              />

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle
                    size={17}
                    className="profile-spinner"
                  />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </section>
        )}

        <section className="profile-stats">

          <div className="profile-stat">
            <BookOpen size={22} />
            <strong>{publishedBlogs.length}</strong>
            <span>Published Stories</span>
          </div>

          <div className="profile-stat">
            <Eye size={22} />
            <strong>{totalViews}</strong>
            <span>Total Views</span>
          </div>

          <div className="profile-stat">
            <Heart size={22} />
            <strong>{totalLikes}</strong>
            <span>Total Likes</span>
          </div>

        </section>

        <section className="profile-stories">

          <div className="profile-stories-heading">
            <div>
              <span>YOUR CREATIONS</span>
              <h2>Published Stories</h2>
            </div>

            <Link to="/my-blogs">Manage Stories →</Link>
          </div>

          {publishedBlogs.length === 0 ? (
            <div className="profile-empty">
              <BookOpen size={38} />
              <h3>No published stories yet</h3>
              <p>Your published stories will appear here.</p>
              <Link to="/create-blog">Write Your First Story</Link>
            </div>
          ) : (
            <div className="profile-blog-grid">
              {publishedBlogs.map((blog) => (
                <Link
                  to={`/blog/${blog._id}`}
                  className="profile-blog-card"
                  key={blog._id}
                >
                  {blog.coverImage ? (
                    <img
                      src={blog.coverImage}
                      alt={blog.title}
                    />
                  ) : (
                    <div className="profile-blog-placeholder">
                      <BookOpen size={30} />
                    </div>
                  )}

                  <div>
                    <span>{blog.category}</span>
                    <h3>{blog.title}</h3>
                    <p>{blog.excerpt}</p>

                    <small>
                      {blog.views || 0} views ·{" "}
                      {blog.likes?.length || 0} likes
                    </small>
                  </div>
                </Link>
              ))}
            </div>
          )}

        </section>

      </div>
    </main>
  );
}

export default Profile;
import { useEffect, useState } from "react";
import {
  Users, BookOpen, MessageCircle, Heart, Bookmark,
FileText, Trash2, ArrowLeft, LayoutDashboard,
ShieldCheck, AlertCircle, Eye
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboard.css";

function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!user) return;

    if (user.role !== "admin") {
      navigate("/");
      return;
    }

    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");
      const data = response.data;

      setStats(data.stats);
      setRecentUsers(data.recentUsers || []);
      setRecentBlogs(data.recentBlogs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/users");
      setUsers(response.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  };

  const loadBlogs = async () => {
    try {
      setLoading(true);
      const params = filter === "all" ? {} : { status: filter };
      const response = await api.get("/admin/blogs", { params });
      setBlogs(response.data.blogs || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load stories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "users") loadUsers();
    if (activeTab === "stories") loadBlogs();
  }, [activeTab, filter]);

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await api.delete(`/admin/users/${id}`);
      await loadUsers();
      await loadDashboard();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete user.");
    }
  };

  const deleteBlog = async (id) => {
    if (!window.confirm("Are you sure you want to delete this story?")) return;

    try {
      await api.delete(`/admin/blogs/${id}`);
      await loadBlogs();
      await loadDashboard();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete story.");
    }
  };

  if (!user) return null;

  if (user.role !== "admin") return null;

  if (loading && !stats && activeTab === "overview") {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  const cards = [
    { label: "Total Users", value: stats?.totalUsers, icon: Users },
    { label: "Total Stories", value: stats?.totalBlogs, icon: BookOpen },
    { label: "Published", value: stats?.publishedBlogs, icon: FileText },
    { label: "Drafts", value: stats?.draftBlogs, icon: FileText },
    { label: "Comments", value: stats?.totalComments, icon: MessageCircle },
    { label: "Total Likes", value: stats?.totalLikes, icon: Heart },
    { label: "Bookmarks", value: stats?.totalBookmarks, icon: Bookmark },
  ];

  return (
    <div className="admin-page">
      <div className="admin-container">
<button
  type="button"
  className="admin-back"
  onClick={() => navigate(-1)}
>
  <ArrowLeft size={18} />
  Back
</button>
        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">
              <ShieldCheck size={15} /> INKBLOOM ADMIN
            </span>
            <h1>Dashboard</h1>
            <p>Manage your community, stories and platform activity.</p>
          </div>

          
        </header>

        <nav className="admin-tabs">
          <button
            className={activeTab === "overview" ? "active" : ""}
            onClick={() => setActiveTab("overview")}
          >
            <LayoutDashboard size={17} /> Overview
          </button>

          <button
            className={activeTab === "users" ? "active" : ""}
            onClick={() => setActiveTab("users")}
          >
            <Users size={17} /> Users
          </button>

          <button
            className={activeTab === "stories" ? "active" : ""}
            onClick={() => setActiveTab("stories")}
          >
            <BookOpen size={17} /> Stories
          </button>
        </nav>

        {error && (
          <div className="admin-error">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {activeTab === "overview" && (
          <>
            <section className="admin-stats">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className="admin-stat-card" key={card.label}>
                    <div className="admin-stat-icon">
                      <Icon size={21} />
                    </div>
                    <p>{card.label}</p>
                    <h2>{card.value ?? 0}</h2>
                  </div>
                );
              })}
            </section>

            <section className="admin-section">
              <div className="admin-section-heading">
                <h2>Recent Users</h2>
                <button onClick={() => setActiveTab("users")}>
                  View all
                </button>
              </div>

              {recentUsers.length === 0 ? (
                <p className="admin-empty">No users found.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUsers.map((item) => (
                        <tr key={item._id}>
                          <td>{item.name}</td>
                          <td>{item.email}</td>
                          <td>
                            <span className="admin-badge">
                              {item.role}
                            </span>
                          </td>
                          <td>
                            {new Date(item.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="admin-section">
              <div className="admin-section-heading">
                <h2>Recent Stories</h2>
                <button onClick={() => setActiveTab("stories")}>
                  View all
                </button>
              </div>

              {recentBlogs.length === 0 ? (
                <p className="admin-empty">No stories found.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Author</th>
                        <th>Status</th>
                        <th>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBlogs.map((blog) => (
                        <tr key={blog._id}>
                          <td>{blog.title}</td>
                          <td>{blog.author?.name || "Unknown"}</td>
                          <td>
                            <span className="admin-badge">
                              {blog.status}
                            </span>
                          </td>
                          <td>
                            {new Date(blog.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === "users" && (
          <section className="admin-section">
            <div className="admin-section-heading">
              <h2>Manage Users</h2>
              <span>{users.length} users loaded</span>
            </div>

            {loading ? (
              <p className="admin-empty">Loading users...</p>
            ) : users.length === 0 ? (
              <p className="admin-empty">No users found.</p>
            ) : (
              <div className="admin-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((item) => (
                      <tr key={item._id}>
                        <td>{item.name}</td>
                        <td>{item.email}</td>
                        <td>@{item.username}</td>
                        <td>{item.role}</td>
                        <td>
                          {item._id !== user._id &&
                            item.role !== "admin" && (
                              <button
                                className="admin-delete"
                                onClick={() => deleteUser(item._id)}
                                title="Delete user"
                              >
                                <Trash2 size={17} />
                              </button>
                            )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === "stories" && (
          <section className="admin-section">
            <div className="admin-section-heading">
              <h2>Manage Stories</h2>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="admin-filter"
              >
                <option value="all">All Stories</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            </div>

            {loading ? (
              <p className="admin-empty">Loading stories...</p>
            ) : blogs.length === 0 ? (
              <p className="admin-empty">No stories found.</p>
            ) : (
              <div className="admin-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Views</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blogs.map((blog) => (
                      <tr key={blog._id}>
                        <td>{blog.title}</td>
                        <td>{blog.author?.name || "Unknown"}</td>
                        <td>{blog.category}</td>
                        <td>{blog.status}</td>
                        <td>{blog.views || 0}</td>
                        <td className="admin-actions">
                          <button
                            onClick={() => navigate(`/blog/${blog._id}`)}
                            title="View story"
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            className="admin-delete"
                            onClick={() => deleteBlog(blog._id)}
                            title="Delete story"
                          >
                            <Trash2 size={17} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, LoaderCircle, Save } from "lucide-react";
import API from "../services/api";

function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "",
    tags: "",
    coverImage: "",
    status: "published",
  });

  useEffect(() => {
    fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/blogs/${id}`);
      const blog = response.data.blog || response.data;

      setForm({
        title: blog.title || "",
        excerpt: blog.excerpt || "",
        content: blog.content || "",
        category: blog.category || "",
        tags: Array.isArray(blog.tags)
          ? blog.tags.join(", ")
          : "",
        coverImage: blog.coverImage || "",
        status: blog.status || "published",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load this story."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const response = await API.post(
        "/uploads/cover",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const imageUrl =
        response.data.image?.url ||
        response.data.url ||
        response.data.imageUrl;

      if (!imageUrl) {
        throw new Error("Image URL was not returned.");
      }

      setForm((previous) => ({
        ...previous,
        coverImage: imageUrl,
      }));
    } catch (err) {
      alert(
        err.response?.data?.message ||
        err.message ||
        "Image upload failed."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.content.trim() || !form.category) {
      setError("Title, category and content are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        content: form.content,
        category: form.category,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        coverImage: form.coverImage,
        status: form.status,
      };

      const response = await API.put(`/blogs/${id}`, payload);

      const updatedBlog =
        response.data.blog || response.data;

      navigate(`/blog/${updatedBlog._id || id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update your story."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="editblog-loading">
        <LoaderCircle className="editblog-spinner" size={32} />
        <p>Loading your story...</p>
      </div>
    );
  }

  if (error && !form.title) {
    return (
      <div className="editblog-loading">
        <h2>Unable to open story</h2>
        <p>{error}</p>
        <button onClick={() => navigate("/my-blogs")}>
          Back to My Stories
        </button>
      </div>
    );
  }

  return (
    <main className="editblog-page">
      <div className="editblog-container">
        <button
          type="button"
          className="editblog-back"
          onClick={() => navigate("/my-blogs")}
        >
          <ArrowLeft size={17} />
          Back to My Stories
        </button>

        <div className="editblog-heading">
          <span>YOUR WRITING SPACE</span>
          <h1>Edit Your Story</h1>
          <p>Refine your words and keep your story growing.</p>
        </div>

        {error && <div className="editblog-error">{error}</div>}

        <form onSubmit={handleSubmit} className="editblog-form">
          <label>Story Title *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Give your story a title"
            maxLength={150}
            required
          />

          <label>Short Description</label>
          <textarea
            name="excerpt"
            value={form.excerpt}
            onChange={handleChange}
            placeholder="Write a short introduction..."
            rows={3}
            maxLength={300}
          />

          <label>Category *</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select category</option>
            {[
              "Personal",
              "Technology",
              "Lifestyle",
              "Education",
              "Business",
              "Health",
              "Travel",
              "Creativity",
              "Other",
            ].map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <label>Tags</label>
          <input
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="Writing, Inspiration, Ideas"
          />

          <label>Cover Image</label>

          {form.coverImage && (
            <img
              className="editblog-preview"
              src={form.coverImage}
              alt="Story cover"
            />
          )}

          <label className="editblog-upload">
            <ImagePlus size={19} />
            {uploading ? "Uploading..." : "Change Cover Image"}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              hidden
            />
          </label>

          <label>Story Content *</label>
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            placeholder="Write your story..."
            rows={16}
            required
          />

          <label>Publication Status</label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <div className="editblog-actions">
            <button
              type="button"
              className="editblog-cancel"
              onClick={() => navigate("/my-blogs")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="editblog-save"
              disabled={saving || uploading}
            >
              {saving ? (
                <LoaderCircle className="editblog-spinner" size={17} />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Updating..." : "Update Story"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default EditBlog;

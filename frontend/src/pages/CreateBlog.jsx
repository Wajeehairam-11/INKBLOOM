import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  X,
  Send,
  Save,
  LoaderCircle,
} from "lucide-react";
import API from "../services/api";

function CreateBlog() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "",
    tags: "",
    status: "published",
  });

  const [coverImage, setCoverImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5MB.");
      return;
    }

    setError("");
    setCoverImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setCoverImage(null);
    setPreview("");
  };

  const handleSubmit = async (status) => {
    if (!form.title.trim() || !form.content.trim() || !form.category.trim()) {
      setError("Title, content and category are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      let imageUrl = "";

      if (coverImage) {
        setUploading(true);

        const imageData = new FormData();
        imageData.append("image", coverImage);

        const uploadResponse = await API.post(
          "/uploads/cover",
          imageData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );

        console.log(
  "CLOUDINARY RESPONSE:",
  JSON.stringify(uploadResponse.data, null, 2)
);

        imageUrl =
  uploadResponse.data.image?.url ||
  uploadResponse.data.url ||
  uploadResponse.data.imageUrl ||
  uploadResponse.data.data?.url ||
  uploadResponse.data.coverImage ||
  "";

        if (!imageUrl) {
          throw new Error("Image upload succeeded but no image URL was returned.");
        }

        setUploading(false);
      }

      const blogData = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        category: form.category.trim(),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        coverImage: imageUrl,
        status,
      };

      const response = await API.post("/blogs", blogData);

      const blog = response.data.blog || response.data;

      if (status === "published" && blog._id) {
        navigate(`/blog/${blog._id}`);
      } else {
        navigate("/my-blogs");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save your story."
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  return (
    <main className="create-blog-page">
      <div className="create-blog-container">
        <Link to="/" className="create-back">
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <div className="create-heading">
          <span>YOUR WORDS MATTER</span>
          <h1>Create Your Story</h1>
          <p>Every great story begins with a single word.</p>
        </div>

        {error && <div className="create-error">{error}</div>}

        <div className="create-form">
          <div className="form-group">
            <label>Story Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Give your story a meaningful title..."
              maxLength={180}
            />
          </div>

          <div className="form-group">
            <label>Short Description</label>
            <textarea
              name="excerpt"
              value={form.excerpt}
              onChange={handleChange}
              placeholder="Tell readers what your story is about..."
              rows="3"
              maxLength={300}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Enter a category"
                maxLength={60}
              />
            </div>

            <div className="form-group">
              <label>Tags</label>
              <input
                type="text"
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="technology, life, ideas"
              />
              <small>Separate tags with commas.</small>
            </div>
          </div>

          <div className="form-group">
            <label>Cover Image</label>

            {!preview ? (
              <label className="cover-upload">
                <ImagePlus size={30} />
                <strong>Upload your cover image</strong>
                <span>JPG, PNG or WEBP · Maximum 5MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  hidden
                />
              </label>
            ) : (
              <div className="cover-preview">
                <img src={preview} alt="Cover preview" />
                <button type="button" onClick={removeImage}>
                  <X size={17} />
                </button>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Your Story *</label>
            <textarea
              className="story-editor"
              name="content"
              value={form.content}
              onChange={handleChange}
              placeholder="Start writing your story here..."
              rows="16"
            />
            <small>{form.content.trim().length} characters</small>
          </div>

          <div className="create-actions">
            <button
              type="button"
              className="draft-btn"
              disabled={saving}
              onClick={() => handleSubmit("draft")}
            >
              <Save size={17} />
              Save Draft
            </button>

            <button
              type="button"
              className="publish-btn"
              disabled={saving}
              onClick={() => handleSubmit("published")}
            >
              {saving ? (
                <LoaderCircle className="create-spinner" size={17} />
              ) : (
                <Send size={17} />
              )}
              {uploading ? "Uploading..." : saving ? "Saving..." : "Publish Story"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default CreateBlog;
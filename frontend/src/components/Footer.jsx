import { useState } from "react";
import { MessageCircle, X, Send, Bug, Lightbulb, HelpCircle } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Footer.css";

function Footer() {
  const { user } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "General Query",
    name: user?.name || "",
    email: user?.email || "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    message: "",
    type: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setFeedback({ message: "", type: "" });

      await api.post("/feedback", form);

      setFeedback({
        message: "Thank you! Your message has been submitted successfully.",
        type: "success",
      });

      setForm({
        type: "General Query",
        name: user?.name || "",
        email: user?.email || "",
        subject: "",
        message: "",
      });
    } catch (error) {
      setFeedback({
        message:
          error.response?.data?.message ||
          "Unable to send your message. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a href="/" className="logo">
              ink<span>bloom.</span>
            </a>
            <p>Write. Share. Inspire.</p>
            <span className="footer-tagline">
              Every story deserves a place.
            </span>
          </div>

          <div className="footer-links">
            <h4>Explore</h4>
            <a href="/">Home</a>
            <a href="/#discover">Discover</a>
            <a href="/register">Write with us</a>
          </div>

          <div className="footer-support">
            <h4>We're Listening</h4>
            <p>Have a question, suggestion or found a bug?</p>

            <button
              className="footer-feedback-btn"
              onClick={() => {
                setFeedback({ message: "", type: "" });
                setShowForm(true);
              }}
            >
              <MessageCircle size={17} />
              Contact & Feedback
            </button>

            <span>We'd love to hear from you.</span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 INKBLOOM. All rights reserved.</p>
          <p>Made for the love of stories.</p>
        </div>
      </footer>

      {showForm && (
        <div
          className="feedback-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="feedback-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="feedback-close"
              onClick={() => setShowForm(false)}
              aria-label="Close feedback form"
            >
              <X size={21} />
            </button>

            <span className="feedback-eyebrow">WE'RE LISTENING</span>
            <h2>Let's talk.</h2>
            <p className="feedback-description">
              Questions, ideas or something not working? Tell us about it.
            </p>

            <form onSubmit={handleSubmit}>
              <label>What would you like to share?</label>

              <div className="feedback-types">
                {[
                  { label: "General Query", icon: HelpCircle },
                  { label: "Feedback", icon: Lightbulb },
                  { label: "Bug Report", icon: Bug },
                ].map(({ label, icon: Icon }) => (
                  <button
                    type="button"
                    key={label}
                    className={
                      form.type === label ? "selected" : ""
                    }
                    onClick={() =>
                      setForm({ ...form, type: label })
                    }
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>

              <div className="feedback-fields">
                <div>
                  <label htmlFor="feedback-name">Your Name</label>
                  <input
                    id="feedback-name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                    maxLength={80}
                  />
                </div>

                <div>
                  <label htmlFor="feedback-email">Email Address</label>
                  <input
                    id="feedback-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    maxLength={254}
                  />
                </div>
              </div>

              <label htmlFor="feedback-subject">Subject</label>
              <input
                id="feedback-subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="What's it about?"
                required
                maxLength={150}
              />

              <label htmlFor="feedback-message">Your Message</label>
              <textarea
                id="feedback-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows={5}
                required
                maxLength={3000}
              />

              {feedback.message && (
                <p className={`feedback-status ${feedback.type}`}>
                  {feedback.message}
                </p>
              )}

              <button
                type="submit"
                className="feedback-submit"
                disabled={loading}
              >
                <Send size={17} />
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>

            <p className="feedback-email-note">
              Your message will reach the INKBLOOM support team.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Footer;
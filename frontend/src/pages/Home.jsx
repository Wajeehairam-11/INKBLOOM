import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  PenLine,
  TrendingUp,
  Sparkles,
  LoaderCircle,
  BookOpen,
  X,
} from "lucide-react";

import Navbar from "../components/Navbar";
import BlogCard from "../components/BlogCard";
import Footer from "../components/Footer";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  const { isAuthenticated } = useAuth();

  const searchQuery = searchParams.get("search") || "";

  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  // FETCH LATEST BLOGS
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/blogs", {
        params: {
          page: 1,
          limit: 12,
          sort: "latest",
        },
      });

      setBlogs(response.data.blogs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load stories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // SEARCH BLOGS FROM DATABASE
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearchError("");
      setSearching(false);
      return;
    }

    let cancelled = false;

    const searchBlogs = async () => {
      try {
        setSearching(true);
        setSearchError("");
        setSearchResults([]);

        const response = await API.get("/blogs", {
          params: {
            search: searchQuery.trim(),
            page: 1,
            limit: 20,
          },
        });

        if (!cancelled) {
          setSearchResults(response.data.blogs || []);
        }
      } catch (err) {
        if (!cancelled) {
          setSearchError(
            err.response?.data?.message ||
              "Unable to search stories. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    };

    searchBlogs();

    return () => {
      cancelled = true;
    };
  }, [searchQuery]);

  // INITIAL BLOGS
  useEffect(() => {
    fetchBlogs();
  }, []);

  const clearSearch = () => {
    setSearchParams({});
  };

  const categories = [
    ...new Set(blogs.map((blog) => blog.category).filter(Boolean)),
  ];

  const featuredBlog = blogs[0];

  const displayedBlogs = searchQuery.trim()
    ? searchResults
    : blogs;

  return (
    <>
      <Navbar />

      <main>
        {/* HERO */}

        <section className="hero">
          <div className="hero-content">
            <span className="hero-label">
              <Sparkles size={15} /> A HOME FOR EVERY STORY
            </span>

            <h1>
              Every mind has a story.
              <span> Every story deserves to bloom.</span>
            </h1>

            <p>
              Discover fresh perspectives, share your ideas,
              and connect with a world of inspiring writers.
            </p>

            <div className="hero-buttons">
              <a href="#discover" className="primary-btn">
                Explore Stories <ArrowRight size={18} />
              </a>

              <Link
                to={isAuthenticated ? "/create-blog" : "/login"}
                className="secondary-btn"
              >
                Start Writing <PenLine size={17} />
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <strong>{blogs.length}</strong>
                <small>Stories loaded</small>
              </div>

              <div>
                <strong>{categories.length}</strong>
                <small>Categories</small>
              </div>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1000"
              alt="Writing inspiration"
            />

            <div className="floating-card">
              <span>✦ INKBLOOM</span>
              <strong>
                Words have the power to change worlds.
              </strong>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}

        <section className="categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE YOUR INTERESTS</span>
              <h2>Find your inspiration.</h2>
            </div>

            <ArrowUpRight size={24} />
          </div>

          {categories.length > 0 ? (
            <div className="category-list">
              {categories.map((category) => (
                <a
                  key={category}
                  href="#discover"
                  className="category-pill"
                >
                  {category}
                </a>
              ))}
            </div>
          ) : (
            <p className="empty-message">
              Categories will appear when stories are published.
            </p>
          )}
        </section>

        {/* FEATURED STORY */}

        {!searchQuery && featuredBlog && (
          <section className="featured-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  LATEST FROM OUR COMMUNITY
                </span>
                <h2>Featured story.</h2>
              </div>
            </div>

            <div className="featured-card">
              {featuredBlog.coverImage ? (
                <img
                  src={featuredBlog.coverImage}
                  alt={featuredBlog.title}
                />
              ) : (
                <div className="featured-placeholder">
                  <BookOpen size={55} />
                </div>
              )}

              <div className="featured-overlay">
                <span>{featuredBlog.category}</span>

                <h2>{featuredBlog.title}</h2>

                <p>{featuredBlog.excerpt}</p>

                <Link to={`/blog/${featuredBlog._id}`}>
                  Read the story <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* LATEST STORIES */}

<section className="blogs-section" id="discover">
  <div className="section-heading">
    <div>
      <span className="eyebrow">THE WORLD OF IDEAS</span>

      <h2>Stories worth reading.</h2>

      <p>
        Fresh thoughts and perspectives from our community.
      </p>
    </div>

    <Link to="/register" className="view-all">
      Write a story <ArrowUpRight size={17} />
    </Link>
  </div>

  {loading ? (
    <div className="loading-state">
      <LoaderCircle className="loader" size={30} />
      <p>Discovering stories...</p>
    </div>
  ) : error ? (
    <div className="empty-state">
      <p>{error}</p>

      <button onClick={fetchBlogs} className="primary-btn">
        Try Again
      </button>
    </div>
  ) : displayedBlogs.length > 0 ? (
    <div className="blog-grid">
      {displayedBlogs.map((blog) => (
        <BlogCard key={blog._id} blog={blog} />
      ))}
    </div>
  ) : (
    <div className="empty-state">
      <BookOpen size={42} />

      <h3>No stories published yet.</h3>

      <p>
        Be the first writer to share a story with the INKBLOOM community.
      </p>

      <Link to="/register" className="primary-btn">
        Start Writing <ArrowRight size={17} />
      </Link>
    </div>
  )}
</section>

        {/* WRITER CTA */}

        <section className="writer-cta">
          <div>
            <span>
              <TrendingUp size={16} /> YOUR VOICE MATTERS
            </span>

            <h2>Your next story could inspire someone.</h2>

            <p>
              Join our community of writers and share your perspective.
            </p>
          </div>

          <Link to="/register">
            Start Your Journey <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;
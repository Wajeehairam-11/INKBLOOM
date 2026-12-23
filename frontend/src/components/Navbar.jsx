import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
  Search,
  PenLine,
  Menu,
  X,
  UserCircle,
  LogOut,
  LayoutDashboard,
  BookOpen,
  Bookmark,
  LoaderCircle,
  ArrowUpRight,
  Download,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [showResults, setShowResults] = useState(false);

  // PWA INSTALL STATES
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

// INKBLOOM ACTIVITY TRACKING
const trackActivity = async (event, page) => {
  try {
    const token = localStorage.getItem("inkbloom_token");

    await API.post(
      "/activity",
      {
        event,
        page,
      },
      {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      }
    );

    return true; // Successfully tracked
  } catch (error) {
    console.error("Activity tracking failed:", error);
    return false; // Tracking failed
  }
};

  // PWA INSTALL DETECTION
  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    setIsInstalled(isStandalone);

    const handleBeforeInstallPrompt = (event) => {
  event.preventDefault();

  window.__inkbloomDeferredPrompt = event;

  setDeferredPrompt(event);

  window.dispatchEvent(
    new Event("inkbloom-install-available")
  );
};

   const handleAppInstalled = () => {
  setIsInstalled(true);
  setDeferredPrompt(null);

  window.__inkbloomDeferredPrompt = null;

  trackActivity("app_install", window.location.pathname);
};

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt
    );

    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );

      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);



  // INSTALL APP
  const handleInstallApp = async () => {
    if (isInstalled) return;

    if (deferredPrompt) {
      deferredPrompt.prompt();

      const choiceResult = await deferredPrompt.userChoice;

      // Actual installation will be detected by appinstalled event.
// Do not mark as installed just because the user accepted the prompt.

      setDeferredPrompt(null);
      setMenuOpen(false);
      return;
    }

    // IOS INSTALL INSTRUCTIONS
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" &&
        navigator.maxTouchPoints > 1);

    if (isIOS) {
      alert(
        'To install INKBLOOM:\n\n1. Open this website in Safari.\n2. Tap the Share button.\n3. Select "Add to Home Screen".\n4. Tap Add.'
      );
    } else {
      alert(
        'To install INKBLOOM, open your browser menu and select "Install app" or "Add to Home Screen".'
      );
    }

    setMenuOpen(false);
  };

  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

// TRACK WEBSITE VISIT ONCE PER SESSION
useEffect(() => {
  const trackingKey = "inkbloom_visit_tracked";

  if (sessionStorage.getItem(trackingKey)) return;

  // Set immediately to prevent duplicate requests
  sessionStorage.setItem(trackingKey, "true");

  const sendVisit = async () => {
    const success = await trackActivity(
      "page_view",
      location.pathname
    );

    // Allow retry if request fails
    if (!success) {
      sessionStorage.removeItem(trackingKey);
    }
  };

  sendVisit();
}, []);

  // CLEAR PREVIOUS SEARCH TIMER
  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  // SEARCH API
  const performSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setSearchError("");
      setSearching(false);
      return;
    }

    try {
      setSearching(true);
      setSearchError("");

      const response = await API.get("/blogs", {
        params: {
          search: query.trim(),
          page: 1,
          limit: 8,
        },
      });

      setSearchResults(response.data.blogs || []);
    } catch (err) {
      setSearchResults([]);
      setSearchError(
        err.response?.data?.message || "Unable to search stories."
      );
    } finally {
      setSearching(false);
    }
  };

  // SEARCH WHILE TYPING
  const handleSearchChange = (e) => {
    const value = e.target.value;

    setSearchQuery(value);
    setShowResults(true);
    setSearchError("");

    clearTimeout(debounceRef.current);

    if (!value.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      performSearch(value);
    }, 400);
  };

  // SEARCH BUTTON / ENTER
  const handleSearch = async (e) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    clearTimeout(debounceRef.current);

    setShowResults(true);
    await performSearch(query);
  };

  // OPEN BLOG
  const openBlog = (blogId) => {
    setShowResults(false);
    setMobileSearchOpen(false);
    setSearchQuery("");
    navigate(`/blog/${blogId}`);
  };

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  const clearSearch = () => {
    clearTimeout(debounceRef.current);
    setSearchQuery("");
    setSearchResults([]);
    setSearchError("");
    setShowResults(false);
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        ink<span>bloom.</span>
      </Link>

      <div className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
        <Link to="/" onClick={() => setMenuOpen(false)}>
          Home
        </Link>

        <a href="/#discover" onClick={() => setMenuOpen(false)}>
          Discover
        </a>

        <a href="/#categories" onClick={() => setMenuOpen(false)}>
          Categories
        </a>

        {/* MOBILE INSTALL BUTTON */}
         {!isInstalled && (
          <button
            type="button"
            className="install-app-btn mobile-install-btn"
            onClick={handleInstallApp}
          >
            <Download size={17} />
            Install App
          </button>
         )}

{/* MOBILE LOGOUT BUTTON */}
{isAuthenticated && (
  <button
    type="button"
    className="mobile-logout-btn"
    onClick={handleLogout}
  >
    <LogOut size={17} />
    Logout
  </button>
)}

         </div>

         <div className="nav-actions">
          {/* SEARCH */}
         <div
          className={`navbar-search-wrapper ${
            mobileSearchOpen ? "navbar-search-wrapper-open" : ""
          }`}
          ref={searchRef}
         >
          <form
            className={`navbar-search ${
              mobileSearchOpen ? "navbar-search-open" : ""
            }`}
            onSubmit={handleSearch}
          >
            <button
              type="button"
              className="navbar-search-toggle"
              aria-label="Open search"
              onClick={() => {
                setMobileSearchOpen(!mobileSearchOpen);
                setShowResults(false);
              }}
            >
              {mobileSearchOpen ? <X size={19} /> : <Search size={19} />}
            </button>

            <input
              type="search"
              placeholder="Search stories..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => {
                if (searchQuery.trim()) setShowResults(true);
              }}
            />

            {searchQuery && (
              <button
                type="button"
                className="navbar-search-clear"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}

            <button type="submit" className="navbar-search-submit">
              Search
            </button>
          </form>

          {/* SEARCH RESULTS DROPDOWN */}
          {showResults && searchQuery.trim() && (
            <div className="navbar-search-dropdown">
              <div className="search-dropdown-heading">
                <span>SEARCH RESULTS</span>
                <span>{searchResults.length} stories</span>
              </div>

              {searching ? (
                <div className="search-dropdown-message">
                  <LoaderCircle size={20} className="loader" />
                  <span>Searching stories...</span>
                </div>
              ) : searchError ? (
                <div className="search-dropdown-message search-dropdown-error">
                  {searchError}
                </div>
              ) : searchResults.length > 0 ? (
                <div className="search-dropdown-list">
                  {searchResults.map((blog) => (
                    <button
                      type="button"
                      className="search-result-item"
                      key={blog._id}
                      onClick={() => openBlog(blog._id)}
                    >
                      {blog.coverImage ? (
                        <img
                          src={blog.coverImage}
                          alt=""
                          className="search-result-image"
                        />
                      ) : (
                        <div className="search-result-placeholder">
                          <BookOpen size={21} />
                        </div>
                      )}

                      <div className="search-result-info">
                        <strong>{blog.title}</strong>

                        <span>
                          {blog.category || "Story"}
                          {blog.author?.name
                            ? ` · ${blog.author.name}`
                            : ""}
                        </span>
                      </div>

                      <ArrowUpRight size={17} />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="search-dropdown-message">
                  <BookOpen size={23} />
                  <div>
                    <strong>No stories found</strong>
                    <p>Try another title, topic or keyword.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* DESKTOP INSTALL BUTTON */}
        {!isInstalled && (
          <button
            type="button"
            className="install-app-btn desktop-install-btn"
            onClick={handleInstallApp}
          >
            <Download size={16} />
            <span>Install App</span>
          </button>
        )}

        {isAuthenticated ? (
          <>
            <Link to="/create-blog" className="write-nav-btn">
              <PenLine size={16} />
              Write Story
            </Link>

            <Link
              to="/my-blogs"
              className="profile-nav"
              onClick={() => setMenuOpen(false)}
            >
              <BookOpen size={18} />
              <span>My Stories</span>
            </Link>

            <Link
              to="/bookmarks"
              className="profile-nav"
              onClick={() => setMenuOpen(false)}
            >
              <Bookmark size={18} />
              <span>Bookmarks</span>
            </Link>

            <Link to="/profile" className="profile-nav">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                <UserCircle size={23} />
              )}

              <span>
                {user?.name?.split(" ")[0] || "Profile"}
              </span>
            </Link>

            {user?.role === "admin" && (
              <Link to="/admin" className="admin-nav-btn">
                <LayoutDashboard size={16} />
                Admin
              </Link>
            )}

            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-btn">
              Sign In
            </Link>

            <Link to="/register" className="start-btn">
              Get Started
            </Link>
          </>
        )}
      </div>

      <button
        className="mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
    </nav>
  );
}

export default Navbar;
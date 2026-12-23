import { useEffect, useState } from "react";
import { Download, X, Smartphone } from "lucide-react";

function InstallAppPrompt() {
  const [showPopup, setShowPopup] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(
    window.__inkbloomDeferredPrompt || null
  );
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const isInstalled =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isInstalled) return;

    const timer = setTimeout(() => {
      if (!sessionStorage.getItem("inkbloom-install-dismissed")) {
        setShowPopup(true);
      }
    }, 900);

    const handlePromptAvailable = () => {
      setDeferredPrompt(window.__inkbloomDeferredPrompt || null);
    };

    window.addEventListener(
      "inkbloom-install-available",
      handlePromptAvailable
    );

    return () => {
      clearTimeout(timer);
      window.removeEventListener(
        "inkbloom-install-available",
        handlePromptAvailable
      );
    };
  }, []);

  const closePopup = () => {
    setShowPopup(false);
    sessionStorage.setItem("inkbloom-install-dismissed", "true");
  };

  const handleInstall = async () => {
    const promptEvent =
      deferredPrompt || window.__inkbloomDeferredPrompt;

    if (promptEvent) {
      await promptEvent.prompt();

      const result = await promptEvent.userChoice;

      if (result.outcome === "accepted") {
        setShowPopup(false);
      }

      window.__inkbloomDeferredPrompt = null;
      setDeferredPrompt(null);
      return;
    }

    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" &&
        navigator.maxTouchPoints > 1);

    if (isIOS) {
      setShowInstructions(true);
    } else {
      setShowInstructions(true);
    }
  };

  if (!showPopup) return null;

  return (
    <div className="install-popup-overlay">
      <div className="install-popup">
        <button
          className="install-popup-close"
          onClick={closePopup}
          aria-label="Close install popup"
        >
          <X size={19} />
        </button>

        <div className="install-popup-icon">
          <Smartphone size={32} />
        </div>

        <span className="install-popup-eyebrow">
          YOUR STORIES, EVERYWHERE
        </span>

        <h2>Take INKBLOOM with you.</h2>

        <p>
          Install INKBLOOM on your device for a beautiful,
          app-like reading and writing experience.
        </p>

        {showInstructions ? (
          <div className="install-instructions">
            <strong>Install INKBLOOM</strong>
            <p>
              {/iPad|iPhone|iPod/.test(navigator.userAgent)
                ? 'Open the Share menu in Safari and select "Add to Home Screen".'
                : 'Your browser has not made the direct install option available yet. Open the browser menu and look for "Install app" or "Add to Home Screen".'}
            </p>
          </div>
        ) : (
          <button
            className="install-popup-button"
            onClick={handleInstall}
          >
            <Download size={18} />
            Install Now
          </button>
        )}

        <button
          className="install-popup-later"
          onClick={closePopup}
        >
          Maybe Later
        </button>
      </div>
    </div>
  );
}

export default InstallAppPrompt;
"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getConsentState,
  initConsentedPixels,
  saveConsentState,
  type ConsentAction,
} from "@/lib/consent-tracker";
import "./CookieConsent.css";

const isSplashCurrentlyActive = () => {
  if (typeof document === "undefined") return false;
  try {
    if (sessionStorage.getItem("epic_splash_seen") === "1") return false;
  } catch {
    // Ignore storage errors
  }
  return (
    document.documentElement.getAttribute("data-splash-active") === "true" ||
    document.body.classList.contains("splash-active")
  );
};

export default function CookieConsent() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [preferences, setPreferences] = useState(true);
  const [marketing, setMarketing] = useState(true);

  const setBannerFlags = useCallback((active: boolean, lockScroll = active) => {
    if (typeof document === "undefined") return;
    if (active) {
      document.documentElement.setAttribute("data-cookie-active", "true");
    } else {
      document.documentElement.removeAttribute("data-cookie-active");
    }

    if (lockScroll) {
      document.documentElement.setAttribute("data-cookie-scroll-lock", "true");
    } else {
      document.documentElement.removeAttribute("data-cookie-scroll-lock");
    }
  }, []);

  const revealBanner = useCallback(() => {
    setBannerFlags(true, true);
    setMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });
  }, [setBannerFlags]);

  const openFromSettings = useCallback(() => {
    const saved = getConsentState();
    if (saved) {
      setAnalytics(saved.analytics);
      setPreferences(saved.preferences);
      setMarketing(saved.marketing);
    }
    setShowPrefs(true);
    revealBanner();
  }, [revealBanner]);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) {
      setBannerFlags(false, false);
      return;
    }

    const handleOpenEvent = () => openFromSettings();
    window.addEventListener("epic:open-cookie-settings", handleOpenEvent);

    let openTimer: ReturnType<typeof setTimeout> | null = null;
    const savedConsent = getConsentState();

    // Initialize consented pixels immediately if already consented in this browser
    if (savedConsent) {
      initConsentedPixels(savedConsent);
    }

    const scheduleRevealAfterHomeVisible = () => {
      if (openTimer) clearTimeout(openTimer);
      openTimer = setTimeout(() => {
        revealBanner();
      }, 420);
    };

    const handleSplashClosed = () => {
      if (!savedConsent) {
        scheduleRevealAfterHomeVisible();
      }
    };

    if (!savedConsent) {
      if (isSplashCurrentlyActive()) {
        window.addEventListener("splash:closed", handleSplashClosed, { once: true });
      } else {
        scheduleRevealAfterHomeVisible();
      }
    } else {
      setBannerFlags(false, false);
    }

    return () => {
      window.removeEventListener("epic:open-cookie-settings", handleOpenEvent);
      window.removeEventListener("splash:closed", handleSplashClosed);
      setBannerFlags(false, false);
      if (openTimer) clearTimeout(openTimer);
    };
  }, [pathname, openFromSettings, revealBanner, setBannerFlags]);

  // Unified save & close handler wired to Accept All, Reject Non-Essential, and Save Selection
  const saveAndClose = (
    prefs: { analytics: boolean; preferences: boolean; marketing: boolean },
    action: ConsentAction
  ) => {
    // Unlock page scrolling immediately while card slides down
    setBannerFlags(true, false);
    setVisible(false);

    // Persist consent cookie/localStorage, gate/init pixels, and log audit record to POST /api/consent
    void saveConsentState(prefs, action);

    setTimeout(() => {
      setMounted(false);
      setShowPrefs(false);
      setBannerFlags(false, false);
      window.dispatchEvent(new CustomEvent("epic:cookie-closed"));
    }, 420);
  };

  if (!mounted || pathname?.startsWith("/admin")) return null;

  return (
    <div
      className={`epic-cookie-backdrop ${visible ? "is-visible" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Cookie consent"
    >
      <div className={`epic-cookie-card ${visible ? "is-visible" : ""} ${showPrefs ? "is-expanded" : ""}`}>
        <div className="epic-cookie-inner">
          {!showPrefs ? (
            <div className="epic-cookie-banner">
              <div className="epic-cookie-top-row">
                {/* Custom Bitten Cookie SVG Icon */}
                <div className="epic-cookie-icon-wrap" aria-hidden="true">
                  <svg viewBox="0 0 48 48" width="38" height="38" fill="none">
                    <path
                      d="M24 4C12.954 4 4 12.954 4 24s8.954 20 20 20 20-8.954 20-20c0-1.08-.086-2.14-.251-3.173a5.5 5.5 0 0 1-5.94-4.703 5.5 5.5 0 0 1-4.888-5.134A5.5 5.5 0 0 1 28.05 4.41 20.14 20.14 0 0 0 24 4Z"
                      fill="#E5A24C"
                    />
                    <path
                      d="M24 4C12.954 4 4 12.954 4 24c0 9.65 6.835 17.705 15.944 19.588C13.195 40.38 9 32.847 9 24 9 13.797 16.597 5.367 26.447 4.149A20.2 20.2 0 0 0 24 4Z"
                      fill="#F0B563"
                    />
                    <circle cx="17" cy="17" r="2.6" fill="#4A2C12" />
                    <circle cx="29" cy="19" r="2.2" fill="#4A2C12" />
                    <circle cx="15" cy="28" r="2.2" fill="#4A2C12" />
                    <circle cx="25" cy="31" r="2.8" fill="#4A2C12" />
                    <circle cx="34" cy="28" r="2" fill="#4A2C12" />
                    <circle cx="22" cy="23" r="1.7" fill="#4A2C12" />
                  </svg>
                </div>

                <div className="epic-cookie-copy">
                  <div className="epic-cookie-title-row">
                    <h3 className="epic-cookie-title">Cookies &amp; Privacy</h3>
                  </div>
                  <p className="epic-cookie-desc">
                    We use essential and analytics cookies to ensure you get the smoothest experience on{" "}
                    <strong>EPIC STUDIO</strong>. Manage your preferences anytime via{" "}
                    <Link href="/privacy" className="epic-cookie-link">
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <div className="epic-cookie-actions">
                <button
                  type="button"
                  className="epic-cookie-prefs-link"
                  onClick={() => setShowPrefs(true)}
                >
                  Cookie Preferences
                </button>
                {/* Hook: Reject Non-Essential button */}
                <button
                  type="button"
                  className="epic-cookie-btn epic-cookie-btn-secondary"
                  onClick={() =>
                    saveAndClose(
                      { analytics: false, preferences: false, marketing: false },
                      "reject_non_essential"
                    )
                  }
                >
                  Reject All
                </button>
                {/* Hook: Accept All button */}
                <button
                  type="button"
                  className="epic-cookie-btn epic-cookie-btn-primary"
                  onClick={() =>
                    saveAndClose(
                      { analytics: true, preferences: true, marketing: true },
                      "accept_all"
                    )
                  }
                >
                  Accept All
                </button>
              </div>
            </div>
          ) : (
            <div className="epic-cookie-prefs">
              <div className="epic-cookie-prefs-head">
                <div>
                  <span className="epic-cookie-prefs-kicker">PRIVACY CONTROL</span>
                  <h3 className="epic-cookie-title">Manage Cookie Preferences</h3>
                </div>
              </div>

              <div className="epic-cookie-categories">
                {/* Necessary */}
                <div className="epic-cookie-cat-row">
                  <div className="epic-cookie-cat-info">
                    <span className="epic-cookie-cat-name">Necessary Cookies</span>
                    <span className="epic-cookie-cat-desc">
                      Required for core security, session routing, and basic site functionality.
                    </span>
                  </div>
                  <span className="epic-cookie-always-on">Always On</span>
                </div>

                {/* Analytics */}
                <label className="epic-cookie-cat-row">
                  <div className="epic-cookie-cat-info">
                    <span className="epic-cookie-cat-name">Analytics &amp; Performance</span>
                    <span className="epic-cookie-cat-desc">
                      Helps us measure page speed and improve interactive performance anonymously.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    className="epic-cookie-toggle-input"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                  />
                  <span className="epic-cookie-toggle-ui" aria-hidden="true" />
                </label>

                {/* Preferences */}
                <label className="epic-cookie-cat-row">
                  <div className="epic-cookie-cat-info">
                    <span className="epic-cookie-cat-name">Preferences</span>
                    <span className="epic-cookie-cat-desc">
                      Remembers UI choices such as your selected pricing scope and region.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    className="epic-cookie-toggle-input"
                    checked={preferences}
                    onChange={(e) => setPreferences(e.target.checked)}
                  />
                  <span className="epic-cookie-toggle-ui" aria-hidden="true" />
                </label>

                {/* Marketing */}
                <label className="epic-cookie-cat-row">
                  <div className="epic-cookie-cat-info">
                    <span className="epic-cookie-cat-name">Marketing</span>
                    <span className="epic-cookie-cat-desc">
                      Used to measure campaign relevance across external partners.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    className="epic-cookie-toggle-input"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                  />
                  <span className="epic-cookie-toggle-ui" aria-hidden="true" />
                </label>
              </div>

              <div className="epic-cookie-prefs-actions">
                <button
                  type="button"
                  className="epic-cookie-prefs-link"
                  onClick={() => setShowPrefs(false)}
                >
                  ← Back
                </button>

                <div className="epic-cookie-btn-group">
                  {/* Hook: Save Preferences button (saves altered selection & returns to first banner screen) */}
                  <button
                    type="button"
                    className="epic-cookie-btn epic-cookie-btn-secondary"
                    onClick={() => {
                      void saveConsentState({ analytics, preferences, marketing }, "save_preferences");
                      setShowPrefs(false);
                    }}
                  >
                    Save Selection
                  </button>
                  {/* Hook: Accept All button (Preferences view) */}
                  <button
                    type="button"
                    className="epic-cookie-btn epic-cookie-btn-primary"
                    onClick={() =>
                      saveAndClose(
                        { analytics: true, preferences: true, marketing: true },
                        "accept_all"
                      )
                    }
                  >
                    Accept All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./CookieConsent.css";

interface CookiePreferences {
  necessary: true;
  analytics: boolean;
  preferences: boolean;
  marketing: boolean;
  updatedAt: string;
}

const STORAGE_KEY = "epic_cookie_consent_v1";

export default function CookieConsent() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [preferences, setPreferences] = useState(true);
  const [marketing, setMarketing] = useState(false);

  const openFromSettings = useCallback(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CookiePreferences;
        setAnalytics(Boolean(parsed.analytics));
        setPreferences(Boolean(parsed.preferences));
        setMarketing(Boolean(parsed.marketing));
      }
    } catch {
      // Ignore storage errors
    }
    setShowPrefs(true);
    setMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });
  }, []);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    const handleOpenEvent = () => openFromSettings();
    window.addEventListener("epic:open-cookie-settings", handleOpenEvent);

    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        timer = setTimeout(() => {
          setMounted(true);
          requestAnimationFrame(() => {
            requestAnimationFrame(() => setVisible(true));
          });
        }, 900);
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      window.removeEventListener("epic:open-cookie-settings", handleOpenEvent);
      if (timer) clearTimeout(timer);
    };
  }, [pathname, openFromSettings]);

  const saveAndClose = (prefs: Omit<CookiePreferences, "necessary" | "updatedAt">) => {
    const payload: CookiePreferences = {
      necessary: true,
      ...prefs,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
    setTimeout(() => {
      setMounted(false);
      setShowPrefs(false);
    }, 340);
  };

  if (!mounted || pathname?.startsWith("/admin")) return null;

  return (
    <div
      className={`epic-cookie-backdrop ${visible ? "is-visible" : ""}`}
      role="dialog"
      aria-modal="false"
      aria-label="Cookie consent"
    >
      <div className={`epic-cookie-card ${visible ? "is-visible" : ""} ${showPrefs ? "is-expanded" : ""}`}>
        {/* Top Accent Strip */}
        <div className="epic-cookie-accent-bar" aria-hidden="true" />

        {!showPrefs ? (
          <div className="epic-cookie-banner">
            <div className="epic-cookie-top-row">
              {/* Custom Bitten Cookie SVG Icon */}
              <div className="epic-cookie-icon-wrap" aria-hidden="true">
                <svg viewBox="0 0 48 48" width="40" height="40" fill="none">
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
                  <span className="epic-cookie-badge">GDPR · DPDP READY</span>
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
              <div className="epic-cookie-btn-group">
                <button
                  type="button"
                  className="epic-cookie-btn epic-cookie-btn-primary"
                  onClick={() =>
                    saveAndClose({ analytics: true, preferences: true, marketing: true })
                  }
                >
                  Accept All
                </button>
                <button
                  type="button"
                  className="epic-cookie-btn epic-cookie-btn-secondary"
                  onClick={() =>
                    saveAndClose({ analytics: false, preferences: false, marketing: false })
                  }
                >
                  Reject All
                </button>
              </div>

              <button
                type="button"
                className="epic-cookie-prefs-link"
                onClick={() => setShowPrefs(true)}
              >
                Cookie Preferences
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
              <button
                type="button"
                className="epic-cookie-close-x"
                onClick={() => setShowPrefs(false)}
                aria-label="Back to cookie notice"
              >
                ×
              </button>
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

            <div className="epic-cookie-actions">
              <button
                type="button"
                className="epic-cookie-prefs-link"
                onClick={() => setShowPrefs(false)}
              >
                ← Back
              </button>

              <div className="epic-cookie-btn-group">
                <button
                  type="button"
                  className="epic-cookie-btn epic-cookie-btn-secondary"
                  onClick={() => saveAndClose({ analytics, preferences, marketing })}
                >
                  Save Selection
                </button>
                <button
                  type="button"
                  className="epic-cookie-btn epic-cookie-btn-primary"
                  onClick={() =>
                    saveAndClose({ analytics: true, preferences: true, marketing: true })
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
  );
}

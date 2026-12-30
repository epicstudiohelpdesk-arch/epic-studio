"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  getOrCreateVisitorId,
  identifyVisitor,
  trackFormSubmit,
} from "@/lib/consent-tracker";
import "./AuthModal.css";

export interface AuthUserSession {
  id?: string;
  name: string;
  email: string;
  phone?: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: AuthUserSession | null;
  onAuthSuccess?: (user: AuthUserSession) => void;
  onLogout?: () => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  currentUser,
  onAuthSuccess,
  onLogout,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleModeSwitch = (nextMode: "login" | "signup") => {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
  };

  const handleSignOut = async () => {
    setSubmitting(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors
    }
    try {
      localStorage.removeItem("epic_user_session");
    } catch {
      // Ignore storage errors
    }
    onLogout?.();
    setSuccessMsg("Signed out.");
    setSubmitting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, "");

    if (mode === "signup" && trimmedName.length < 2) {
      setError("Full name is mandatory.");
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (mode === "signup" && (phoneDigits.length < 7 || phoneDigits.length > 16)) {
      setError("A valid phone number is mandatory.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const vid = getOrCreateVisitorId();
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { name: trimmedName, email: trimmedEmail, phone: trimmedPhone, password, vid }
          : { email: trimmedEmail, password, vid };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.user) {
        setError(data.error || "Authentication failed. Please check your details.");
        setSubmitting(false);
        return;
      }

      const userSession: AuthUserSession = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        phone: data.user.phone,
      };

      try {
        localStorage.setItem(
          "epic_user_session",
          JSON.stringify({ ...userSession, updatedAt: new Date().toISOString() })
        );
      } catch {
        // Ignore storage errors
      }

      void identifyVisitor(userSession.email, {
        name: userSession.name,
        email: userSession.email,
      });
      void trackFormSubmit(mode === "login" ? "login" : "signup", {
        email: userSession.email,
      });

      onAuthSuccess?.(userSession);
      setSuccessMsg(
        mode === "login"
          ? `Welcome back, ${userSession.name}!`
          : `Account created for ${userSession.name}!`
      );

      setTimeout(() => {
        setSuccessMsg("");
        onClose();
      }, 750);
    } catch {
      setError("Connection error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="epic-auth-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "login" ? "Login to EPIC STUDIO" : "Sign up for EPIC STUDIO"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="epic-auth-modal">
        <button
          type="button"
          className="epic-auth-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>

        {/* LEFT SIDE: Toggleable Login / Sign Up Form */}
        <div className="epic-auth-form-pane">
          {currentUser && (
            <div className="epic-auth-active-strip">
              <span>
                Signed in as <strong>{currentUser.name}</strong>
              </span>
              <button type="button" onClick={handleSignOut} disabled={submitting}>
                Sign out
              </button>
            </div>
          )}

          <div className="epic-auth-toggle" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`epic-auth-tab ${mode === "login" ? "is-active" : ""}`}
              onClick={() => handleModeSwitch("login")}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={`epic-auth-tab ${mode === "signup" ? "is-active" : ""}`}
              onClick={() => handleModeSwitch("signup")}
            >
              Sign Up
            </button>
          </div>

          <div className="epic-auth-header">
            <h3>{mode === "login" ? "Welcome back" : "Create your account"}</h3>
            <p>
              {mode === "login"
                ? "Sign in to access your project updates & saved quotes."
                : "Join EPIC STUDIO to track proposals, sprints & deliverables."}
            </p>
          </div>

          {error && (
            <div className="epic-auth-alert is-error" role="alert">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="epic-auth-alert is-success" role="status">
              {successMsg}
            </div>
          )}

          <form className="epic-auth-form" onSubmit={handleSubmit}>
            {mode === "signup" && (
              <>
                <div className="epic-auth-field">
                  <label htmlFor="epic-auth-name">Full Name</label>
                  <input
                    id="epic-auth-name"
                    type="text"
                    placeholder="Subham Das"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="epic-auth-field">
                  <label htmlFor="epic-auth-phone">Phone Number</label>
                  <input
                    id="epic-auth-phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                    required
                  />
                </div>
              </>
            )}

            <div className="epic-auth-field">
              <label htmlFor="epic-auth-email">Email Address</label>
              <input
                id="epic-auth-email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="epic-auth-field">
              <label htmlFor="epic-auth-password">Password</label>
              <div className="epic-auth-pass-wrap">
                <input
                  id="epic-auth-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  className="epic-auth-pass-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="epic-auth-submit"
              disabled={submitting}
            >
              <span>
                {submitting
                  ? "Processing..."
                  : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
              </span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="epic-auth-switch-note">
            {mode === "login" ? "New to EPIC STUDIO? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => handleModeSwitch(mode === "login" ? "signup" : "login")}
            >
              {mode === "login" ? "Create an account" : "Sign in instead"}
            </button>
          </p>
        </div>

        {/* RIGHT SIDE: Full-bleed Promo Poster Image */}
        <div className="epic-auth-visual">
          <img
            src="/auth-promo.jpg"
            alt="Sign up with EPIC STUDIO & get 20% extra discount"
            className="epic-auth-poster-img"
            decoding="async"
            draggable={false}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

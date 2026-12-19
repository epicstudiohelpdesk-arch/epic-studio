"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type PromoVideoModalProps = {
  open: boolean;
  onClose: () => void;
  videoSrc: string;
  title?: string;
};

export default function PromoVideoModal({
  open,
  onClose,
  videoSrc,
  title = "EPIC STUDIO Promo",
}: PromoVideoModalProps) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const replayTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const rafRef2 = useRef<number | null>(null);

  const clearReplayTimer = useCallback(() => {
    if (replayTimerRef.current) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }, []);

  // Mount/unmount with an enter/exit transition so the appearance stays smooth.
  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (rafRef2.current) {
      cancelAnimationFrame(rafRef2.current);
      rafRef2.current = null;
    }

    if (open) {
      setRendered(true);
      // Two rAFs ensure hidden styles are committed before visible styles apply.
      rafRef.current = requestAnimationFrame(() => {
        rafRef2.current = requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      setVisible(false);
      clearReplayTimer();
      if (videoRef.current) {
        videoRef.current.pause();
      }
      closeTimerRef.current = window.setTimeout(() => {
        setRendered(false);
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
          videoRef.current.removeAttribute("src");
          videoRef.current.load();
        }
      }, 360);
    }

    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (rafRef2.current) cancelAnimationFrame(rafRef2.current);
    };
  }, [open, clearReplayTimer]);

  // Attach source and play when visible.
  useEffect(() => {
    if (!visible || !videoRef.current) return;
    const video = videoRef.current;
    if (!video.getAttribute("src")) {
      video.src = videoSrc;
      video.load();
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay may be blocked in some contexts.
      });
    }
  }, [visible, videoSrc]);

  // Repeat playback with a 2s gap after the video ends.
  useEffect(() => {
    const video = videoRef.current;
    if (!rendered || !video) return;

    const handleEnded = () => {
      clearReplayTimer();
      replayTimerRef.current = window.setTimeout(() => {
        const current = videoRef.current;
        if (!current) return;
        current.currentTime = 0;
        const playPromise = current.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      }, 2000);
    };

    video.addEventListener("ended", handleEnded);
    return () => {
      video.removeEventListener("ended", handleEnded);
      clearReplayTimer();
    };
  }, [rendered, clearReplayTimer]);

  // Lock page scroll while modal is rendered.
  useEffect(() => {
    if (!rendered) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || window.pageYOffset;

    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      htmlOverscroll: html.style.overscrollBehavior,
    };

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    return () => {
      html.style.overflow = prev.htmlOverflow;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.left = prev.bodyLeft;
      body.style.right = prev.bodyRight;
      body.style.width = prev.bodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [rendered]);

  // Escape to close.
  useEffect(() => {
    if (!rendered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rendered, onClose]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  if (!rendered || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={`promo-modal-root ${visible ? "is-visible" : ""}`}
      aria-hidden={!visible}
    >
      <div className="promo-modal-backdrop" onClick={handleBackdropClick}>
        <div
          className="promo-modal-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div className="promo-modal-video-wrap">
            <button
              type="button"
              className="promo-modal-close"
              onClick={onClose}
              aria-label="Close video"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            <video
              ref={videoRef}
              className="promo-modal-video"
              playsInline
              preload="metadata"
            />
          </div>
        </div>
      </div>

      <style jsx global>{`
        .promo-modal-root {
          position: fixed;
          inset: 0;
          z-index: 12000;
          pointer-events: none;
        }
        .promo-modal-root.is-visible {
          pointer-events: auto;
        }

        .promo-modal-backdrop {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(14px, 2.5vw, 32px);
          background: rgba(8, 8, 8, 0.62);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          opacity: 0;
          transition: opacity 360ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: opacity;
          overscroll-behavior: contain;
        }
        .promo-modal-root.is-visible .promo-modal-backdrop {
          opacity: 1;
        }

        .promo-modal-dialog {
          position: relative;
          width: min(1480px, 96vw);
          transform: translate3d(0, 24px) scale(0.97);
          opacity: 0;
          transition:
            transform 420ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 320ms ease;
          will-change: transform, opacity;
        }
        .promo-modal-root.is-visible .promo-modal-dialog {
          transform: translate3d(0, 0) scale(1);
          opacity: 1;
        }

        .promo-modal-video-wrap {
          position: relative;
          width: 100%;
        }

        .promo-modal-close {
          position: absolute;
          top: 14px;
          right: 14px;
          width: 44px;
          height: 44px;
          padding: 0;
          border: 0;
          background: transparent;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 3;
          filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.55));
          transition:
            transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
            color 180ms ease,
            opacity 180ms ease;
        }
        .promo-modal-close svg {
          width: 34px;
          height: 34px;
          display: block;
        }
        .promo-modal-close:hover {
          transform: scale(1.12) rotate(90deg);
          color: #f59e0b;
        }
        .promo-modal-close:active {
          transform: scale(0.96) rotate(90deg);
        }
        .promo-modal-close:focus-visible {
          outline: 2px solid #f59e0b;
          outline-offset: 4px;
        }

        .promo-modal-video {
          width: 100%;
          height: auto;
          max-height: 86dvh;
          display: block;
          background: transparent;
          object-fit: contain;
        }

        @media (max-width: 768px) {
          .promo-modal-dialog {
            width: 96vw;
          }
          .promo-modal-close {
            top: 10px;
            right: 10px;
            width: 40px;
            height: 40px;
          }
          .promo-modal-close svg {
            width: 30px;
            height: 30px;
          }
          .promo-modal-video {
            max-height: 82dvh;
          }
        }

        @media (max-width: 480px) {
          .promo-modal-backdrop {
            padding: 10px;
          }
          .promo-modal-dialog {
            width: 98vw;
          }
          .promo-modal-video {
            max-height: 78dvh;
          }
        }

        @media (max-height: 560px) and (orientation: landscape) {
          .promo-modal-backdrop {
            padding: 10px 18px;
          }
          .promo-modal-dialog {
            width: min(1200px, 92vw);
          }
          .promo-modal-video {
            max-height: 90dvh;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .promo-modal-backdrop,
          .promo-modal-dialog,
          .promo-modal-close {
            transition-duration: 1ms !important;
          }
        }
      `}</style>
    </div>,
    document.body
  );
}

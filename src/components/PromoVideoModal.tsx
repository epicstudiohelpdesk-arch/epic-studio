"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export type PromoVideoModalHandle = {
  warm: () => void;
  playFromGesture: () => void;
};

type PromoVideoModalProps = {
  open: boolean;
  onClose: () => void;
  videoSrc: string;
  posterSrc?: string;
  warm?: boolean;
  title?: string;
};

const PromoVideoModal = forwardRef<PromoVideoModalHandle, PromoVideoModalProps>(
  function PromoVideoModal(
    {
      open,
      onClose,
      videoSrc,
      posterSrc,
      warm = false,
      title = "EPIC STUDIO Promo",
    },
    ref
  ) {
    const [clientReady, setClientReady] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [preloadMode, setPreloadMode] = useState<"metadata" | "auto">("metadata");
    const [hasFrame, setHasFrame] = useState(false);
    const [showLoader, setShowLoader] = useState(false);
    const [isAutoMuted, setIsAutoMuted] = useState(false);
    const [needsManualPlay, setNeedsManualPlay] = useState(false);
    const [videoError, setVideoError] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const closeTimerRef = useRef<number | null>(null);
    const replayTimerRef = useRef<number | null>(null);
    const loaderTimerRef = useRef<number | null>(null);
    const gesturePlayAttemptedRef = useRef(false);
    const wasOpenRef = useRef(false);

    useEffect(() => {
      setClientReady(true);
    }, []);

    // Reset media flags only when the source URL itself changes.
    useEffect(() => {
      setHasFrame(false);
      setVideoError(null);
    }, [videoSrc]);

    const clearReplayTimer = useCallback(() => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
        replayTimerRef.current = null;
      }
    }, []);

    const clearLoaderTimer = useCallback(() => {
      if (loaderTimerRef.current !== null) {
        window.clearTimeout(loaderTimerRef.current);
        loaderTimerRef.current = null;
      }
    }, []);

    const attemptPlay = useCallback((fromUserGesture: boolean) => {
      const video = videoRef.current;
      if (!video || !videoSrc) return;

      setVideoError(null);
      setNeedsManualPlay(false);

      if (fromUserGesture) {
        video.muted = false;
        setIsAutoMuted(false);
      }

      if (video.preload !== "auto") {
        video.preload = "auto";
      }

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          const errName =
            err && typeof err === "object" && "name" in err
              ? String((err as { name?: unknown }).name)
              : "";
          if (errName === "AbortError") return;

          // If unmuted autoplay was blocked by browser policy, fall back to muted playback
          // so the video still appears and plays immediately rather than staying frozen.
          if (!video.muted) {
            video.muted = true;
            setIsAutoMuted(true);
            const mutedRetry = video.play();
            if (mutedRetry && typeof mutedRetry.catch === "function") {
              mutedRetry.catch(() => {
                setNeedsManualPlay(true);
              });
            }
            return;
          }

          setNeedsManualPlay(true);
        });
      }
    }, [videoSrc]);

    useImperativeHandle(
      ref,
      () => ({
        warm: () => {
          setPreloadMode("auto");
          const video = videoRef.current;
          if (video && videoSrc && video.networkState === HTMLMediaElement.NETWORK_EMPTY) {
            video.preload = "auto";
            video.load();
          }
        },
        playFromGesture: () => {
          setPreloadMode("auto");
          if (videoRef.current && videoSrc) {
            gesturePlayAttemptedRef.current = true;
            attemptPlay(true);
          } else {
            gesturePlayAttemptedRef.current = false;
          }
        },
      }),
      [attemptPlay, videoSrc]
    );

    // Handle open -> close fade-out and cleanup without unmounting the warmed <video>.
    useEffect(() => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      if (open) {
        wasOpenRef.current = true;
        setIsClosing(false);
        setPreloadMode("auto");
        return;
      }

      if (!wasOpenRef.current) return;
      wasOpenRef.current = false;

      clearReplayTimer();
      clearLoaderTimer();
      setShowLoader(false);
      setNeedsManualPlay(false);
      gesturePlayAttemptedRef.current = false;

      const video = videoRef.current;
      if (video) {
        video.pause();
      }

      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setIsClosing(false);
        if (videoRef.current) {
          videoRef.current.currentTime = 0;
        }
      }, 180);

      return () => {
        if (closeTimerRef.current !== null) {
          window.clearTimeout(closeTimerRef.current);
          closeTimerRef.current = null;
        }
      };
    }, [open, clearReplayTimer, clearLoaderTimer]);

    // If the modal opened before <video> was pre-mounted (e.g. instant first-millisecond click),
    // trigger playback immediately after the portal commits.
    useLayoutEffect(() => {
      if (!open || !videoRef.current || !videoSrc) return;
      if (gesturePlayAttemptedRef.current) {
        gesturePlayAttemptedRef.current = false;
        return;
      }
      attemptPlay(false);
    }, [open, videoSrc, attemptPlay]);

    // Show a subtle loading pill only if first frame takes longer than 200ms.
    useEffect(() => {
      clearLoaderTimer();
      if (!open || hasFrame || videoError) {
        setShowLoader(false);
        return;
      }
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        setHasFrame(true);
        setShowLoader(false);
        return;
      }
      loaderTimerRef.current = window.setTimeout(() => {
        setShowLoader(true);
      }, 200);
      return clearLoaderTimer;
    }, [open, hasFrame, videoError, clearLoaderTimer]);

    // Repeat playback with a 2s gap after the video ends.
    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;

      const handleEnded = () => {
        clearReplayTimer();
        replayTimerRef.current = window.setTimeout(() => {
          const current = videoRef.current;
          if (!current || !wasOpenRef.current) return;
          current.currentTime = 0;
          attemptPlay(false);
        }, 2000);
      };

      video.addEventListener("ended", handleEnded);
      return () => {
        video.removeEventListener("ended", handleEnded);
        clearReplayTimer();
      };
    }, [clientReady, warm, open, videoSrc, clearReplayTimer, attemptPlay]);

    // Coordinate with auto-popups and lock page scroll strictly while `open` is true.
    // The 160ms exit fade (`isClosing`) runs with `pointer-events: none` so the page
    // becomes immediately interactive on close with zero double-lock flicker.
    const isActiveOverlay = open || isClosing;
    useEffect(() => {
      if (!open) return;
      const html = document.documentElement;
      const body = document.body;
      const scrollY = window.scrollY || window.pageYOffset;

      html.classList.add("promo-modal-open");
      body.classList.add("promo-modal-open");
      window.dispatchEvent(new CustomEvent("promo-modal:open"));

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
        html.classList.remove("promo-modal-open");
        body.classList.remove("promo-modal-open");
        html.style.overflow = prev.htmlOverflow;
        html.style.overscrollBehavior = prev.htmlOverscroll;
        body.style.overflow = prev.bodyOverflow;
        body.style.position = prev.bodyPosition;
        body.style.top = prev.bodyTop;
        body.style.left = prev.bodyLeft;
        body.style.right = prev.bodyRight;
        body.style.width = prev.bodyWidth;
        window.scrollTo({ top: scrollY, left: 0, behavior: "instant" as ScrollBehavior });
        window.dispatchEvent(new CustomEvent("promo-modal:close"));
      };
    }, [open]);

    // Escape to close while open.
    useEffect(() => {
      if (!open) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    const handleBackdropClick = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) onClose();
      },
      [onClose]
    );

    const handleUnmute = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = false;
      setIsAutoMuted(false);
      if (video.paused) {
        video.play().catch(() => {});
      }
    }, []);

    const handleManualPlay = useCallback(() => {
      attemptPlay(true);
    }, [attemptPlay]);

    const shouldMount = clientReady && (open || isClosing || (warm && Boolean(videoSrc)));
    if (!shouldMount || typeof document === "undefined") return null;

    return createPortal(
      <div
        className={`promo-modal-root ${open ? "is-visible" : ""} ${
          isActiveOverlay ? "is-mounted" : "is-warm"
        }`}
        aria-hidden={!open}
      >
        <div className="promo-modal-backdrop" onClick={handleBackdropClick}>
          <div
            className="promo-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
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
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line className="close-line close-line-a" x1="18" y1="6" x2="6" y2="18" />
                <line className="close-line close-line-b" x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <div className="promo-modal-video-wrap">

              {isAutoMuted && open && !videoError && (
                <button
                  type="button"
                  className="promo-modal-unmute"
                  onClick={handleUnmute}
                  aria-label="Unmute promo video"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                  <span>Tap for sound</span>
                </button>
              )}

              {videoSrc ? (
                <video
                  ref={videoRef}
                  className="promo-modal-video"
                  src={videoSrc}
                  poster={posterSrc}
                  playsInline
                  preload={preloadMode}
                  onLoadedData={() => {
                    setHasFrame(true);
                    setShowLoader(false);
                  }}
                  onCanPlay={() => {
                    setHasFrame(true);
                    setShowLoader(false);
                  }}
                  onPlaying={() => {
                    setHasFrame(true);
                    setShowLoader(false);
                    setNeedsManualPlay(false);
                  }}
                  onWaiting={() => {
                    if (open && !hasFrame) setShowLoader(true);
                  }}
                  onVolumeChange={() => {
                    if (videoRef.current && !videoRef.current.muted) {
                      setIsAutoMuted(false);
                    }
                  }}
                  onError={() => {
                    setShowLoader(false);
                    setVideoError("Unable to load video stream. Please retry.");
                  }}
                />
              ) : null}

              {open && showLoader && !hasFrame && !videoError && (
                <div className="promo-modal-loader" aria-live="polite">
                  <span className="promo-modal-spinner" aria-hidden="true" />
                  <span>Loading showcase…</span>
                </div>
              )}

              {open && needsManualPlay && !videoError && (
                <button
                  type="button"
                  className="promo-modal-play-overlay"
                  onClick={handleManualPlay}
                  aria-label="Play promo video"
                >
                  <span className="promo-modal-play-pill">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <polygon points="6 4 20 12 6 20 6 4" />
                    </svg>
                    <span>Play Showcase</span>
                  </span>
                </button>
              )}

              {open && videoError && (
                <div className="promo-modal-error" role="alert">
                  <p>{videoError}</p>
                  <button
                    type="button"
                    className="promo-modal-retry"
                    onClick={() => {
                      setVideoError(null);
                      videoRef.current?.load();
                      attemptPlay(true);
                    }}
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <style jsx global>{`
          .promo-modal-root {
            position: fixed;
            inset: 0;
            z-index: 100100;
            pointer-events: none;
            visibility: hidden;
            opacity: 0;
          }
          .promo-modal-root.is-warm {
            width: 1px;
            height: 1px;
            inset: auto auto 0 0;
            overflow: hidden;
            opacity: 0.001;
            visibility: hidden;
            pointer-events: none;
          }
          .promo-modal-root.is-mounted {
            visibility: visible;
            opacity: 1;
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
            background: rgba(6, 9, 20, 0.72);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            opacity: 0;
            transition: opacity 150ms ease-out;
            will-change: opacity;
            overscroll-behavior: contain;
          }
          .promo-modal-root:not(.is-visible) .promo-modal-backdrop {
            backdrop-filter: none;
            -webkit-backdrop-filter: none;
            will-change: auto;
          }
          .promo-modal-root.is-visible .promo-modal-backdrop {
            opacity: 1;
          }

          .promo-modal-dialog {
            position: relative;
            width: min(1400px, 88vw, calc(82dvh * 16 / 9));
            transform: translate3d(0, 12px, 0) scale(0.985);
            opacity: 0;
            transition:
              transform 150ms cubic-bezier(0.16, 1, 0.3, 1),
              opacity 130ms ease-out;
            will-change: transform, opacity;
          }
          .promo-modal-root.is-visible .promo-modal-dialog {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 1;
          }

          .promo-modal-video-wrap {
            position: relative;
            width: 100%;
            aspect-ratio: 16 / 9;
            border-radius: 0;
            overflow: hidden;
            background: #071238;
            box-shadow:
              0 28px 80px rgba(0, 0, 0, 0.65),
              0 0 0 1px rgba(255, 255, 255, 0.14);
          }

          .promo-modal-close {
            position: absolute;
            top: 0;
            right: -54px;
            width: 44px;
            height: 44px;
            padding: 0;
            border: 0;
            border-radius: 0;
            background: transparent;
            color: #ffffff;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            z-index: 5;
            opacity: 0;
            transform: translate3d(0, 10px, 0) scale(0.5) rotate(-90deg);
            filter: drop-shadow(0 3px 12px rgba(0, 0, 0, 0.7));
            transition:
              transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
              opacity 200ms ease,
              color 200ms ease,
              filter 220ms ease;
            will-change: transform, opacity;
          }
          .promo-modal-root.is-visible .promo-modal-close {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
          }
          .promo-modal-close svg {
            width: 34px;
            height: 34px;
            display: block;
            overflow: visible;
          }
          .promo-modal-close .close-line {
            stroke-dasharray: 18;
            stroke-dashoffset: 18;
            transition: stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          .promo-modal-root.is-visible .promo-modal-close .close-line-a {
            stroke-dashoffset: 0;
            transition-delay: 40ms;
          }
          .promo-modal-root.is-visible .promo-modal-close .close-line-b {
            stroke-dashoffset: 0;
            transition-delay: 100ms;
          }
          .promo-modal-root.is-visible .promo-modal-close:hover {
            transform: scale(1.2) rotate(90deg);
            color: #c9ff17;
            filter: drop-shadow(0 0 14px rgba(201, 255, 23, 0.7));
          }
          .promo-modal-root.is-visible .promo-modal-close:hover .close-line-a {
            animation: promoCloseDraw 360ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
          .promo-modal-root.is-visible .promo-modal-close:hover .close-line-b {
            animation: promoCloseDraw 360ms cubic-bezier(0.22, 1, 0.36, 1) 70ms forwards;
          }
          @keyframes promoCloseDraw {
            0% {
              stroke-dashoffset: 18;
            }
            100% {
              stroke-dashoffset: 0;
            }
          }
          .promo-modal-root.is-visible .promo-modal-close:active {
            transform: scale(0.92) rotate(135deg);
          }
          .promo-modal-close:focus-visible {
            outline: 2px solid #c9ff17;
            outline-offset: 4px;
          }

          .promo-modal-unmute {
            position: absolute;
            top: 14px;
            left: 14px;
            z-index: 5;
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 8px 14px;
            border-radius: 999px;
            border: 1px solid rgba(255, 255, 255, 0.26);
            background: rgba(9, 13, 28, 0.72);
            backdrop-filter: blur(8px);
            -webkit-backdrop-filter: blur(8px);
            color: #ffffff;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.02em;
            cursor: pointer;
            transition: background-color 160ms ease, transform 160ms ease;
          }
          .promo-modal-unmute svg {
            width: 15px;
            height: 15px;
            display: block;
          }
          .promo-modal-unmute:hover {
            background: rgba(9, 13, 28, 0.92);
            transform: translateY(-1px);
          }

          .promo-modal-video {
            width: 100%;
            height: 100%;
            display: block;
            background: #071238;
            object-fit: contain;
          }

          .promo-modal-loader {
            position: absolute;
            bottom: 18px;
            left: 50%;
            transform: translateX(-50%);
            z-index: 4;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 7px 14px;
            border-radius: 999px;
            background: rgba(9, 13, 28, 0.78);
            border: 1px solid rgba(255, 255, 255, 0.18);
            color: #ffffff;
            font-size: 12px;
            font-weight: 600;
            pointer-events: none;
          }
          .promo-modal-spinner {
            width: 13px;
            height: 13px;
            border-radius: 50%;
            border: 2px solid rgba(255, 255, 255, 0.28);
            border-top-color: #c9ff17;
            animation: promoSpin 0.75s linear infinite;
          }
          @keyframes promoSpin {
            to {
              transform: rotate(360deg);
            }
          }

          .promo-modal-play-overlay,
          .promo-modal-error {
            position: absolute;
            inset: 0;
            z-index: 4;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            border: 0;
            background: rgba(6, 9, 20, 0.45);
            color: #ffffff;
            cursor: pointer;
          }
          .promo-modal-play-pill {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            padding: 12px 22px;
            border-radius: 999px;
            background: #c9ff17;
            color: #111315;
            font-size: 14px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.4);
          }
          .promo-modal-play-pill svg {
            width: 16px;
            height: 16px;
            display: block;
          }
          .promo-modal-retry {
            padding: 9px 18px;
            border-radius: 999px;
            border: 0;
            background: #c9ff17;
            color: #111315;
            font-size: 13px;
            font-weight: 800;
            cursor: pointer;
          }

          body.promo-modal-open .floating-folder-root {
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
          }

          @media (max-width: 1024px) {
            .promo-modal-dialog {
              width: min(94vw, calc(80dvh * 16 / 9));
            }
            .promo-modal-close {
              top: -50px;
              right: 0;
            }
          }

          @media (max-width: 768px) {
            .promo-modal-dialog {
              width: min(96vw, calc(80dvh * 16 / 9));
            }
            .promo-modal-video-wrap {
              border-radius: 0;
            }
            .promo-modal-close {
              top: -46px;
              right: 0;
              width: 40px;
              height: 40px;
            }
            .promo-modal-close svg {
              width: 30px;
              height: 30px;
            }
          }

          @media (max-width: 480px) {
            .promo-modal-backdrop {
              padding: 10px;
            }
            .promo-modal-dialog {
              width: min(98vw, calc(76dvh * 16 / 9));
            }
          }

          @media (max-height: 560px) and (orientation: landscape) {
            .promo-modal-backdrop {
              padding: 10px 18px;
            }
            .promo-modal-dialog {
              width: min(1100px, 84vw, calc(78dvh * 16 / 9));
            }
            .promo-modal-close {
              top: 0;
              right: -48px;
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
);

export default PromoVideoModal;

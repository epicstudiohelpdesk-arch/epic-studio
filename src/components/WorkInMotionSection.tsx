"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import useRevealOnScroll from "./useRevealOnScroll";

interface MockupSlide {
  id: string;
  title: string;
  desktopImage: string;
  mobileImage?: string;
}

const MOCKUP_SLIDES: MockupSlide[] = [
  {
    id: "design-studio",
    title: "Design Studio — Interiors That Inspire",
    desktopImage: "/mockup-project-8.jpg",
    mobileImage: "/mockup-mobile-design-studio.jpg",
  },
  {
    id: "positivus",
    title: "Positivus — Digital Marketing Agency",
    desktopImage: "/mockup-project-1.jpg",
    mobileImage: "/mockup-mobile-positivus.jpg",
  },
  {
    id: "agenee-tech",
    title: "Agenee — Skills & Tech Experts",
    desktopImage: "/mockup-project-9.jpg",
    mobileImage: "/mockup-mobile-agenee.jpg",
  },
  {
    id: "epic-studio",
    title: "EPIC STUDIO India — Website",
    desktopImage: "/mockup-desktop-preview.jpg",
    mobileImage: "/mockup-mobile-preview.jpg",
  },
  {
    id: "guptaforge",
    title: "GuptaForge — Industrial Hardware",
    desktopImage: "/mockup-project-7.jpg",
    mobileImage: "/mockup-mobile-guptaforge.jpg",
  },
  {
    id: "academicpro",
    title: "AcademicPro — Precision & Speed",
    desktopImage: "/mockup-project-2.jpg",
    mobileImage: "/mockup-mobile-academicpro.jpg",
  },
  {
    id: "urban-gold",
    title: "Urban Gold India — Circular Economy",
    desktopImage: "/mockup-project-3.jpg",
    mobileImage: "/mockup-mobile-urban-gold.jpg",
  },
  {
    id: "scale-code",
    title: "Scale Code — Gym Growth OS",
    desktopImage: "/mockup-project-4.jpg",
    mobileImage: "/mockup-mobile-scale-code.jpg",
  },
  {
    id: "portfolio-v1",
    title: "Subham Das — Senior Web Developer",
    desktopImage: "/mockup-project-5.jpg",
    mobileImage: "/mockup-mobile-portfolio-v1.jpg",
  },
  {
    id: "portfolio-v2",
    title: "Subham — Future-Proof Ecosystems",
    desktopImage: "/mockup-project-6.jpg",
    mobileImage: "/mockup-mobile-portfolio-v2.jpg",
  },
];

const AUTO_ROTATE_MS = 4500;

export default function WorkInMotionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [inView, setInView] = useState(false);

  useRevealOnScroll(sectionRef);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % MOCKUP_SLIDES.length);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + MOCKUP_SLIDES.length) % MOCKUP_SLIDES.length);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "120px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || !inView) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % MOCKUP_SLIDES.length);
    }, AUTO_ROTATE_MS);
    return () => clearInterval(timer);
  }, [isPaused, inView]);

  const getPositionClass = (idx: number) => {
    const len = MOCKUP_SLIDES.length;
    if (idx === activeIndex) return "is-center";
    if (idx === (activeIndex + 1) % len) return "is-right";
    if (idx === (activeIndex - 1 + len) % len) return "is-left";
    return "is-hidden";
  };

  return (
    <>
      {/* City Skyline Bridge anchored above 03 // THE WORK IN MOTION */}
      <div className="wim-skyline-bridge" aria-hidden="true">
        <div className="wim-skyline-track">
          {[0, 1].map((groupIdx) => (
            <div key={groupIdx} className="wim-skyline-group">
              {[0, 1, 2, 3].map((tileIdx) => (
                <div key={tileIdx} className="wim-skyline-tile">
                  <img
                    src="/city-skyline.png"
                    alt=""
                    className="wim-skyline-img"
                    loading="eager"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section
        ref={sectionRef}
        className="wim-section"
        data-anim-scope
        id="work-in-motion"
        aria-labelledby="wim-title"
      >
        {/* Seamless Electric Blue Backdrop below the top wave */}
        <div className="wim-blue-backdrop" aria-hidden="true" />

        {/* Organic Uneven Top Edge */}
        <div className="wim-top-edge-wrapper" aria-hidden="true">
          <div className="wim-uneven-edge-svg-wrap">
            <svg
              className="wim-uneven-edge-svg"
              viewBox="0 0 1440 160"
              fill="none"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="wimCrestCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(0, 0, 0, 0.25)" />
                  <stop offset="25%" stopColor="rgba(5, 52, 242, 0.45)" />
                  <stop offset="50%" stopColor="rgba(0, 0, 0, 0.35)" />
                  <stop offset="75%" stopColor="rgba(5, 52, 242, 0.45)" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0.25)" />
                </linearGradient>
              </defs>

              <path
                d="M 0 90 C 80 90, 150 74, 240 74 C 350 104, 490 104, 576 88 C 660 74, 780 104, 864 104 C 950 104, 1060 74, 1152 74 C 1240 74, 1350 102, 1440 90 L 1440 160 L 0 160 Z"
                fill="#0534f2"
              />

              <path
                d="M 0 90 C 80 90, 150 74, 240 74 C 350 104, 490 104, 576 88 C 660 74, 780 104, 864 104 C 950 104, 1060 74, 1152 74 C 1240 74, 1350 102, 1440 90"
                stroke="url(#wimCrestCurveGrad)"
                strokeWidth="1.6"
                fill="none"
                opacity="0.4"
              />
            </svg>
          </div>
        </div>

        <div className="wim-grid-bg" aria-hidden="true" />
        <span className="wim-ring wim-ring-a" aria-hidden="true" />
        <span className="wim-ring wim-ring-b" aria-hidden="true" />
        <span className="wim-cross wim-cross-a" aria-hidden="true">+</span>
        <span className="wim-cross wim-cross-b" aria-hidden="true">+</span>

        <div className="wim-container">
          {/* Section Header */}
          <header className="wim-header" data-reveal>
            <div className="wim-label-row">
              <span className="wim-section-label">03 // THE WORK IN MOTION</span>
            </div>

            <h2 id="wim-title" className="wim-headline">
              DON&rsquo;T JUST READ ABOUT
              <br />
              WHAT WE BUILD.{" "}
              <span className="wim-headline-stroke">SEE IT MOVE.</span>
            </h2>
          </header>

          {/* Rotating 3-Slide Mockup Carousel with < and > Controls */}
          <div
            className="wim-carousel-shell"
            data-reveal
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Left (<) Button */}
            <button
              type="button"
              className="wim-carousel-arrow wim-arrow-prev"
              onClick={handlePrev}
              aria-label="Previous mockup"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            {/* Carousel Track */}
            <div className="wim-carousel-viewport">
              {MOCKUP_SLIDES.map((slide, idx) => {
                const posClass = getPositionClass(idx);
                const isNearby = posClass !== "is-hidden";
                return (
                  <div
                    key={slide.id}
                    className={`wim-carousel-slide ${posClass}`}
                    aria-hidden={posClass !== "is-center"}
                    onClick={() => {
                      if (idx !== activeIndex) setActiveIndex(idx);
                    }}
                  >
                    <div className="wim-mockups-stage">
                      {/* Left: Classic Browser Mockup */}
                      <div className="wim-browser-mockup">
                        <div className="wim-browser-tabbar">
                          <div className="wim-browser-controls" aria-hidden="true">
                            <span className="wim-dot-red" />
                            <span className="wim-dot-amber" />
                            <span className="wim-dot-green" />
                          </div>

                          <div className="wim-browser-tab-strip">
                            <div className="wim-browser-active-tab">
                              <img
                                src="/brand_logo/dark.webp"
                                alt=""
                                width={16}
                                height={16}
                                className="wim-browser-tab-favicon"
                                draggable={false}
                              />
                              <span className="wim-browser-tab-title">
                                {slide.title}
                              </span>
                              <span className="wim-browser-tab-close" aria-hidden="true">×</span>
                            </div>
                            <span className="wim-browser-tab-plus" aria-hidden="true">+</span>
                          </div>
                        </div>

                        <div className="wim-browser-toolbar">
                          <div className="wim-browser-nav-icons" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M19 12H5M12 19l-7-7 7-7" />
                            </svg>
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                              <polyline points="21 3 21 9 15 9" />
                            </svg>
                          </div>

                          <div className="wim-browser-address-bar">
                            <span className="wim-browser-site-icon" aria-hidden="true">
                              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="4" y1="8" x2="20" y2="8" />
                                <circle cx="9" cy="8" r="2.2" fill="#f1f3f4" />
                                <line x1="4" y1="16" x2="20" y2="16" />
                                <circle cx="15" cy="16" r="2.2" fill="#f1f3f4" />
                              </svg>
                            </span>
                            <a
                              href="https://epic-studio.in"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="wim-browser-url-link"
                              aria-label="Open epic-studio.in in a new tab"
                              onClick={(e) => e.stopPropagation()}
                            >
                              epic-studio.in
                            </a>
                            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="wim-browser-search-icon" aria-hidden="true">
                              <circle cx="11" cy="11" r="7" />
                              <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                          </div>

                          <div className="wim-browser-menu-dots" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                              <circle cx="12" cy="5" r="1.8" />
                              <circle cx="12" cy="12" r="1.8" />
                              <circle cx="12" cy="19" r="1.8" />
                            </svg>
                          </div>
                        </div>

                        <div className="wim-browser-viewport">
                          <img
                            src={slide.desktopImage}
                            alt={slide.title}
                            className="wim-browser-screen-img"
                            loading={isNearby ? "eager" : "lazy"}
                            decoding="async"
                            draggable={false}
                          />
                        </div>
                      </div>

                      {/* Right: 1st Front-Facing Mobile Mockup */}
                      <div className="wim-phone-mockup-wrap">
                        {slide.mobileImage ? (
                          <img
                            src={slide.mobileImage}
                            alt={`${slide.title} Mobile View`}
                            className="wim-phone-screen-img"
                            loading={isNearby ? "eager" : "lazy"}
                            decoding="async"
                            draggable={false}
                          />
                        ) : (
                          <div className="wim-phone-screen-blank" aria-hidden="true" />
                        )}
                        <img
                          src="/mobile-mockup.png"
                          alt=""
                          className="wim-phone-mockup-img"
                          loading={isNearby ? "eager" : "lazy"}
                          decoding="async"
                          draggable={false}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right (>) Button */}
            <button
              type="button"
              className="wim-carousel-arrow wim-arrow-next"
              onClick={handleNext}
              aria-label="Next mockup"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {/* Section footer line */}
          <footer className="wim-footer" data-reveal>
            <p>
              EPIC DOES NOT PRODUCE STATIC DELIVERABLES. EPIC CREATES LIVING DIGITAL SYSTEMS —
              BUILT TO RUN, MEASURE AND EVOLVE.
            </p>
            <a href="#lets-build" className="wim-footer-link">
              LET&rsquo;S BUILD
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </footer>
        </div>
      </section>
    </>
  );
}

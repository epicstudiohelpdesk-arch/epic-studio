"use client";

import React, { useState, useRef, useEffect } from "react";
import useRevealOnScroll from "./useRevealOnScroll";
import "./PricingSection.css";

const SERVICE_OPTIONS = [
  {
    id: "WEB DEVELOPMENT",
    label: "WEB DEVELOPMENT",
    subtitle: "Web apps, SaaS & custom platforms",
  },
  {
    id: "MOBILE DEVELOPMENT",
    label: "MOBILE DEVELOPMENT",
    subtitle: "Native iOS, Android & cross-platform",
  },
  {
    id: "PROMOTION",
    label: "PROMOTION",
    subtitle: "Brand growth, SEO & launch campaigns",
  },
] as const;
type ServiceOption = (typeof SERVICE_OPTIONS)[number]["id"];

interface TierPlan {
  id: string;
  name: string;
  tagline: string;
  badge?: string;
  isPopular?: boolean;
  priceSprintINR: string;
  priceSprintUSD: string;
  priceMonthlyINR: string;
  priceMonthlyUSD: string;
  timelineSprint: string;
  timelineMonthly: string;
  description: string;
  deliverables: string[];
  ctaText: string;
}

const PRICING_BY_SERVICE: Record<ServiceOption, TierPlan[]> = {
  "WEB DEVELOPMENT": [
    {
      id: "web-mvp",
      name: "LAUNCH SITE",
      tagline: "High-converting web app or brand site for fast launch",
      badge: "FOUNDER SPRINT",
      isPopular: false,
      priceSprintINR: "₹24,999",
      priceSprintUSD: "$349",
      priceMonthlyINR: "₹49,999",
      priceMonthlyUSD: "$649",
      timelineSprint: "10 – 14 Days Delivery",
      timelineMonthly: "Continuous Monthly Sprints",
      description:
        "A production-grade Next.js web application engineered with 60FPS fluid UI, rock-solid auth, cloud hosting, and zero technical debt.",
      deliverables: [
        "Production Next.js / React application",
        "Figma design system & responsive UI/UX",
        "Supabase / PostgreSQL database & schema",
        "Authentication & transactional email capture",
        "Automated Vercel / Cloudflare CI/CD deploy",
        "100% Code & IP ownership transferred",
        "14-day complimentary bug warranty",
      ],
      ctaText: "START WEB SPRINT",
    },
    {
      id: "web-growth",
      name: "GROWTH PLATFORM",
      tagline: "Full-stack SaaS, commerce & custom admin architecture",
      badge: "MOST DEMANDED",
      isPopular: true,
      priceSprintINR: "₹69,999",
      priceSprintUSD: "$899",
      priceMonthlyINR: "₹1,24,999",
      priceMonthlyUSD: "$1,599",
      timelineSprint: "3 – 4 Weeks Delivery",
      timelineMonthly: "Dedicated Engineering Pod",
      description:
        "Complete full-stack web ecosystem with custom APIs, payment gateways, role-based access control, and real-time operational telemetry.",
      deliverables: [
        "Full-stack Next.js + Node.js / Go backend",
        "Custom REST / GraphQL APIs & webhooks",
        "Payment gateway integration (Stripe / Razorpay)",
        "Role-Based Access Control (RBAC) & teams",
        "Custom admin management & analytics console",
        "Dockerized CI/CD automated pipeline",
        "Strict Bilateral NDA & IP assignment deed",
        "30-day post-launch warranty & SLA support",
      ],
      ctaText: "BUILD WEB PLATFORM",
    },
    {
      id: "web-scale",
      name: "AI & SCALE WEB",
      tagline: "Autonomous multi-agent workflows & enterprise portals",
      badge: "SCALE ARCHITECTURE",
      isPopular: false,
      priceSprintINR: "₹1,49,999",
      priceSprintUSD: "$1,899",
      priceMonthlyINR: "₹2,49,999",
      priceMonthlyUSD: "$3,199",
      timelineSprint: "4 – 6 Weeks Delivery",
      timelineMonthly: "Continuous AI Systems Retainer",
      description:
        "Compounding operational leverage with sub-50ms vector retrieval, autonomous multi-model agent orchestration, and distributed queues.",
      deliverables: [
        "Autonomous agent loops & tool orchestration",
        "Sub-50ms vector search & RAG (pgvector / Qdrant)",
        "Multi-model routing (Claude, GPT, Gemini)",
        "Event-driven background queues (Redis / Inngest)",
        "Cost guardrails, rate limiting & trace telemetry",
        "OpenTelemetry & Langfuse observability stack",
        "Enterprise security audit & IP assignment",
        "45-day post-launch warranty & model tuning",
      ],
      ctaText: "ENGINEER AI WEB",
    },
  ],
  "MOBILE DEVELOPMENT": [
    {
      id: "mob-mvp",
      name: "MVP APP SPRINT",
      tagline: "Validate your mobile product fast on iOS or Android",
      badge: "FOUNDER APP",
      isPopular: false,
      priceSprintINR: "₹39,999",
      priceSprintUSD: "$499",
      priceMonthlyINR: "₹69,999",
      priceMonthlyUSD: "$899",
      timelineSprint: "2 – 3 Weeks Delivery",
      timelineMonthly: "Continuous App Sprints",
      description:
        "Sleek, gesture-driven mobile MVP built with React Native / Expo, crisp animations, push notifications, and cloud backend.",
      deliverables: [
        "iOS & Android React Native / Expo codebase",
        "Mobile-first Figma UI kit & micro-interactions",
        "Secure OTP / OAuth login & user profiles",
        "Cloud backend + real-time data sync",
        "Push notifications (FCM / APNs) setup",
        "TestFlight & Play Internal Track builds",
        "14-day complimentary bug warranty",
      ],
      ctaText: "LAUNCH MOBILE MVP",
    },
    {
      id: "mob-pro",
      name: "CROSS-PLATFORM PRO",
      tagline: "Production iOS + Android app with payments & offline sync",
      badge: "MOST DEMANDED",
      isPopular: true,
      priceSprintINR: "₹89,999",
      priceSprintUSD: "$1,149",
      priceMonthlyINR: "₹1,49,999",
      priceMonthlyUSD: "$1,899",
      timelineSprint: "4 – 5 Weeks Delivery",
      timelineMonthly: "Dedicated Mobile Pod",
      description:
        "End-to-end production mobile product with in-app purchases, real-time sockets, deep linking, and full App Store & Play Store submission.",
      deliverables: [
        "Dual-platform iOS & Android production apps",
        "In-app purchases, UPI / Razorpay / Stripe SDK",
        "Offline-first caching & real-time WebSockets",
        "Biometric auth, deep links & analytics events",
        "Web admin dashboard for user & content ops",
        "App Store & Google Play Store review handling",
        "Strict Bilateral NDA & 100% IP transfer",
        "30-day post-launch warranty & crash monitoring",
      ],
      ctaText: "BUILD PRO MOBILE APP",
    },
    {
      id: "mob-native",
      name: "NATIVE ECOSYSTEM",
      tagline: "High-throughput native Swift / Kotlin + companion web",
      badge: "FULL SUITE",
      isPopular: false,
      priceSprintINR: "₹1,69,999",
      priceSprintUSD: "$2,199",
      priceMonthlyINR: "₹2,79,999",
      priceMonthlyUSD: "$3,499",
      timelineSprint: "6 – 8 Weeks Delivery",
      timelineMonthly: "Dedicated Native Squad",
      description:
        "Maximum hardware performance for fintech, media, BLE/IoT, or AI-on-device apps with native Swift/Kotlin modules and full observability.",
      deliverables: [
        "Native Swift (iOS) & Kotlin (Android) builds",
        "Custom camera, BLE, maps or on-device AI",
        "End-to-end encrypted API & token vaulting",
        "Automated Fastlane CI/CD release pipelines",
        "Crashlytics, Sentry & performance profiling",
        "Multi-region cloud backend & admin portal",
        "Full security hardening & IP ownership",
        "45-day post-launch SLA & OS update support",
      ],
      ctaText: "ARCHITECT NATIVE APP",
    },
  ],
  PROMOTION: [
    {
      id: "pro-ignition",
      name: "LAUNCH IGNITION",
      tagline: "High-impact launch kit, technical SEO & social presence",
      badge: "STARTER CAMPAIGN",
      isPopular: false,
      priceSprintINR: "₹19,999",
      priceSprintUSD: "$279",
      priceMonthlyINR: "₹34,999",
      priceMonthlyUSD: "$449",
      timelineSprint: "14 Days Execution",
      timelineMonthly: "Monthly Growth Retainer",
      description:
        "Everything required to take a new product or brand live with search-ready foundations, sharp creative assets, and initial traction.",
      deliverables: [
        "Technical SEO, schema markup & speed audit",
        "High-converting landing copy & messaging",
        "12 custom launch graphics & motion reels",
        "Google Search Console & GA4 conversion setup",
        "Product Hunt / social launch playbook",
        "Competitor keyword & positioning brief",
        "14-day post-launch performance check",
      ],
      ctaText: "IGNITE LAUNCH",
    },
    {
      id: "pro-growth",
      name: "FULL-FUNNEL GROWTH",
      tagline: "Performance ads, SEO authority & conversion engine",
      badge: "MOST DEMANDED",
      isPopular: true,
      priceSprintINR: "₹49,999",
      priceSprintUSD: "$649",
      priceMonthlyINR: "₹79,999",
      priceMonthlyUSD: "$999",
      timelineSprint: "30 Days Sprint",
      timelineMonthly: "Dedicated Growth Pod",
      description:
        "Compounding acquisition system combining Meta & Google ad creatives, A/B-tested landing funnels, and weekly ROI optimization.",
      deliverables: [
        "Meta, Google & LinkedIn ad campaign setup",
        "20+ high-CTR static & short-form video creatives",
        "CRO landing page & lead-capture optimization",
        "Programmatic SEO content & backlink sprint",
        "Server-side pixel & attribution tracking",
        "Automated email / WhatsApp nurture sequences",
        "Weekly live ROI & CAC reporting dashboard",
        "Dedicated growth strategist & creative lead",
      ],
      ctaText: "SCALE MY GROWTH",
    },
    {
      id: "pro-dominance",
      name: "OMNICHANNEL SCALE",
      tagline: "Full-scale brand authority, PR & multi-channel demand",
      badge: "BRAND SCALE",
      isPopular: false,
      priceSprintINR: "₹99,999",
      priceSprintUSD: "$1,299",
      priceMonthlyINR: "₹1,59,999",
      priceMonthlyUSD: "$1,999",
      timelineSprint: "45 Days Sprint",
      timelineMonthly: "Full-Stack Growth Partner",
      description:
        "Category-defining market presence with multi-channel paid media, creator partnerships, AI search (GEO) optimization, and PR distribution.",
      deliverables: [
        "Omnichannel paid media (Meta, Google, YT, X)",
        "AI Search / GEO visibility & authority building",
        "30+ studio-grade motion reels & ad variants",
        "Influencer & creator seeding coordination",
        "Full funnel A/B testing & heatmap CRO",
        "PR & founder thought-leadership distribution",
        "Custom executive attribution & LTV telemetry",
        "Priority creative turnaround & strategy calls",
      ],
      ctaText: "DOMINATE MARKET",
    },
  ],
};

const TRUST_FACTORS = [
  {
    title: "Milestone-Gated Escrow",
    desc: "Payments released in 3 verifiable phases (30% Kickoff / 40% Staging Approval / 30% Final Delivery). Zero financial risk.",
  },
  {
    title: "100% Legal IP Transfer",
    desc: "You own every single commit, Docker container, schema, and Figma file under strict bilateral NDA from day one.",
  },
  {
    title: "Senior-Only Engineers",
    desc: "Direct communication with principal developers and software architects. Zero junior developer handoffs or buffer managers.",
  },
  {
    title: "Guaranteed Delivery SLA",
    desc: "Contractually committed sprint timelines. We deliver on schedule with zero hourly creeping bills.",
  },
  {
    title: "30-Day Free Warranty",
    desc: "Complimentary post-launch defect remediation, performance tuning, and edge-case patching included at no extra cost.",
  },
];

export default function PricingSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useRevealOnScroll(sectionRef);

  const [selectedService, setSelectedService] = useState<ServiceOption>("WEB DEVELOPMENT");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const scrollToForm = () => {
    const form = document.getElementById("lets-build");
    if (form) {
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      const nameInput = document.getElementById("bld-inquiry-name");
      if (nameInput) {
        setTimeout(() => nameInput.focus(), 550);
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      className="prc-minimal-section"
      id="pricing"
      aria-labelledby="prc-minimal-title"
    >
      <div className="prc-minimal-container">
        {/* =========================================================================
            1. SECTION MASTHEAD & MINIMALIST HUD
            ========================================================================= */}
        <header className="prc-minimal-masthead" data-reveal>
          <div className="prc-minimal-badge-row">
            <span className="prc-minimal-badge">TRANSPARENT PRICING</span>
            <span className="prc-minimal-coords">
              HONEST RATES · ZERO HIDDEN AGENCY DRAG · PRODUCTION-GRADE
            </span>
          </div>

          <div className="prc-minimal-hero-split">
            <div className="prc-minimal-title-wrap">
              <h2 id="prc-minimal-title" className="prc-minimal-title">
                AFFORDABLE ARCHITECTURE.{" "}
                <span className="prc-minimal-title-serif">LEGITIMATE VALUE.</span>
              </h2>
              <p className="prc-minimal-lead">
                Senior engineering rigor without the bloated agency overhead. We deliver fixed-milestone codebases,
                verifiable sprint roadmaps, and 100% intellectual property ownership.
              </p>
            </div>

            {/* Custom Service Dropdown */}
            <div className="prc-minimal-controls">
              <div className="prc-service-dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className={`prc-service-trigger ${dropdownOpen ? "is-open" : ""}`}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={dropdownOpen}
                  aria-label="Select service category"
                >
                  <span className="prc-service-trigger-meta">
                    <span className="prc-service-trigger-kicker">SERVICE</span>
                    <span className="prc-service-trigger-label">{selectedService}</span>
                  </span>
                  <span className="prc-service-chevron-wrap" aria-hidden="true">
                    <svg
                      className="prc-service-chevron"
                      viewBox="0 0 24 24"
                      width="15"
                      height="15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </button>

                {dropdownOpen && (
                  <div className="prc-service-menu-surface">
                    <div className="prc-service-menu-header">SELECT SERVICE SCOPE</div>
                    <ul
                      className="prc-service-menu"
                      role="listbox"
                      aria-label="Services"
                    >
                      {SERVICE_OPTIONS.map((service) => {
                        const isSelected = service.id === selectedService;
                        return (
                          <li key={service.id} role="option" aria-selected={isSelected}>
                            <button
                              type="button"
                              className={`prc-service-option ${isSelected ? "is-selected" : ""}`}
                              onClick={() => {
                                setSelectedService(service.id);
                                setDropdownOpen(false);
                              }}
                            >
                              <span className="prc-service-option-text">
                                <span className="prc-service-option-title">{service.label}</span>
                                <span className="prc-service-option-sub">{service.subtitle}</span>
                              </span>
                              <span className="prc-service-option-check" aria-hidden="true">
                                {isSelected && (
                                  <svg
                                    viewBox="0 0 24 24"
                                    width="14"
                                    height="14"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                )}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* =========================================================================
            2. EDITORIAL PRICING CARDS (3-COLUMN SLEEK ARCHITECTURE)
            ========================================================================= */}
        <div className="prc-minimal-grid" data-reveal>
          {PRICING_BY_SERVICE[selectedService].map((tier) => {
            const price = tier.priceSprintINR;
            const timeline = tier.timelineSprint;

            return (
              <article
                key={tier.id}
                className={`prc-minimal-card ${tier.isPopular ? "is-popular" : ""}`}
              >
                {/* Popular Pill */}
                {tier.badge && (
                  <div className="prc-card-pill-wrap">
                    <span className="prc-card-pill">
                      {tier.isPopular && (
                        <span className="prc-pill-spark" aria-hidden="true">★</span>
                      )}
                      <span>{tier.badge}</span>
                    </span>
                  </div>
                )}

                {/* Tier Title & Tagline */}
                <div className="prc-card-masthead">
                  <h3 className="prc-card-title">{tier.name}</h3>
                  <p className="prc-card-tagline">{tier.tagline}</p>
                </div>

                {/* Price Display */}
                <div className="prc-card-price-block">
                  <div className="prc-card-price-row">
                    <span className="prc-card-price">{price}</span>
                    <span className="prc-card-period">
                      / flat milestone
                    </span>
                  </div>

                  <div className="prc-card-timeline">
                    <span className="prc-timeline-dot" aria-hidden="true" />
                    <span>{timeline}</span>
                  </div>
                </div>

                <p className="prc-card-desc">{tier.description}</p>

                {/* Deliverables Checklist */}
                <div className="prc-card-checklist">
                  <span className="prc-checklist-heading">DELIVERABLES &amp; SCOPE</span>
                  <ul>
                    {tier.deliverables.map((item, idx) => (
                      <li key={idx}>
                        <span className="prc-check-bullet" aria-hidden="true">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action CTA */}
                <div className="prc-card-cta-row">
                  <button
                    type="button"
                    onClick={scrollToForm}
                    className={`prc-minimal-btn ${tier.isPopular ? "btn-blue" : "btn-outline"}`}
                  >
                    <span>{tier.ctaText}</span>
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" className="prc-btn-arrow" aria-hidden="true">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

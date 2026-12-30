"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import useRevealOnScroll from "./useRevealOnScroll";
import "./PricingSection.css";

const SERVICE_OPTIONS = [
  {
    id: "WEB DEVELOPMENT",
    label: "Web Development",
    subtitle: "Business sites, SaaS platforms & AI web apps",
  },
  {
    id: "MOBILE APPLICATIONS",
    label: "Mobile Applications",
    subtitle: "Android, iOS & cross-platform mobile apps",
  },
  {
    id: "AI & AUTOMATION",
    label: "AI & Automation",
    subtitle: "Chatbots, custom AI agents & RAG workflows",
  },
  {
    id: "CREATIVE & BRANDING",
    label: "Creative & Branding",
    subtitle: "Brand identity, UI/UX design & motion video",
  },
  {
    id: "DIGITAL MARKETING",
    label: "Digital Marketing",
    subtitle: "SEO, social media, Google & Meta Ads",
  },
] as const;

type ServiceOption = (typeof SERVICE_OPTIONS)[number]["id"];

interface TierPlan {
  id: string;
  code: string;
  name: string;
  target: string;
  badge?: string;
  isPopular?: boolean;
  price: string;
  period: string;
  timeline: string;
  description: string;
  deliverables: string[];
  ctaText: string;
}

const PRICING_BY_SERVICE: Record<ServiceOption, TierPlan[]> = {
  "WEB DEVELOPMENT": [
    {
      id: "web-launch",
      code: "PACKAGE 01",
      name: "LAUNCH SITE",
      target: "Startups, professionals, local businesses & personal brands",
      isPopular: false,
      price: "₹4,999",
      period: "starting price",
      timeline: "10–15 working days",
      description:
        "A fast, responsive, search-ready website built with modern frontend engineering and clean UI/UX.",
      deliverables: [
        "Up to 5 custom-designed pages",
        "Next.js / React development & custom UI/UX",
        "Responsive mobile-first layout",
        "Contact forms & WhatsApp integration",
        "Basic on-page SEO, GA4 & Search Console setup",
        "Performance optimization & domain deployment",
        "Two revision rounds & 14-day bug warranty",
      ],
      ctaText: "START YOUR WEBSITE PROJECT",
    },
    {
      id: "web-growth",
      code: "PACKAGE 02",
      name: "GROWTH PLATFORM",
      target: "Growing businesses, startups & companies needing custom systems",
      badge: "MOST POPULAR",
      isPopular: true,
      price: "₹23,099",
      period: "starting price",
      timeline: "4–6 weeks",
      description:
        "Full-stack web application with custom backend, role-based access, admin dashboard, and payments.",
      deliverables: [
        "Full-stack Next.js / React application",
        "Custom Node.js backend & database architecture",
        "Authentication, authorization & RBAC",
        "Custom admin & business analytics dashboard",
        "REST API & payment gateway integrations",
        "Email & notification automation + CI/CD pipeline",
        "Technical documentation & 30-day bug warranty",
      ],
      ctaText: "BUILD YOUR PLATFORM",
    },
    {
      id: "web-ai-scale",
      code: "PACKAGE 03",
      name: "AI & SCALE",
      target: "Established businesses, enterprises & funded startups",
      isPopular: false,
      price: "₹31,999",
      period: "starting price",
      timeline: "6–12+ weeks",
      description:
        "Advanced digital infrastructure with custom AI agents, RAG pipelines, observability, and cloud scale.",
      deliverables: [
        "Custom AI integrations, assistants & agents",
        "Multi-model LLM & RAG knowledge-base systems",
        "Advanced workflow automation & custom APIs",
        "Enterprise dashboards, portals & access control",
        "Cloud infrastructure, monitoring & observability",
        "Security architecture, CI/CD & documentation",
        "45-day post-launch bug warranty",
      ],
      ctaText: "ENGINEER YOUR AI SOLUTION",
    },
  ],
  "MOBILE APPLICATIONS": [
    {
      id: "mob-android",
      code: "PACKAGE 01",
      name: "ANDROID MVP",
      target: "Businesses launching a dedicated Android product",
      isPopular: false,
      price: "₹25,089",
      period: "starting price",
      timeline: "4–6 weeks",
      description:
        "Production-ready Android MVP engineered with clean architecture, secure auth, and Play Store readiness.",
      deliverables: [
        "Native / Flutter Android application",
        "Custom mobile UI/UX design & prototyping",
        "Secure authentication & user profiles",
        "REST API & cloud database integration",
        "Push notifications & analytics setup",
        "Play Store release build & listing support",
        "30-day post-launch bug warranty",
      ],
      ctaText: "START ANDROID MVP",
    },
    {
      id: "mob-cross",
      code: "PACKAGE 02",
      name: "CROSS-PLATFORM APP",
      target: "Growing startups & brands targeting iOS and Android together",
      badge: "MOST POPULAR",
      isPopular: true,
      price: "₹38,999",
      period: "starting price",
      timeline: "6–10 weeks",
      description:
        "Unified iOS and Android mobile application with shared codebase, payments, and custom admin portal.",
      deliverables: [
        "iOS & Android app (Flutter / React Native)",
        "Custom backend APIs & database architecture",
        "Payment gateway & subscription integration",
        "Real-time notifications & deep linking",
        "Web admin dashboard for operations",
        "App Store & Play Store submission support",
        "30-day post-launch bug warranty",
      ],
      ctaText: "BUILD MOBILE APP",
    },
    {
      id: "mob-ios",
      code: "PACKAGE 03",
      name: "iOS MVP & SCALE",
      target: "Companies targeting Apple ecosystem & enterprise mobility",
      isPopular: false,
      price: "₹27,999",
      period: "starting price",
      timeline: "4–8 weeks",
      description:
        "Polished iOS application engineered for fluid gestures, security compliance, and App Store guidelines.",
      deliverables: [
        "Dedicated iOS application architecture",
        "Apple HIG-aligned UI/UX & micro-interactions",
        "Secure keychain auth & API integration",
        "Offline caching & APNs push notifications",
        "Crash reporting & performance telemetry",
        "TestFlight & App Store Connect deployment",
        "30-day post-launch bug warranty",
      ],
      ctaText: "LAUNCH iOS APP",
    },
  ],
  "AI & AUTOMATION": [
    {
      id: "ai-chatbot",
      code: "PACKAGE 01",
      name: "AI CHATBOT",
      target: "Businesses automating customer support & lead capture",
      isPopular: false,
      price: "₹8,999",
      period: "starting price",
      timeline: "7–10 working days",
      description:
        "Custom AI assistant trained on your business knowledge base and embedded directly into your website.",
      deliverables: [
        "Custom-trained AI support & lead chatbot",
        "Website & WhatsApp / CRM lead handoff",
        "Knowledge-base document ingestion",
        "Guardrails & fallback escalation rules",
        "Conversation logging & analytics view",
        "Domain deployment & integration",
        "14-day post-launch tuning & warranty",
      ],
      ctaText: "INTEGRATE AI CHATBOT",
    },
    {
      id: "ai-workflow",
      code: "PACKAGE 02",
      name: "WORKFLOW AUTOMATION",
      target: "Teams eliminating manual operations & repetitive tasks",
      badge: "MOST POPULAR",
      isPopular: true,
      price: "₹13,199",
      period: "starting price",
      timeline: "2–3 weeks",
      description:
        "End-to-end automated pipelines connecting your CRM, documents, email, and internal dashboards.",
      deliverables: [
        "Document processing & data extraction",
        "Third-party API & webhook integrations",
        "Automated CRM, email & alert workflows",
        "LLM classification & structured outputs",
        "Error handling & retry monitoring",
        "Technical workflow documentation",
        "30-day post-launch bug warranty",
      ],
      ctaText: "AUTOMATE WORKFLOWS",
    },
    {
      id: "ai-agents",
      code: "PACKAGE 03",
      name: "CUSTOM AI AGENTS",
      target: "Organizations deploying multi-step autonomous AI systems",
      isPopular: false,
      price: "₹24,999",
      period: "starting price",
      timeline: "3–6 weeks",
      description:
        "Custom multi-model AI agents with RAG retrieval, tool execution, and business intelligence dashboards.",
      deliverables: [
        "Custom autonomous AI agent architecture",
        "RAG & vector knowledge-base retrieval",
        "Multi-model LLM routing & prompt evals",
        "Tool-calling & internal API execution",
        "Business intelligence & trace dashboard",
        "Security & token cost guardrails",
        "30-day post-launch warranty",
      ],
      ctaText: "BUILD CUSTOM AI AGENT",
    },
  ],
  "CREATIVE & BRANDING": [
    {
      id: "cr-brand",
      code: "PACKAGE 01",
      name: "BRAND IDENTITY",
      target: "New businesses & founders building a cohesive visual presence",
      isPopular: false,
      price: "₹1,599",
      period: "starting price",
      timeline: "7–10 working days",
      description:
        "Distinctive logo system, typography pairing, color palette, and practical brand guidelines.",
      deliverables: [
        "Primary & secondary logo concepts",
        "Brand color system & typography rules",
        "Brand guidelines PDF & asset kit",
        "Social media profile & banner templates",
        "Print-ready vector files (SVG, PDF, PNG)",
        "Two structured revision rounds",
      ],
      ctaText: "DESIGN BRAND IDENTITY",
    },
    {
      id: "cr-uiux",
      code: "PACKAGE 02",
      name: "UI/UX DESIGN",
      target: "Product teams & startups designing web or mobile interfaces",
      badge: "MOST POPULAR",
      isPopular: true,
      price: "₹2,899",
      period: "starting price",
      timeline: "2–3 weeks",
      description:
        "Conversion-focused product design, interactive prototypes, and developer-ready component systems.",
      deliverables: [
        "User flows & information architecture",
        "High-fidelity responsive UI screens",
        "Interactive Figma click-through prototype",
        "Reusable component & token library",
        "Marketing banners & product graphics",
        "Developer handoff specifications",
      ],
      ctaText: "START UI/UX DESIGN",
    },
    {
      id: "cr-video",
      code: "PACKAGE 03",
      name: "VIDEO & MOTION",
      target: "Brands needing ongoing reels, edits & commercial motion graphics",
      isPopular: false,
      price: "₹399",
      period: "/ per video starting",
      timeline: "Monthly retainer",
      description:
        "Consistent short-form video editing, motion graphics, and promotional creatives built for engagement.",
      deliverables: [
        "Short-form reels & promotional edits",
        "Motion graphics & kinetic typography",
        "Social media creatives & ad visuals",
        "Color grading & audio balancing",
        "Platform-ready aspect ratios (9:16, 16:9)",
        "Structured monthly delivery cadence",
      ],
      ctaText: "START VIDEO PACKAGE",
    },
  ],
  "DIGITAL MARKETING": [
    {
      id: "dm-seo",
      code: "PACKAGE 01",
      name: "SEO MANAGEMENT",
      target: "Businesses growing organic search visibility & local Kolkata leads",
      isPopular: false,
      price: "₹899",
      period: "/ month",
      timeline: "Monthly retainer",
      description:
        "Technical, on-page, and local SEO execution to rank high-intent search queries sustainably.",
      deliverables: [
        "Technical SEO & site speed audit",
        "Keyword research & page optimization",
        "Local SEO & Google Business optimization",
        "Schema markup & Search Console tracking",
        "Monthly ranking & traffic report",
        "Ongoing search strategy adjustments",
      ],
      ctaText: "START SEO GROWTH",
    },
    {
      id: "dm-ads",
      code: "PACKAGE 02",
      name: "ADS MANAGEMENT",
      target: "Businesses scaling qualified leads through Google & Meta Ads",
      badge: "MOST POPULAR",
      isPopular: true,
      price: "₹3,799",
      period: "/ month",
      timeline: "Monthly retainer",
      description:
        "Targeted paid acquisition across Google and Meta with conversion tracking and ROI optimization.",
      deliverables: [
        "Google Ads & Meta Ads campaign setup",
        "Audience targeting & funnel structuring",
        "Conversion & pixel tracking setup",
        "Ad copywriting & creative direction",
        "Conversion rate optimization (CRO) notes",
        "Monthly performance & ROAS reporting",
      ],
      ctaText: "LAUNCH AD CAMPAIGNS",
    },
    {
      id: "dm-social",
      code: "PACKAGE 03",
      name: "SOCIAL MEDIA",
      target: "Brands building consistent presence on Instagram & Facebook",
      isPopular: false,
      price: "₹2,199",
      period: "/ month",
      timeline: "Monthly retainer",
      description:
        "Structured social content calendar, creative design, and audience growth management.",
      deliverables: [
        "Instagram & Facebook content management",
        "Monthly content calendar & copywriting",
        "Custom social posts & carousel designs",
        "Hashtag & reach optimization",
        "Engagement & insights tracking",
        "Monthly digital strategy review",
      ],
      ctaText: "GROW SOCIAL PRESENCE",
    },
  ],
};

const FAQS = [
  {
    q: "Can I request custom functionality?",
    a: "Yes. All listed prices are starting prices. Custom modules, third-party integrations, or specialized workflows are scoped during discovery and quoted transparently in your proposal.",
  },
  {
    q: "Do you develop mobile applications?",
    a: "Yes. We build Android MVPs (starting at ₹25,089), iOS MVPs (starting at ₹27,999), and cross-platform iOS & Android applications (starting at ₹38,999).",
  },
  {
    q: "Do you offer AI automation?",
    a: "Yes. Through EPIC INTELLIGENCE, we deliver AI chatbot integrations (₹8,999+), business workflow automation (₹13,199+), and custom AI agents with RAG systems (₹24,999+).",
  },
  {
    q: "Is hosting included?",
    a: "Domain registration, cloud hosting, infrastructure, and third-party subscriptions are quoted separately unless explicitly included in your agreed proposal.",
  },
  {
    q: "Who owns the source code?",
    a: "You receive agreed intellectual property and full source-code ownership upon completion of full project payment.",
  },
  {
    q: "Do you provide maintenance?",
    a: "Yes. Every project includes a post-launch bug warranty (14 to 45 days depending on tier), and ongoing website maintenance plans start at ₹2,999/month.",
  },
  {
    q: "How do project payments work?",
    a: "Payments follow structured project milestones defined in your written proposal—ensuring clarity and accountability at every stage.",
  },
  {
    q: "Can I upgrade my existing website?",
    a: "Yes. We handle website redesigns, performance optimization, SEO upgrades, and adding new full-stack or AI capabilities to existing platforms.",
  },
];

export default function PricingSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useRevealOnScroll(sectionRef);

  const [selectedService, setSelectedService] = useState<ServiceOption>("WEB DEVELOPMENT");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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

  const activeServiceLabel =
    SERVICE_OPTIONS.find((s) => s.id === selectedService)?.label ?? "Web Development";

  return (
    <section
      ref={sectionRef}
      className="prc-minimal-section"
      id="pricing"
      aria-labelledby="prc-minimal-title"
    >
      <div className="prc-minimal-container">
        {/* =========================================================================
            1. SECTION MASTHEAD & SERVICE SELECTOR
            ========================================================================= */}
        <header className="prc-minimal-masthead" data-reveal>
          <div className="prc-minimal-badge-row">
            <span className="prc-minimal-badge">SERVICES &amp; TRANSPARENT PRICING</span>
            <span className="prc-minimal-coords">
              KOLKATA · INDIA &amp; GLOBAL · STARTING RATES IN INR
            </span>
          </div>

          <div className="prc-minimal-hero-split">
            <div className="prc-minimal-title-wrap">
              <h2 id="prc-minimal-title" className="prc-minimal-title">
                AFFORDABLE ARCHITECTURE.{" "}
                <span className="prc-minimal-title-serif">LEGITIMATE VALUE.</span>
              </h2>
              <p className="prc-minimal-lead">
                Custom software engineering, digital experiences, AI automation, branding, and
                growth—structured with transparent starting rates and clear milestones.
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
                    <span className="prc-service-trigger-label">{activeServiceLabel}</span>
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
                    <ul className="prc-service-menu" role="listbox" aria-label="Services">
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
            2. THREE PROMINENT PRICING CARDS
            ========================================================================= */}
        <div className="prc-minimal-grid" data-reveal>
          {PRICING_BY_SERVICE[selectedService].map((tier) => (
            <article
              key={tier.id}
              className={`prc-minimal-card ${tier.isPopular ? "is-popular" : ""}`}
            >
              {/* Centered Badge (Middle Card Only, no star icon) */}
              {tier.isPopular && tier.badge && (
                <div className="prc-card-pill-wrap">
                  <span className="prc-card-pill">
                    <span>{tier.badge}</span>
                  </span>
                </div>
              )}

              {/* Tier Title & Target Audience */}
              <div className="prc-card-masthead">
                <span className="prc-card-code">{tier.code}</span>
                <h3 className="prc-card-title">{tier.name}</h3>
                <p className="prc-card-tagline">{tier.target}</p>
              </div>

              {/* Price & Plain Delivery Timeline */}
              <div className="prc-card-price-block">
                <div className="prc-card-price-row">
                  <span className="prc-card-price">{tier.price}</span>
                  <span className="prc-card-period">{tier.period}</span>
                </div>

                <span className="prc-card-timeline-plain">Delivery: {tier.timeline}</span>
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
                  <svg
                    viewBox="0 0 24 24"
                    width="13"
                    height="13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="prc-btn-arrow"
                    aria-hidden="true"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="prc-starting-footnote" data-reveal>
          All package prices are starting prices in INR. Complex functionality and custom integrations are quoted separately.
        </p>

        {/* =========================================================================
            3. FREQUENTLY ASKED QUESTIONS
            ========================================================================= */}
        <div className="prc-subblock" data-reveal>
          <div className="prc-subblock-head">
            <span className="prc-subblock-kicker">FAQ</span>
            <h3 className="prc-subblock-title">Frequently Asked Questions</h3>
          </div>

          <div className="prc-faq-grid">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`prc-faq-item ${isOpen ? "is-open" : ""}`}>
                  <button
                    type="button"
                    className="prc-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="prc-faq-icon" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && <p className="prc-faq-answer">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            7. FINAL CTA
            ========================================================================= */}
        <div className="prc-final-cta" data-reveal>
          <div className="prc-final-cta-copy">
            <h3 className="prc-final-cta-title">
              LET&rsquo;S BUILD SOMETHING THAT MOVES YOUR BUSINESS FORWARD.
            </h3>
            <p className="prc-final-cta-desc">
              From your first digital presence to complex software platforms, EPIC STUDIO brings
              technology, design and strategy together to create meaningful business outcomes.
            </p>
          </div>
          <div className="prc-final-cta-actions">
            <button type="button" onClick={scrollToForm} className="prc-final-btn-primary">
              START A PROJECT
            </button>
            <Link href="/contact" className="prc-final-btn-secondary">
              BOOK A CONSULTATION
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

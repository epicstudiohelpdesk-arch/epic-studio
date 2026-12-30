"use client";

import React, { useState, useRef, useEffect, useCallback, memo, startTransition } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import AuthModal, { type AuthUserSession } from "./AuthModal";
import { identifyVisitor } from "@/lib/consent-tracker";

const SearchModal = dynamic(() => import("./SearchModal"));
const ExpertModal = dynamic(() => import("./ExpertModal"));
const EngineeringLivePreview = dynamic(() => import("./LivePreviews").then((m) => m.EngineeringLivePreview));
const AILivePreview = dynamic(() => import("./LivePreviews").then((m) => m.AILivePreview));
const GovTechLivePreview = dynamic(() => import("./LivePreviews").then((m) => m.GovTechLivePreview));
const CreativeLivePreview = dynamic(() => import("./LivePreviews").then((m) => m.CreativeLivePreview));
const CloudLivePreview = dynamic(() => import("./LivePreviews").then((m) => m.CloudLivePreview));
const GrowthLivePreview = dynamic(() => import("./LivePreviews").then((m) => m.GrowthLivePreview));
const MobileLivePreview = dynamic(() => import("./LivePreviews").then((m) => m.MobileLivePreview));
const LabsLivePreview = dynamic(() => import("./LivePreviews").then((m) => m.LabsLivePreview));
import { DIWALI_DECOR_ENABLED } from "@/components/diwali-decor/config";

const RopeLantern = dynamic(() => import("@/components/diwali-decor/RopeLantern"), { ssr: false });
const HeaderLightStrip = dynamic(() => import("@/components/diwali-decor/HeaderLightStrip"), { ssr: false });

interface DivisionItem {
  name: string;
  desc: string;
  iconSvg: React.ReactNode;
}

interface SolutionItem {
  name: string;
  badge?: string;
  desc: string;
  iconSvg: React.ReactNode;
}

interface IndustryItem {
  name: string;
  tag: string;
  iconSvg: React.ReactNode;
}

const DIVISIONS_DATA: DivisionItem[] = [
  {
    name: "Engineering",
    desc: "Enterprise software, high-throughput web apps, distributed SaaS platforms, APIs, and microservices.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    name: "Mobile",
    desc: "Native iOS & Android, Flutter, React Native, and offline-first mobile client architecture.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="3" />
        <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="3" />
      </svg>
    ),
  },
  {
    name: "Creative",
    desc: "Design systems, spatial UI/UX, product design architecture, and WebGL motion graphics.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
  {
    name: "AI",
    desc: "Autonomous workflow agents, deterministic LLM orchestration, and internal intelligence meshes.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
      </svg>
    ),
  },
  {
    name: "Cloud",
    desc: "Multi-region Kubernetes, automated CI/CD pipelines, zero-downtime rollouts, and infrastructure as code.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
  },
  {
    name: "Growth",
    desc: "Product telemetry, conversion funnel optimization, precision SEO, and attribution loops.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </svg>
    ),
  },
  {
    name: "GovTech",
    desc: "Digital public infrastructure, high-concurrency citizen portals, and sovereign compliance architectures.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18M3 10h18M5 10v11M9 10v11M15 10v11M19 10v11M12 2L2 7h20L12 2z" />
      </svg>
    ),
  },
  {
    name: "Labs",
    desc: "Experimental research, spatial computing, protocol innovation, and open-source tooling.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55A1 1 0 0 0 5.611 22h12.778a1 1 0 0 0 .891-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
        <line x1="8.5" y1="2" x2="15.5" y2="2" />
      </svg>
    ),
  },
];

const SOLUTIONS_DATA: SolutionItem[] = [
  {
    name: "Launch a Startup",
    desc: "Full-stack MVP architecture, scalable cloud foundation, and rapid go-to-market execution.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    ),
  },
  {
    name: "Modernize Existing Software",
    desc: "Refactor legacy monolithic codebases into modular, resilient microservices.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    name: "Build a Digital Product",
    desc: "Responsive web & native mobile applications engineered for high engagement and low latency.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    name: "AI Workflow Automation",
    desc: "Deploy deterministic multi-agent engines, enterprise LLMs, and internal automation meshes.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <circle cx="15.5" cy="8.5" r="1.5" />
        <path d="M9 15h6" />
      </svg>
    ),
  },
  {
    name: "Government Digitalization",
    desc: "High-security citizen platforms, verified identity management, and digital public infrastructure.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18M3 10h18M5 10v11M9 10v11M15 10v11M19 10v11M12 2L2 7h20L12 2z" />
      </svg>
    ),
  },
  {
    name: "Cloud Transformation",
    desc: "Kubernetes orchestration, automated CI/CD pipelines, and multi-cloud resilience.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
  },
  {
    name: "Design OS & Brand Systems",
    desc: "Unified tokenized component systems, Figma-to-code pipelines, and visual brand architecture.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <path d="M2 2l7.586 7.586" />
        <circle cx="11" cy="11" r="2" />
      </svg>
    ),
  },
  {
    name: "Growth & Telemetry",
    desc: "Product analytics loops, conversion funnel instrumentation, and performance marketing infrastructure.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    ),
  },
  {
    name: "Managed Reliability & SLAs",
    desc: "24/7 technical operations, 99.99% uptime monitoring, and proactive infrastructure maintenance.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
  {
    name: "Digital Transformation",
    desc: "End-to-end modernization across engineering pods, operational workflows, and software delivery.",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
];

const INDUSTRIES_LIST: IndustryItem[] = [
  {
    name: "Government",
    tag: "Citizen Infrastructure",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21h18M3 10h18M5 10v11M9 10v11M15 10v11M19 10v11M12 2L2 7h20L12 2z" />
      </svg>
    ),
  },
  {
    name: "Healthcare",
    tag: "HIPAA Compliant",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
  },
  {
    name: "Education",
    tag: "EdTech Platforms",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
    ),
  },
  {
    name: "Retail",
    tag: "Omnichannel Commerce",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    ),
  },
  {
    name: "Manufacturing",
    tag: "IoT & Supply Chain",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
  {
    name: "Finance",
    tag: "FinTech & Banking",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    ),
  },
  {
    name: "Construction",
    tag: "BIM & Operations",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 22h20M13 6l6 6M10 9l6 6M7 12l6 6M4 15l6 6" />
      </svg>
    ),
  },
  {
    name: "Hospitality",
    tag: "Booking Engines",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    name: "Real Estate",
    tag: "PropTech Systems",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
        <line x1="9" y1="22" x2="9" y2="2" />
        <line x1="15" y1="22" x2="15" y2="2" />
        <line x1="4" y1="8" x2="20" y2="8" />
        <line x1="4" y1="14" x2="20" y2="14" />
      </svg>
    ),
  },
  {
    name: "Logistics",
    tag: "Fleet & Tracking",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    name: "NGOs",
    tag: "Impact Portals",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    name: "Media & Creators",
    tag: "Streaming Platforms",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    ),
  },
  {
    name: "Sports",
    tag: "Fan Engagement",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    ),
  },
  {
    name: "Startups",
    tag: "Scale & Venture",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    name: "SMEs",
    tag: "Operations Hub",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3h18v18H3zM9 9h6v6H9z" />
      </svg>
    ),
  },
  {
    name: "Enterprises",
    tag: "High Availability",
    iconSvg: (
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
  },
];

const NAV_TABS = [
  { label: "Divisions", key: "Divisions", count: "8 Units", href: "/services" },
  { label: "Solutions", key: "Solutions", count: "10 Packages", href: "/services" },
  { label: "Industries", key: "Industries", count: "11 Sectors", href: "/work" },
];

// Memoized: the header never re-renders when parent hero state flips acts
function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [lastActiveTab, setLastActiveTab] = useState<string>("Divisions");
  const [featuredDivisionIndex, setFeaturedDivisionIndex] = useState<number>(0);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [expertModalOpen, setExpertModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUserSession | null>(null);

  // Automatically detect previously signed-in user session in this browser
  useEffect(() => {
    let active = true;
    try {
      const saved = localStorage.getItem("epic_user_session");
      if (saved) setAuthUser(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }

    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.authenticated && data.user) {
          setAuthUser(data.user);
          try {
            localStorage.setItem("epic_user_session", JSON.stringify(data.user));
          } catch {
            // Ignore storage errors
          }
          void identifyVisitor(data.user.email, {
            name: data.user.name,
            email: data.user.email,
          });
        } else {
          setAuthUser(null);
          try {
            localStorage.removeItem("epic_user_session");
          } catch {
            // Ignore storage errors
          }
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileOpenTab, setMobileOpenTab] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDesktopScreen, setIsDesktopScreen] = useState(false);
  const [isConvergeModalOpen, setIsConvergeModalOpen] = useState(false);
  const leaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const enterTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const headerWrapperRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuPanelRef = useRef<HTMLDivElement | null>(null);
  const hamburgerBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuOpenRef = useRef(false);
  const isScrolledRef = useRef(false);
  const lastToggleRef = useRef(0);

  // Independent Rope Lantern anchor tracking (detached from navbar, aligned to slot beside Join Us)
  const lanternSlotRef = useRef<HTMLDivElement | null>(null);
  const lanternLeftRef = useRef<number | null>(null);
  const [lanternLeft, setLanternLeft] = useState<number | null>(null);

  const updateLanternPosition = useCallback(() => {
    if (lanternSlotRef.current) {
      const rect = lanternSlotRef.current.getBoundingClientRect();
      if ((rect.width > 0 || rect.left > 0) && lanternLeftRef.current !== rect.left) {
        lanternLeftRef.current = rect.left;
        setLanternLeft(rect.left);
      }
    }
  }, []);

  useEffect(() => {
    if (!isDesktopScreen) return;
    updateLanternPosition();
    window.addEventListener("resize", updateLanternPosition, { passive: true });
    const rafId = requestAnimationFrame(updateLanternPosition);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateLanternPosition);
    };
  }, [isDesktopScreen, updateLanternPosition]);

  // Synchronize lantern anchor when header scrolled state changes (zero per-scroll-tick DOM reflows)
  useEffect(() => {
    if (!isDesktopScreen) return;
    updateLanternPosition();
  }, [isScrolled, isDesktopScreen, updateLanternPosition]);

  // Monitor screen size to mount desktop-only physics components (HeaderLightStrip, RopeLantern)
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktopScreen(typeof window !== "undefined" && window.innerWidth > 768);
    };
    checkDesktop();
    window.addEventListener("resize", checkDesktop, { passive: true });
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  // Cleanup hover timers on unmount
  useEffect(() => {
    return () => {
      if (enterTimeoutRef.current) clearTimeout(enterTimeoutRef.current);
      if (leaveTimeoutRef.current) clearTimeout(leaveTimeoutRef.current);
    };
  }, []);

  // Track left-side converge modal state to disable navbar hover & clicks while modal is active
  useEffect(() => {
    const onModalOpen = () => {
      setIsConvergeModalOpen(true);
      if (enterTimeoutRef.current) {
        clearTimeout(enterTimeoutRef.current);
        enterTimeoutRef.current = null;
      }
      if (leaveTimeoutRef.current) {
        clearTimeout(leaveTimeoutRef.current);
        leaveTimeoutRef.current = null;
      }
      setActiveTab(null);
    };

    const onModalClose = () => {
      setIsConvergeModalOpen(false);
    };

    window.addEventListener("converge-modal:open", onModalOpen);
    window.addEventListener("converge-modal:opened", onModalOpen);
    window.addEventListener("converge-modal:closed", onModalClose);
    window.addEventListener("doors:closed", onModalClose);

    return () => {
      window.removeEventListener("converge-modal:open", onModalOpen);
      window.removeEventListener("converge-modal:opened", onModalOpen);
      window.removeEventListener("converge-modal:closed", onModalClose);
      window.removeEventListener("doors:closed", onModalClose);
    };
  }, []);

  // Track scroll position to update navbar background state with zero per-frame DOM churn.
  // Combines native IntersectionObserver on a top sentinel (compositor-timed on touch devices)
  // with a passive window scroll fallback for instant mobile background transitions.
  useEffect(() => {
    const updateHeaderClasses = (scrolled: boolean) => {
      const wrapper = headerWrapperRef.current;
      if (!wrapper) return;
      wrapper.classList.toggle("header-scrolled", scrolled);
      if (!activeTab && !mobileMenuOpenRef.current) {
        wrapper.classList.toggle("header-active-white", scrolled);
      }
    };

    const applyScrolledState = (nextScrolled: boolean) => {
      if (isScrolledRef.current !== nextScrolled) {
        isScrolledRef.current = nextScrolled;
        updateHeaderClasses(nextScrolled);
        startTransition(() => {
          setIsScrolled(nextScrolled);
        });
      }
    };

    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      applyScrolledState(scrollY > 2);
    };

    // Synchronous initial check on mount or tab/menu flip
    const initialScrolled = (window.scrollY || document.documentElement.scrollTop) > 2;
    isScrolledRef.current = initialScrolled;
    updateHeaderClasses(initialScrolled);
    setIsScrolled(initialScrolled);

    // Dynamic top sentinel for instant compositor-driven intersection detection on touch devices
    let sentinel = document.getElementById("nav-scroll-sentinel");
    let createdSentinel = false;
    if (!sentinel && typeof document !== "undefined") {
      sentinel = document.createElement("div");
      sentinel.id = "nav-scroll-sentinel";
      sentinel.setAttribute("aria-hidden", "true");
      sentinel.style.cssText =
        "position:absolute;top:0;left:0;width:1px;height:2px;pointer-events:none;opacity:0;z-index:-9999;";
      document.body.prepend(sentinel);
      createdSentinel = true;
    }

    let observer: IntersectionObserver | null = null;
    if (sentinel && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          applyScrolledState(!entry.isIntersecting);
        },
        { threshold: 0 }
      );
      observer.observe(sentinel);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (observer) {
        observer.disconnect();
      }
      if (createdSentinel && sentinel && sentinel.parentNode) {
        sentinel.parentNode.removeChild(sentinel);
      }
    };
  }, [activeTab, mobileMenuOpen]);

  // Auto-rotate the featured division preview on the right panel only.
  // This never changes the selected state of the division buttons.
  useEffect(() => {
    if (activeTab === "Divisions") {
      const interval = setInterval(() => {
        setFeaturedDivisionIndex((prev) => (prev + 1) % DIVISIONS_DATA.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  // Lock page scroll while a mega menu flyout is open.
  useEffect(() => {
    if (activeTab) {
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;

      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      return () => {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
      };
    }
  }, [activeTab]);

  // Lock background page scroll + close on Escape while the mobile drawer is open.
  useEffect(() => {
    if (mobileMenuOpen) {
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;

      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";

      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMobileMenuOpen(false);
      };
      window.addEventListener("keydown", onKey);

      return () => {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        window.removeEventListener("keydown", onKey);
      };
    }
  }, [mobileMenuOpen]);

  // Hover Intent: Delay menu opening slightly so brief cursor swipes don't trigger dropdowns
  const HOVER_INTENT_DELAY = 180; // ms hover dwell required before list appears

  const handleMouseEnter = (key: string) => {
    // If the left modal is active, do not respond to hover or show any list
    if (
      isConvergeModalOpen ||
      (typeof document !== "undefined" &&
        (document.body.classList.contains("converge-page-open") ||
          document.documentElement.classList.contains("converge-page-open")))
    ) {
      return;
    }

    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
    if (enterTimeoutRef.current) {
      clearTimeout(enterTimeoutRef.current);
      enterTimeoutRef.current = null;
    }

    // If another dropdown tab is already open, transition quickly (100ms)
    // If opening from closed state, require intentional hover dwell (180ms)
    const delay = activeTab ? 100 : HOVER_INTENT_DELAY;

    enterTimeoutRef.current = setTimeout(() => {
      // Re-verify modal is not open before setting tab active
      if (
        typeof document !== "undefined" &&
        (document.body.classList.contains("converge-page-open") ||
          document.documentElement.classList.contains("converge-page-open"))
      ) {
        return;
      }
      setActiveTab(key);
      setLastActiveTab(key);
      enterTimeoutRef.current = null;
    }, delay);
  };

  const cancelClose = () => {
    if (
      isConvergeModalOpen ||
      (typeof document !== "undefined" &&
        (document.body.classList.contains("converge-page-open") ||
          document.documentElement.classList.contains("converge-page-open")))
    ) {
      setActiveTab(null);
      return;
    }
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
  };

  const handleMouseLeave = () => {
    // If cursor leaves before hover dwell completes, cancel opening
    if (enterTimeoutRef.current) {
      clearTimeout(enterTimeoutRef.current);
      enterTimeoutRef.current = null;
    }

    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
    }
    leaveTimeoutRef.current = setTimeout(() => {
      setActiveTab(null);
      leaveTimeoutRef.current = null;
    }, 200);
  };

  const handleNonDropdownEnter = () => {
    if (enterTimeoutRef.current) {
      clearTimeout(enterTimeoutRef.current);
      enterTimeoutRef.current = null;
    }
    if (leaveTimeoutRef.current) {
      clearTimeout(leaveTimeoutRef.current);
      leaveTimeoutRef.current = null;
    }
    setActiveTab(null);
  };

  const currentTab = activeTab || lastActiveTab;
  const isMenuOpen = Boolean(activeTab);
  const isHeaderWhite = isMenuOpen || isScrolled || mobileMenuOpen;

  const activeDivision = DIVISIONS_DATA[featuredDivisionIndex];

  const openMobileMenu = () => {
    mobileMenuOpenRef.current = true;
    setActiveTab(null);
    setMobileMenuOpen(true);
    if (headerWrapperRef.current) {
      headerWrapperRef.current.classList.add("header-active-white");
    }
    if (mobileMenuPanelRef.current) {
      mobileMenuPanelRef.current.classList.add("mobile-menu-open");
    }
    if (hamburgerBtnRef.current) {
      hamburgerBtnRef.current.classList.add("is-open");
      hamburgerBtnRef.current.setAttribute("aria-expanded", "true");
    }
  };

  const closeMobileMenu = () => {
    mobileMenuOpenRef.current = false;
    setMobileMenuOpen(false);
    setMobileOpenTab(null);
    if (mobileMenuPanelRef.current) {
      mobileMenuPanelRef.current.classList.remove("mobile-menu-open");
    }
    if (hamburgerBtnRef.current) {
      hamburgerBtnRef.current.classList.remove("is-open");
      hamburgerBtnRef.current.setAttribute("aria-expanded", "false");
    }
    if (headerWrapperRef.current) {
      const isNowScrolled = (window.scrollY || document.documentElement.scrollTop) > 2;
      isScrolledRef.current = isNowScrolled;
      headerWrapperRef.current.classList.toggle("header-scrolled", isNowScrolled);
      headerWrapperRef.current.classList.toggle("header-active-white", isNowScrolled);
      startTransition(() => {
        setIsScrolled(isNowScrolled);
      });
    }
  };

  const toggleMobileMenu = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const now = Date.now();
    if (now - lastToggleRef.current < 250) {
      return;
    }
    lastToggleRef.current = now;
    if (mobileMenuOpenRef.current) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  };

  useEffect(() => {
    closeMobileMenu();
  }, [pathname]);

  const toggleMobileTab = (key: string) => {
    setMobileOpenTab((prev) => (prev === key ? null : key));
  };

  const openExpertModal = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setActiveTab(null);
    closeMobileMenu();
    router.push("/contact");
  };

  return (
    <>
      {/* Independent Free-Hanging Rope Lantern (Anchored to Viewport Ceiling, Completely Detached from Navbar) */}
      {DIWALI_DECOR_ENABLED && isDesktopScreen && (
        <div
          className="independent-rope-lantern-host"
          style={{
            left: lanternLeft != null ? `${lanternLeft}px` : undefined,
            right: lanternLeft != null ? undefined : "clamp(160px, 15vw, 210px)",
          }}
          aria-hidden="true"
        >
          <RopeLantern />
        </div>
      )}

      <div
        ref={headerWrapperRef}
        className={`header-wrapper ${isHeaderWhite ? "header-active-white" : ""} ${isScrolled ? "header-scrolled" : ""} ${isMenuOpen ? "header-hover-active" : ""}`}
        onMouseEnter={cancelClose}
        onMouseLeave={handleMouseLeave}
      >
        <div className="header-bg" aria-hidden="true" />
        <header className="site-header">
          {/* Brand Logo & Light Strip */}
          <div className="header-brand-wrap">
            <Link className="brand" href="/" aria-label="EPIC STUDIO home">
              <span className="brand-logo" aria-hidden="true">
                <img
                  src="/brand_logo/dark.webp"
                  alt="EPIC STUDIO Logo"
                  className="brand-logo-img brand-logo-dark"
                  width={60}
                  height={60}
                />
                <img
                  src="/brand_logo/light.webp"
                  alt="EPIC STUDIO Logo"
                  className="brand-logo-img brand-logo-light"
                  width={60}
                  height={60}
                />
              </span>
              <span className="brand-text">
                <strong>EPIC STUDIO</strong>
                <small>Multidisciplinary Tech & Design</small>
              </span>
            </Link>

            {/* Festive Hanging Fairy Light Strip positioned right beside the brand textual (Hero section only on tablet & desktop) */}
            {DIWALI_DECOR_ENABLED && pathname === "/" && isDesktopScreen && (
              <div className="hidden md:block">
                <HeaderLightStrip isScrolled={isScrolled} />
              </div>
            )}
          </div>

          {/* Nav Items */}
          <nav className="main-nav" aria-label="Primary navigation">
            {NAV_TABS.map((item) => {
              const isOpen = activeTab === item.key;
              return (
                <a
                  href={item.href}
                  key={item.key}
                  className={`nav-link-item ${isOpen ? "active" : ""}`}
                  onMouseEnter={() => handleMouseEnter(item.key)}
                  onMouseLeave={handleMouseLeave}
                >
                  <span>{item.label}</span>
                  <span className="nav-animated-bar" />
                  <svg
                    className={`nav-chevron ${isOpen ? "chevron-up" : ""}`}
                    viewBox="0 0 24 24"
                    width="10"
                    height="10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </a>
              );
            })}

            {/* Standalone Direct Work Button (Simple button, no dropdown chevron, no hover flyout) */}
            <Link
              href="/work"
              className={`nav-link-item nav-link-direct ${pathname === "/work" ? "active" : ""}`}
              onMouseEnter={handleNonDropdownEnter}
            >
              <span>Work</span>
              <span className="nav-animated-bar" />
            </Link>

            {/* Standalone Direct Domains Button (No dropdown chevron, no mega-menu card on hover) */}
            <Link
              href="/domains"
              className={`nav-link-item nav-link-direct ${pathname === "/domains" ? "active" : ""}`}
              onMouseEnter={handleNonDropdownEnter}
            >
              <span>Domains</span>
              <span className="nav-animated-bar" />
            </Link>
          </nav>

          {/* Header Right Actions */}
          <div className="header-actions">
            {/* Slot placeholder maintaining exact Join Us position without attaching lantern to navbar */}
            {isDesktopScreen && (
              <div
                ref={lanternSlotRef}
                className="hidden md:block rope-lantern-slot"
                style={{
                  width: "calc(36 * var(--u, 1px))",
                  height: "calc(36 * var(--u, 1px))",
                  flexShrink: 0,
                  pointerEvents: "none",
                  visibility: "hidden",
                }}
                aria-hidden="true"
              />
            )}

            {/* Login / Account Modal Button */}
            <button
              type="button"
              className="join-pill"
              onClick={() => setAuthModalOpen(true)}
              onMouseEnter={handleNonDropdownEnter}
              aria-label="Login or Sign Up"
            >
              <span className="join-pill-text">
                {authUser ? authUser.name.split(" ")[0] : "Login"}
              </span>
            </button>

            {/* Join Us Button */}
            <Link
              href="/join"
              className="join-pill"
              onMouseEnter={handleNonDropdownEnter}
              aria-label="Join EPIC Studio"
            >
              <span className="join-pill-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" />
                  <line x1="22" y1="11" x2="16" y2="11" />
                </svg>
              </span>
              <span className="join-pill-text">Join Us</span>
            </Link>

            {/* Mobile Contact Us Button (replaces Join Us on mobile top bar) */}
            <Link
              href="/contact"
              className={`mobile-contact-pill ${pathname === "/contact" ? "active" : ""}`}
              aria-label="Contact EPIC Studio"
            >
              <span className="mobile-contact-pill-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <span className="mobile-contact-pill-text">Contact Us</span>
            </Link>

            {/* Consultation Button */}
            <Link
              className={`phone-pill ${pathname === "/contact" ? "active" : ""}`}
              href="/contact"
              onMouseEnter={handleNonDropdownEnter}
            >
              <span className="phone-pill-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </span>
              <span className="phone-pill-text">
                <small>Book Consultation</small>
                Talk with Expert
              </span>
              <span className="phone-pill-arrow" aria-hidden="true">
                →
              </span>
            </Link>

            {/* Hamburger Menu Trigger (mobile only) */}
            <button
              ref={hamburgerBtnRef}
              className={`hamburger-btn ${mobileMenuOpen ? "is-open" : ""}`}
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={toggleMobileMenu}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleMobileMenu();
              }}
            >
              <span className="hamburger-line" aria-hidden="true" />
              <span className="hamburger-line" aria-hidden="true" />
              <span className="hamburger-line" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Universal Flyout Mega Menu Panel */}
        <div
          className={`mega-menu-panel ${isMenuOpen ? "panel-open" : ""}`}
          onMouseEnter={cancelClose}
          onMouseLeave={handleMouseLeave}
        >
          <div className="mega-menu-inner">

            {/* ========================================================================= */}
            {/* 1. DIVISIONS FLYOUT */}
            {/* ========================================================================= */}
            {currentTab === "Divisions" && (
              <div className="universal-flyout-grid">
                {/* LEFT: Brand Story / Mini Landing Page */}
                <div className="flyout-col-left">
                  <span className="flyout-section-tag">01 / DIVISIONS</span>
                  <h2 className="flyout-headline">
                    Multidisciplinary Technical Excellence
                  </h2>
                  <p className="flyout-paragraph">
                    Every division combines senior systems architecture, bespoke product design, and AI research to build resilient software platforms.
                  </p>
                  <div className="flyout-metrics-row">
                    <div className="mini-metric">
                      <strong>8</strong>
                      <span>Specialized Pods</span>
                    </div>
                    <div className="mini-metric">
                      <strong>50+</strong>
                      <span>Services</span>
                    </div>
                    <div className="mini-metric">
                      <strong>100%</strong>
                      <span>Direct Ownership</span>
                    </div>
                  </div>
                  <Link href="/services" className="flyout-cta-btn">
                    <span>Explore All Divisions</span>
                    <span className="cta-arrow">→</span>
                  </Link>
                </div>

                {/* CENTER: Primary Categories */}
                <div className="flyout-col-center">
                  <div className="divisions-grid">
                    {DIVISIONS_DATA.map((item, idx) => (
                      <div
                        key={item.name}
                        className="division-card"
                        onMouseEnter={() => {
                          setFeaturedDivisionIndex(idx);
                        }}
                        onClick={openExpertModal}
                      >
                        <span className="division-icon">
                          {item.iconSvg}
                        </span>
                        <div className="division-meta">
                          <h3>{item.name}</h3>
                          <p>{item.desc}</p>
                        </div>
                        <svg
                          className="division-arrow"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M5 12h14M13 6l6 6-6 6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RIGHT: Featured Division & Live Preview */}
                <div className="flyout-col-right">
                  <div className="featured-card">
                    <div className="featured-top-bar">
                      <span className="featured-label">Featured Division</span>
                      <span className="rotation-indicator">
                        {String(featuredDivisionIndex + 1).padStart(2, "0")} /{" "}
                        {String(DIVISIONS_DATA.length).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="featured-title">{activeDivision.name}</h3>
                    <p className="featured-desc">{activeDivision.desc}</p>

                    {/* Live preview panel based on active division */}
                    <div className="featured-preview-container">
                      {activeDivision.name === "Engineering" && <EngineeringLivePreview />}
                      {activeDivision.name === "AI" && <AILivePreview />}
                      {activeDivision.name === "GovTech" && <GovTechLivePreview />}
                      {activeDivision.name === "Creative" && <CreativeLivePreview />}
                      {activeDivision.name === "Cloud" && <CloudLivePreview />}
                      {activeDivision.name === "Growth" && <GrowthLivePreview />}
                      {activeDivision.name === "Mobile" && <MobileLivePreview />}
                      {activeDivision.name === "Labs" && <LabsLivePreview />}
                    </div>

                    <Link href="/services/software-engineering" className="featured-learn-btn">
                      <span>Explore {activeDivision.name}</span>
                      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M5 12h14M13 6l6 6-6 6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 2. SOLUTIONS FLYOUT */}
            {/* ========================================================================= */}
            {currentTab === "Solutions" && (
              <div className="universal-flyout-grid">
                {/* LEFT: Mini Landing Page */}
                <div className="flyout-col-left">
                  <span className="flyout-section-tag">02 / SOLUTIONS</span>
                  <h2 className="flyout-headline">
                    Targeted Technical Architectures
                  </h2>
                  <p className="flyout-paragraph">
                    Purpose-built delivery blueprints engineered for enterprise modernization, high-concurrency SaaS, and sovereign infrastructure.
                  </p>
                  <div className="flyout-metrics-row">
                    <div className="mini-metric">
                      <strong>3.5x</strong>
                      <span>Velocity</span>
                    </div>
                    <div className="mini-metric">
                      <strong>99.99%</strong>
                      <span>Target Uptime</span>
                    </div>
                  </div>
                  <Link href="/services" className="flyout-cta-btn">
                    <span>View Solutions</span>
                    <span className="cta-arrow">→</span>
                  </Link>
                </div>

                {/* CENTER: Solutions List */}
                <div className="flyout-col-center">
                  <div className="solutions-list-grid">
                    {SOLUTIONS_DATA.map((sol) => (
                      <a href="#" key={sol.name} className="solution-item-card" onClick={openExpertModal}>
                        <span className="solution-icon-wrap">{sol.iconSvg}</span>
                        <div>
                          <h4>{sol.name}</h4>
                          <p>{sol.desc}</p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* RIGHT: Recommended Highlights */}
                <div className="flyout-col-right">
                  <div className="recommended-solutions-box">
                    <div className="rec-header-bar">
                      <span className="rec-section-label">Recommended Architecture</span>
                      <span className="rec-badge">Curated Blueprint</span>
                    </div>

                    <div className="rec-list">
                      <div className="rec-card">
                        <div className="rec-card-header">
                          <h4>Digital Transformation</h4>
                          <span className="rec-tag">Architecture</span>
                        </div>
                        <p>End-to-end corporate tech stack modernization and deterministic AI integration.</p>
                        <Link href="/services" className="rec-link">
                          <span>Explore Solution</span>
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                      </div>

                      <div className="rec-card">
                        <div className="rec-card-header">
                          <h4>Enterprise Modernization</h4>
                          <span className="rec-tag">Microservices</span>
                        </div>
                        <p>Refactoring legacy monoliths into resilient, event-driven microservices.</p>
                        <Link href="/services/software-engineering" className="rec-link">
                          <span>Explore Solution</span>
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                      </div>

                      <div className="rec-card">
                        <div className="rec-card-header">
                          <h4>Citizen Portal Platform</h4>
                          <span className="rec-tag">GovTech</span>
                        </div>
                        <p>Statewide learning infrastructure serving 12M+ students and teachers.</p>
                        <Link href="/services/govtech" className="rec-link">
                          <span>View Project</span>
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 3. INDUSTRIES FLYOUT */}
            {/* ========================================================================= */}
            {currentTab === "Industries" && (
              <div className="universal-flyout-grid">
                {/* LEFT: Mini Landing Page */}
                <div className="flyout-col-left">
                  <span className="flyout-section-tag">03 / INDUSTRIES</span>
                  <h2 className="flyout-headline">
                    Regulated &amp; High-Throughput Sectors
                  </h2>
                  <p className="flyout-paragraph">
                    Deep domain engineering designed around strict regulatory standards, high availability SLAs, and complex operational workflows.
                  </p>
                  <Link href="/work" className="flyout-cta-btn">
                    <span>Explore Industry Hub</span>
                    <span className="cta-arrow">→</span>
                  </Link>
                </div>

                {/* CENTER: 16 Industry Grid */}
                <div className="flyout-col-center">
                  <div className="industries-16-grid">
                    {INDUSTRIES_LIST.map((ind) => (
                      <a href="#" key={ind.name} className="industry-pill-card" onClick={openExpertModal}>
                        <span className="ind-icon-wrap">{ind.iconSvg}</span>
                        <div>
                          <strong className="ind-name">{ind.name}</strong>
                          <small className="ind-tag">{ind.tag}</small>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* RIGHT: Dynamic Statistics & Featured Industry */}
                <div className="flyout-col-right">
                  <div className="dynamic-stats-card">
                    <div className="stats-top-bar">
                      <span className="stats-section-label">Industries Served</span>
                      <span className="stats-global-badge">Global Impact</span>
                    </div>

                    <div className="stats-numbers-grid">
                      <div className="stat-num-item">
                        <strong>18+</strong>
                        <span>Sectors</span>
                      </div>
                      <div className="stat-num-item">
                        <strong>250+</strong>
                        <span>Deployments</span>
                      </div>
                      <div className="stat-num-item">
                        <strong>8</strong>
                        <span>Countries</span>
                      </div>
                      <div className="stat-num-item">
                        <strong>15+</strong>
                        <span>GovTech Systems</span>
                      </div>
                    </div>

                    <div className="featured-industry-box">
                      <span className="ind-top-tag">Featured Sector</span>
                      <h4>Government &amp; Public Infrastructure</h4>
                      <p>Digital Citizen Services &amp; Secure Governance Systems</p>
                      <Link href="/services/govtech" className="ind-explore-link">
                        <span>Explore Sector</span>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}





            {/* ========================================================================= */}
            {/* UNIVERSAL BOTTOM SECTION (Every flyout ends with the same footer) */}
            {/* ========================================================================= */}
            <div className="universal-flyout-footer">
              <div className="footer-info">
                <span className="pulse-indicator-dot" />
                <span className="footer-headline">Need help finding the right solution?</span>
                <span className="footer-subtext">Talk with an EPIC Expert</span>
              </div>
              <Link
                href="/contact"
                className="footer-consult-btn"
                onClick={() => setActiveTab(null)}
              >
                <span>Book Consultation</span>
                <span className="arrow">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu — Clean Minimalist Sidebar */}
      <div
        ref={mobileMenuPanelRef}
        className={`mobile-menu-panel ${mobileMenuOpen ? "mobile-menu-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
        onClick={(e) => {
          if (e.target === mobileMenuPanelRef.current) {
            closeMobileMenu();
          }
        }}
      >
        <div className="mobile-sidebar-shell">
          <div className="mobile-menu-inner">
            {/* Sidebar Top Bar: Logo Circle + Name/Handle + Close */}
            <div className="mobile-sidebar-topbar">
              <Link
                href="/"
                className="mobile-sidebar-logo-badge"
                onClick={() => closeMobileMenu()}
                aria-label="EPIC STUDIO Home"
              >
                <img
                  src="/brand_logo/dark.webp"
                  alt="EPIC STUDIO"
                  width={34}
                  height={34}
                  className="mobile-sidebar-logo-img"
                />
              </Link>

              <div className="mobile-sidebar-brand-meta">
                <span className="mobile-sidebar-brand-name">EPIC STUDIO</span>
                <span className="mobile-sidebar-brand-sub">Multidisciplinary Tech &amp; Design</span>
              </div>

              <button
                type="button"
                className="mobile-sidebar-close-btn"
                onClick={() => closeMobileMenu()}
                aria-label="Close navigation menu"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="mobile-sidebar-divider" aria-hidden="true" />

            <nav className="mobile-nav" aria-label="Mobile navigation">
              {/* Home Link */}
              <div className={`mobile-nav-item ${!mobileOpenTab && pathname === "/" ? "is-sidebar-active" : ""}`}>
                <Link
                  href="/"
                  className="mobile-nav-btn mobile-nav-direct-link"
                  onClick={() => closeMobileMenu()}
                >
                  <span className="mobile-nav-toggle-left">
                    <span className="mobile-nav-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill={!mobileOpenTab && pathname === "/" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-5v-6h-5v6h-5A1.5 1.5 0 0 1 3 20z" />
                      </svg>
                    </span>
                    <span className="mobile-nav-title">Home</span>
                  </span>
                </Link>
              </div>

              {NAV_TABS.map((item) => {
                const isOpen = mobileOpenTab === item.key;
                const shortCount = item.count.split(" ")[0];
                return (
                  <div key={item.key} className={`mobile-nav-item ${isOpen ? "open is-sidebar-active" : ""}`}>
                    <button
                      className="mobile-nav-toggle"
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggleMobileTab(item.key)}
                    >
                      <span className="mobile-nav-toggle-left">
                        <span className="mobile-nav-icon" aria-hidden="true">
                          {item.key === "Divisions" && (
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
                              <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
                              <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
                              <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
                            </svg>
                          )}
                          {item.key === "Solutions" && (
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polygon points="12 2 2 7 12 12 22 7 12 2" />
                              <polyline points="2 17 12 22 22 17" />
                              <polyline points="2 12 12 17 22 12" />
                            </svg>
                          )}
                          {item.key === "Industries" && (
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M3 21h18" />
                              <path d="M5 21V7l7-4v18" />
                              <path d="M19 21V11l-7-4" />
                              <path d="M9 9v.01M9 13v.01M9 17v.01" />
                            </svg>
                          )}
                        </span>
                        <span className="mobile-nav-title">{item.label}</span>
                      </span>
                      <span className="mobile-nav-right-meta">
                        <span className="mobile-nav-count">{shortCount}</span>
                        <span className="mobile-chevron" aria-hidden="true">
                          <svg
                            viewBox="0 0 24 24"
                            width="15"
                            height="15"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </span>
                      </span>
                    </button>

                    {isOpen && (
                      <div className="mobile-nav-sub">
                        {item.key === "Divisions" && (
                          <ul className="mobile-sub-list">
                            {DIVISIONS_DATA.map((d) => (
                              <li key={d.name}>
                                <a href="#" className="mobile-sub-link" onClick={openExpertModal}>
                                  <span>
                                    <span className="mobile-sub-name">{d.name}</span>
                                    <span className="mobile-sub-desc">{d.desc}</span>
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                        {item.key === "Solutions" && (
                          <ul className="mobile-sub-list">
                            {SOLUTIONS_DATA.map((s) => (
                              <li key={s.name}>
                                <a href="#" className="mobile-sub-link" onClick={openExpertModal}>
                                  <span>
                                    <span className="mobile-sub-name">{s.name}</span>
                                    <span className="mobile-sub-desc">{s.desc}</span>
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                        {item.key === "Industries" && (
                          <ul className="mobile-sub-list mobile-sub-list-compact">
                            {INDUSTRIES_LIST.map((ind) => (
                              <li key={ind.name}>
                                <a href="#" className="mobile-sub-link" onClick={openExpertModal}>
                                  <span>
                                    <span className="mobile-sub-name">{ind.name}</span>
                                    <span className="mobile-sub-tag">{ind.tag}</span>
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Standalone Direct Work Button for Mobile */}
              <div className={`mobile-nav-item ${!mobileOpenTab && pathname === "/work" ? "is-sidebar-active" : ""}`}>
                <Link
                  href="/work"
                  className="mobile-nav-btn mobile-nav-direct-link"
                  onClick={() => closeMobileMenu()}
                >
                  <span className="mobile-nav-toggle-left">
                    <span className="mobile-nav-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="7" width="20" height="14" rx="2.5" />
                        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                        <path d="M2 13h20" />
                      </svg>
                    </span>
                    <span className="mobile-nav-title">Work</span>
                  </span>
                </Link>
              </div>

              {/* Standalone Direct Domains Button for Mobile */}
              <div className={`mobile-nav-item ${!mobileOpenTab && pathname === "/domains" ? "is-sidebar-active" : ""}`}>
                <Link
                  href="/domains"
                  className="mobile-nav-btn mobile-nav-direct-link"
                  onClick={() => closeMobileMenu()}
                >
                  <span className="mobile-nav-toggle-left">
                    <span className="mobile-nav-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="9.5" />
                        <path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 3.8 9.5 14.5 14.5 0 0 1-3.8 9.5 14.5 14.5 0 0 1-3.8-9.5A14.5 14.5 0 0 1 12 2.5z" />
                      </svg>
                    </span>
                    <span className="mobile-nav-title">Domains</span>
                  </span>
                </Link>
              </div>

              <div className="mobile-sidebar-divider" aria-hidden="true" />

              {/* Standalone Direct Talk with Expert Button for Mobile */}
              <div className={`mobile-nav-item ${!mobileOpenTab && pathname === "/contact" ? "is-sidebar-active" : ""}`}>
                <Link
                  href="/contact"
                  className="mobile-nav-btn mobile-nav-direct-link"
                  onClick={() => closeMobileMenu()}
                >
                  <span className="mobile-nav-toggle-left">
                    <span className="mobile-nav-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                    </span>
                    <span className="mobile-nav-title">Talk with Expert</span>
                  </span>
                </Link>
              </div>

              {/* Join Us Link */}
              <div className={`mobile-nav-item ${!mobileOpenTab && pathname === "/join" ? "is-sidebar-active" : ""}`}>
                <Link
                  href="/join"
                  className="mobile-nav-btn mobile-nav-direct-link"
                  onClick={() => closeMobileMenu()}
                >
                  <span className="mobile-nav-toggle-left">
                    <span className="mobile-nav-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M19 8v6M22 11h-6" />
                      </svg>
                    </span>
                    <span className="mobile-nav-title">Join Us</span>
                  </span>
                  <span className="mobile-join-dot-badge">Hiring</span>
                </Link>
              </div>
            </nav>

            {/* Clean Sidebar Footer */}
            <div className="mobile-menu-footer">
              <button
                type="button"
                className="mobile-consult-btn"
                style={{ marginBottom: "8px", background: "#090a0f", color: "#ffffff" }}
                onClick={() => {
                  closeMobileMenu();
                  setAuthModalOpen(true);
                }}
              >
                <span className="mobile-consult-title">
                  <span>{authUser ? `Account (${authUser.name.split(" ")[0]})` : "Login / Sign Up"}</span>
                </span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
              <Link
                href="/contact"
                className="mobile-consult-btn"
                onClick={() => closeMobileMenu()}
              >
                <span className="mobile-consult-title">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2.5" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                  <span>Book Consultation</span>
                </span>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <div className="mobile-footer-links">
                <a href="mailto:epicstudiohelpdesk@gmail.com" className="mobile-info-pill">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="16" x="2" y="4" rx="2.5" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>epicstudiohelpdesk@gmail.com</span>
                </a>
                <div className="mobile-footer-bottom-row">
                  <a href="tel:+916291773811" className="mobile-info-pill">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    <span>+91 62917 73811</span>
                  </a>
                  <div className="mobile-social-pills">
                    <a
                      href="https://www.instagram.com/epic_studio.2024"
                      className="mobile-social-icon"
                      aria-label="EPIC STUDIO on Instagram"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                      </svg>
                    </a>
                    <a
                      href="https://www.linkedin.com/in/epic-studio-630a97341"
                      className="mobile-social-icon"
                      aria-label="EPIC STUDIO on LinkedIn"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.74a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* Cmd+K Search Modal */}
      {searchModalOpen && (
        <SearchModal
          isOpen={searchModalOpen}
          onClose={() => setSearchModalOpen(false)}
          onSelectAction={(action) => {
            setSearchModalOpen(false);
            if (action === "consultation" || action === "start" || action === "proposal") {
              router.push("/contact");
            }
          }}
        />
      )}

      {/* Expert Consultation Page Modal */}
      {expertModalOpen && (
        <ExpertModal
          isOpen={expertModalOpen}
          onClose={() => setExpertModalOpen(false)}
        />
      )}

      {/* Centered Login / Sign Up Split Modal */}
      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          currentUser={authUser}
          onClose={() => setAuthModalOpen(false)}
          onAuthSuccess={(user) => setAuthUser(user)}
          onLogout={() => setAuthUser(null)}
        />
      )}
    </>
  );
}

export default memo(Header);

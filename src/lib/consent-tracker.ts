"use client";

export const CONSENT_POLICY_VERSION = "2026-12-30";
export const CONSENT_STORAGE_KEY = "cookie_consent";
export const LEGACY_CONSENT_STORAGE_KEY = "epic_cookie_consent_v1";
export const VISITOR_COOKIE_NAME = "epic_vid";
export const SESSION_STORAGE_ID_KEY = "epic_session_id";
export const EPHEMERAL_VID_KEY = "epic_temp_vid";
export const UTM_SESSION_KEY = "epic_utm_params";
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 180; // 180 days

export interface CookieConsentState {
  version: string;
  timestamp: string;
  updatedAt: string;
  necessary: true;
  analytics: boolean;
  preferences: boolean;
  marketing: boolean;
}

export type ConsentAction =
  | "accept_all"
  | "reject_non_essential"
  | "save_preferences"
  | "opt_out";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      push?: (...args: unknown[]) => void;
      loaded?: boolean;
      version?: string;
    };
    _fbq?: unknown;
    __epicGtagLoaded?: boolean;
    __epicMetaLoaded?: boolean;
  }
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setFirstPartyCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

function deleteCookie(name: string) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

function generateUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getConsentState(): CookieConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      localStorage.getItem(CONSENT_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_CONSENT_STORAGE_KEY) ||
      getCookie(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    return {
      version: parsed.version || CONSENT_POLICY_VERSION,
      timestamp: parsed.timestamp || parsed.updatedAt || new Date().toISOString(),
      updatedAt: parsed.updatedAt || parsed.timestamp || new Date().toISOString(),
      necessary: true,
      analytics: Boolean(parsed.analytics),
      preferences: Boolean(parsed.preferences),
      marketing: Boolean(parsed.marketing),
    };
  } catch {
    return null;
  }
}

/**
 * Generates or reads the pseudonymous first-party visitor UUID (`vid`).
 * Persistent 180-day first-party cookie is stored ONLY after Analytics or Marketing consent;
 * otherwise uses an ephemeral per-tab session ID for strict consent audit compliance.
 */
export function getOrCreateVisitorId(allowPersistent?: boolean): string {
  if (typeof window === "undefined") return "server-render";

  const consent = getConsentState();
  const canPersist =
    allowPersistent ?? Boolean(consent && (consent.analytics || consent.marketing));

  const existingCookieVid = getCookie(VISITOR_COOKIE_NAME);
  if (canPersist) {
    let vid = existingCookieVid;
    if (!vid) {
      try {
        vid = sessionStorage.getItem(EPHEMERAL_VID_KEY) || generateUuidV4();
      } catch {
        vid = generateUuidV4();
      }
    }
    // Refresh 180-day SameSite=Lax sliding expiry cookie
    setFirstPartyCookie(VISITOR_COOKIE_NAME, vid, VISITOR_COOKIE_MAX_AGE);
    return vid;
  }

  // Strictly necessary ephemeral per-tab identifier (no persistent cross-session tracking)
  try {
    const existingEphemeral = sessionStorage.getItem(EPHEMERAL_VID_KEY);
    if (existingEphemeral) return existingEphemeral;
    const fresh = existingCookieVid || `anon_${generateUuidV4()}`;
    sessionStorage.setItem(EPHEMERAL_VID_KEY, fresh);
    return fresh;
  } catch {
    return existingCookieVid || `anon_${generateUuidV4()}`;
  }
}

export function getSessionId(): string {
  if (typeof window === "undefined") return "server-session";
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_ID_KEY);
    if (existing) return existing;
    const fresh = `ses_${generateUuidV4().replace(/-/g, "").slice(0, 18)}`;
    sessionStorage.setItem(SESSION_STORAGE_ID_KEY, fresh);
    return fresh;
  } catch {
    return `ses_${Date.now()}`;
  }
}

function getAttributionParams(): {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
} {
  if (typeof window === "undefined") return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = {
      utm_source: params.get("utm_source") || undefined,
      utm_medium: params.get("utm_medium") || undefined,
      utm_campaign: params.get("utm_campaign") || undefined,
    };

    if (fromUrl.utm_source || fromUrl.utm_medium || fromUrl.utm_campaign) {
      sessionStorage.setItem(UTM_SESSION_KEY, JSON.stringify(fromUrl));
      return fromUrl;
    }

    const cached = sessionStorage.getItem(UTM_SESSION_KEY);
    return cached ? JSON.parse(cached) : {};
  } catch {
    return {};
  }
}

function getDeviceAndBrowser(): { deviceType: string; browser: string } {
  if (typeof navigator === "undefined") {
    return { deviceType: "desktop", browser: "Unknown" };
  }
  const ua = navigator.userAgent || "";
  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua);
  const isMobile = !isTablet && /Mobi|Android|iPhone|iPod/i.test(ua);
  const deviceType = isTablet ? "tablet" : isMobile ? "mobile" : "desktop";

  let browser = "Other";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome|CriOS/i.test(ua)) browser = "Chrome";
  else if (/Firefox|FxiOS/i.test(ua)) browser = "Firefox";
  else if (/Safari/i.test(ua)) browser = "Safari";

  return { deviceType, browser };
}

/**
 * Dynamically initializes Google Tag (gtag) and Meta Pixel (fbq) ONLY after
 * user consent allows analytics and/or marketing. Never loads on SSR or before consent.
 */
export function initConsentedPixels(consent: CookieConsentState) {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();

  // 1. Google Analytics / Google Ads Consent Mode v2 gating
  if (gaId && (consent.analytics || consent.marketing)) {
    window.dataLayer = window.dataLayer || [];
    if (!window.gtag) {
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer?.push(args);
      };
    }

    window.gtag("consent", "update", {
      analytics_storage: consent.analytics ? "granted" : "denied",
      ad_storage: consent.marketing ? "granted" : "denied",
      ad_user_data: consent.marketing ? "granted" : "denied",
      ad_personalization: consent.marketing ? "granted" : "denied",
    });

    if (!window.__epicGtagLoaded) {
      window.__epicGtagLoaded = true;
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
      window.gtag("js", new Date());
      window.gtag("config", gaId, { anonymize_ip: true });
    }
  } else if (window.gtag) {
    window.gtag("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  }

  // 2. Meta Pixel (fbq) dynamic initialization strictly gated on Marketing consent
  if (metaPixelId && consent.marketing && !window.__epicMetaLoaded) {
    window.__epicMetaLoaded = true;
    const f = window;
    if (!f.fbq) {
      const n: NonNullable<Window["fbq"]> = function (...args: unknown[]) {
        if (n.callMethod) {
          n.callMethod(...args);
        } else {
          n.queue?.push(args);
        }
      };
      f.fbq = n;
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];

      const s = document.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(s);
    }
    f.fbq("init", metaPixelId);
    f.fbq("track", "PageView");
  }
}

/**
 * Persists user consent preferences to both `cookie_consent` cookie & localStorage,
 * upgrades/clears persistent visitor cookie, initializes allowed pixels,
 * and sends a verifiable audit record to POST /api/consent.
 */
export async function saveConsentState(
  prefs: { analytics: boolean; preferences: boolean; marketing: boolean },
  action: ConsentAction
): Promise<CookieConsentState> {
  const nowIso = new Date().toISOString();
  const payload: CookieConsentState = {
    version: CONSENT_POLICY_VERSION,
    timestamp: nowIso,
    updatedAt: nowIso,
    necessary: true,
    analytics: Boolean(prefs.analytics),
    preferences: Boolean(prefs.preferences),
    marketing: Boolean(prefs.marketing),
  };

  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(payload);
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, serialized);
      localStorage.setItem(LEGACY_CONSENT_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota / private mode restrictions
    }
    setFirstPartyCookie(CONSENT_STORAGE_KEY, serialized, VISITOR_COOKIE_MAX_AGE);

    const allowPersistent = payload.analytics || payload.marketing;
    if (!allowPersistent) {
      deleteCookie(VISITOR_COOKIE_NAME);
    }
    const vid = getOrCreateVisitorId(allowPersistent);

    initConsentedPixels(payload);
    window.dispatchEvent(
      new CustomEvent("epic:consent-updated", { detail: payload })
    );

    try {
      await fetch("/api/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vid,
          necessary: true,
          analytics: payload.analytics,
          preferences: payload.preferences,
          marketing: payload.marketing,
          policyVersion: payload.version,
          action,
        }),
        keepalive: true,
      });
    } catch {
      // Non-blocking audit dispatch
    }
  }

  return payload;
}

/**
 * Reopens the Cookie Preferences drawer from footer links or privacy controls.
 */
export function reopenCookieSettings() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("epic:open-cookie-settings"));
}

/**
 * Standard ad-pixel forwarding alongside first-party footprint tracking.
 */
function dispatchPixelStandardEvent(
  eventName: string,
  metadata: Record<string, unknown>,
  consent: CookieConsentState
) {
  if (typeof window === "undefined") return;

  if (consent.marketing && window.fbq) {
    switch (eventName) {
      case "page_view":
        window.fbq("track", "PageView");
        break;
      case "product_view":
        window.fbq("track", "ViewContent", metadata);
        break;
      case "form_submit":
        window.fbq("track", "Lead", metadata);
        break;
      case "purchase":
        window.fbq("track", "Purchase", metadata);
        break;
      default:
        window.fbq("trackCustom", eventName, metadata);
    }
  }

  if ((consent.analytics || consent.marketing) && window.gtag) {
    switch (eventName) {
      case "page_view":
        window.gtag("event", "page_view", {
          page_path: window.location.pathname,
          ...metadata,
        });
        break;
      case "product_view":
        window.gtag("event", "view_item", metadata);
        break;
      case "form_submit":
        window.gtag("event", "generate_lead", metadata);
        break;
      case "purchase":
        window.gtag("event", "purchase", metadata);
        break;
      default:
        window.gtag("event", eventName, metadata);
    }
  }
}

/**
 * First-party footprint tracker. Captures vid, session ID, URL, referrer,
 * UTM attribution, device/browser, and forwards to POST /api/track + consented ad pixels.
 */
export async function trackEvent(
  eventName: string,
  metadata: Record<string, unknown> = {}
): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const consent = getConsentState();
  if (!consent || (!consent.analytics && !consent.marketing)) {
    return false;
  }

  const vid = getOrCreateVisitorId(true);
  const sessionId = getSessionId();
  const utm = getAttributionParams();
  const { deviceType, browser } = getDeviceAndBrowser();
  const nowIso = new Date().toISOString();

  initConsentedPixels(consent);
  dispatchPixelStandardEvent(eventName, metadata, consent);

  if (!consent.analytics) {
    return true;
  }

  const body = JSON.stringify({
    vid,
    sessionId,
    eventName,
    url: window.location.href,
    path: window.location.pathname,
    referrer: document.referrer || undefined,
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    deviceType,
    browser,
    timestamp: nowIso,
    consentVersion: consent.version,
    analyticsConsented: consent.analytics,
    marketingConsented: consent.marketing,
    metadata,
  });

  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) {
        return true;
      }
    }
    await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
    return true;
  } catch {
    return false;
  }
}

export const trackPageView = (metadata?: Record<string, unknown>) =>
  trackEvent("page_view", metadata);

export const trackProductView = (metadata: Record<string, unknown>) =>
  trackEvent("product_view", metadata);

export const trackCtaClick = (label: string, metadata?: Record<string, unknown>) =>
  trackEvent("cta_click", { label, ...metadata });

export const trackFormSubmit = (formType: string, metadata?: Record<string, unknown>) =>
  trackEvent("form_submit", { formType, ...metadata });

/**
 * Links an anonymous first-party `vid` to an authenticated user account or voluntary lead submission.
 * Call ONLY when the visitor voluntarily signs up, logs in, or submits a contact/checkout form.
 */
export async function identifyVisitor(
  userId: string,
  traits?: { name?: string; email?: string }
): Promise<boolean> {
  if (typeof window === "undefined" || !userId.trim()) return false;

  const vid = getOrCreateVisitorId();
  try {
    const res = await fetch("/api/identify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vid,
        userId: userId.trim(),
        name: traits?.name?.trim(),
        email: traits?.email?.trim(),
      }),
      keepalive: true,
    });
    return res.ok;
  } catch {
    return false;
  }
}

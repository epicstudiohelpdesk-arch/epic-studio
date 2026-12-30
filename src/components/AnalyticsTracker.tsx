"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  getConsentState,
  initConsentedPixels,
  trackPageView,
} from "@/lib/consent-tracker";

function AnalyticsTrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || "";
  const lastTrackedUrlRef = useRef<string>("");

  useEffect(() => {
    const consent = getConsentState();
    if (consent) {
      initConsentedPixels(consent);
    }

    const urlKey = `${pathname}${searchKey ? `?${searchKey}` : ""}`;
    if (lastTrackedUrlRef.current !== urlKey && consent && (consent.analytics || consent.marketing)) {
      lastTrackedUrlRef.current = urlKey;
      void trackPageView({ route: pathname });
    }

    const handleConsentUpdated = () => {
      const updated = getConsentState();
      if (!updated) return;
      initConsentedPixels(updated);
      if (updated.analytics || updated.marketing) {
        lastTrackedUrlRef.current = urlKey;
        void trackPageView({ route: pathname, trigger: "consent_granted" });
      }
    };

    window.addEventListener("epic:consent-updated", handleConsentUpdated);
    return () => {
      window.removeEventListener("epic:consent-updated", handleConsentUpdated);
    };
  }, [pathname, searchKey]);

  return null;
}

export default function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner />
    </Suspense>
  );
}

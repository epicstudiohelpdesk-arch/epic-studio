"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  RiUserFollowLine,
  RiShieldCheckLine,
  RiSearchLine,
  RiRefreshLine,
  RiCloseLine,
  RiDeleteBin6Line,
  RiEyeOffLine,
  RiMapPinLine,
  RiGlobalLine,
  RiTimeLine,
  RiCheckboxCircleLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
} from "react-icons/ri";

interface VisitorEventRecord {
  id: string;
  sessionId: string;
  eventName: string;
  url: string;
  path: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  deviceType: string | null;
  browser: string | null;
  country: string | null;
  city: string | null;
  metadata: string | null;
  createdAt: string;
}

interface ConsentLogRecord {
  id: string;
  necessary: boolean;
  analytics: boolean;
  preferences: boolean;
  marketing: boolean;
  policyVersion: string;
  action: string;
  createdAt: string;
}

interface VisitorRecord {
  id: string;
  vid: string;
  userId: string | null;
  name: string | null;
  email: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  initialReferrer: string | null;
  country: string | null;
  city: string | null;
  deviceType: string | null;
  browser: string | null;
  consentStatus: string;
  analyticsConsent: boolean;
  marketingConsent: boolean;
  policyVersion: string | null;
  totalVisits: number;
  firstSeenAt: string;
  lastSeenAt: string;
  optedOutAt: string | null;
  events: VisitorEventRecord[];
  consentLogs: ConsentLogRecord[];
}

interface VisitorsSummary {
  total: number;
  identified: number;
  anonymous: number;
  analyticsConsented: number;
  optedOut: number;
}

interface RegisteredAccountRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  vid: string | null;
  loginCount: number;
  lastLoginAt: string;
  createdAt: string;
}

export default function VisitorsPanel() {
  const [subView, setSubView] = useState<"footprints" | "accounts">("footprints");
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [accounts, setAccounts] = useState<RegisteredAccountRecord[]>([]);
  const [totalAccounts, setTotalAccounts] = useState(0);
  const [summary, setSummary] = useState<VisitorsSummary>({
    total: 0,
    identified: 0,
    anonymous: 0,
    analyticsConsented: 0,
    optedOut: 0,
  });
  const [utmSources, setUtmSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [complianceBusy, setComplianceBusy] = useState(false);

  // Filters & Pagination
  const [identityFilter, setIdentityFilter] = useState<"all" | "identified" | "anonymous">("all");
  const [utmFilter, setUtmFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Slide-over inspection drawer
  const [selectedVisitor, setSelectedVisitor] = useState<VisitorRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchVisitors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "25",
        identity: identityFilter,
      });
      if (utmFilter && utmFilter !== "all") params.set("utm", utmFilter);
      if (search.trim()) params.set("search", search.trim());
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);

      const [visRes, usrRes] = await Promise.all([
        fetch(`/api/admin/visitors?${params.toString()}`),
        fetch(
          `/api/admin/users?page=1&limit=50${
            search.trim() ? `&search=${encodeURIComponent(search.trim())}` : ""
          }`
        ),
      ]);
      if (!visRes.ok) throw new Error("Failed to fetch visitors");
      const data = await visRes.json();

      setVisitors(data.visitors || []);
      setSummary(data.summary || summary);
      setUtmSources(data.utmSources || []);
      setTotalPages(data.pagination?.totalPages || 1);

      if (usrRes.ok) {
        const usrData = await usrRes.json();
        setAccounts(usrData.users || []);
        setTotalAccounts(usrData.totalUsers || 0);
      }

      if (selectedVisitor) {
        const refreshed = (data.visitors || []).find(
          (v: VisitorRecord) => v.vid === selectedVisitor.vid
        );
        if (refreshed) setSelectedVisitor(refreshed);
      }
    } catch (err) {
      console.error("[VisitorsPanel]", err);
    } finally {
      setLoading(false);
    }
  }, [page, identityFilter, utmFilter, search, fromDate, toDate]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  const handleComplianceAction = async (
    vid: string,
    mode: "opt_out" | "delete"
  ) => {
    const promptText =
      mode === "opt_out"
        ? "Opt out this visitor, clear PII, and wipe their event history?"
        : "Permanently delete this visitor record and all footprint/consent logs?";
    if (!window.confirm(promptText)) return;

    setComplianceBusy(true);
    try {
      const res = await fetch(`/api/admin/visitors/${encodeURIComponent(vid)}?mode=${mode}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Compliance action failed");

      if (mode === "delete") {
        setSelectedVisitor(null);
        showToast("Visitor data permanently deleted.");
      } else {
        showToast("Visitor opted out and footprint history wiped.");
      }
      await fetchVisitors();
    } catch {
      showToast("Could not complete compliance action.");
    } finally {
      setComplianceBusy(false);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    if (!window.confirm("Delete this user account from the database?")) return;
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      showToast("User account deleted.");
      await fetchVisitors();
    } catch {
      showToast("Could not delete user account.");
    }
  };

  const renderConsentBadge = (visitor: VisitorRecord) => {
    if (visitor.optedOutAt || visitor.consentStatus === "opted_out") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
          Opted Out
        </span>
      );
    }
    if (visitor.consentStatus === "accepted_all") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          Accepted All
        </span>
      );
    }
    if (visitor.consentStatus === "necessary_only") {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
          Necessary Only
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
        {visitor.consentStatus === "custom" ? "Custom Consent" : "Pending"}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-white border border-slate-300 text-slate-800 text-xs px-4 py-3 rounded-xl shadow-xl flex items-center gap-2">
          <RiCheckboxCircleLine className="w-4 h-4 text-emerald-600" />
          <span className="font-medium">{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            First-Party Visitor Footprints &amp; User Accounts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Signed-up &amp; logged-in user accounts, pseudonymous `vid` timelines, and GDPR/DPDP audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setSubView("footprints")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subView === "footprints"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Visitor Footprints ({summary.total})
            </button>
            <button
              type="button"
              onClick={() => setSubView("accounts")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                subView === "accounts"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Registered Accounts ({totalAccounts})
            </button>
          </div>

          <button
            onClick={fetchVisitors}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs transition-colors"
          >
            <RiRefreshLine className={`w-4 h-4 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {subView === "accounts" && (
        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Signup &amp; Login Accounts ({totalAccounts})
              </h2>
              <p className="text-xs text-slate-500">
                Users who created an account or signed in via the website Auth Modal.
              </p>
            </div>
            <div className="relative min-w-[220px]">
              <RiSearchLine className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4">Logins</th>
                  <th className="py-3 px-4">Linked `vid`</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {accounts.length > 0 ? (
                  accounts.map((acc) => (
                    <tr key={acc.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{acc.name}</td>
                      <td className="py-3.5 px-4 text-slate-700 font-mono text-[11px]">{acc.email}</td>
                      <td className="py-3.5 px-4 text-slate-700 font-mono text-[11px]">{acc.phone}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-700">{acc.loginCount}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                        {acc.vid ? `${acc.vid.slice(0, 14)}…` : "—"}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(acc.lastLoginAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteAccount(acc.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-[11px]"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      {loading ? "Loading accounts..." : "No signed-up user accounts yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subView === "footprints" && (<>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
            Total Profiles
          </span>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-1">{summary.total}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-600 font-bold">
            Identified
          </span>
          <div className="text-2xl font-bold text-emerald-700 font-mono mt-1">{summary.identified}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
            Anonymous
          </span>
          <div className="text-2xl font-bold text-slate-700 font-mono mt-1">{summary.anonymous}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-blue-600 font-bold">
            Analytics Consented
          </span>
          <div className="text-2xl font-bold text-blue-700 font-mono mt-1">
            {summary.analyticsConsented}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs col-span-2 lg:col-span-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-rose-600 font-bold">
            Opted Out
          </span>
          <div className="text-2xl font-bold text-rose-700 font-mono mt-1">{summary.optedOut}</div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        {/* Identity Segmented Toggle */}
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
          {(["all", "identified", "anonymous"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setIdentityFilter(mode);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                identityFilter === mode
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {mode === "all" ? "All Visitors" : mode}
            </button>
          ))}
        </div>

        {/* Search, UTM & Date Inputs */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[190px]">
            <RiSearchLine className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search vid, email, name, UTM..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          <select
            value={utmFilter}
            onChange={(e) => {
              setUtmFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 font-medium focus:outline-none focus:border-blue-500"
            aria-label="Filter by UTM source"
          >
            <option value="all">All UTM Sources</option>
            {utmSources.map((src) => (
              <option key={src} value={src}>
                utm: {src}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700"
            aria-label="From date"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700"
            aria-label="To date"
          />
        </div>
      </div>

      {/* Visitors Table */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Visitor ID (`vid`)</th>
                <th className="py-3 px-4">Identity</th>
                <th className="py-3 px-4">Consent</th>
                <th className="py-3 px-4">Acquisition / UTM</th>
                <th className="py-3 px-4">Location &amp; Device</th>
                <th className="py-3 px-4">Visits</th>
                <th className="py-3 px-4">Last Seen</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {visitors.length > 0 ? (
                visitors.map((visitor) => (
                  <tr
                    key={visitor.id}
                    onClick={() => setSelectedVisitor(visitor)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-[11px] font-semibold text-slate-800">
                      {visitor.vid.slice(0, 14)}
                      {visitor.vid.length > 14 ? "…" : ""}
                    </td>
                    <td className="py-3.5 px-4">
                      {visitor.userId || visitor.email ? (
                        <div>
                          <div className="font-semibold text-slate-900">
                            {visitor.name || visitor.userId}
                          </div>
                          {visitor.email && (
                            <div className="text-[11px] text-slate-500">{visitor.email}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Anonymous Visitor</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">{renderConsentBadge(visitor)}</td>
                    <td className="py-3.5 px-4">
                      {visitor.utmSource ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-mono text-[11px] border border-blue-200">
                          {visitor.utmSource}
                          {visitor.utmCampaign ? ` / ${visitor.utmCampaign}` : ""}
                        </span>
                      ) : (
                        <span className="text-slate-400">Direct</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <div>
                        {[visitor.city, visitor.country].filter(Boolean).join(", ") || "Local / Unknown"}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {[visitor.deviceType, visitor.browser].filter(Boolean).join(" · ") || "—"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                      {visitor.totalVisits}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(visitor.lastSeenAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedVisitor(visitor);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-semibold text-[11px] transition-colors"
                      >
                        Timeline →
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    {loading
                      ? "Loading visitor footprint records..."
                      : "No visitor records match the current filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs text-slate-600">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100"
              aria-label="Previous page"
            >
              <RiArrowLeftSLine className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100"
              aria-label="Next page"
            >
              <RiArrowRightSLine className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      </>)}

      {/* Slide-Over Detail Drawer */}
      {selectedVisitor && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSelectedVisitor(null)}
          />
          <aside className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
            {/* Drawer Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold">
                  VISITOR FOOTPRINT PROFILE
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-0.5 break-all font-mono">
                  {selectedVisitor.vid}
                </h2>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  {renderConsentBadge(selectedVisitor)}
                  <span className="text-[11px] text-slate-500">
                    Policy v{selectedVisitor.policyVersion || "—"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisitor(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Close visitor drawer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Identity & Attribution Summary */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1">
                    <RiUserFollowLine className="w-3.5 h-3.5" /> Identity
                  </span>
                  <p className="font-semibold text-slate-900 mt-1">
                    {selectedVisitor.name || selectedVisitor.userId || "Anonymous"}
                  </p>
                  {selectedVisitor.email && (
                    <p className="text-slate-500 break-all">{selectedVisitor.email}</p>
                  )}
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1">
                    <RiGlobalLine className="w-3.5 h-3.5" /> Acquisition
                  </span>
                  <p className="font-semibold text-slate-900 mt-1">
                    {selectedVisitor.utmSource || "Direct"}
                  </p>
                  <p className="text-slate-500">
                    {[selectedVisitor.utmMedium, selectedVisitor.utmCampaign]
                      .filter(Boolean)
                      .join(" / ") || "No UTM campaign"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1">
                    <RiMapPinLine className="w-3.5 h-3.5" /> Geo / Client
                  </span>
                  <p className="text-slate-800 mt-1">
                    {[selectedVisitor.city, selectedVisitor.country].filter(Boolean).join(", ") || "Unknown"}
                  </p>
                  <p className="text-slate-500">
                    {[selectedVisitor.deviceType, selectedVisitor.browser].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-500 font-bold flex items-center gap-1">
                    <RiTimeLine className="w-3.5 h-3.5" /> Visits
                  </span>
                  <p className="font-semibold text-slate-900 mt-1">
                    {selectedVisitor.totalVisits} sessions
                  </p>
                  <p className="text-slate-500 text-[11px]">
                    First: {new Date(selectedVisitor.firstSeenAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Consent Audit Trail */}
              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-slate-500 mb-2 flex items-center gap-1.5">
                  <RiShieldCheckLine className="w-4 h-4 text-blue-600" />
                  Consent History ({selectedVisitor.consentLogs.length})
                </h3>
                <div className="space-y-2">
                  {selectedVisitor.consentLogs.length > 0 ? (
                    selectedVisitor.consentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl border border-slate-200 bg-white text-xs flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-slate-800 uppercase font-mono text-[11px]">
                            {log.action.replace(/_/g, " ")} · v{log.policyVersion}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Analytics: {log.analytics ? "On" : "Off"} · Preferences:{" "}
                            {log.preferences ? "On" : "Off"} · Marketing:{" "}
                            {log.marketing ? "On" : "Off"}
                          </div>
                        </div>
                        <span className="text-[11px] text-slate-400 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">No consent audit entries recorded yet.</p>
                  )}
                </div>
              </div>

              {/* Chronological Footprint Timeline */}
              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-slate-500 mb-2">
                  Event Footprint Timeline ({selectedVisitor.events.length})
                </h3>
                <div className="space-y-2">
                  {selectedVisitor.events.length > 0 ? (
                    selectedVisitor.events.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono text-[10px] font-bold uppercase">
                            {evt.eventName}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(evt.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-800 break-all">
                          {evt.path}
                        </div>
                        {evt.referrer && (
                          <div className="text-[11px] text-slate-500 truncate">
                            Referrer: {evt.referrer}
                          </div>
                        )}
                        {evt.metadata && (
                          <pre className="text-[10px] text-slate-600 bg-white p-2 rounded border border-slate-200 overflow-x-auto">
                            {evt.metadata}
                          </pre>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">
                      No footprint events stored (pending analytics consent or wiped).
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Compliance Footer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={complianceBusy}
                onClick={() => handleComplianceAction(selectedVisitor.vid, "opt_out")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <RiEyeOffLine className="w-4 h-4" />
                <span>Opt-Out &amp; Wipe History</span>
              </button>
              <button
                type="button"
                disabled={complianceBusy}
                onClick={() => handleComplianceAction(selectedVisitor.vid, "delete")}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <RiDeleteBin6Line className="w-4 h-4" />
                <span>Delete Visitor Data</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

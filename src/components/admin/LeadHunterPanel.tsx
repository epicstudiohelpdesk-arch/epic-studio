"use client";

import { useState, useEffect, useCallback, Fragment } from "react";
import {
  RiRadarLine,
  RiRefreshLine,
  RiMailSendLine,
  RiArrowRightUpLine,
  RiSearchLine,
  RiDeleteBin6Line,
  RiCheckDoubleLine,
  RiAlertLine,
  RiMailCheckLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiMapPinLine,
  RiPhoneLine,
  RiGlobalLine,
  RiFileCopyLine,
  RiFilterOffLine,
} from "react-icons/ri";

interface ExternalLead {
  id: string;
  source: string;
  title: string;
  url: string;
  company?: string | null;
  summary?: string | null;
  contactEmail?: string | null;
  phone?: string | null;
  website?: string | null;
  location?: string | null;
  competitors?: string | null;
  isRelevant: boolean;
  status: string;
  emailedAt?: string | null;
  emailedSubject?: string | null;
  emailedBody?: string | null;
  publishedAt?: string | null;
  createdAt: string;
}

interface LeadSourceLog {
  id: string;
  source: string;
  fetchedCount: number;
  newCount: number;
  emailsExtracted: number;
  outreachSent: number;
  error?: string | null;
  createdAt: string;
}

interface LeadHunterResponse {
  leads: ExternalLead[];
  metrics: {
    total: number;
    withEmail: number;
    emailed: number;
    converted: number;
  };
  sources: Array<{ name: string; count: number }>;
  logs: LeadSourceLog[];
  smtpConfigured: boolean;
}

const LOCAL_PRESETS = [
  { query: "clinic", city: "Kolkata" },
  { query: "real estate", city: "Mumbai" },
  { query: "dentist", city: "Bengaluru" },
  { query: "salon", city: "Delhi" },
];

const STATUS_BADGE: Record<string, string> = {
  new: "bg-slate-100 text-slate-700 border-slate-200",
  emailed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  replied: "bg-blue-50 text-blue-700 border-blue-200",
  converted: "bg-violet-50 text-violet-700 border-violet-200",
  archived: "bg-slate-50 text-slate-400 border-slate-200",
};

export default function LeadHunterPanel() {
  const [data, setData] = useState<LeadHunterResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [sendingBatch, setSendingBatch] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [autoOutreachOnSync, setAutoOutreachOnSync] = useState(false);
  const [filter, setFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [localQuery, setLocalQuery] = useState("clinic");
  const [localCity, setLocalCity] = useState("Kolkata");
  const [searchingLocal, setSearchingLocal] = useState(false);
  const [expandedMailId, setExpandedMailId] = useState<string | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const fetchLeads = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        filter,
        source: sourceFilter,
        category: categoryFilter,
        search,
        limit: "150",
      });
      const res = await fetch(`/api/admin/lead-hunter?${params.toString()}`);
      if (res.ok) {
        setData((await res.json()) as LeadHunterResponse);
      }
    } finally {
      setLoading(false);
    }
  }, [filter, sourceFilter, categoryFilter, search]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/admin/lead-hunter/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoOutreach: autoOutreachOnSync }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Sync failed.");
      } else {
        showToast(
          "ok",
          `Synced 7 sources: ${json.totalNew} new leads found, ${json.totalOutreachSent} pitch emails sent.`
        );
        await fetchLeads();
      }
    } catch {
      showToast("err", "Network error while syncing sources.");
    } finally {
      setSyncing(false);
    }
  };

  const handleBatchOutreach = async () => {
    setSendingBatch(true);
    try {
      const res = await fetch("/api/admin/lead-hunter/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Batch outreach failed.");
      } else {
        showToast("ok", `Sent ${json.sent} pitch email(s) (${json.failed} failed).`);
        await fetchLeads();
      }
    } catch {
      showToast("err", "Failed to run batch outreach.");
    } finally {
      setSendingBatch(false);
    }
  };

  const handleSendSingle = async (leadId: string) => {
    setSendingId(leadId);
    try {
      const res = await fetch("/api/admin/lead-hunter/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Failed to send pitch.");
      } else {
        showToast("ok", "Pitch email sent successfully.");
        await fetchLeads();
      }
    } finally {
      setSendingId(null);
    }
  };

  const handleStatusChange = async (leadId: string, status: string) => {
    const res = await fetch(`/api/admin/lead-hunter/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await fetchLeads();
  };

  const handleDelete = async (leadId: string) => {
    const res = await fetch(`/api/admin/lead-hunter/${leadId}`, { method: "DELETE" });
    if (res.ok) await fetchLeads();
  };

  const handleLocalSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localQuery.trim() || !localCity.trim()) return;
    setSearchingLocal(true);
    try {
      const res = await fetch("/api/admin/lead-hunter/local-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: localQuery.trim(), city: localCity.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast("err", json.error || "Local search failed.");
      } else {
        showToast(
          "ok",
          `${json.provider}: found ${json.found} businesses (${json.savedNew} new, ${json.emailsFound} emails extracted).`
        );
        await fetchLeads();
      }
    } catch {
      showToast("err", "Network error during local business search.");
    } finally {
      setSearchingLocal(false);
    }
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    showToast("ok", `Copied ${label} to clipboard.`);
  };

  const hasActiveFilters =
    filter !== "all" || sourceFilter !== "all" || categoryFilter !== "all" || search.trim() !== "";

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Executive Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center shrink-0">
            <RiRadarLine className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Direct Lead Hunter &amp; Outreach
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                Live Pipeline
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Non-bidding startup leads, local business contacts with competitor mapping, and automated pitch delivery.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-100 transition-colors">
            <input
              type="checkbox"
              checked={autoOutreachOnSync}
              onChange={(e) => setAutoOutreachOnSync(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            <span>Auto-email on sync</span>
          </label>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <RiRefreshLine className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncing ? "Syncing 7 Sources..." : "Sync All Sources"}</span>
          </button>

          <button
            onClick={handleBatchOutreach}
            disabled={sendingBatch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <RiMailSendLine className="w-4 h-4" />
            <span>{sendingBatch ? "Sending..." : "Email Uncontacted"}</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`px-4 py-2.5 rounded-xl text-xs font-medium border flex items-center gap-2 shadow-xs ${
            toast.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {toast.type === "ok" ? (
            <RiCheckDoubleLine className="w-4 h-4 shrink-0" />
          ) : (
            <RiAlertLine className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            key: "all",
            label: "Total Direct Leads",
            value: data?.metrics.total ?? 0,
            accent: "text-slate-900",
            ring: "border-blue-400 ring-2 ring-blue-500/15 bg-blue-50/30",
            icon: <RiRadarLine className="w-4 h-4 text-slate-500" />,
          },
          {
            key: "with_email",
            label: "With Direct Email",
            value: data?.metrics.withEmail ?? 0,
            accent: "text-blue-600",
            ring: "border-blue-400 ring-2 ring-blue-500/15 bg-blue-50/30",
            icon: <RiMailSendLine className="w-4 h-4 text-blue-600" />,
          },
          {
            key: "emailed",
            label: "Auto-Sent Mails",
            value: data?.metrics.emailed ?? 0,
            accent: "text-emerald-600",
            ring: "border-emerald-400 ring-2 ring-emerald-500/15 bg-emerald-50/30",
            icon: <RiMailCheckLine className="w-4 h-4 text-emerald-600" />,
          },
          {
            key: "converted",
            label: "Converted Clients",
            value: data?.metrics.converted ?? 0,
            accent: "text-violet-600",
            ring: "border-violet-400 ring-2 ring-violet-500/15 bg-violet-50/30",
            icon: <RiCheckDoubleLine className="w-4 h-4 text-violet-600" />,
          },
        ].map((card) => (
          <button
            key={card.key}
            onClick={() => setFilter(card.key)}
            className={`text-left p-4 rounded-2xl border transition-all cursor-pointer shadow-xs ${
              filter === card.key
                ? card.ring
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {card.label}
              </span>
              {card.icon}
            </div>
            <div className={`text-2xl font-bold mt-1.5 tracking-tight ${card.accent}`}>
              {card.value}
            </div>
          </button>
        ))}
      </div>

      {/* Local Business & Competitor Discovery Card */}
      <form
        onSubmit={handleLocalSearch}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RiMapPinLine className="w-4 h-4 text-slate-700" />
            <span className="text-xs font-bold text-slate-800">
              Local Business &amp; Competitor Finder (India &amp; Global)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {LOCAL_PRESETS.map((p) => (
              <button
                key={`${p.query}-${p.city}`}
                type="button"
                onClick={() => {
                  setLocalQuery(p.query);
                  setLocalCity(p.city);
                }}
                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[10px] font-semibold text-slate-600 transition-colors cursor-pointer"
              >
                {p.query} · {p.city}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end gap-2.5">
          <div className="flex-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Business Category
            </label>
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="clinic, dentist, real estate, salon, restaurant"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              City / Location
            </label>
            <input
              type="text"
              value={localCity}
              onChange={(e) => setLocalCity(e.target.value)}
              placeholder="Kolkata, Mumbai, Bengaluru, Delhi"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={searchingLocal}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
          >
            <RiSearchLine className="w-3.5 h-3.5" />
            <span>{searchingLocal ? "Scanning Map & Websites..." : "Find Businesses & Competitors"}</span>
          </button>
        </div>
      </form>

      {/* Organized Dropdown Filter Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              View / Status
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Leads ({data?.metrics.total ?? 0})</option>
              <option value="emailed">Auto-Sent Mails ({data?.metrics.emailed ?? 0})</option>
              <option value="with_email">Has Direct Email ({data?.metrics.withEmail ?? 0})</option>
              <option value="new">New / Uncontacted</option>
              <option value="replied">Replied</option>
              <option value="converted">Converted ({data?.metrics.converted ?? 0})</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Source Feed
            </label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Sources</option>
              {(data?.sources || []).map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.count})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Lead Segment
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Segments</option>
              <option value="relevant">Web / Mobile / SaaS Relevant</option>
              <option value="local">Local Businesses (Maps / OSM)</option>
              <option value="no_website">No Website (Prime Targets)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Quick Search
            </label>
            <div className="relative">
              <RiSearchLine className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, email, phone, city..."
                className="w-full pl-8 pr-2.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] text-slate-500">
            <span>Showing {data?.leads.length ?? 0} matching lead(s)</span>
            <button
              onClick={() => {
                setFilter("all");
                setSourceFilter("all");
                setCategoryFilter("all");
                setSearch("");
              }}
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
            >
              <RiFilterOffLine className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Executive Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Lead &amp; Opportunity</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Outreach Mail</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Loading leads...
                  </td>
                </tr>
              ) : !data || data.leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No matching leads for the current filters.
                  </td>
                </tr>
              ) : (
                data.leads.map((lead) => {
                  const isExpanded = expandedMailId === lead.id;
                  const statusStyle = STATUS_BADGE[lead.status] || STATUS_BADGE.new;
                  return (
                    <Fragment key={lead.id}>
                      <tr className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-4 align-top max-w-md">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/80 text-slate-600 font-medium text-[10px]">
                              {lead.source}
                            </span>
                            {lead.website ? (
                              <a
                                href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-100 text-blue-700 text-[10px] hover:underline truncate max-w-[180px]"
                              >
                                <RiGlobalLine className="w-3 h-3 shrink-0" />
                                <span className="truncate">{lead.website}</span>
                              </a>
                            ) : lead.location ? (
                              <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 font-semibold text-[10px]">
                                No Website
                              </span>
                            ) : null}
                          </div>
                          <div className="font-semibold text-slate-900 line-clamp-1">{lead.title}</div>
                          {lead.summary && (
                            <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{lead.summary}</div>
                          )}
                          {lead.competitors && (
                            <div className="text-[10px] text-slate-500 line-clamp-1 mt-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                              <span className="font-semibold text-slate-600">Competitors:</span> {lead.competitors}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          {lead.contactEmail ? (
                            <div className="flex items-center gap-1">
                              <a
                                href={`mailto:${lead.contactEmail}`}
                                className="font-mono text-[11px] text-blue-600 hover:underline font-medium"
                              >
                                {lead.contactEmail}
                              </a>
                              <button
                                onClick={() => copyText(lead.contactEmail!, "email")}
                                title="Copy email"
                                className="p-0.5 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
                              >
                                <RiFileCopyLine className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px]">No email</span>
                          )}
                          {lead.phone && (
                            <div className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 mt-1 bg-emerald-50 px-1.5 py-0.5 rounded">
                              <RiPhoneLine className="w-3 h-3" />
                              <span>{lead.phone}</span>
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          {lead.status === "emailed" || lead.emailedAt ? (
                            <button
                              onClick={() => setExpandedMailId(isExpanded ? null : lead.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-semibold text-[11px] cursor-pointer"
                            >
                              <RiMailCheckLine className="w-3.5 h-3.5" />
                              <span>Sent Mail</span>
                              {isExpanded ? (
                                <RiArrowUpSLine className="w-3.5 h-3.5" />
                              ) : (
                                <RiArrowDownSLine className="w-3.5 h-3.5" />
                              )}
                            </button>
                          ) : lead.contactEmail ? (
                            <button
                              onClick={() => handleSendSingle(lead.id)}
                              disabled={sendingId === lead.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-semibold text-[11px] cursor-pointer"
                            >
                              <RiMailSendLine className="w-3.5 h-3.5" />
                              <span>{sendingId === lead.id ? "Sending..." : "Send Pitch"}</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>

                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                            className={`px-2 py-1 rounded-lg border text-[11px] font-semibold capitalize ${statusStyle}`}
                          >
                            <option value="new">New</option>
                            <option value="emailed">Emailed</option>
                            <option value="replied">Replied</option>
                            <option value="converted">Converted</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>

                        <td className="py-3 px-4 align-top whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={lead.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px]"
                            >
                              <span>Open</span>
                              <RiArrowRightUpLine className="w-3 h-3" />
                            </a>
                            <button
                              onClick={() => handleDelete(lead.id)}
                              title="Delete lead"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <RiDeleteBin6Line className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-emerald-50/30">
                          <td colSpan={5} className="px-4 py-3.5 border-t border-emerald-100">
                            <div className="bg-white rounded-xl border border-emerald-200/80 p-3.5 shadow-xs space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                                <div className="text-xs font-semibold text-slate-800">
                                  To: <span className="font-mono text-blue-600">{lead.contactEmail}</span>
                                </div>
                                <div className="text-[11px] text-emerald-700 font-medium">
                                  Sent {lead.emailedAt ? new Date(lead.emailedAt).toLocaleString() : "via EPIC STUDIO"}
                                </div>
                              </div>
                              <div className="text-xs text-slate-700">
                                <span className="font-semibold text-slate-500">Subject:</span>{" "}
                                {lead.emailedSubject || "Engineering & Design Support — EPIC STUDIO"}
                              </div>
                              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                                {lead.emailedBody ||
                                  "Sent standard EPIC STUDIO pitch (https://www.epic-studio.in) for web, mobile app, and UI/UX engineering support."}
                              </pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collapsible Sync Logs */}
      {data && data.logs.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <span>Source Sync Logs ({data.logs.length})</span>
            {showLogs ? <RiArrowUpSLine className="w-4 h-4" /> : <RiArrowDownSLine className="w-4 h-4" />}
          </button>
          {showLogs && (
            <div className="p-3.5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {data.logs.slice(0, 12).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-[11px]"
                >
                  <div className="font-semibold text-slate-800 truncate">{log.source}</div>
                  {log.error ? (
                    <div className="text-red-600 mt-0.5">Error: {log.error}</div>
                  ) : (
                    <div className="text-slate-600 mt-0.5">
                      Fetched: <strong>{log.fetchedCount}</strong> · New: <strong>{log.newCount}</strong> · Emails:{" "}
                      <strong>{log.emailsExtracted}</strong> · Sent: <strong>{log.outreachSent}</strong>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  RiRobot2Line,
  RiRefreshLine,
  RiPlayLine,
  RiPauseLine,
  RiArrowRightUpLine,
  RiDatabase2Line,
  RiCheckDoubleLine,
  RiAlertLine,
  RiPulseLine,
} from "react-icons/ri";

interface HuginnAgentInfo {
  id: number;
  name: string;
  type: string;
  schedule: string;
  disabled: boolean;
  eventsCount: number;
  lastCheckAt: string | null;
  lastEventAt: string | null;
  lastLog: string | null;
  scenarios: string[];
}

interface HuginnEventInfo {
  id: number;
  agentId: number;
  agentName: string;
  title: string;
  url: string | null;
  email: string | null;
  createdAt: string;
}

interface HuginnSnapshot {
  online: boolean;
  container: string;
  error?: string;
  agents: HuginnAgentInfo[];
  recentEvents: HuginnEventInfo[];
  emailLogs: Array<{ id: number; agentName: string; message: string; createdAt: string }>;
}

export default function HuginnSystemPanel() {
  const [data, setData] = useState<HuginnSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("active");
  const [bottomView, setBottomView] = useState<"events" | "email_logs">("events");
  const [busyAgentId, setBusyAgentId] = useState<number | null>(null);
  const [syncingDb, setSyncingDb] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/huginn");
      if (res.ok) {
        setData((await res.json()) as HuginnSnapshot);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSnapshot();
  }, [loadSnapshot]);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const handleRunAgent = async (agentId: number) => {
    setBusyAgentId(agentId);
    try {
      const res = await fetch("/api/admin/huginn/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_agent", agentId }),
      });
      const json = await res.json();
      if (!res.ok) showToast("err", json.error || "Failed to run agent.");
      else {
        showToast("ok", `Agent #${agentId} ran successfully (${json.eventsCount} total events).`);
        await loadSnapshot();
      }
    } finally {
      setBusyAgentId(null);
    }
  };

  const handleToggleAgent = async (agent: HuginnAgentInfo) => {
    setBusyAgentId(agent.id);
    try {
      const res = await fetch("/api/admin/huginn/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_agent", agentId: agent.id, disabled: !agent.disabled }),
      });
      const json = await res.json();
      if (!res.ok) showToast("err", json.error || "Failed to toggle agent.");
      else {
        showToast("ok", `${agent.name} is now ${json.disabled ? "Paused" : "Active"}.`);
        await loadSnapshot();
      }
    } finally {
      setBusyAgentId(null);
    }
  };

  const handleSyncToDb = async () => {
    setSyncingDb(true);
    try {
      const res = await fetch("/api/admin/huginn/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_to_db" }),
      });
      const json = await res.json();
      if (!res.ok) showToast("err", json.error || "Sync failed.");
      else showToast("ok", `Synced ${json.imported} Huginn leads & sent-mail records into Lead Hunter DB.`);
    } finally {
      setSyncingDb(false);
    }
  };

  const filteredAgents = (data?.agents || []).filter((a) => {
    if (statusFilter === "active" && a.disabled) return false;
    if (statusFilter === "paused" && !a.disabled) return false;
    if (typeFilter === "source" && !["RssAgent", "WebsiteAgent"].includes(a.type)) return false;
    if (typeFilter === "filter" && a.type !== "TriggerAgent") return false;
    if (typeFilter === "pipeline" && !["DeDuplicationAgent", "EventFormattingAgent"].includes(a.type)) return false;
    if (typeFilter === "email" && a.type !== "EmailAgent") return false;
    return true;
  });

  const activeCount = (data?.agents || []).filter((a) => !a.disabled).length;
  const totalEvents = (data?.agents || []).reduce((sum, a) => sum + a.eventsCount, 0);

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Executive Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <RiRobot2Line className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                Huginn Automation Engine
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  data?.online
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${data?.online ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
                {loading ? "CHECKING" : data?.online ? "ONLINE" : "OFFLINE"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Connected to Docker container <code className="font-mono text-slate-700">{data?.container || "huginn-epic"}</code> — run, pause, or sync agents.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSyncToDb}
            disabled={syncingDb || !data?.online}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <RiDatabase2Line className="w-4 h-4" />
            <span>{syncingDb ? "Syncing..." : "Sync Huginn → Lead Hunter"}</span>
          </button>

          <button
            onClick={loadSnapshot}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <RiRefreshLine className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-semibold"
          >
            <span>Huginn UI</span>
            <RiArrowRightUpLine className="w-3.5 h-3.5" />
          </a>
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

      {data && !data.online && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          Could not connect to Huginn container ({data.container}): {data.error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Active Agents</span>
            <RiPulseLine className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-1.5">
            {activeCount} <span className="text-xs font-normal text-slate-400">/ {data?.agents.length ?? 0} total</span>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Huginn Events</div>
          <div className="text-2xl font-bold text-blue-600 mt-1.5">{totalEvents}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">EmailAgent Deliveries</div>
          <div className="text-2xl font-bold text-slate-900 mt-1.5">{data?.emailLogs.length ?? 0}</div>
        </div>
      </div>

      {/* Dropdown Filters */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Agent Type
          </label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white"
          >
            <option value="all">All Agent Types</option>
            <option value="source">Sources (RSS / Website)</option>
            <option value="filter">Filters (TriggerAgent)</option>
            <option value="pipeline">Dedup &amp; Formatters</option>
            <option value="email">Email Agents</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Agent Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white"
          >
            <option value="active">Active Only</option>
            <option value="paused">Paused Only</option>
            <option value="all">All Agents</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Activity Feed
          </label>
          <select
            value={bottomView}
            onChange={(e) => setBottomView(e.target.value as "events" | "email_logs")}
            className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 bg-white"
          >
            <option value="events">Recent Huginn Events ({data?.recentEvents.length ?? 0})</option>
            <option value="email_logs">EmailAgent Delivery Logs ({data?.emailLogs.length ?? 0})</option>
          </select>
        </div>
      </div>

      {/* Agents Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Agent</th>
                <th className="py-3 px-4">Type &amp; Schedule</th>
                <th className="py-3 px-4">Events</th>
                <th className="py-3 px-4">Last Log</th>
                <th className="py-3 px-4 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAgents.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 align-top">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${a.disabled ? "bg-amber-400" : "bg-emerald-500"}`}
                      />
                      <span className="font-semibold text-slate-900">{a.name}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 ml-4">
                      #{a.id} · {a.scenarios.join(", ") || "No scenario"}
                    </div>
                  </td>
                  <td className="py-3 px-4 align-top whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/80 text-slate-700 font-medium text-[10px]">
                      {a.type}
                    </span>
                    <div className="text-[10px] text-slate-500 mt-1 font-mono">{a.schedule}</div>
                  </td>
                  <td className="py-3 px-4 align-top font-mono font-bold text-blue-600">{a.eventsCount}</td>
                  <td className="py-3 px-4 align-top max-w-xs text-[11px] text-slate-500 line-clamp-2">
                    {a.lastLog || "—"}
                  </td>
                  <td className="py-3 px-4 align-top whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {["RssAgent", "WebsiteAgent"].includes(a.type) && (
                        <button
                          onClick={() => handleRunAgent(a.id)}
                          disabled={busyAgentId === a.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-semibold text-[11px] cursor-pointer"
                        >
                          <RiPlayLine className="w-3 h-3" />
                          <span>{busyAgentId === a.id ? "..." : "Run"}</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleToggleAgent(a)}
                        disabled={busyAgentId === a.id}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold text-[11px] cursor-pointer ${
                          a.disabled
                            ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-700"
                            : "bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-700"
                        }`}
                      >
                        {a.disabled ? <RiPlayLine className="w-3 h-3" /> : <RiPauseLine className="w-3 h-3" />}
                        <span>{a.disabled ? "Resume" : "Pause"}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Activity Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          {bottomView === "events" ? "Latest Huginn Events" : "Latest Huginn EmailAgent Deliveries"}
        </h2>
        {bottomView === "events" ? (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto text-xs">
            {(data?.recentEvents || []).map((ev) => (
              <div key={ev.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 mr-2">
                    {ev.agentName}
                  </span>
                  <span className="font-medium text-slate-800 truncate">{ev.title}</span>
                  {ev.email && <span className="ml-2 font-mono text-[11px] text-blue-600">{ev.email}</span>}
                </div>
                {ev.url && (
                  <a
                    href={ev.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    Open ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto text-xs">
            {(data?.emailLogs || []).map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 mr-2">
                    {l.agentName}
                  </span>
                  <span className="text-slate-700">{l.message}</span>
                </div>
                <span className="shrink-0 text-[10px] text-slate-400">
                  {new Date(l.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

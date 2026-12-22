import { spawn } from "child_process";
import prisma from "@/lib/prisma";

const CONTAINER_NAME = process.env.HUGINN_CONTAINER || "huginn-epic";

async function runHuginnRuby<T>(rubyScript: string): Promise<T> {
  const stdout = await new Promise<string>((resolve, reject) => {
    const proc = spawn("docker", ["exec", "-i", CONTAINER_NAME, "bundle", "exec", "rails", "runner", "-"]);
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      proc.kill("SIGKILL");
      reject(new Error("Huginn command timed out"));
    }, 30000);

    proc.stdout.on("data", (d) => (out += d.toString()));
    proc.stderr.on("data", (d) => (err += d.toString()));
    proc.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) reject(new Error(err || `Huginn command exited with ${code}`));
      else resolve(out);
    });
    proc.stdin.write(rubyScript);
    proc.stdin.end();
  });

  const marker = "__HUGINN_JSON__";
  const idx = stdout.indexOf(marker);
  const jsonText = idx >= 0 ? stdout.slice(idx + marker.length).trim() : stdout.trim();
  return JSON.parse(jsonText) as T;
}

export interface HuginnAgentInfo {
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

export interface HuginnEventInfo {
  id: number;
  agentId: number;
  agentName: string;
  title: string;
  url: string | null;
  email: string | null;
  createdAt: string;
}

export interface HuginnSnapshot {
  online: boolean;
  container: string;
  error?: string;
  agents: HuginnAgentInfo[];
  recentEvents: HuginnEventInfo[];
  emailLogs: Array<{ id: number; agentName: string; message: string; createdAt: string }>;
}

export async function getHuginnSnapshot(): Promise<HuginnSnapshot> {
  const script = `
require "json"
user = User.find_by!(username: "admin")
agents = user.agents.includes(:scenarios).order(:id).map do |a|
  {
    id: a.id,
    name: a.name,
    type: a.type.to_s.sub("Agents::", ""),
    schedule: a.schedule.to_s,
    disabled: a.disabled,
    eventsCount: a.events.count,
    lastCheckAt: a.last_check_at&.iso8601,
    lastEventAt: a.last_event_at&.iso8601,
    lastLog: a.logs.order(id: :desc).first&.message&.slice(0, 200),
    scenarios: a.scenarios.pluck(:name)
  }
end

recent_events = Event.where(user_id: user.id).includes(:agent).order(id: :desc).limit(40).map do |e|
  p = e.payload || {}
  {
    id: e.id,
    agentId: e.agent_id,
    agentName: e.agent&.name || "Agent",
    title: (p["lead_title"] || p["title"] || p["subject"] || "Event ##{e.id}").to_s.slice(0, 140),
    url: p["url"],
    email: p["email"] || (p["contact_email"].is_a?(Hash) ? p["contact_email"]["0"] : p["contact_email"]),
    createdAt: e.created_at.iso8601
  }
end

email_logs = AgentLog.joins(:agent).where(agents: { user_id: user.id, type: "Agents::EmailAgent" }).order(id: :desc).limit(25).map do |l|
  {
    id: l.id,
    agentName: l.agent.name,
    message: l.message,
    createdAt: l.created_at.iso8601
  }
end

puts "__HUGINN_JSON__" + { agents: agents, recentEvents: recent_events, emailLogs: email_logs }.to_json
`;

  try {
    const data = await runHuginnRuby<{
      agents: HuginnAgentInfo[];
      recentEvents: HuginnEventInfo[];
      emailLogs: Array<{ id: number; agentName: string; message: string; createdAt: string }>;
    }>(script);
    return {
      online: true,
      container: CONTAINER_NAME,
      ...data,
    };
  } catch (err) {
    return {
      online: false,
      container: CONTAINER_NAME,
      error: err instanceof Error ? err.message : "Unable to reach Huginn container",
      agents: [],
      recentEvents: [],
      emailLogs: [],
    };
  }
}

export async function runHuginnAgent(agentId: number): Promise<{ ok: boolean; eventsCount: number; lastLog: string | null }> {
  const script = `
require "json"
user = User.find_by!(username: "admin")
agent = user.agents.find(${Number(agentId)})
AgentCheckJob.perform_now(agent.id)
agent.reload
puts "__HUGINN_JSON__" + { ok: true, eventsCount: agent.events.count, lastLog: agent.logs.order(id: :desc).first&.message&.slice(0, 200) }.to_json
`;
  return runHuginnRuby(script);
}

export async function toggleHuginnAgent(agentId: number, disabled: boolean): Promise<{ ok: boolean; disabled: boolean }> {
  const script = `
require "json"
user = User.find_by!(username: "admin")
agent = user.agents.find(${Number(agentId)})
agent.disabled = ${disabled ? "true" : "false"}
agent.save!
puts "__HUGINN_JSON__" + { ok: true, disabled: agent.disabled }.to_json
`;
  return runHuginnRuby(script);
}

export async function syncHuginnLeadsToPrisma(): Promise<{ imported: number }> {
  const script = `
require "json"
user = User.find_by!(username: "admin")
dc = user.agents.find_by(name: "EPIC STUDIO — Direct-Contact Leads (With Email)")
nb = user.agents.find_by(name: "EPIC STUDIO — Direct Non-Bidding Leads")
auto_email = user.agents.find_by(name: "Auto-Outreach — Send Pitch to Lead Email")

sent_emails = {}
if auto_email
  auto_email.logs.each do |l|
    if l.message =~ /Sent mail to ([^ ]+) with event/
      sent_emails[$1.downcase] = l.created_at.iso8601
    end
  end
end

email_re = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}/
rows = []

if dc
  dc.events.order(id: :desc).limit(100).each do |ev|
    raw = (ev.payload["email"] || ev.payload["contact_email"]).to_s
    m = raw.match(email_re)
    addr = m ? m[0] : nil
    sent_at = addr ? sent_emails[addr.downcase] : nil
    rows << {
      source: "HN Who Is Hiring (Huginn)",
      title: ev.payload["lead_title"].to_s,
      url: ev.payload["url"].to_s,
      summary: ev.payload["summary"].to_s,
      email: addr,
      publishedAt: ev.payload["published_at"].to_s,
      emailed: !sent_at.nil?,
      emailedAt: sent_at,
      emailedSubject: "Engineering & Design Support — EPIC STUDIO",
      emailedBody: auto_email&.options&.dig("body").to_s
    }
  end
end

if nb
  nb.events.order(id: :desc).limit(100).each do |ev|
    rows << {
      source: "Huginn Direct Non-Bidding",
      title: ev.payload["lead_title"].to_s,
      url: ev.payload["url"].to_s,
      summary: ev.payload["summary"].to_s,
      email: nil,
      publishedAt: ev.payload["published_at"].to_s,
      emailed: false,
      emailedAt: nil,
      emailedSubject: nil,
      emailedBody: nil
    }
  end
end

puts "__HUGINN_JSON__" + rows.uniq { |r| r[:url] }.select { |r| !r[:url].empty? && !r[:title].empty? }.to_json
`;

  const rows = await runHuginnRuby<
    Array<{
      source: string;
      title: string;
      url: string;
      summary: string;
      email: string | null;
      publishedAt: string;
      emailed: boolean;
      emailedAt: string | null;
      emailedSubject: string | null;
      emailedBody: string | null;
    }>
  >(script);

  let imported = 0;
  for (const r of rows) {
    await prisma.externalLead.upsert({
      where: { url: r.url },
      update: r.emailed
        ? {
            status: "emailed",
            emailedAt: r.emailedAt ? new Date(r.emailedAt) : new Date(),
            emailedSubject: r.emailedSubject,
            emailedBody: r.emailedBody,
            contactEmail: r.email,
          }
        : {},
      create: {
        source: r.source,
        title: r.title.slice(0, 180),
        url: r.url,
        company: r.source,
        summary: r.summary.slice(0, 280),
        contactEmail: r.email,
        isRelevant: true,
        status: r.emailed ? "emailed" : "new",
        emailedAt: r.emailed && r.emailedAt ? new Date(r.emailedAt) : null,
        emailedSubject: r.emailed ? r.emailedSubject : null,
        emailedBody: r.emailed ? r.emailedBody : null,
        publishedAt: r.publishedAt,
      },
    });
    imported++;
  }

  return { imported };
}

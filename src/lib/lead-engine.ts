import nodemailer from "nodemailer";
import prisma from "@/lib/prisma";

export interface RawLeadItem {
  source: string;
  title: string;
  url: string;
  company?: string;
  summary: string;
  contactEmail?: string | null;
  isRelevant: boolean;
  publishedAt?: string;
}

export interface SyncSourceResult {
  source: string;
  fetchedCount: number;
  newCount: number;
  emailsExtracted: number;
  outreachSent: number;
  error: string | null;
}

const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const IGNORED_EMAIL_REGEX = /(noreply|no-reply|example\.com|sentry\.io|wixpress\.com)/i;
const RELEVANCE_REGEX =
  /(website|web app|mobile|ios|android|flutter|react|next\.?js|freelance|contract|agency|saas|ui\/?ux|product|e-?commerce|shopify|wordpress|software|app)/i;

function stripHtml(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, maxLen = 280): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 1).trimEnd() + "…";
}

function extractContactEmail(text: string): string | null {
  const matches = text.match(EMAIL_REGEX);
  if (!matches) return null;
  for (const candidate of matches) {
    if (!IGNORED_EMAIL_REGEX.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? match[1].trim() : "";
}

function extractAtomLink(block: string): string {
  const hrefMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch) return hrefMatch[1].trim();
  return stripHtml(extractTag(block, "link"));
}

function parseXmlFeed(xml: string, source: string, defaultCompany: string): RawLeadItem[] {
  const isAtom = /<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml);
  const blocks = xml.match(isAtom ? /<entry[\s>][\s\S]*?<\/entry>/gi : /<item[\s>][\s\S]*?<\/item>/gi) || [];

  return blocks
    .map((block): RawLeadItem | null => {
      const title = stripHtml(extractTag(block, "title"));
      const url = isAtom ? extractAtomLink(block) : stripHtml(extractTag(block, "link"));
      const rawBody =
        extractTag(block, "description") ||
        extractTag(block, "content") ||
        extractTag(block, "summary") ||
        title;
      const cleanBody = stripHtml(rawBody);
      const publishedAt =
        stripHtml(extractTag(block, "pubDate") || extractTag(block, "published") || extractTag(block, "updated")) ||
        undefined;

      if (!title || !url) return null;

      const combined = `${title} ${cleanBody}`;
      return {
        source,
        title: truncate(title, 180),
        url,
        company: defaultCompany,
        summary: truncate(cleanBody, 280),
        contactEmail: extractContactEmail(combined),
        isRelevant: RELEVANCE_REGEX.test(combined),
        publishedAt,
      };
    })
    .filter((item): item is RawLeadItem => item !== null);
}

async function fetchWithTimeout(url: string, headers: Record<string, string> = {}): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    return await fetch(url, {
      headers: {
        "User-Agent": "EPIC-STUDIO-LeadHunter/1.0",
        Accept: "application/json, application/rss+xml, application/atom+xml, application/xml, text/xml",
        ...headers,
      },
      signal: controller.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(timeout);
  }
}

interface FeedSource {
  name: string;
  fetchItems: () => Promise<RawLeadItem[]>;
}

const LEAD_SOURCES: FeedSource[] = [
  {
    name: "India Newly Funded Startups",
    fetchItems: async () => {
      const res = await fetchWithTimeout(
        "https://news.google.com/rss/search?q=startup+raises+seed+OR+funding+India&hl=en-IN&gl=IN&ceid=IN:en"
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseXmlFeed(await res.text(), "India Newly Funded Startups", "India Funded Startup");
    },
  },
  {
    name: "India Funded SaaS, D2C & Fintech",
    fetchItems: async () => {
      const res = await fetchWithTimeout(
        "https://news.google.com/rss/search?q=raises+OR+seed+round+SaaS+OR+D2C+OR+fintech+India&hl=en-IN&gl=IN&ceid=IN:en"
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseXmlFeed(await res.text(), "India Funded SaaS, D2C & Fintech", "India Growth Startup");
    },
  },
  {
    name: "Product Hunt Launches",
    fetchItems: async () => {
      const res = await fetchWithTimeout("https://www.producthunt.com/feed");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseXmlFeed(await res.text(), "Product Hunt Launches", "Product Hunt Founder");
    },
  },
  {
    name: "HN Who Is Hiring",
    fetchItems: async () => {
      const res = await fetchWithTimeout("https://hnrss.org/whoishiring/jobs?count=50");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return parseXmlFeed(await res.text(), "HN Who Is Hiring", "HN Startup / CTO");
    },
  },
  {
    name: "GitHub Open Freelance/App Issues",
    fetchItems: async () => {
      const res = await fetchWithTimeout(
        "https://api.github.com/search/issues?q=is:issue+is:open+hiring+OR+freelance+website+OR+app&per_page=20"
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        items?: Array<{ title?: string; html_url?: string; body?: string; created_at?: string }>;
      };
      return (json.items || [])
        .filter((item) => item.title && item.html_url)
        .map((item) => {
          const body = stripHtml(item.body || "");
          const title = stripHtml(item.title || "");
          const combined = `${title} ${body}`;
          return {
            source: "GitHub Open Freelance/App Issues",
            title: truncate(title, 180),
            url: item.html_url!,
            company: "GitHub Issue",
            summary: truncate(body || title, 280),
            contactEmail: extractContactEmail(combined),
            isRelevant: RELEVANCE_REGEX.test(combined),
            publishedAt: item.created_at,
          };
        });
    },
  },
  {
    name: "Dev.to Hiring & Startups",
    fetchItems: async () => {
      const res = await fetchWithTimeout("https://dev.to/api/articles?tag=hiring&per_page=30");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const items = (await res.json()) as Array<{
        title?: string;
        url?: string;
        description?: string;
        published_at?: string;
        user?: { name?: string };
      }>;
      return items
        .filter((item) => item.title && item.url)
        .map((item) => {
          const desc = stripHtml(item.description || "");
          const title = stripHtml(item.title || "");
          const combined = `${title} ${desc}`;
          return {
            source: "Dev.to Hiring & Startups",
            title: truncate(title, 180),
            url: item.url!,
            company: item.user?.name || "Dev.to Author",
            summary: truncate(desc || title, 280),
            contactEmail: extractContactEmail(combined),
            isRelevant: RELEVANCE_REGEX.test(combined),
            publishedAt: item.published_at,
          };
        });
    },
  },
  {
    name: "WorkingNomads Tech & Design",
    fetchItems: async () => {
      const res = await fetchWithTimeout("https://www.workingnomads.com/api/exposed_jobs/");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const items = (await res.json()) as Array<{
        title?: string;
        url?: string;
        company_name?: string;
        description?: string;
        pub_date?: string;
      }>;
      return items
        .slice(0, 30)
        .filter((item) => item.title && item.url)
        .map((item) => {
          const desc = stripHtml(item.description || "");
          const title = stripHtml(item.title || "");
          const combined = `${title} ${desc}`;
          return {
            source: "WorkingNomads Tech & Design",
            title: truncate(title, 180),
            url: item.url!,
            company: item.company_name || "Remote Company",
            summary: truncate(desc || title, 280),
            contactEmail: extractContactEmail(combined),
            isRelevant: RELEVANCE_REGEX.test(combined),
            publishedAt: item.pub_date,
          };
        });
    },
  },
];

function createSmtpTransport() {
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass =
    process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASSWORD;
  if (!smtpUser || !smtpPass) {
    return null;
  }
  const smtpHost = process.env.SMTP_HOST || process.env.SMTP_SERVER || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpSecure = process.env.SMTP_SECURE !== undefined ? process.env.SMTP_SECURE !== "false" : smtpPort === 465;

  return {
    smtpUser,
    transporter: nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: { user: smtpUser, pass: smtpPass },
    }),
  };
}

export async function sendPitchToLead(leadId: string): Promise<{ sent: boolean; error?: string }> {
  const lead = await prisma.externalLead.findUnique({ where: { id: leadId } });
  if (!lead) return { sent: false, error: "Lead not found." };
  if (!lead.contactEmail) return { sent: false, error: "Lead has no direct email address." };

  const smtp = createSmtpTransport();
  if (!smtp) {
    return {
      sent: false,
      error: "SMTP is not configured in .env.local (set GMAIL_USER and GMAIL_APP_PASSWORD or SMTP_USER/SMTP_PASS).",
    };
  }

  const bodyText = `Hi there,

I came across "${lead.title}" and wanted to reach out from EPIC STUDIO (https://www.epic-studio.in).

We are a senior-only software & design studio specializing in:
- Web & SaaS platforms (Next.js, React, Node.js, Python, Go)
- Mobile Apps (iOS, Android, React Native, Flutter)
- UI/UX & Brand Systems and AI Automation

If you're open to external engineering or design support to ship faster on a scoped milestone or contract basis, I'd love to share relevant work and discuss how we can help.

Best regards,
EPIC STUDIO
Website: https://www.epic-studio.in
Email: epicstudiohelpdesk@gmail.com
Phone / WhatsApp: +91-62917-73811`;

  const subject = "Engineering & Design Support — EPIC STUDIO";

  try {
    await smtp.transporter.sendMail({
      from: `"EPIC STUDIO" <${smtp.smtpUser}>`,
      to: lead.contactEmail,
      replyTo: "epicstudiohelpdesk@gmail.com",
      subject,
      text: bodyText,
    });

    await prisma.externalLead.update({
      where: { id: lead.id },
      data: {
        status: "emailed",
        emailedAt: new Date(),
        emailedSubject: subject,
        emailedBody: bodyText,
      },
    });

    return { sent: true };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : "Failed to send email." };
  }
}

export async function syncAllLeadSources(options: { autoOutreach?: boolean } = {}): Promise<{
  results: SyncSourceResult[];
  totalNew: number;
  totalOutreachSent: number;
  smtpConfigured: boolean;
}> {
  const autoOutreach = Boolean(options.autoOutreach);
  const smtpConfigured = Boolean(createSmtpTransport());

  const settled = await Promise.allSettled(
    LEAD_SOURCES.map(async (src): Promise<SyncSourceResult> => {
      try {
        const items = await src.fetchItems();
        let newCount = 0;
        let emailsExtracted = 0;
        let outreachSent = 0;

        for (const item of items) {
          if (item.contactEmail) emailsExtracted++;

          const existing = await prisma.externalLead.findUnique({
            where: { url: item.url },
            select: { id: true },
          });

          if (!existing) {
            const created = await prisma.externalLead.create({
              data: {
                source: item.source,
                title: item.title,
                url: item.url,
                company: item.company,
                summary: item.summary,
                contactEmail: item.contactEmail,
                isRelevant: item.isRelevant,
                publishedAt: item.publishedAt,
              },
            });
            newCount++;

            if (autoOutreach && smtpConfigured && created.contactEmail && created.isRelevant) {
              const res = await sendPitchToLead(created.id);
              if (res.sent) outreachSent++;
            }
          }
        }

        await prisma.leadSourceLog.create({
          data: {
            source: src.name,
            fetchedCount: items.length,
            newCount,
            emailsExtracted,
            outreachSent,
          },
        });

        return {
          source: src.name,
          fetchedCount: items.length,
          newCount,
          emailsExtracted,
          outreachSent,
          error: null,
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Fetch failed";
        await prisma.leadSourceLog.create({
          data: {
            source: src.name,
            error: message,
          },
        });
        return {
          source: src.name,
          fetchedCount: 0,
          newCount: 0,
          emailsExtracted: 0,
          outreachSent: 0,
          error: message,
        };
      }
    })
  );

  const results = settled.map((s) =>
    s.status === "fulfilled"
      ? s.value
      : {
          source: "Unknown",
          fetchedCount: 0,
          newCount: 0,
          emailsExtracted: 0,
          outreachSent: 0,
          error: s.reason instanceof Error ? s.reason.message : "Sync error",
        }
  );

  return {
    results,
    totalNew: results.reduce((acc, r) => acc + r.newCount, 0),
    totalOutreachSent: results.reduce((acc, r) => acc + r.outreachSent, 0),
    smtpConfigured,
  };
}

interface LocalBusinessCandidate {
  name: string;
  phone: string | null;
  website: string | null;
  email: string | null;
  location: string;
  sourceUrl: string;
  provider: "Google Maps" | "OpenStreetMap";
}

async function scrapeEmailFromWebsite(websiteUrl: string): Promise<string | null> {
  try {
    const normalized = websiteUrl.startsWith("http") ? websiteUrl : `https://${websiteUrl}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(normalized, {
        headers: { "User-Agent": "EPIC-STUDIO-LeadHunter/1.0" },
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const html = await res.text();
      return extractContactEmail(html.slice(0, 100000));
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

export async function searchLocalBusinesses(params: {
  query: string;
  city: string;
}): Promise<{
  provider: "Google Maps" | "OpenStreetMap";
  found: number;
  savedNew: number;
  emailsFound: number;
}> {
  const query = params.query.trim();
  const city = params.city.trim();
  const googleKey = process.env.GOOGLE_PLACES_API_KEY?.trim();

  let candidates: LocalBusinessCandidate[] = [];

  if (googleKey) {
    const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": googleKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.googleMapsUri",
      },
      body: JSON.stringify({
        textQuery: `${query} in ${city}`,
        maxResultCount: 20,
      }),
    });

    if (!res.ok) {
      throw new Error(`Google Places API error: HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      places?: Array<{
        id?: string;
        displayName?: { text?: string };
        formattedAddress?: string;
        nationalPhoneNumber?: string;
        internationalPhoneNumber?: string;
        websiteUri?: string;
        googleMapsUri?: string;
      }>;
    };

    candidates = (data.places || [])
      .filter((p) => p.displayName?.text)
      .map((p) => ({
        name: p.displayName!.text!,
        phone: p.internationalPhoneNumber || p.nationalPhoneNumber || null,
        website: p.websiteUri || null,
        email: null,
        location: p.formattedAddress || city,
        sourceUrl: p.googleMapsUri || p.websiteUri || `https://maps.google.com/?q=${encodeURIComponent(p.displayName!.text! + " " + city)}`,
        provider: "Google Maps" as const,
      }));
  } else {
    const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      `${query} ${city}`
    )}&format=json&extratags=1&addressdetails=1&limit=20`;
    const res = await fetchWithTimeout(osmUrl);
    if (!res.ok) {
      throw new Error(`OpenStreetMap Nominatim error: HTTP ${res.status}`);
    }
    const items = (await res.json()) as Array<{
      place_id: number;
      osm_type?: string;
      osm_id?: number;
      name?: string;
      display_name?: string;
      lat?: string;
      lon?: string;
      extratags?: Record<string, string>;
    }>;

    candidates = items
      .filter((item) => item.name || item.display_name)
      .map((item) => {
        const tags = item.extratags || {};
        const name = item.name || item.display_name!.split(",")[0].trim();
        const phone = tags.phone || tags["contact:phone"] || null;
        const website = tags.website || tags["contact:website"] || null;
        const email = tags.email || tags["contact:email"] || null;
        const sourceUrl =
          website || `https://www.openstreetmap.org/${item.osm_type || "node"}/${item.osm_id || item.place_id}`;
        return {
          name,
          phone,
          website,
          email,
          location: item.display_name || city,
          sourceUrl,
          provider: "OpenStreetMap" as const,
        };
      });
  }

  // Enrich emails from websites in parallel (capped at 10 sites for speed)
  const toEnrich = candidates.filter((c) => !c.email && c.website).slice(0, 10);
  await Promise.allSettled(
    toEnrich.map(async (c) => {
      if (c.website) {
        c.email = await scrapeEmailFromWebsite(c.website);
      }
    })
  );

  // Build competitor summary for each business (top 4 other businesses in same search)
  let savedNew = 0;
  let emailsFound = 0;
  const providerLabel = candidates[0]?.provider || (googleKey ? "Google Maps" : "OpenStreetMap");
  const sourceName = `Local Business (${providerLabel}): ${query} — ${city}`;

  for (const c of candidates) {
    if (c.email) emailsFound++;

    const competitorsList = candidates
      .filter((other) => other.name !== c.name)
      .slice(0, 4)
      .map((other) => `${other.name}${other.website ? " (Has Web)" : " (No Web)"}`);

    const summary = [
      c.website ? `Website: ${c.website}` : "No Website Listed (Prime Website/App Target)",
      c.phone ? `Phone: ${c.phone}` : null,
      `Location: ${truncate(c.location, 120)}`,
    ]
      .filter(Boolean)
      .join(" · ");

    const existing = await prisma.externalLead.findUnique({
      where: { url: c.sourceUrl },
      select: { id: true },
    });

    if (!existing) {
      await prisma.externalLead.create({
        data: {
          source: sourceName,
          title: c.name,
          url: c.sourceUrl,
          company: `${query} · ${city}`,
          summary,
          contactEmail: c.email,
          phone: c.phone,
          website: c.website,
          location: truncate(c.location, 180),
          competitors: competitorsList.join(" | "),
          isRelevant: true,
        },
      });
      savedNew++;
    }
  }

  await prisma.leadSourceLog.create({
    data: {
      source: sourceName,
      fetchedCount: candidates.length,
      newCount: savedNew,
      emailsExtracted: emailsFound,
      outreachSent: 0,
    },
  });

  return {
    provider: providerLabel,
    found: candidates.length,
    savedNew,
    emailsFound,
  };
}

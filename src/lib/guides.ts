import { CONTENT_UPDATED } from "./site";
import type { Faq } from "./services";

export interface GuideSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface Guide {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  lead: string;
  tldr: string;
  primaryKeyword: string;
  sections: GuideSection[];
  table: GuideTable;
  faqs: Faq[];
  relatedServicePath: string;
  relatedServiceLabel: string;
  updated: string;
}

export const GUIDES: Guide[] = [
  {
    slug: "website-development-cost-india",
    title: "Website Development Cost in India (2026 Guide)",
    metaTitle: "Website Development Cost in India (2026) | EPIC STUDIO",
    metaDescription:
      "Detailed breakdown of website development cost in India in INR: custom Next.js sites, SaaS web apps, timelines, and agency vs template tradeoffs.",
    eyebrow: "India Engineering & Pricing Guide",
    lead: "What Indian startups and enterprises actually pay for a production website, SaaS portal, or custom web application—and what drives the budget.",
    tldr: "Custom business websites in India typically cost ₹1.5L–₹5L for high-speed Next.js marketing sites and ₹6L–₹25L+ for custom SaaS platforms, depending on integrations, UI/UX complexity, and security compliance.",
    primaryKeyword: "website development cost in india",
    sections: [
      {
        heading: "1. What determines website cost in India?",
        body: [
          "Website pricing in India varies widely because a template WordPress brochure site and a custom Next.js web application solve completely different business problems.",
          "Senior-led engineering studios price around architecture complexity, third-party integrations (UPI/Razorpay, CRM, ERP), Core Web Vitals performance budgets, and DPDP Act 2023 security controls.",
        ],
        bullets: [
          "Custom UI/UX design system vs pre-built theme customization",
          "Frontend stack (Next.js / React SSR vs static templates)",
          "Backend APIs, payment gateways (Razorpay, Cashfree, Stripe), and auth",
          "Technical SEO, AEO structured data, and Core Web Vitals optimization",
        ],
      },
      {
        heading: "2. Freelancer vs Boutique Senior Studio vs Large Agency",
        body: [
          "Choosing the right partner depends on whether your website is a simple digital brochure or a core revenue and product channel.",
        ],
        bullets: [
          "Freelancers (₹25k–₹1.2L): best for early experiments, higher risk of handoff and performance debt.",
          "Senior-only studio like EPIC STUDIO (₹1.5L–₹25L+): direct principal engineers, custom architecture, full IP ownership.",
          "Large IT consultancies (₹25L+): built for multi-year enterprise procurement, slower sprint cycles.",
        ],
      },
    ],
    table: {
      caption: "Typical Website Development Cost & Timeline in India (INR)",
      headers: ["Website Tier", "Typical INR Range", "Timeline", "Best Stack"],
      rows: [
        ["High-Speed Marketing / Brand Site", "₹1.5L – ₹4.5L", "3 – 5 weeks", "Next.js, TypeScript, Edge CDN"],
        ["Custom Corporate / Multi-Region Portal", "₹4.5L – ₹10L", "5 – 8 weeks", "Next.js, Headless CMS, JSON-LD SEO"],
        ["Custom SaaS / Web Application", "₹8L – ₹25L+", "8 – 16 weeks", "Next.js, Node/Python, PostgreSQL, Cloud"],
        ["High-Concurrency GovTech / Public Portal", "Scoped per tender", "10 – 24 weeks", "Microservices, Kubernetes, DPDP Controls"],
      ],
    },
    faqs: [
      {
        question: "How much does a custom business website cost in India?",
        answer:
          "A custom, mobile-first Next.js business website built by a senior Indian studio typically costs between ₹1.5 lakh and ₹5 lakh depending on page count, animations, and CMS integrations.",
      },
      {
        question: "Why choose Next.js over a cheap template website?",
        answer:
          "Custom Next.js sites load significantly faster on Indian mobile networks, achieve stronger Core Web Vitals for Google rankings, and avoid plugin security vulnerabilities.",
      },
      {
        question: "Do I own 100% of the source code and IP?",
        answer:
          "Yes. With EPIC STUDIO, all custom code, design tokens, and intellectual property transfer 100% to the client upon milestone completion.",
      },
      {
        question: "Does EPIC STUDIO work with startups outside Kolkata?",
        answer:
          "Yes. EPIC STUDIO serves clients across Mumbai, Bengaluru, Delhi NCR, Hyderabad, Chennai, Pune, Ahmedabad, and nationwide with full IST working-day overlap.",
      },
    ],
    relatedServicePath: "/services/ui-ux-design",
    relatedServiceLabel: "Explore UI/UX & Web Design Systems",
    updated: CONTENT_UPDATED,
  },
  {
    slug: "mobile-app-development-cost-india",
    title: "Mobile App Development Cost in India (2026 Guide)",
    metaTitle: "Mobile App Development Cost in India (2026) | EPIC STUDIO",
    metaDescription:
      "Compare iOS, Android, React Native & Flutter mobile app development costs in India, MVP timelines, UPI/Razorpay integration, and AI feature budgets.",
    eyebrow: "India Mobile Engineering Guide",
    lead: "Realistic budgets and delivery timelines for native iOS, Android, React Native, and Flutter apps built for Indian and global users.",
    tldr: "Mobile app development in India ranges from ₹3.5L–₹9L for a focused MVP in React Native or Flutter, and ₹12L–₹40L+ for multi-role enterprise or AI-enabled iOS and Android platforms.",
    primaryKeyword: "mobile app development cost in india",
    sections: [
      {
        heading: "1. Key cost drivers for mobile apps in India",
        body: [
          "Apps built for Indian users must perform reliably on budget Android devices, handle intermittent 4G/5G connectivity, and integrate UPI/local payments cleanly.",
        ],
        bullets: [
          "Cross-platform (React Native / Flutter) vs dual native (Swift + Kotlin)",
          "Offline-first caching and low-memory optimization for entry-level Android phones",
          "UPI / Razorpay / Cashfree billing, OTP authentication, and push notifications",
          "AI features such as RAG search, voice assistants, or document scanning",
        ],
      },
      {
        heading: "2. How EPIC STUDIO scopes mobile builds",
        body: [
          "Every build begins with a fixed-scope discovery sprint covering architecture, screen flows, API contracts, and App Store / Play Store compliance.",
        ],
      },
    ],
    table: {
      caption: "Mobile App Development Cost Breakdown in India (INR)",
      headers: ["App Scope", "Typical INR Range", "Timeline", "Recommended Tech"],
      rows: [
        ["Startup MVP (iOS + Android)", "₹3.5L – ₹9L", "6 – 10 weeks", "React Native / Flutter + Managed Backend"],
        ["Consumer Commerce / Marketplace App", "₹9L – ₹20L", "10 – 16 weeks", "React Native / Native + UPI + Real-time Sync"],
        ["AI-Augmented / Enterprise Platform", "₹15L – ₹40L+", "12 – 24 weeks", "Swift / Kotlin / RN + Python AI + Cloud"],
      ],
    },
    faqs: [
      {
        question: "How much does it cost to build a mobile app MVP in India?",
        answer:
          "A production-ready iOS and Android MVP in React Native or Flutter typically costs ₹3.5 lakh to ₹9 lakh and takes 6 to 10 weeks.",
      },
      {
        question: "Should Indian startups choose React Native, Flutter, or Native?",
        answer:
          "Most Indian startups launch faster with React Native or Flutter (one shared codebase for iOS and Android), reserving pure Swift and Kotlin for hardware-heavy or latency-critical apps.",
      },
      {
        question: "Can you integrate UPI and Indian payment gateways?",
        answer:
          "Yes. We routinely integrate UPI intents, Razorpay, Cashfree, and subscription billing along with Aadhaar/OTP verification flows where required.",
      },
      {
        question: "Do you handle Play Store and App Store publishing?",
        answer:
          "Yes. EPIC STUDIO manages release pipelines, privacy declarations, and store review compliance through launch and post-launch updates.",
      },
    ],
    relatedServicePath: "/services/mobile-app-development",
    relatedServiceLabel: "Explore Mobile App Development",
    updated: CONTENT_UPDATED,
  },
  {
    slug: "ai-automation-agency-india",
    title: "AI Automation & Agentic AI for Indian Businesses",
    metaTitle: "AI Automation Agency in India — RAG & Agents | EPIC STUDIO",
    metaDescription:
      "How Indian enterprises use production AI automation, RAG document search, WhatsApp & voice agents, and workflow orchestration to cut manual ops.",
    eyebrow: "India AI & Automation Guide",
    lead: "Moving beyond fragile chatbot demos to production-grade AI agents, RAG pipelines, and workflow automation for Indian operations.",
    tldr: "An AI automation agency helps Indian businesses deploy production RAG assistants, WhatsApp/voice support agents, and CRM/ERP workflow pipelines with strict data privacy, cost controls, and human-in-the-loop guardrails.",
    primaryKeyword: "ai automation agency india",
    sections: [
      {
        heading: "1. Where AI automation delivers immediate ROI in India",
        body: [
          "High-volume support, multilingual customer onboarding, document verification, and back-office reconciliation are the highest-ROI entry points for Indian teams.",
        ],
        bullets: [
          "RAG knowledge assistants trained on internal SOPs, PDFs, and policy docs",
          "WhatsApp and voice AI agents supporting English, Hindi, and regional workflows",
          "Automated lead qualification and CRM/ERP sync (Zoho, HubSpot, Tally, custom SQL)",
          "Evaluation harnesses and token-cost caps to prevent hallucination and bill spikes",
        ],
      },
      {
        heading: "2. Security & DPDP Act 2023 readiness",
        body: [
          "Production AI must never leak customer PII or API keys. EPIC STUDIO implements role-based access, prompt-injection guards, audit logging, and data-residency-aware model routing.",
        ],
      },
    ],
    table: {
      caption: "Production AI Automation Use Cases & Typical Deployment",
      headers: ["Workflow", "Core Architecture", "Typical Timeline", "Primary Benefit"],
      rows: [
        ["Internal Knowledge & Policy RAG", "Vector DB + Hybrid Search + Guardrails", "3 – 5 weeks", "Instant cited answers for staff"],
        ["WhatsApp / Web Support Agent", "LLM Tool-Calling + CRM Webhook + Escalation", "4 – 6 weeks", "24/7 multilingual triage"],
        ["Document & Invoice Extraction", "Vision/OCR + Schema Validation + ERP Sync", "4 – 8 weeks", "Eliminates manual data entry"],
      ],
    },
    faqs: [
      {
        question: "What does an AI automation agency in India build?",
        answer:
          "A production AI agency builds custom RAG search systems, autonomous workflow agents, WhatsApp/voice assistants, and automated document pipelines integrated directly into your CRM, ERP, or app.",
      },
      {
        question: "How do you prevent AI hallucinations in business workflows?",
        answer:
          "We ground responses in verified retrieval sources, enforce structured JSON outputs, run automated evaluation benchmarks, and route low-confidence actions to human review.",
      },
      {
        question: "Can AI agents work with Indian languages and WhatsApp?",
        answer:
          "Yes. We build multilingual workflows covering English, Hindi, Bengali, and other Indian scripts, integrated with official WhatsApp Business APIs.",
      },
      {
        question: "Is our company data used to train public AI models?",
        answer:
          "No. We deploy via zero-data-retention enterprise APIs or private cloud models so your proprietary data never trains public foundation models.",
      },
    ],
    relatedServicePath: "/services/ai-automation",
    relatedServiceLabel: "Explore AI Automation & Cloud DevOps",
    updated: CONTENT_UPDATED,
  },
  {
    slug: "nextjs-vs-wordpress-india",
    title: "Next.js vs WordPress for Business Websites in India",
    metaTitle: "Next.js vs WordPress India (2026) | EPIC STUDIO",
    metaDescription:
      "Compare Next.js vs WordPress for Indian business websites: 4G mobile speed, Google Core Web Vitals, technical SEO, security, and total ownership cost.",
    eyebrow: "Web Architecture Comparison",
    lead: "Why high-growth Indian brands are migrating from plugin-heavy WordPress sites to custom Next.js architectures—and when each makes sense.",
    tldr: "Next.js outperforms WordPress on Indian 4G mobile speed, Core Web Vitals, security, and custom web app scalability, while WordPress remains suitable only for simple editorial blogs managed by non-technical teams on tight budgets.",
    primaryKeyword: "next js development company india",
    sections: [
      {
        heading: "1. Speed on Indian mobile networks",
        body: [
          "Over 75% of Indian web traffic comes from mobile devices often operating on variable 4G networks. Heavy WordPress themes with 20+ plugins ship bloated CSS/JS and slow server TTFB.",
          "Next.js pre-renders static and edge-cached HTML with minimal JavaScript, delivering sub-second First Contentful Paint and higher conversion rates.",
        ],
      },
      {
        heading: "2. SEO, AEO & security maintenance",
        body: [
          "WordPress requires constant plugin patching to prevent common vulnerabilities. Next.js eliminates database-exposed plugin surfaces and lets engineers control canonicals, hreflang, JSON-LD, and /llms.txt cleanly in code.",
        ],
      },
    ],
    table: {
      caption: "Next.js vs WordPress for Indian Companies",
      headers: ["Criterion", "Next.js (Custom Studio)", "WordPress (Theme + Plugins)"],
      rows: [
        ["Mobile 4G Speed & Core Web Vitals", "Excellent (static/edge HTML, minimal JS)", "Variable (often slowed by plugins/builders)"],
        ["Security Surface", "Minimal (no public wp-admin or plugin DB)", "Requires continuous plugin & core patching"],
        ["Custom SaaS / Interactive UI", "Native React full-stack capability", "Limited without heavy custom workarounds"],
        ["Technical SEO & AEO Schema", "100% programmatic control in TypeScript", "Dependent on third-party SEO plugins"],
      ],
    },
    faqs: [
      {
        question: "Is Next.js better than WordPress for SEO in India?",
        answer:
          "Yes, for competitive commercial keywords. Next.js delivers faster mobile Core Web Vitals, cleaner semantic HTML, and exact programmatic control over JSON-LD structured data.",
      },
      {
        question: "Can non-technical teams still edit content on Next.js?",
        answer:
          "Yes. Next.js pairs cleanly with headless CMS tools (Sanity, Strapi, Contentful) or custom admin dashboards so marketing teams can publish pages without touching code.",
      },
      {
        question: "When should a business still pick WordPress?",
        answer:
          "WordPress makes sense for small, content-only blogs or local brochure sites under ₹50k where no custom web application features are planned.",
      },
      {
        question: "Does EPIC STUDIO migrate existing WordPress sites to Next.js?",
        answer:
          "Yes. We migrate URLs with 301 redirects, preserve existing search equity, upgrade UI/UX, and improve mobile speed without losing rankings.",
      },
    ],
    relatedServicePath: "/services/software-engineering",
    relatedServiceLabel: "Explore Software & Web Engineering",
    updated: CONTENT_UPDATED,
  },
];

export const GUIDE_MAP = new Map(GUIDES.map((g) => [g.slug, g]));

export function getGuide(slug: string): Guide | undefined {
  return GUIDE_MAP.get(slug);
}

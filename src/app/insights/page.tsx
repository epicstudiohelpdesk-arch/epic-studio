import Link from "next/link";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { GUIDES } from "@/lib/guides";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import {
  breadcrumbNode,
  organizationNode,
  schemaGraph,
  webPageNode,
  websiteNode,
} from "@/lib/schema";
import JsonLd from "@/components/seo/JsonLd";
import {
  GeoCta,
  GeoHero,
  GeoPage,
  GeoSection,
} from "@/components/geo/GeoPage";
import "@/app/geo.css";

const PATH = "/insights";
const TITLE = "India Tech, Web & AI Engineering Guides";
const DESCRIPTION =
  "Practical guides from EPIC STUDIO on website development cost in India, mobile app budgets, Next.js vs WordPress, and production AI automation.";

export const metadata: Metadata = buildMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  locale: "en_IN",
  geoRegion: "IN",
  geoPlacename: "India",
  languages: {
    "en-IN": absoluteUrl(PATH),
    "x-default": absoluteUrl(PATH),
  },
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Insights", path: PATH },
];

export default function InsightsIndexPage() {
  const listNode = {
    "@type": "ItemList",
    "@id": `${SITE_URL}${PATH}#guides`,
    name: "EPIC STUDIO India Engineering & Pricing Guides",
    itemListElement: GUIDES.map((guide, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: guide.title,
      url: absoluteUrl(`/insights/${guide.slug}`),
      description: guide.metaDescription,
    })),
  };

  return (
    <GeoPage crumbs={crumbs}>
      <JsonLd
        data={schemaGraph([
          organizationNode(),
          websiteNode(),
          webPageNode({
            path: PATH,
            title: TITLE,
            description: DESCRIPTION,
            type: "CollectionPage",
            crumbs,
          }),
          breadcrumbNode(crumbs, PATH),
          listNode,
        ])}
      />

      <GeoHero
        eyebrow="India Engineering & AEO Guides"
        title={
          <>
            WEB, APP &amp; AI<br />
            <em>PLAYBOOKS.</em>
          </>
        }
        lead="Transparent pricing benchmarks, architecture comparisons, and AI automation guides built for Indian startups, enterprises, and public institutions."
        meta="Pan-India Guides"
      />

      <GeoSection tone="paper">
        <div className="geo-cards">
          {GUIDES.map((guide) => (
            <article key={guide.slug} className="geo-card">
              <p className="geo-eyebrow">{guide.eyebrow}</p>
              <h2>
                <Link href={`/insights/${guide.slug}`}>{guide.title}</Link>
              </h2>
              <p>{guide.tldr}</p>
              <p>
                <Link href={`/insights/${guide.slug}`}>
                  Read guide <span aria-hidden="true">→</span>
                </Link>
              </p>
            </article>
          ))}
        </div>
      </GeoSection>

      <GeoCta
        title="Need a custom estimate for your project in India?"
        copy="Share your scope and target timeline. Our Kolkata-based senior engineering team responds within 1 business day across IST."
      />
    </GeoPage>
  );
}

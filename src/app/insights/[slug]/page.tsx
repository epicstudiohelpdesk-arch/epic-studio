import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { GUIDES, getGuide } from "@/lib/guides";
import { SITE, CONTENT_UPDATED_ISO, absoluteUrl } from "@/lib/site";
import {
  breadcrumbNode,
  faqNode,
  organizationNode,
  organizationRef,
  schemaGraph,
  webPageNode,
  websiteNode,
  websiteRef,
} from "@/lib/schema";
import JsonLd from "@/components/seo/JsonLd";
import {
  AnswerBox,
  FaqBlock,
  GeoCta,
  GeoHero,
  GeoPage,
  GeoSection,
} from "@/components/geo/GeoPage";
import "@/app/geo.css";

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) {
    return buildMetadata({
      title: "Guide Not Found",
      description: "Requested EPIC STUDIO guide could not be found.",
      path: `/insights/${slug}`,
    });
  }
  const path = `/insights/${guide.slug}`;
  return buildMetadata({
    title: guide.metaTitle,
    description: guide.metaDescription,
    path,
    type: "article",
    modifiedTime: CONTENT_UPDATED_ISO,
    locale: "en_IN",
    geoRegion: "IN",
    geoPlacename: "India",
    languages: {
      "en-IN": absoluteUrl(path),
      "x-default": absoluteUrl(path),
    },
  });
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const path = `/insights/${guide.slug}`;
  const url = absoluteUrl(path);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
    { name: guide.title, path },
  ];

  const articleNode = {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: guide.title,
    name: guide.metaTitle,
    description: guide.metaDescription,
    url,
    dateModified: `${guide.updated}T09:00:00+05:30`,
    datePublished: `${guide.updated}T09:00:00+05:30`,
    author: organizationRef,
    publisher: organizationRef,
    isPartOf: websiteRef,
    inLanguage: "en-IN",
    keywords: guide.primaryKeyword,
    mainEntityOfPage: { "@id": `${url}#webpage` },
  };

  return (
    <GeoPage crumbs={crumbs}>
      <JsonLd
        data={schemaGraph([
          organizationNode(),
          websiteNode(),
          webPageNode({
            path,
            title: guide.title,
            description: guide.metaDescription,
            crumbs,
            mainEntityId: `${url}#article`,
          }),
          breadcrumbNode(crumbs, path),
          articleNode,
          faqNode(guide.faqs, path),
        ])}
      />

      <GeoHero
        eyebrow={guide.eyebrow}
        title={guide.title}
        lead={guide.lead}
        meta={`India Guide · ${SITE.name}`}
      />

      <GeoSection tone="paper">
        <AnswerBox label="Direct answer (TL;DR)">
          <p>{guide.tldr}</p>
        </AnswerBox>

        {guide.sections.map((section) => (
          <div key={section.heading} className="geo-block">
            <h2>{section.heading}</h2>
            {section.body.map((para) => (
              <p key={para}>{para}</p>
            ))}
            {section.bullets && (
              <ul>
                {section.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}

        <div className="geo-block">
          <h2>{guide.table.caption}</h2>
          <div className="geo-table-wrap">
            <table className="geo-table">
              <thead>
                <tr>
                  {guide.table.headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {guide.table.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="geo-block">
          <p>
            <Link href={guide.relatedServicePath}>
              {guide.relatedServiceLabel} <span aria-hidden="true">→</span>
            </Link>
            {" · "}
            <Link href="/locations/india">
              India delivery overview <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </GeoSection>

      <GeoSection tone="light">
        <FaqBlock faqs={guide.faqs} />
      </GeoSection>

      <GeoCta
        title="Ready to scope your build in India?"
        copy="Speak directly with EPIC STUDIO's senior engineers and product architects."
      />
    </GeoPage>
  );
}

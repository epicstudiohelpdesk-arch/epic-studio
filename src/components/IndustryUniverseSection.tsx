"use client";

import React, { useRef } from "react";
import Link from "next/link";
import useRevealOnScroll from "./useRevealOnScroll";
import { SectorVectorArtwork } from "./IndustryVectorGraphic";

interface IndustryWorld {
  id: string;
  name: string;
  code: string;
  description: string;
  impact: string;
}

const industries: IndustryWorld[] = [
  {
    id: "govtech",
    name: "GOVTECH",
    code: "GT",
    description: "Public-scale digital infrastructure.",
    impact: "MILLIONS OF CITIZENS",
  },
  {
    id: "healthcare",
    name: "HEALTHCARE",
    code: "HC",
    description: "Compliant clinical & telehealth systems.",
    impact: "ENCRYPTED · FHIR R4",
  },
  {
    id: "education",
    name: "EDUCATION",
    code: "ED",
    description: "Connected learning at institutional scale.",
    impact: "45,000+ SCHOOLS UNIFIED",
  },
  {
    id: "fintech",
    name: "FINTECH",
    code: "FT",
    description: "Low-latency ledgers & payment rails.",
    impact: "SUB-10MS SETTLEMENT",
  },
  {
    id: "commerce",
    name: "COMMERCE",
    code: "CM",
    description: "Headless storefronts engineered to convert.",
    impact: "+180% CONVERSION LIFT",
  },
  {
    id: "manufacturing",
    name: "MANUFACTURING",
    code: "MF",
    description: "Telemetry, digital twins & predictive ops.",
    impact: "35% DOWNTIME REDUCTION",
  },
  {
    id: "proptech",
    name: "PROPTECH",
    code: "PT",
    description: "3D spatial platforms & live fleet ops.",
    impact: "LIVE 3D WALKTHROUGHS",
  },
  {
    id: "startups",
    name: "STARTUPS",
    code: "ST",
    description: "Zero-to-one velocity on enterprise foundations.",
    impact: "CONCEPT → LIVE IN 90 DAYS",
  },
];

export default function IndustryUniverseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useRevealOnScroll(sectionRef);

  return (
    <section
      ref={sectionRef}
      className="unv-section"
      data-anim-scope
      id="industry-universe"
      aria-labelledby="unv-title"
    >
      <div className="unv-grid-bg" aria-hidden="true" />
      <span className="unv-ring unv-ring-a" aria-hidden="true" />
      <span className="unv-ring unv-ring-b" aria-hidden="true" />

      <div className="unv-container">
        {/* Header */}
        <header className="unv-header" data-reveal>
          <div className="unv-label-row">
            <span className="unv-section-label">06 // ONE STUDIO. MANY WORLDS.</span>
            <span className="unv-domain-count">08 PRACTICE DOMAINS</span>
          </div>
          <div className="unv-header-split">
            <h2 id="unv-title" className="unv-headline">
              WE MOVE BETWEEN INDUSTRIES
              <br />
              <span className="unv-headline-stroke">WITHOUT LOSING THE SYSTEM.</span>
            </h2>
            <p className="unv-header-sub">
              One senior engineering core drafted across eight high-stakes worlds.
            </p>
          </div>
        </header>

        {/* Open Architectural Blueprint Ledger (2-col x 4-row Hairline Matrix) */}
        <div className="unv-blueprint-ledger" data-reveal>
          {industries.map((ind, idx) => (
            <article key={ind.id} className="unv-ledger-cell">
              <div className="unv-ledger-text">
                <span className="unv-ledger-num">
                  {String(idx + 1).padStart(2, "0")} // {ind.code}
                </span>
                <h3 className="unv-ledger-name">{ind.name}</h3>
                <p className="unv-ledger-desc">{ind.description}</p>
                <div className="unv-ledger-metric">
                  <span className="unv-world-bar" aria-hidden="true" />
                  <span>{ind.impact}</span>
                </div>
              </div>

              <SectorVectorArtwork id={ind.id} />
            </article>
          ))}
        </div>

        {/* Closing Architectural Bar */}
        <div className="unv-bottom-bar" data-reveal>
          <span className="unv-detail-foot">
            SAME ENGINEERING DISCIPLINE · DIFFERENT GRAVITY
          </span>
          <Link href="/services" className="unv-cta-link">
            EXPLORE ALL CAPABILITIES ↗
          </Link>
        </div>
      </div>
    </section>
  );
}

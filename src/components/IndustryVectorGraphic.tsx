import React from "react";

export function SectorVectorArtwork({ id }: { id: string }) {
  return (
    <div className="unv-vector-stage" aria-hidden="true">
      <svg viewBox="0 0 220 120" className="unv-vector-svg" fill="none">
        {id === "govtech" && (
          <g>
            {/* Civic Pediment, Pillars & Citizen Signal Mesh */}
            <path
              d="M110 14 L174 42 H46 Z"
              fill="rgba(201,255,23,0.14)"
              stroke="#c9ff17"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {[62, 92, 118, 148].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y="42"
                width="10"
                height="44"
                rx="1.5"
                fill={idx === 1 || idx === 2 ? "rgba(201,255,23,0.22)" : "rgba(255,255,255,0.14)"}
                stroke={idx === 1 || idx === 2 ? "#c9ff17" : "rgba(255,255,255,0.7)"}
                strokeWidth="1.2"
              />
            ))}
            <line x1="36" y1="88" x2="184" y2="88" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="26" y1="104" x2="194" y2="104" stroke="rgba(201,255,23,0.75)" strokeWidth="1.4" strokeDasharray="5 4" className="vec-flow" />
            <circle cx="44" cy="104" r="4" fill="#c9ff17" className="vec-pulse" />
            <circle cx="110" cy="104" r="4" fill="#ffffff" />
            <circle cx="176" cy="104" r="4" fill="#c9ff17" className="vec-pulse" />
          </g>
        )}

        {id === "healthcare" && (
          <g>
            {/* Clinical ECG Waveform & Precision Cross */}
            <line x1="16" y1="68" x2="204" y2="68" stroke="rgba(255,255,255,0.18)" strokeWidth="1" strokeDasharray="3 4" />
            <path
              d="M16 68 H62 L78 28 L96 102 L114 40 L128 82 L142 68 H204"
              stroke="#c9ff17"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="vec-ecg"
            />
            <circle cx="174" cy="30" r="16" fill="rgba(255,255,255,0.08)" stroke="#ffffff" strokeWidth="1.4" />
            <path d="M174 21v18M165 30h18" stroke="#c9ff17" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="204" cy="68" r="4.5" fill="#c9ff17" className="vec-pulse" />
          </g>
        )}

        {id === "education" && (
          <g>
            {/* Connected Campus Constellation */}
            <line x1="42" y1="30" x2="110" y2="60" stroke="#c9ff17" strokeWidth="1.5" strokeDasharray="4 4" className="vec-flow" />
            <line x1="178" y1="30" x2="110" y2="60" stroke="#c9ff17" strokeWidth="1.5" strokeDasharray="4 4" className="vec-flow" />
            <line x1="42" y1="92" x2="110" y2="60" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" strokeDasharray="4 4" className="vec-flow" />
            <line x1="178" y1="92" x2="110" y2="60" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" strokeDasharray="4 4" className="vec-flow" />
            <circle cx="110" cy="60" r="24" fill="rgba(9,10,15,0.35)" stroke="#c9ff17" strokeWidth="1.8" />
            <path d="M110 47l-17 8 17 8 17-8-17-8z" fill="#c9ff17" />
            <path d="M100 60v7c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5v-7" stroke="#ffffff" strokeWidth="1.5" />
            <circle cx="42" cy="30" r="7" fill="rgba(255,255,255,0.12)" stroke="#ffffff" strokeWidth="1.6" />
            <circle cx="178" cy="30" r="7" fill="rgba(255,255,255,0.12)" stroke="#ffffff" strokeWidth="1.6" />
            <circle cx="42" cy="92" r="7" fill="rgba(201,255,23,0.2)" stroke="#c9ff17" strokeWidth="1.6" className="vec-pulse" />
            <circle cx="178" cy="92" r="7" fill="rgba(201,255,23,0.2)" stroke="#c9ff17" strokeWidth="1.6" className="vec-pulse" />
          </g>
        )}

        {id === "fintech" && (
          <g>
            {/* High-Frequency Ledger Bars & Settlement Arc */}
            <rect x="28" y="72" width="20" height="32" rx="3" fill="rgba(255,255,255,0.22)" />
            <rect x="60" y="56" width="20" height="48" rx="3" fill="rgba(255,255,255,0.38)" />
            <rect x="92" y="40" width="20" height="64" rx="3" fill="rgba(201,255,23,0.55)" />
            <rect x="124" y="24" width="20" height="80" rx="3" fill="#c9ff17" className="vec-bar" />
            <path d="M26 56 L72 38 L112 28 L194 18" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" className="vec-ecg" />
            <circle cx="194" cy="18" r="4.5" fill="#c9ff17" className="vec-pulse" />
            <line x1="162" y1="62" x2="202" y2="62" stroke="#c9ff17" strokeWidth="2.2" strokeDasharray="6 4" className="vec-flow" />
            <line x1="162" y1="78" x2="196" y2="78" stroke="rgba(255,255,255,0.55)" strokeWidth="2.2" />
            <line x1="162" y1="94" x2="202" y2="94" stroke="rgba(255,255,255,0.28)" strokeWidth="2.2" />
          </g>
        )}

        {id === "commerce" && (
          <g>
            {/* Isometric Storefront Cube & Conversion Sweep */}
            <polygon points="72,22 116,42 72,62 28,42" fill="rgba(201,255,23,0.26)" stroke="#c9ff17" strokeWidth="1.7" />
            <polygon points="28,42 72,62 72,102 28,82" fill="rgba(255,255,255,0.14)" stroke="#ffffff" strokeWidth="1.3" />
            <polygon points="116,42 72,62 72,102 116,82" fill="rgba(9,10,15,0.28)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3" />
            <path d="M128 96 C148 96, 156 58, 174 52 C186 48, 192 32, 204 24" stroke="#c9ff17" strokeWidth="2.8" strokeLinecap="round" className="vec-ecg" />
            <circle cx="204" cy="24" r="4.5" fill="#c9ff17" className="vec-pulse" />
          </g>
        )}

        {id === "manufacturing" && (
          <g>
            {/* Interlocking Telemetry Gears */}
            <g className="vec-spin-slow" style={{ transformOrigin: "74px 60px" }}>
              <circle cx="74" cy="60" r="30" stroke="#c9ff17" strokeWidth="2.4" strokeDasharray="9 5" />
              <circle cx="74" cy="60" r="11" fill="rgba(201,255,23,0.22)" stroke="#c9ff17" strokeWidth="1.8" />
            </g>
            <g className="vec-spin-rev" style={{ transformOrigin: "136px 60px" }}>
              <circle cx="136" cy="60" r="22" stroke="#ffffff" strokeWidth="2.2" strokeDasharray="7 4" />
              <circle cx="136" cy="60" r="8" fill="rgba(255,255,255,0.2)" stroke="#ffffff" strokeWidth="1.5" />
            </g>
            <line x1="160" y1="60" x2="202" y2="60" stroke="#c9ff17" strokeWidth="2.2" strokeDasharray="5 4" className="vec-flow" />
            <circle cx="202" cy="60" r="5" fill="#c9ff17" className="vec-pulse" />
          </g>
        )}

        {id === "proptech" && (
          <g>
            {/* Isometric Spatial Tower & Live Radar */}
            <polygon points="78,16 124,38 78,60 32,38" fill="rgba(201,255,23,0.24)" stroke="#c9ff17" strokeWidth="1.7" />
            <polygon points="32,38 78,60 78,106 32,84" fill="rgba(255,255,255,0.14)" stroke="#ffffff" strokeWidth="1.3" />
            <polygon points="124,38 78,60 78,106 124,84" fill="rgba(9,10,15,0.28)" stroke="rgba(255,255,255,0.5)" strokeWidth="1.3" />
            <line x1="46" y1="60" x2="66" y2="70" stroke="#c9ff17" strokeWidth="2" />
            <line x1="46" y1="74" x2="66" y2="84" stroke="#ffffff" strokeWidth="2" />
            <circle cx="176" cy="60" r="26" stroke="rgba(255,255,255,0.35)" strokeDasharray="4 4" />
            <circle cx="176" cy="60" r="14" stroke="#c9ff17" strokeWidth="1.6" className="vec-pulse" />
            <circle cx="176" cy="60" r="4.5" fill="#c9ff17" />
            <line x1="124" y1="60" x2="150" y2="60" stroke="#c9ff17" strokeWidth="1.6" strokeDasharray="4 4" className="vec-flow" />
          </g>
        )}

        {id === "startups" && (
          <g>
            {/* 0-to-1 Velocity Trajectory */}
            <line x1="22" y1="98" x2="198" y2="98" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
            <path d="M28 94 Q 102 90, 188 22" stroke="#c9ff17" strokeWidth="3" strokeLinecap="round" className="vec-ecg" />
            <polygon points="196,16 178,20 188,33" fill="#c9ff17" />
            <circle cx="28" cy="94" r="4.5" fill="#ffffff" />
            <circle cx="114" cy="66" r="5" fill="#c9ff17" className="vec-pulse" />
            <circle cx="114" cy="66" r="12" stroke="rgba(201,255,23,0.45)" strokeWidth="1.2" className="vec-pulse" />
          </g>
        )}
      </svg>
    </div>
  );
}

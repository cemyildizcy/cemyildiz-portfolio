import React from "react";
import type { Locale, ProjectDiagramType } from "@/data/projects";

export function ProjectDiagram({
  type,
  locale = "tr",
}: {
  type: ProjectDiagramType;
  locale?: Locale;
}) {
  if (type === "earendil") {
    return (
      <svg
        viewBox="0 0 560 230"
        className="h-auto w-full"
        role="img"
        aria-label={
          locale === "tr"
            ? "Earendil Rover 4 profilli kontrol ve tek sahipli safety arbiter mimari şeması"
            : "Earendil Rover 4-profile control and single-owner safety arbiter architecture diagram"
        }
      >
        <rect x="1" y="1" width="558" height="228" rx="4" fill="var(--bg-surface)" stroke="var(--border-hairline)" />

        {/* Profiles Column */}
        <text x="20" y="26" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          01 / 4-PROFILE TRANSPORT
        </text>
        {["SIM (Pure Py)", "Gazebo Harmonic", "ROS 2 Jazzy", "ESP32 TCP"].map((label, idx) => {
          const y = 40 + idx * 42;
          return (
            <g key={label}>
              <rect x="20" y={y} width="140" height="32" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
              <circle cx="33" cy={y + 16} r="3" fill={idx === 0 ? "var(--status-live)" : "var(--accent-primary)"} />
              <text x="44" y={y + 20} fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-geist-mono), monospace">
                {label}
              </text>
              <line x1="160" y1={y + 16} x2="214" y2="115" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
            </g>
          );
        })}

        {/* Safety Arbiter */}
        <rect x="214" y="64" width="144" height="102" rx="4" fill="var(--bg-elevated)" stroke="var(--accent-primary)" strokeWidth="1.5" />
        <text x="226" y="84" fill="var(--accent-primary)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          SINGLE-OWNER GATE
        </text>
        <text x="226" y="106" fill="var(--ink-primary)" fontSize="13" fontWeight="600">
          Safety Arbiter
        </text>
        <text x="226" y="126" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          • Velocity Clamp
        </text>
        <text x="226" y="142" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          • Watchdog Timeout
        </text>
        <text x="226" y="158" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          • E-Stop Preemption
        </text>

        <line x1="358" y1="115" x2="394" y2="115" stroke="var(--accent-primary)" strokeWidth="1.6" />
        <polygon points="394,111 402,115 394,119" fill="var(--accent-primary)" />

        {/* Verification / Output */}
        <rect x="402" y="42" width="138" height="66" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="414" y="62" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          ARC&apos;26 BENCHMARK
        </text>
        <text x="414" y="83" fill="var(--ink-primary)" fontSize="15" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          200.0 / 200.0
        </text>
        <text x="414" y="99" fill="var(--status-live)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          0 collisions
        </text>

        <rect x="402" y="124" width="138" height="64" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="414" y="144" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          VERIFICATION SUITE
        </text>
        <text x="410" y="165" fill="var(--ink-primary)" fontSize="14" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          95 / 95 pytest
        </text>
        <text x="414" y="180" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          Field HW: open
        </text>
      </svg>
    );
  }

  if (type === "apex") {
    return (
      <svg
        viewBox="0 0 560 220"
        className="h-auto w-full"
        role="img"
        aria-label={
          locale === "tr"
            ? "Apex Agent 3 katmanlı bellek, PPMI+PPR ve Bubblewrap izolasyon şeması"
            : "Apex Agent 3-tier memory, PPMI+PPR and Bubblewrap isolation diagram"
        }
      >
        <rect x="1" y="1" width="558" height="218" rx="4" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="20" y="24" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          3-TIER MEMORY · PPMI+PPR · MCDM · SANDBOX
        </text>

        {[
          { code: "M_ep", sub: "Episodic Trace" },
          { code: "M_sem", sub: "Semantic Graph" },
          { code: "M_rule", sub: "<= 250 tokens" },
        ].map((tier, idx) => {
          const y = 40 + idx * 54;
          return (
            <g key={tier.code}>
              <rect x="20" y={y} width="128" height="42" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
              <text x="32" y={y + 19} fill="var(--accent-primary)" fontSize="12" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
                {tier.code}
              </text>
              <text x="32" y={y + 34} fill="var(--ink-muted)" fontSize="10">
                {tier.sub}
              </text>
              <line x1="148" y1={y + 21} x2="196" y2="112" stroke="var(--border-strong)" strokeWidth="1.2" />
            </g>
          );
        })}

        <rect x="196" y="64" width="154" height="96" rx="4" fill="var(--bg-elevated)" stroke="var(--accent-primary)" strokeWidth="1.4" />
        <text x="210" y="84" fill="var(--accent-primary)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          RETRIEVAL &amp; GATE
        </text>
        <text x="210" y="106" fill="var(--ink-primary)" fontSize="12" fontWeight="600">
          PPMI + PPR Graph
        </text>
        <text x="210" y="126" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          MCDM Decision Gate
        </text>
        <text x="210" y="144" fill="var(--status-live)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          259 unit tests pass
        </text>

        <line x1="350" y1="112" x2="388" y2="112" stroke="var(--accent-primary)" strokeWidth="1.5" />
        <polygon points="388,108 396,112 388,116" fill="var(--accent-primary)" />

        <rect x="396" y="54" width="144" height="116" rx="4" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="408" y="76" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          ISOLATED RUNTIME
        </text>
        <text x="408" y="100" fill="var(--ink-primary)" fontSize="12" fontWeight="600">
          Bubblewrap
        </text>
        <text x="408" y="118" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          + git worktree
        </text>
        <rect x="408" y="132" width="120" height="24" rx="3" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="418" y="148" fill="var(--ink-primary)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          Reversible Diff
        </text>
      </svg>
    );
  }

  if (type === "eews") {
    return (
      <svg
        viewBox="0 0 560 220"
        className="h-auto w-full"
        role="img"
        aria-label={
          locale === "tr"
            ? "Deprem EEWS 3 eksenli IU.ANTO sismogramı ve 53 bloklu Simulink akış şeması"
            : "Earthquake EEWS 3-axis IU.ANTO seismogram and 53-block Simulink pipeline diagram"
        }
      >
        <rect x="1" y="1" width="558" height="218" rx="4" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="20" y="24" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          USGS + EARTHSCOPE IU.ANTO (ANKARA) · MATLAB R2026a / SIMULINK
        </text>

        {/* Seismogram waveform box */}
        <rect x="20" y="42" width="148" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="30" y="60" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          3-AXIS BHZ/BHN/BHE
        </text>
        <polyline
          points="30,104 46,104 54,102 62,106 70,98 78,112 86,82 94,132 102,72 110,126 118,90 126,114 134,99 144,105 156,104"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="1.6"
        />
        <text x="30" y="164" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          P-Wave Window
        </text>

        <line x1="168" y1="110" x2="196" y2="110" stroke="var(--border-strong)" strokeWidth="1.4" />

        {/* Simulink 53 blocks */}
        <rect x="196" y="42" width="176" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--accent-primary)" strokeWidth="1.4" />
        <text x="208" y="62" fill="var(--accent-primary)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          SIMULINK · 53 BLOCKS
        </text>
        <rect x="208" y="74" width="152" height="36" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="218" y="96" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-geist-mono), monospace">
          DLT #1: LSTM Classifier
        </text>
        <rect x="208" y="120" width="152" height="36" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="218" y="142" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-geist-mono), monospace">
          DLT #2: Mw Regression
        </text>

        <line x1="372" y1="110" x2="400" y2="110" stroke="var(--accent-primary)" strokeWidth="1.4" />

        {/* Alert code */}
        <rect x="400" y="42" width="140" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="412" y="62" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          DECISION OUTPUT
        </text>
        <text x="412" y="88" fill="var(--ink-primary)" fontSize="13" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          Uyari_Kodu
        </text>
        {[
          { code: "0", text: "Nominal", color: "var(--status-live)" },
          { code: "1", text: "Watch / Pre-Alert", color: "var(--ink-primary)" },
          { code: "2", text: "Critical Alert", color: "var(--accent-primary)" },
        ].map((tier, idx) => (
          <g key={tier.code}>
            <rect x="412" y={100 + idx * 24} width="116" height="19" rx="2" fill="var(--bg-surface)" />
            <text x="420" y={113 + idx * 24} fill={tier.color} fontSize="10" fontFamily="var(--font-geist-mono), monospace">
              [{tier.code}] {tier.text}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  // verba
  return (
    <svg
      viewBox="0 0 560 220"
      className="h-auto w-full"
      role="img"
      aria-label={
        locale === "tr"
          ? "VERBA v4.0.0 ESOGÜ Erasmus+ soru havuzu, 4 aktivasyon mekaniği ve FSRS v4.5 mimari şeması"
          : "VERBA v4.0.0 ESOGÜ Erasmus+ question pool, 4 activation mechanics, and FSRS v4.5 architecture diagram"
      }
    >
      <rect x="1" y="1" width="558" height="218" rx="4" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
      <text x="20" y="24" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        VERBA v4.0.0 · ESOGÜ ERASMUS+ · OFFLINE-FIRST ANDROID
      </text>

      <rect x="20" y="42" width="154" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
      <text x="32" y="62" fill="var(--accent-primary)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
        ESOGÜ 2018–2024 POOL
      </text>
      <text x="32" y="88" fill="var(--ink-primary)" fontSize="12" fontFamily="var(--font-geist-mono), monospace">
        375 official items
      </text>
      <text x="32" y="112" fill="var(--ink-muted)" fontSize="11" fontFamily="var(--font-geist-mono), monospace">
        80Q Cloze+Reading
      </text>
      <text x="32" y="134" fill="var(--ink-muted)" fontSize="11" fontFamily="var(--font-geist-mono), monospace">
        51-day study plan
      </text>
      <text x="32" y="160" fill="var(--status-live)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        8 units × 4 nodes
      </text>

      <line x1="174" y1="110" x2="202" y2="110" stroke="var(--border-strong)" strokeWidth="1.4" />

      <rect x="202" y="42" width="164" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--accent-primary)" strokeWidth="1.4" />
      <text x="214" y="62" fill="var(--accent-primary)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
        ACTIVATION &amp; FSRS
      </text>
      <text x="214" y="88" fill="var(--ink-primary)" fontSize="12" fontWeight="600">
        4 Behavioral Mechanics
      </text>
      <text x="214" y="106" fill="var(--ink-muted)" fontSize="10">
        2-min warmup · 10-min rescue
      </text>
      <line x1="214" y1="120" x2="354" y2="120" stroke="var(--border-hairline)" />
      <text x="214" y="140" fill="var(--ink-primary)" fontSize="12" fontWeight="600">
        FSRS v4.5 + Bayes
      </text>
      <text x="214" y="158" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        Empirical Bayes projection
      </text>

      <line x1="366" y1="110" x2="394" y2="110" stroke="var(--accent-primary)" strokeWidth="1.4" />

      <rect x="394" y="42" width="146" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
      <text x="406" y="62" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
        EXPO / REACT NATIVE
      </text>
      <text x="406" y="92" fill="var(--ink-primary)" fontSize="13" fontWeight="600">
        Offline-First
      </text>
      <text x="406" y="114" fill="var(--ink-muted)" fontSize="10.5">
        80Q / 40Q mock studio
      </text>
      <text x="406" y="134" fill="var(--ink-muted)" fontSize="10.5">
        Zero cloud latency
      </text>
      <text x="406" y="160" fill="var(--status-live)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        Signed APK v4.0.0
      </text>
    </svg>
  );
}

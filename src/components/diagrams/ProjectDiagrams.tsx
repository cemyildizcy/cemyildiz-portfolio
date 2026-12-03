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

  if (type === "bike-demand") {
    return (
      <svg
        viewBox="0 0 560 220"
        className="h-auto w-full"
        role="img"
        aria-label={
          locale === "tr"
            ? "Bike Demand kronolojik 70/15/15 ayrım ve test MAE karşılaştırma şeması"
            : "Bike Demand chronological 70/15/15 split and test MAE comparison diagram"
        }
      >
        <rect x="1" y="1" width="558" height="218" rx="4" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="20" y="24" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          UCI BIKE SHARING · 17,379 RECORDS · CHRONOLOGICAL 70 / 15 / 15
        </text>

        <rect x="20" y="42" width="174" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="32" y="62" fill="var(--accent-primary)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          TEMPORAL PROTOCOL
        </text>
        <rect x="32" y="76" width="150" height="22" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="40" y="91" fill="var(--ink-primary)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          Train 70% · Fit Only
        </text>
        <rect x="32" y="106" width="150" height="22" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="40" y="121" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          Val 15% · Select Alpha
        </text>
        <rect x="32" y="136" width="150" height="22" rx="2" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1" />
        <text x="40" y="151" fill="var(--ink-primary)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
          Test 15% · 2,607 rows
        </text>

        <line x1="194" y1="110" x2="222" y2="110" stroke="var(--accent-primary)" strokeWidth="1.5" />
        <polygon points="222,106 230,110 222,114" fill="var(--accent-primary)" />

        <rect x="230" y="42" width="310" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
        <text x="244" y="62" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
          HOLDOUT TEST MAE (LOWER IS BETTER)
        </text>

        <text x="244" y="90" fill="var(--ink-muted)" fontSize="10.5" fontFamily="var(--font-geist-mono), monospace">
          Seasonal Baseline
        </text>
        <rect x="244" y="98" width="218" height="18" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <rect x="244" y="98" width="196" height="18" rx="2" fill="var(--border-strong)" />
        <text x="470" y="111" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          103.54
        </text>

        <text x="244" y="136" fill="var(--ink-primary)" fontSize="10.5" fontFamily="var(--font-geist-mono), monospace">
          Calendar + Weather Ridge
        </text>
        <rect x="244" y="144" width="218" height="18" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <rect x="244" y="144" width="147" height="18" rx="2" fill="var(--accent-primary)" />
        <text x="470" y="157" fill="var(--status-live)" fontSize="11" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
          77.79
        </text>
      </svg>
    );
  }

  // fashion-mnist
  return (
    <svg
      viewBox="0 0 560 220"
      className="h-auto w-full"
      role="img"
      aria-label={
        locale === "tr"
          ? "Fashion-MNIST saf NumPy 128-64 ReLU MLP ve lineer softmax doğruluk karşılaştırması"
          : "Fashion-MNIST pure NumPy 128-64 ReLU MLP vs linear softmax accuracy diagram"
      }
    >
      <rect x="1" y="1" width="558" height="218" rx="4" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
      <text x="20" y="24" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        FASHION-MNIST · PURE NUMPY · 10,000 OFFICIAL TEST SPLIT
      </text>

      <rect x="20" y="42" width="186" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
      <text x="32" y="62" fill="var(--accent-primary)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
        ZERO-FRAMEWORK GRAPH
      </text>
      <text x="32" y="88" fill="var(--ink-primary)" fontSize="12" fontFamily="var(--font-geist-mono), monospace" fontWeight="600">
        784 → 128 → 64 → 10
      </text>
      <text x="32" y="110" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        ReLU + Log-Sum-Exp
      </text>
      <text x="32" y="128" fill="var(--ink-muted)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        Hand-derived backprop
      </text>
      <text x="32" y="156" fill="var(--status-live)" fontSize="10" fontFamily="var(--font-geist-mono), monospace">
        Macro-F1: 0.8692
      </text>

      <line x1="206" y1="110" x2="232" y2="110" stroke="var(--accent-primary)" strokeWidth="1.5" />
      <polygon points="232,106 240,110 232,114" fill="var(--accent-primary)" />

      <rect x="240" y="42" width="300" height="136" rx="3" fill="var(--bg-elevated)" stroke="var(--border-hairline)" />
      <text x="254" y="62" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-geist-mono), monospace">
        CLEAN TEST ACCURACY (SINGLE SPLIT)
      </text>

      <text x="254" y="90" fill="var(--ink-muted)" fontSize="10.5" fontFamily="var(--font-geist-mono), monospace">
        Linear Softmax
      </text>
      <rect x="254" y="98" width="214" height="18" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
      <rect x="254" y="98" width="179" height="18" rx="2" fill="var(--border-strong)" />
      <text x="476" y="111" fill="var(--ink-primary)" fontSize="11" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
        83.56%
      </text>

      <text x="254" y="136" fill="var(--ink-primary)" fontSize="10.5" fontFamily="var(--font-geist-mono), monospace">
        128–64 ReLU MLP
      </text>
      <rect x="254" y="144" width="214" height="18" rx="2" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
      <rect x="254" y="144" width="186" height="18" rx="2" fill="var(--accent-primary)" />
      <text x="476" y="157" fill="var(--status-live)" fontSize="11" fontFamily="var(--font-geist-mono), monospace" fontWeight="700">
        87.03%
      </text>
    </svg>
  );
}

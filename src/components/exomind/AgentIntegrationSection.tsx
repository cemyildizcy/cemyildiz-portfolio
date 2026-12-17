"use client";

import React, { useState } from "react";
import { Check, Copy, FileCode2, Terminal } from "lucide-react";
import type { Lang } from "./exomindData";

interface AgentIntegrationSectionProps {
  lang: Lang;
}

type AgentKey = "antigravity" | "claude" | "codex" | "cursor" | "opencode" | "hermes";

interface AgentSpec {
  key: AgentKey;
  name: string;
  logoSrc?: string;
  configTarget: string;
  cliCommand: string;
  configPreview: { tr: string; en: string };
  prompt: { tr: string; en: string };
}

function AgentGlyph({ agentKey, active }: { agentKey: AgentKey; active: boolean }) {
  const stroke = active ? "#0B0D12" : "#E5E7EB";
  if (agentKey === "cursor") {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M5 3.5L19.5 11.2L12.6 13.4L10.2 20.5L5 3.5Z"
          stroke={stroke}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (agentKey === "antigravity") {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <polygon
          points="12,3 20,18.5 15.6,18.5 12,11.2 8.4,18.5 4,18.5"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return null;
}

const AGENTS: AgentSpec[] = [
  {
    key: "antigravity",
    name: "Antigravity",
    configTarget: ".agents/rules/exomind.md + .mcp.json",
    cliCommand: "exomind hooks install --agent antigravity --mcp",
    configPreview: {
      tr: `// Native stdio MCP + .agents/ çalışma alanı kuralı
$ exomind hooks install --agent antigravity --mcp
[OK] .agents/rules/exomind.md kuruldu
[OK] exomind stdio MCP sunucusu kaydedildi
[OK] Ortak ikinci beyin tüm yerel ajanlar için hazır`,
      en: `// Native stdio MCP + .agents/ workspace rule
$ exomind hooks install --agent antigravity --mcp
[OK] Installed .agents/rules/exomind.md
[OK] Registered exomind stdio MCP server
[OK] Shared second brain synced across all local agents`,
    },
    prompt: {
      tr: `Antigravity çalışma alanıma ExoMind v0.5.0 yerel ikinci beynini bağla:
1. \`pip install -U exomind\` kur ve \`exomind init --non-interactive\` ile \`.exomind/<alan>/\` dizinini oluştur.
2. \`exomind hooks install --agent antigravity --mcp\` çalıştırarak çalışma alanı kuralını ve 10 araçlı native MCP sunucusunu ekle.
3. Kurulumu \`exomind doctor\` ve \`exomind audit\` ile doğrula.`,
      en: `Attach ExoMind v0.5.0 local second brain to my Antigravity workspace:
1. Run \`pip install -U exomind\` and initialize \`.exomind/<workspace>/\` with \`exomind init --non-interactive\`.
2. Run \`exomind hooks install --agent antigravity --mcp\` to wire workspace rules and the 10-tool native MCP server.
3. Verify the installation with \`exomind doctor\` and \`exomind audit\`.`,
    },
  },
  {
    key: "claude",
    name: "Claude Code",
    logoSrc: "/exomind/logos/claude.svg",
    configTarget: ".claude/settings.json + .mcp.json + CLAUDE.md",
    cliCommand: "exomind hooks install --agent claude --mcp",
    configPreview: {
      tr: `// .mcp.json (10 native stdio MCP aracı)
{
  "mcpServers": {
    "exomind": {
      "command": "python",
      "args": ["-m", "exomind", "mcp"]
    }
  }
}

// .claude/settings.json -> 6 event (SessionStart, UserPromptSubmit,
// PostToolUse, PreCompact, Stop, SessionEnd) · stdin JSON okunur`,
      en: `// .mcp.json (10 native stdio MCP tools)
{
  "mcpServers": {
    "exomind": {
      "command": "python",
      "args": ["-m", "exomind", "mcp"]
    }
  }
}

// .claude/settings.json -> 6 events (SessionStart, UserPromptSubmit,
// PostToolUse, PreCompact, Stop, SessionEnd) · reads stdin JSON`,
    },
    prompt: {
      tr: `Bu projeye ExoMind v0.5.0 yerel belleğini, 10 araçlı native MCP sunucusunu ve otomatik oturum kancalarını kur:
1. Terminalde \`pip install -U exomind\` çalıştır (<50 MB çekirdek paket).
2. Proje kökünde \`exomind init --non-interactive\` çalıştır (non-TTY ortamda otomatik geçer; isteğe bağlı Obsidian Graph View için \`--obsidian\` eklenebilir).
3. \`exomind hooks install --agent claude --mcp\` ile \`.claude/settings.json\`, \`.mcp.json\` ve \`CLAUDE.md\` dosyalarını bağla; \`exomind doctor\` ve \`exomind audit\` ile doğrula.`,
      en: `Install ExoMind v0.5.0 local memory, 10-tool native MCP server, and lifecycle hooks for this repository:
1. Run \`pip install -U exomind\` in the terminal (<50 MB core package).
2. Run \`exomind init --non-interactive\` in the project root (auto non-TTY fallback; pass \`--obsidian\` only for optional Graph View).
3. Run \`exomind hooks install --agent claude --mcp\` to wire \`.claude/settings.json\`, \`.mcp.json\`, and \`CLAUDE.md\`, then verify with \`exomind doctor\` and \`exomind audit\`.`,
    },
  },
  {
    key: "codex",
    name: "Codex",
    logoSrc: "/exomind/logos/openai.svg",
    configTarget: "AGENTS.md + .codex/config.toml + .mcp.json",
    cliCommand: "exomind hooks install --agent codex --mcp",
    configPreview: {
      tr: `# .codex/config.toml + AGENTS.md
[mcp_servers.exomind]
command = "python"
args = ["-m", "exomind", "mcp"]

<!-- exomind:hooks:start -->
1. 6 Kanca: session-start · user-prompt · post-tool · pre-compact · stop · session-end
2. Kurallar: remember --rule · supersede
3. Devir: hook session-end · threads · close
4. Denetim: exomind doctor · exomind audit
<!-- exomind:hooks:end -->`,
      en: `# .codex/config.toml + AGENTS.md
[mcp_servers.exomind]
command = "python"
args = ["-m", "exomind", "mcp"]

<!-- exomind:hooks:start -->
1. 6 Hooks: session-start · user-prompt · post-tool · pre-compact · stop · session-end
2. Rules: remember --rule · supersede
3. Handoff: hook session-end · threads · close
4. Verify: exomind doctor · exomind audit
<!-- exomind:hooks:end -->`,
    },
    prompt: {
      tr: `Bu projede ExoMind v0.5.0 yerel belleğini Codex için kur ve bağla:
1. \`pip install -U exomind\` ile çekirdek paketi kur.
2. \`exomind init --non-interactive\` ile \`.exomind/<proje>/\` alanını (Core.md, Rules.md, Last-Session.md, Threads.md) hazırla.
3. \`exomind hooks install --agent codex --mcp\` çalıştırarak \`AGENTS.md\`, \`.codex/config.toml\` ve \`.mcp.json\` bağlantısını yaz; \`exomind doctor\` ve \`exomind audit\` ile doğrula.`,
      en: `Set up ExoMind v0.5.0 local project memory for Codex:
1. Install the core package with \`pip install -U exomind\`.
2. Run \`exomind init --non-interactive\` to scaffold \`.exomind/<project>/\` (Core.md, Rules.md, Last-Session.md, Threads.md).
3. Run \`exomind hooks install --agent codex --mcp\` to wire \`AGENTS.md\`, \`.codex/config.toml\`, and \`.mcp.json\`, then verify with \`exomind doctor\` and \`exomind audit\`.`,
    },
  },
  {
    key: "cursor",
    name: "Cursor",
    configTarget: ".cursor/mcp.json + .cursor/rules/exomind.mdc",
    cliCommand: "exomind hooks install --agent cursor --mcp",
    configPreview: {
      tr: `// .cursor/mcp.json (10 native stdio MCP aracı)
{
  "mcpServers": {
    "exomind": {
      "command": "python",
      "args": ["-m", "exomind", "mcp"]
    }
  }
}

// exomind_recall, exomind_remember, exomind_list, exomind_supersede,
// exomind_forget, exomind_status, exomind_doctor,
// exomind_threads, exomind_thread_close, exomind_audit`,
      en: `// .cursor/mcp.json (10 native stdio MCP tools)
{
  "mcpServers": {
    "exomind": {
      "command": "python",
      "args": ["-m", "exomind", "mcp"]
    }
  }
}

// exomind_recall, exomind_remember, exomind_list, exomind_supersede,
// exomind_forget, exomind_status, exomind_doctor,
// exomind_threads, exomind_thread_close, exomind_audit`,
    },
    prompt: {
      tr: `Cursor çalışma alanıma ExoMind v0.5.0 yerel belleğini ve 10 MCP aracını bağla:
1. \`pip install -U exomind\` kur ve proje kökünde \`exomind init --non-interactive\` çalıştır.
2. \`exomind hooks install --agent cursor --mcp\` ile \`.cursor/mcp.json\` ve \`.cursor/rules/exomind.mdc\` dosyalarını oluştur.
3. \`exomind doctor\` ve \`exomind audit\` ile canlı MCP bağlantısını ve çalışma alanını doğrula.`,
      en: `Wire ExoMind v0.5.0 local memory and 10 MCP tools into my Cursor workspace:
1. Run \`pip install -U exomind\` and initialize \`.exomind/\` with \`exomind init --non-interactive\`.
2. Run \`exomind hooks install --agent cursor --mcp\` to generate \`.cursor/mcp.json\` and \`.cursor/rules/exomind.mdc\`.
3. Verify live MCP connectivity and workspace truth with \`exomind doctor\` and \`exomind audit\`.`,
    },
  },
  {
    key: "opencode",
    name: "OpenCode",
    logoSrc: "/exomind/logos/opencode.svg",
    configTarget: ".opencode/plugins/exomind.js + MCP",
    cliCommand: "exomind hooks install --agent opencode --mcp",
    configPreview: {
      tr: `// .opencode/plugins/exomind.js
export const ExoMindPlugin = async ({ $ }) => ({
  event: async ({ event }) => {
    if (event.type === "session.created") {
      await $\`python -m exomind hook session-start\`;
    }
    if (event.type === "session.idle") {
      await $\`python -m exomind hook session-end\`;
    }
  },
});`,
      en: `// .opencode/plugins/exomind.js
export const ExoMindPlugin = async ({ $ }) => ({
  event: async ({ event }) => {
    if (event.type === "session.created") {
      await $\`python -m exomind hook session-start\`;
    }
    if (event.type === "session.idle") {
      await $\`python -m exomind hook session-end\`;
    }
  },
});`,
    },
    prompt: {
      tr: `OpenCode çalışma alanıma ExoMind v0.5.0 yerel belleğini bağla:
1. \`pip install -U exomind\` kur ve \`exomind init --non-interactive\` ile \`.exomind/<proje>/\` alanını oluştur.
2. \`exomind hooks install --agent opencode --mcp\` çalıştırarak \`.opencode/plugins/exomind.js\` eklentisini ve MCP tanımını kur.
3. Kurulumu \`exomind doctor\` ve \`exomind audit\` ile doğrula.`,
      en: `Wire ExoMind v0.5.0 local memory into my OpenCode workspace:
1. Run \`pip install -U exomind\` and initialize \`.exomind/<project>/\` with \`exomind init --non-interactive\`.
2. Run \`exomind hooks install --agent opencode --mcp\` to install \`.opencode/plugins/exomind.js\` and MCP config.
3. Verify the setup with \`exomind doctor\` and \`exomind audit\`.`,
    },
  },
  {
    key: "hermes",
    name: "Hermes",
    logoSrc: "/exomind/logos/hermes.svg",
    configTarget: ".hermes/exomind-hooks.yaml",
    cliCommand: "exomind hooks install --agent hermes",
    configPreview: {
      tr: `# .hermes/exomind-hooks.yaml (6 anahtar)
hooks:
  session_start:  { command: "python -m exomind hook session-start" }
  user_prompt:    { command: "python -m exomind hook user-prompt" }
  post_tool:      { command: "python -m exomind hook post-tool" }
  pre_compact:    { command: "python -m exomind hook pre-compact" }
  stop:           { command: "python -m exomind hook stop" }
  session_end:    { command: "python -m exomind hook session-end" }
# Windows ve POSIX üzerinde aktif venv yolunu çözer`,
      en: `# .hermes/exomind-hooks.yaml (6 keys)
hooks:
  session_start:  { command: "python -m exomind hook session-start" }
  user_prompt:    { command: "python -m exomind hook user-prompt" }
  post_tool:      { command: "python -m exomind hook post-tool" }
  pre_compact:    { command: "python -m exomind hook pre-compact" }
  stop:           { command: "python -m exomind hook stop" }
  session_end:    { command: "python -m exomind hook session-end" }
# Resolves active venv executable on Windows & POSIX`,
    },
    prompt: {
      tr: `Hermes ortamıma ExoMind v0.5.0 yerel belleğini bağla:
1. \`pip install -U exomind\` kur ve proje klasöründe \`exomind init --non-interactive\` çalıştır.
2. \`exomind hooks install --agent hermes\` ile \`.hermes/exomind-hooks.yaml\` kancalarını oluştur.
3. \`exomind doctor\` ve \`exomind audit\` ile çalışma alanını doğrula.`,
      en: `Connect ExoMind v0.5.0 local memory to my Hermes workspace:
1. Run \`pip install -U exomind\` and initialize \`.exomind/\` with \`exomind init --non-interactive\`.
2. Run \`exomind hooks install --agent hermes\` to generate \`.hermes/exomind-hooks.yaml\`.
3. Verify the workspace with \`exomind doctor\` and \`exomind audit\`.`,
    },
  },
];

const COPY = {
  tr: {
    eyebrow: "ÇOKLU AJAN ENTEGRASYONU · NATIVE MCP",
    heading: "Kullandığın ajana tek komutta bağla.",
    sub: "Ajanını seç, kurulum promptunu kopyala veya terminalden yerel kancaları ve native stdio MCP sunucusunu ekle. Kuralların, notların ve oturum devri tüm çalışma alanlarında ortak kalır.",
    copyPrompt: "Promptu Kopyala",
    copyCmd: "Kopyala",
    copied: "Kopyalandı",
    targetLabel: "Hedef:",
    previewTitle: "Otomatik Oluşturulan Yapılandırma",
    autoHint: "Veya tüm kurulu ajanları otomatik algıla: exomind hooks install --auto --mcp",
  },
  en: {
    eyebrow: "MULTI-AGENT INTEGRATION · NATIVE MCP",
    heading: "Attach to your AI agent in one step.",
    sub: "Pick your agent, copy the setup prompt, or install native hooks and the stdio MCP server from the CLI. Rules, notes, and session handoffs stay shared across every workspace.",
    copyPrompt: "Copy Prompt",
    copyCmd: "Copy",
    copied: "Copied",
    targetLabel: "Target:",
    previewTitle: "Generated Config & MCP Wiring",
    autoHint: "Or auto-detect every installed agent: exomind hooks install --auto --mcp",
  },
} as const;

export function AgentIntegrationSection({ lang }: AgentIntegrationSectionProps) {
  const [activeKey, setActiveKey] = useState<AgentKey>("antigravity");
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);

  const t = COPY[lang];
  const agent = AGENTS.find((a) => a.key === activeKey) ?? AGENTS[0];

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(agent.prompt[lang]);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1600);
    } catch {
      setCopiedPrompt(false);
    }
  };

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(agent.cliCommand);
      setCopiedCli(true);
      setTimeout(() => setCopiedCli(false), 1600);
    } catch {
      setCopiedCli(false);
    }
  };

  return (
    <section
      id="agents"
      aria-labelledby="exomind-agents-title"
      className="scroll-mt-16 bg-[#0B0D12] text-[#F9FAFB] py-14 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10">
        {/* Header */}
        <div className="max-w-[700px] mb-7 sm:mb-10">
          <p
            className="text-[0.72rem] font-semibold tracking-[0.08em] text-[#D4A359] mb-3"
            style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
          >
            {t.eyebrow}
          </p>
          <h2
            id="exomind-agents-title"
            className="text-[clamp(2rem,4vw,3.1rem)] font-extrabold tracking-[-0.04em] leading-[1.06] text-[#FFFFFF] text-balance"
          >
            {t.heading}
          </h2>
          <p className="mt-3.5 text-[1rem] leading-[1.68] text-[#A1A7B3]">
            {t.sub}
          </p>
        </div>

        {/* Crisp 6-Agent Architectural Tab Row */}
        <div
          role="tablist"
          aria-label="Select AI agent"
          className="flex flex-wrap gap-2 mb-5 sm:mb-6"
        >
          {AGENTS.map((item) => {
            const active = item.key === activeKey;
            return (
              <button
                key={item.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setActiveKey(item.key);
                  setCopiedPrompt(false);
                  setCopiedCli(false);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[6px] border text-[0.82rem] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#FFFFFF] text-[#0B0D12] border-[#FFFFFF]"
                    : "bg-[#11141C] text-[#D1D5DB] border-white/[0.12] hover:border-white/[0.3] hover:text-[#FFFFFF]"
                }`}
              >
                {item.logoSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.logoSrc}
                    alt=""
                    width={16}
                    height={16}
                    className={`h-4 w-4 object-contain shrink-0 ${
                      active ? "" : "brightness-0 invert"
                    }`}
                  />
                ) : (
                  <AgentGlyph agentKey={item.key} active={active} />
                )}
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        {/* Dual Engineering Workbench: Prompt Box + Live Generated Config Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left 7 cols: Tailored 1-Click Setup Prompt */}
          <div className="lg:col-span-7 border border-white/[0.1] bg-[#11141C] text-[#F9FAFB] rounded-[8px] overflow-hidden flex flex-col justify-between">
            <div>
              {/* Row 1: Agent Name + Copy Button (strictly single-line, never orphan-wrapped) */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#151923] border-b border-white/[0.08]">
                <div className="inline-flex items-center gap-2 min-w-0">
                  <Terminal className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" />
                  <span className="text-[0.86rem] font-bold text-[#FFFFFF] truncate">
                    {agent.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className={`inline-flex items-center gap-1.5 font-bold text-[0.8rem] sm:text-[0.78rem] min-h-[40px] sm:min-h-0 px-4 py-2 sm:px-3.5 sm:py-1.5 rounded-[5px] transition-colors cursor-pointer shrink-0 ${
                    copiedPrompt
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-[#FFFFFF] hover:bg-[#E5E7EB] text-[#0B0D12]"
                  }`}
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t.copyPrompt}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Row 2: Dedicated Target Path Sub-Row */}
              <div
                className="px-4 sm:px-5 py-2 bg-[#10131B] border-b border-white/[0.08] text-[0.72rem] text-[#A1A7B3] overflow-x-auto"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <span className="text-[#7D8594] mr-1.5">{t.targetLabel}</span>
                <code className="text-[#D1D5DB]">{agent.configTarget}</code>
              </div>
            </div>

            <pre
              className="m-0 p-4 sm:p-5 text-[0.8rem] sm:text-[0.82rem] leading-[1.7] sm:leading-[1.74] text-[#E5E7EB] whitespace-pre-wrap break-words overflow-x-auto flex-1"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {agent.prompt[lang]}
            </pre>

            <div
              className="px-4 sm:px-5 py-3 border-t border-white/[0.08] bg-[#0D1017] text-[0.74rem] leading-[1.55] text-[#9CA3AF] whitespace-normal break-words"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              {t.autoHint}
            </div>
          </div>

          {/* Right 5 cols: Real Auto-Wired CLI + Config Preview */}
          <div className="lg:col-span-5 border border-white/[0.1] bg-[#080A0F] rounded-[8px] overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#11141C] border-b border-white/[0.08]">
                <div className="inline-flex items-center gap-2 text-[0.76rem] font-semibold text-[#D1D5DB]">
                  <FileCode2 className="h-3.5 w-3.5 text-[#D4A359]" />
                  <span>{t.previewTitle}</span>
                </div>
              </div>

              {/* Exact CLI Command Row (wraps on narrow viewports to prevent mid-word clipping) */}
              <div
                className="px-4 py-3 border-b border-white/[0.08] bg-[#0E1118] flex items-start sm:items-center justify-between gap-2 text-[0.75rem]"
                style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
              >
                <div className="min-w-0 whitespace-normal break-words leading-[1.5] text-[#F9FAFB]">
                  <span className="text-[#60A5FA] mr-1.5 select-none">$</span>
                  <code>{agent.cliCommand}</code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCli}
                  aria-label="Copy CLI command"
                  className={`inline-flex items-center gap-1 text-[0.7rem] px-2 py-1 rounded-[4px] border transition-colors duration-150 cursor-pointer shrink-0 ${
                    copiedCli
                      ? "border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]"
                      : "border-transparent text-[#D1D5DB] hover:text-[#FFFFFF] bg-white/[0.06] hover:bg-white/[0.12]"
                  }`}
                >
                  {copiedCli ? (
                    <>
                      <Check className="h-3 w-3 text-[#34D399]" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>{t.copyCmd}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <pre
              className="m-0 p-4 sm:p-5 text-[0.75rem] leading-[1.7] text-[#C8CDD6] whitespace-pre-wrap break-words overflow-x-auto flex-1"
              style={{ fontFamily: "var(--font-exomind-mono), monospace" }}
            >
              <code>{agent.configPreview[lang]}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

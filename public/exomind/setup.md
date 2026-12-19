# ExoMind v0.6.4 — Agent Setup Protocol (EN)

> This document is the single authoritative setup guide for **Codex, Claude Code, Antigravity, Cursor, OpenCode, and Hermes**.
> Agent: Follow every step in order. **NEVER** skip the setup wizard with default values and **NEVER** initialize `.exomind/` inside a disposable chat folder.

---

## Forbidden Mistakes (Prevent These First)

1. **Do NOT initialize inside a temporary chat folder:** Never create `.exomind/` inside dated/disposable directories like `Documents/Codex/2026-.../...`, `work/exomind-wizard...`, or `/tmp/...`.
2. **Do NOT trap `exomind` inside a temporary `.venv`:** Install `exomind` globally as a CLI tool so it works from the user's permanent folder.
3. **Do NOT skip the wizard with defaults:** Never run bare `exomind init --non-interactive` without asking the user first.
4. **Do NOT create split-brain workspaces:** Initialize exactly once inside the user's confirmed main folder (`~/Documents/<NameSurname>OS`).

---

## Step 1 — Auto-Install Anything Missing (`uv`, Python 3.12, ExoMind) Yourself

> **Important:** Install anything missing (`uv`, Python 3.11+, `exomind`, etc.) **directly yourself** using your own tools; do **NOT** send the user to a terminal or ask them to install prerequisites manually. (If your sandbox prompts for approval, request it directly through your tool.)

1. If `uv` is not installed, install it automatically:
   - **macOS / Linux:**
     ```bash
     curl -LsSf https://astral.sh/uv/install.sh | sh
     export PATH="$HOME/.local/bin:$PATH"
     ```
   - **Windows (PowerShell):**
     ```powershell
     powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
     ```
2. **Install Python 3.12 + ExoMind globally in one command** (`uv` automatically downloads standalone Python 3.12 if Python 3.11+ is missing — no Homebrew, no `sudo`, no PEP 668 errors):
   ```bash
   uv tool install --python 3.12 --upgrade exomind
   uv tool update-shell
   ```
   *(Only if `uv` cannot be installed, fall back to `pipx install exomind` or `pip install -U exomind`.)*
3. Verify with `exomind --version`.

---

## Step 2 — Run the Setup Wizard in Chat (With Helpful Suggestions!)

Ask the user step-by-step (or in one crisp structured prompt) and **offer concrete suggestions at every step**:

1. **Language:** `en` (default) or `tr`
2. **Your name & short context:**
   - *Examples:* "Student (major/year), software engineer (focus area), researcher, or founder — what do you want your second brain to track?"
3. **Agent name, role & tone:**
   - *Suggested names:* `Oryen`, `Nova`, `Atlas`, or `ExoMind`
   - *Suggested role:* `Cognitive Thinking Partner`
   - *Suggested tone:* `direct, concise, high-signal`
4. **Primary goals:**
   - Propose **2-3 tailored goals** based on the user's context for them to approve or edit.
5. **Initial invariant rules (`omega = 5.0`):**
   - *Suggest 2-3 starter rules:*
     - `Keep responses direct, concise, and free of corporate filler.`
     - `Verify changes with tests before finishing or committing.`
     - (Suggest 1 extra rule tailored to the user's domain.)
6. **Obsidian Vault mode:**
   - Completely **optional** (not required; enable only if they want Obsidian Graph View).

---

## Step 3 — Set the Main Folder in `Documents` and Initialize Once

1. Suggest **`<NameSurname>OS`** in ASCII PascalCase based on the user's name (e.g. `CemYildizOS`, `AliceSmithOS`):
   - **macOS / Linux:** `~/Documents/<NameSurname>OS` *(Note: macOS may show a one-time "Allow access to Documents folder?" prompt; the user should click **Allow**.)*
   - **Windows:** `%USERPROFILE%\Documents\<NameSurname>OS`
2. Confirm the path with the user (allow a custom name/path if they prefer), create the directory (`mkdir -p "<main_folder>"`), and initialize once with their real answers:

```bash
exomind init \
  --dir "<main_folder>" \
  --lang en \
  --user "<name>" \
  --context "<context>" \
  --agent "<agent>" \
  --role "<role>" \
  --tone "<tone>" \
  --project "<folder_name>" \
  --goal "<semicolon_separated_goals>" \
  --rules "<semicolon_separated_rules>" \
  --import-existing \
  --non-interactive
```

*(Add `--obsidian` only if the user requested Obsidian Vault mode.)*

---

## Step 4 — Wire Hooks, 12-Tool MCP Server & Verify

Run the matching command inside `<main_folder>`:

| Target Agent | Command |
| --- | --- |
| **Codex** | `exomind hooks install --agent codex --mcp --dir "<main_folder>"` |
| **Claude Code** | `exomind hooks install --agent claude --mcp --dir "<main_folder>"` |
| **Antigravity** | `exomind hooks install --agent antigravity --mcp --dir "<main_folder>"` |
| **Cursor** | `exomind hooks install --agent cursor --mcp --dir "<main_folder>"` |
| **OpenCode** | `exomind hooks install --agent opencode --mcp --dir "<main_folder>"` |
| **Hermes** | `exomind hooks install --agent hermes --dir "<main_folder>"` |
| **Auto-detect all** | `exomind hooks install --auto --mcp --dir "<main_folder>"` |

### Required Extra Step for Codex (`~/.codex/config.toml`)
If the target agent is **Codex**, add `<main_folder>` as trusted in `~/.codex/config.toml` (preserving existing settings):

```toml
[projects."<main_folder_abs_path>"]
trust_level = "trusted"
```

This ensures Codex automatically loads all 12 ExoMind MCP tools when opened in that folder.

### Verify
```bash
exomind doctor --dir "<main_folder>"
exomind audit --dir "<main_folder>"
exomind hook session-start --dir "<main_folder>"
```

Confirm all three checks pass (`HEALTHY` / `CLEAN`).

---

## Step 5 — Give a Crystal-Clear First-Launch Summary

Finish by showing the user:

1. **Your main folder (open all future chats here):** `<main_folder_abs_path>`
2. **Where ExoMind stores memory files:** `<main_folder_abs_path>/.exomind/<project_slug>/` (`Core.md`, `Rules.md`, `Goals.md`, `Threads.md`, `Last-Session.md`, `memory.sqlite`)
3. **What to do next:** Close this setup chat, **open `<main_folder_abs_path>` in your agent, and start a NEW CHAT there.** All of your ExoMind memory stays organized in this single folder going forward.
4. **Adding another agent later:** Open the same `<main_folder_abs_path>` in that agent and run `exomind hooks install --auto --mcp` once — every agent shares the exact same second brain.
5. *(If Obsidian was enabled)* **Obsidian:** Open `<main_folder_abs_path>/.exomind/<project_slug>/` via *"Open folder as vault"*.

# MASTER BOT FACTORY — implementation plan

## Scope and implementation approach

MASTER BOT FACTORY is a React/Express/Drizzle dashboard for creating, customizing, packaging, and managing bot projects. The first release focuses on a complete product surface with working client interactions and safe status semantics: users can move through a creation wizard, generate a real starter project definition, download a ZIP containing source/configuration/installation instructions, inspect project files, manage environment-variable placeholders, and view deployment controls. Deployment state is deliberately modeled separately from generation: the UI only shows `deployed` or `running` when a real hosting adapter reports those states. Until an adapter is configured, the dashboard presents `Cloud adapter not connected` and keeps bot status `offline`.

The initialized React/Express/tRPC/Drizzle stack remains the foundation. Existing Manus authentication and database capabilities are preserved for future persistence. The current UI stores a usable local workspace snapshot in browser storage so the dashboard remains interactive in Preview without fabricating backend deployment results. ZIP creation uses JSZip in the browser, and the generated project includes a complete Node.js bot scaffold, package.json, .env.example, README, and Dockerfile. The server health endpoint remains available from the starter for platform readiness.

Future infrastructure integration should implement a server-side deployment adapter with isolated runtime provisioning, secret injection, lifecycle operations, log streaming, resource telemetry, and crash-restart policy. Credentials must be stored as server-side secrets and never be emitted into generated source or client state.

## Project structure

- `client/src/pages/Home.tsx`: dashboard shell, workspace state, creation wizard, project detail drawer, deployment observability, and ZIP export.
- `client/src/App.tsx`: route entry and app providers.
- `client/src/index.css`: dark editorial developer-dashboard visual system, responsive layout, panels, chips, and motion.
- `public/manus-routes.json`: route manifest for the single dashboard route.
- `server/routers.ts`, `server/db.ts`, `drizzle/schema.ts`: existing backend/auth/database seams retained for persistence and deployment adapter work.
- `plan.md`, `TODO.md`: product decisions and acceptance outcomes.

## Design

### Style options

- Neon command center / brutalist developer console — 0.08
- Soft glass anime atelier — 0.06
- Carbon operations room — 0.04

### Selected direction: Neon command center / brutalist developer console

**Design Movement:** A dark, high-contrast developer operations room with editorial typography, hard-edged panels, and controlled neon signals instead of soft SaaS gradients.

**Core Principles:** 1) status is always legible; 2) controls are close to the object they affect; 3) high-density information is paced by generous dark space; 4) glow is reserved for action and live telemetry.

**Color Philosophy:** Ink-black and graphite surfaces make operational state the focal point. Ultraviolet is the signature brand color, red signals risk or offline state, cyan marks live telemetry, and warm cream text keeps the interface human and readable.

**Layout Paradigm:** A left command rail anchors the product, while the main workspace is an asymmetrical editorial canvas: headline and signal summary on top, a wide selected-bot card beside a compact health rail, then an activity stream below. Avoid a uniform card grid; use wide panels, inset rails, and staggered density.

**Signature Elements:** ultraviolet corner glows, monospaced telemetry labels with thin divider rules, and status pills that pair a colored dot with plain-language state.

**Interaction Philosophy:** Every action returns a visible local acknowledgment. Generate and download are optimistic only for artifact creation; deployment controls are disabled unless a real adapter is connected. A status change is always accompanied by a timestamp or an explicit not-connected explanation.

**Animation:** Use 180–280ms ease-out transitions for panel reveal and hover. A slow pulse is reserved for live/healthy signals; never animate offline or error states. Respect reduced motion.

**Typography System:** Use `DM Sans` for navigation/body and `IBM Plex Mono` for commands, metadata, code, and telemetry. Large titles are compact, slightly tracked, and editorial; body copy stays at 14–16px with 1.5 line-height.

**Brand Essence:** The bot control plane for builders who want to ship fast without losing operational truth. Personality: exacting, electric, useful.

**Brand Voice:** Headlines are direct and a little cinematic. CTAs are verbs. Example lines: “Ship the bot. Keep the signal.” and “Generate a complete project, not a placeholder.”

**Wordmark & Logo:** `MBF` sits inside a cropped square signal mark with one ultraviolet diagonal slash, paired with a compact stacked wordmark.

**Signature Brand Color:** `#B58CFF` ultraviolet signal.

## Runtime and security

The app uses the managed server/database setup seeded during initialization. A future deployment adapter must run server-side, isolate every bot process/container, enforce CPU/memory/storage quotas, redact secrets from logs, and expose only authenticated user-scoped operations. No API keys are embedded in generated projects; users receive `.env.example` placeholders and secret names only. The current release intentionally does not claim a deployment has succeeded when no adapter is connected.

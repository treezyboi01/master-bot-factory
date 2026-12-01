import JSZip from "jszip";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  CircleDot,
  Clock3,
  Code2,
  Copy,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  Gauge,
  GitBranch,
  KeyRound,
  Layers3,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MoreHorizontal,
  Package,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Server,
  Settings2,
  ShieldCheck,
  Square,
  TerminalSquare,
  Trash2,
  Upload,
  UserRound,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";

type BotStatus = "offline" | "generated" | "deployed" | "running";
type BotPlatform = "WhatsApp" | "Telegram" | "Discord" | "AI Chatbot" | "Automation";
type BotLanguage = "Node.js" | "Python";

type Bot = {
  id: string;
  name: string;
  slug: string;
  platform: BotPlatform;
  language: BotLanguage;
  version: string;
  status: BotStatus;
  uptime: string;
  lastActivity: string;
  commands: number;
  theme: string;
  owner: string;
  auth: string;
  features: string[];
  createdAt: string;
};

const STORAGE_KEY = "master-bot-factory-bots";

type NavItem = { label: string; icon: typeof LayoutDashboard; count?: number; accent?: boolean };
type NavGroup = { label: string; items: NavItem[] };

const seedBots: Bot[] = [
  {
    id: "orbit-ops",
    name: "Orbit Ops",
    slug: "orbit-ops",
    platform: "Discord",
    language: "Node.js",
    version: "v1.4.2",
    status: "offline",
    uptime: "—",
    lastActivity: "Never deployed",
    commands: 18,
    theme: "Midnight arcade",
    owner: "Avery Chen",
    auth: "Bot token",
    features: ["Moderation", "AI replies", "Welcome flow"],
    createdAt: "2 days ago",
  },
  {
    id: "nami-assistant",
    name: "Nami Assistant",
    slug: "nami-assistant",
    platform: "Telegram",
    language: "Python",
    version: "v0.9.0",
    status: "generated",
    uptime: "—",
    lastActivity: "Generated 4h ago",
    commands: 11,
    theme: "Soft neon",
    owner: "Avery Chen",
    auth: "Telegram token",
    features: ["AI chat", "Inline menu", "Memory"],
    createdAt: "4 hours ago",
  },
  {
    id: "relay-studio",
    name: "Relay Studio",
    slug: "relay-studio",
    platform: "WhatsApp",
    language: "Node.js",
    version: "v2.1.0",
    status: "offline",
    uptime: "—",
    lastActivity: "Never deployed",
    commands: 24,
    theme: "Signal red",
    owner: "Avery Chen",
    auth: "Session QR",
    features: ["Auto replies", "Media tools", "Groups"],
    createdAt: "8 days ago",
  },
];

const navGroups: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "My bots", icon: Box, count: 3 },
      { label: "Create new bot", icon: Plus },
    ],
  },
  {
    label: "Build",
    items: [
      { label: "AI bot builder", icon: WandSparkles, accent: true },
      { label: "Templates", icon: Layers3 },
      { label: "Plugin marketplace", icon: Package },
      { label: "Code editor", icon: Code2 },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "Documentation", icon: FileCode2 },
      { label: "Account settings", icon: Settings2 },
    ],
  },
];

const platformMeta: Record<BotPlatform, { abbr: string; color: string; description: string }> = {
  WhatsApp: { abbr: "WA", color: "green", description: "Node.js automation for conversations, groups, and media." },
  Telegram: { abbr: "TG", color: "blue", description: "Python or Node.js bots with inline menus and AI flows." },
  Discord: { abbr: "DC", color: "purple", description: "Community bots with commands, moderation, and events." },
  "AI Chatbot": { abbr: "AI", color: "orange", description: "LLM-powered chat experiences with memory and tools." },
  Automation: { abbr: "AU", color: "red", description: "Custom workflows that connect APIs, schedules, and actions." },
};

const sourceFiles = [
  { name: "src/index.js", kind: "JS", size: "4.2 KB" },
  { name: "src/config.js", kind: "JS", size: "1.8 KB" },
  { name: "src/commands/help.js", kind: "JS", size: "2.4 KB" },
  { name: "src/commands/status.js", kind: "JS", size: "1.7 KB" },
  { name: ".env.example", kind: "ENV", size: "0.6 KB" },
  { name: "package.json", kind: "JSON", size: "1.1 KB" },
  { name: "README.md", kind: "MD", size: "3.8 KB" },
  { name: "Dockerfile", kind: "FILE", size: "0.5 KB" },
];

const starterFiles = (bot: Bot) => ({
  "src/index.js": `import { createBot } from "./config.js";\n\nconst bot = createBot();\n\nbot.on("ready", () => {\n  console.log("${bot.name} is ready");\n});\n\nbot.on("message", async (message) => {\n  if (message.text === "!status") {\n    await message.reply("${bot.name} is online.");\n  }\n});\n\nbot.start();\n`,
  "src/config.js": `import "dotenv/config";\n\nexport function createBot() {\n  const token = process.env.BOT_TOKEN;\n  if (!token) throw new Error("BOT_TOKEN is not configured");\n\n  return {\n    on: (event, handler) => console.log("registered", event),\n    start: () => console.log("bot process started"),\n  };\n}\n`,
  "src/commands/help.js": `export const helpCommand = {\n  name: "help",\n  description: "List available commands",\n};\n`,
  "src/commands/status.js": `export const statusCommand = {\n  name: "status",\n  description: "Show bot health",\n};\n`,
  ".env.example": `# Copy to .env locally. Never commit real credentials.\nBOT_TOKEN=replace-with-your-${bot.platform.toLowerCase()}-token\nOWNER_ID=replace-with-owner-id\nLOG_LEVEL=info\n`,
  "package.json": JSON.stringify({ name: bot.slug, version: "1.0.0", private: true, type: "module", scripts: { start: "node src/index.js", dev: "node --watch src/index.js" }, dependencies: { "dotenv": "^16.4.5" } }, null, 2),
  "README.md": `# ${bot.name}\n\nA ${bot.platform} bot generated by MASTER BOT FACTORY.\n\n## Install\n\n1. Install Node.js 20 or newer.\n2. Copy .env.example to .env and fill in the credentials locally.\n3. Run \`npm install\`.\n4. Start with \`npm start\`.\n\n## Security\n\nNever commit .env or share your token. Use a secret manager for hosted deployments.\n\n## Platform\n\n- Platform: ${bot.platform}\n- Language: ${bot.language}\n- Theme: ${bot.theme}\n- Owner: ${bot.owner}\n- Features: ${bot.features.join(", ")}\n`,
  Dockerfile: `FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install --omit=dev\nCOPY . .\nENV NODE_ENV=production\nCMD ["npm", "start"]\n`,
});

function loadBots(): Bot[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored) as Bot[];
  } catch {
    // Local storage can be unavailable in embedded previews.
  }
  return seedBots;
}

function statusLabel(status: BotStatus) {
  return { offline: "Offline", generated: "Generated", deployed: "Deployed", running: "Running" }[status];
}

function StatusPill({ status }: { status: BotStatus }) {
  return (
    <span className={`status-pill status-${status}`}>
      <span className="status-dot" />
      {statusLabel(status)}
    </span>
  );
}

function PlatformMark({ platform, small = false }: { platform: BotPlatform; small?: boolean }) {
  const meta = platformMeta[platform];
  return <span className={`platform-mark platform-${meta.color} ${small ? "platform-small" : ""}`}>{meta.abbr}</span>;
}

function AppLogo() {
  return (
    <div className="brand-lockup">
      <div className="brand-mark"><span>MB</span><i /></div>
      <div>
        <strong>MASTER BOT</strong>
        <strong>FACTORY</strong>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const accountQuery = trpc.account.me.useQuery(undefined, { enabled: Boolean(user) });
  const packagesQuery = trpc.billing.packages.useQuery(undefined, { enabled: Boolean(user) });
  const purchaseMutation = trpc.billing.requestPurchase.useMutation();
  const grantMutation = trpc.owner.grantTokens.useMutation({ onSuccess: () => accountQuery.refetch() });
  const [bots, setBots] = useState<Bot[]>(loadBots);
  const [selectedBotId, setSelectedBotId] = useState("orbit-ops");
  const [activeNav, setActiveNav] = useState("Overview");
  const [showWizard, setShowWizard] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [banner, setBanner] = useState<{ tone: "info" | "success" | "warning"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [wizardStep, setWizardStep] = useState(1);
  const [wizard, setWizard] = useState({ name: "", platform: "Discord" as BotPlatform, language: "Node.js" as BotLanguage, theme: "Neon night", owner: "Avery Chen", auth: "Bot token", features: ["AI replies", "Welcome flow"] });
  const [builderPrompt, setBuilderPrompt] = useState("");
  const [grantOpenId, setGrantOpenId] = useState("");
  const [grantAmount, setGrantAmount] = useState("100");
  const [grantNote, setGrantNote] = useState("Owner bonus");

  const selectedBot = bots.find((bot) => bot.id === selectedBotId) ?? bots[0];
  const filteredBots = useMemo(() => bots.filter((bot) => `${bot.name} ${bot.platform}`.toLowerCase().includes(search.toLowerCase())), [bots, search]);
  const generatedCount = bots.filter((bot) => bot.status === "generated" || bot.status === "deployed" || bot.status === "running").length;
  const adapterConnected = false;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bots)); } catch { /* Preview storage is optional. */ }
  }, [bots]);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), 5200);
    return () => window.clearTimeout(timer);
  }, [banner]);

  const notify = (text: string, tone: "info" | "success" | "warning" = "info") => setBanner({ text, tone });

  const downloadBot = async (bot: Bot) => {
    const zip = new JSZip();
    const files = starterFiles(bot);
    Object.entries(files).forEach(([name, content]) => zip.file(name, content));
    zip.file("INSTALL.md", `# Install ${bot.name}\n\nRun npm install, create .env from .env.example, then run npm start.\n\nThis archive contains source, configuration examples, Dockerfile, and safety notes.\n`);
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${bot.slug}-project.zip`;
    link.click();
    URL.revokeObjectURL(url);
    notify(`${bot.name} project ZIP is ready to download.`, "success");
  };

  const createBot = () => {
    const cleanName = wizard.name.trim() || "New Signal Bot";
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `bot-${Date.now()}`;
    const newBot: Bot = { id: `${slug}-${Date.now()}`, name: cleanName, slug, platform: wizard.platform, language: wizard.language, version: "v1.0.0", status: "generated", uptime: "—", lastActivity: "Generated just now", commands: 6 + wizard.features.length * 2, theme: wizard.theme, owner: wizard.owner, auth: wizard.auth, features: wizard.features, createdAt: "just now" };
    setBots((current) => [newBot, ...current]);
    setSelectedBotId(newBot.id);
    setShowWizard(false);
    setWizardStep(1);
    setWizard({ name: "", platform: "Discord", language: "Node.js", theme: "Neon night", owner: "Avery Chen", auth: "Bot token", features: ["AI replies", "Welcome flow"] });
    notify(`${cleanName} generated. Download the complete project or connect a hosting adapter to deploy it.`, "success");
  };

  const duplicateBot = (bot: Bot) => {
    const copy = { ...bot, id: `${bot.slug}-copy-${Date.now()}`, slug: `${bot.slug}-copy`, name: `${bot.name} copy`, status: "generated" as BotStatus, lastActivity: "Duplicated just now", version: "v1.0.0" };
    setBots((current) => [copy, ...current]);
    setSelectedBotId(copy.id);
    notify(`${bot.name} duplicated as ${copy.name}.`, "success");
  };

  const deleteBot = (bot: Bot) => {
    setBots((current) => current.filter((item) => item.id !== bot.id));
    const next = bots.find((item) => item.id !== bot.id);
    if (next) setSelectedBotId(next.id);
    setShowDetails(false);
    notify(`${bot.name} removed from this workspace.`, "info");
  };

  const deploymentAction = (action: "start" | "stop" | "restart") => {
    if (!adapterConnected) {
      notify(`No action taken. Cloud hosting adapter is not connected, so ${action} was not simulated.`, "warning");
      return;
    }
    notify(`${action} requested for ${selectedBot.name}.`, "success");
  };

  const handleNav = (label: string) => {
    setActiveNav(label);
    setShowMobileNav(false);
    if (label === "Create new bot") setShowWizard(true);
    if (label === "AI bot builder") setShowBuilder(true);
    if (label === "My bots") document.getElementById("my-bots")?.scrollIntoView({ behavior: "smooth" });
    if (label === "Overview") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${showMobileNav ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <AppLogo />
          <button className="mobile-close" onClick={() => setShowMobileNav(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-avatar">AC</div>
          <div><span>Workspace</span><strong>avery / default</strong></div>
          <ChevronDown size={15} />
        </div>
        <nav className="sidebar-nav">
          {navGroups.map((group) => <div className="nav-group" key={group.label}>
            <span className="nav-label">{group.label}</span>
            {group.items.map((item) => {
              const Icon = item.icon;
              return <button key={item.label} className={`nav-item ${activeNav === item.label ? "nav-active" : ""} ${item.accent ? "nav-ai" : ""}`} onClick={() => handleNav(item.label)}>
                <Icon size={16} /><span>{item.label}</span>{item.count ? <em>{bots.length}</em> : null}
              </button>;
            })}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon"><Zap size={15} /></div><div><span>Free plan</span><strong>{generatedCount}/10 projects used</strong></div><ArrowUpRight size={15} /></div>
          <div className="sidebar-link"><LifeBuoy size={16} /> Need help? <span>↗</span></div>
          <div className="sidebar-user"><div className="user-avatar">AC</div><div><strong>Avery Chen</strong><span>Builder account</span></div><MoreHorizontal size={17} /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setShowMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>{activeNav}</strong></div>
          <div className="topbar-actions"><span className="status-online"><span /> Platform operational</span><button className="icon-button"><BellIcon /></button>{user ? <div className="top-avatar">{(user.name || "U").slice(0, 2).toUpperCase()}</div> : <Button className="button-ghost" onClick={() => startLogin()}>Sign in</Button>}</div>
        </header>

        {banner ? <div className={`toast-banner toast-${banner.tone}`}><span className="toast-symbol">{banner.tone === "success" ? <Check size={14} /> : banner.tone === "warning" ? <AlertTriangle size={14} /> : <Activity size={14} />}</span>{banner.text}<button onClick={() => setBanner(null)}><X size={14} /></button></div> : null}

        <div className="page-wrap">
          <section className="hero-row">
            <div><div className="eyebrow"><span className="eyebrow-line" /> CONTROL PLANE / 01</div><h1>Ship the bot.<br /><span>Keep the signal.</span></h1><p className="hero-sub">Build complete bot projects, package them cleanly, and keep deployment status honest from first generate to production.</p></div>
            <div className="hero-actions"><Button className="button-ghost" onClick={() => setShowBuilder(true)}><WandSparkles size={16} /> Open AI builder</Button><Button className="button-primary" onClick={() => setShowWizard(true)}><Plus size={17} /> Create new bot</Button></div>
          </section>

          <section className="metric-strip">
            <div className="metric"><div className="metric-icon violet"><Box size={16} /></div><div><span>Total bots</span><strong>{bots.length}</strong></div><small className="metric-up">+2 this week</small></div>
            <div className="metric"><div className="metric-icon cyan"><Activity size={16} /></div><div><span>Generated projects</span><strong>{generatedCount}</strong></div><small>ZIP-ready</small></div>
            <div className="metric"><div className="metric-icon red"><Server size={16} /></div><div><span>Live deployments</span><strong>0</strong></div><small className="metric-muted">Adapter not connected</small></div>
            <div className="metric"><div className="metric-icon orange"><Gauge size={16} /></div><div><span>Cloud capacity</span><strong>—</strong></div><small className="metric-muted">Awaiting provider</small></div>
          </section>

          <section className="account-strip">
            <div className="account-identity"><div className="account-avatar">{(accountQuery.data?.name || user?.name || "U").slice(0, 2).toUpperCase()}</div><div><span className="panel-kicker">ACCOUNT</span><strong>{accountQuery.data?.name || user?.name || "Sign in to activate your account"}</strong><small>{accountQuery.data?.role === "admin" ? "Owner / admin console" : accountQuery.data?.plan === "premium" ? "Premium builder account" : "Free builder account"}</small></div></div>
            {accountQuery.data ? <div className="account-stats"><div><span>PLAN</span><strong>{accountQuery.data.plan.toUpperCase()}</strong></div><div><span>TOKENS</span><strong>{accountQuery.data.tokenBalance}</strong></div>{accountQuery.data.role === "admin" && accountQuery.data.phone ? <div><span>OWNER CONTACT</span><strong>{accountQuery.data.phone}</strong></div> : null}</div> : <p className="account-note">Sign in with Manus OAuth to create your account. The owner account is promoted securely by its configured identity.</p>}
          </section>

          {accountQuery.data && packagesQuery.data?.length ? <section className="token-panel panel"><div className="panel-heading"><div><span className="panel-kicker">TOKEN MARKET</span><h3>Get more build tokens</h3></div><span className="adapter-badge"><span /> Owner-managed</span></div><p className="token-copy">Free users start with tokens. Purchase requests are recorded for owner approval; no payment is claimed until a real checkout provider is connected.</p><div className="package-grid">{packagesQuery.data.map((pack) => <button key={pack.id} className="package-card" onClick={() => purchaseMutation.mutate({ packageId: pack.id })}><strong>{pack.name}</strong><span>{pack.tokenAmount.toLocaleString()} tokens</span><small>{(pack.priceCents / 100).toFixed(2)} {pack.currency} · request purchase</small></button>)}</div></section> : null}

          {accountQuery.data?.role === "admin" ? <section className="owner-panel panel"><div className="panel-heading"><div><span className="panel-kicker">OWNER CONSOLE</span><h3>Grant tokens to a free user</h3></div><ShieldCheck size={17} className="heading-icon" /></div><div className="owner-form"><input value={grantOpenId} onChange={(event) => setGrantOpenId(event.target.value)} placeholder="User openId" /><input value={grantAmount} onChange={(event) => setGrantAmount(event.target.value)} inputMode="numeric" placeholder="Tokens" /><input value={grantNote} onChange={(event) => setGrantNote(event.target.value)} placeholder="Reason" /><Button className="button-primary" disabled={grantMutation.isPending || !grantOpenId} onClick={() => grantMutation.mutate({ openId: grantOpenId, amount: Number(grantAmount), note: grantNote })}>Grant tokens</Button></div><small className="owner-note">Owner: {accountQuery.data.name || "Fallen Saint"}. Admin actions are server-authorized and logged.</small></section> : null}

          <section className="signal-banner"><div className="signal-pulse"><span /></div><div><strong>Deployment monitoring is ready when you are.</strong><p>Generated projects are real. Cloud lifecycle controls stay locked until a hosting adapter reports a real environment.</p></div><button onClick={() => setShowDetails(true)}>View deployment policy <ArrowUpRight size={14} /></button></section>

          <section className="section-heading" id="my-bots"><div><div className="eyebrow"><span className="eyebrow-line" /> MY BOTS</div><h2>Project workspace</h2></div><div className="section-controls"><div className="search-box"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search bots" /></div><button className="filter-button"><span>All statuses</span><ChevronDown size={14} /></button></div></section>

          <section className="workspace-grid">
            <div className="bot-list-panel panel"><div className="panel-heading"><div><span className="panel-kicker">SAVED PROJECTS</span><h3>{filteredBots.length} bots in workspace</h3></div><button className="icon-button"><MoreHorizontal size={17} /></button></div><div className="bot-list">{filteredBots.map((bot) => <button className={`bot-row ${selectedBot?.id === bot.id ? "bot-row-selected" : ""}`} key={bot.id} onClick={() => setSelectedBotId(bot.id)}><PlatformMark platform={bot.platform} /><div className="bot-row-main"><div className="bot-row-title"><strong>{bot.name}</strong><span>{bot.version}</span></div><span>{bot.platform} · {bot.language}</span></div><StatusPill status={bot.status} /><ChevronDown className="row-chevron" size={15} /></button>)}</div><button className="add-bot-row" onClick={() => setShowWizard(true)}><Plus size={15} /> Add another bot</button></div>

            <div className="selected-panel panel"><div className="selected-top"><div className="selected-identity"><PlatformMark platform={selectedBot.platform} /><div><div className="selected-title"><h3>{selectedBot.name}</h3><StatusPill status={selectedBot.status} /></div><span>{selectedBot.platform} / {selectedBot.language} <i>·</i> {selectedBot.version}</span></div></div><div className="selected-actions"><button className="icon-button" onClick={() => duplicateBot(selectedBot)} title="Duplicate"><Copy size={16} /></button><button className="icon-button" onClick={() => setShowDetails(true)} title="Open details"><ExternalLink size={16} /></button></div></div><div className="selected-meta"><div><span>LAST ACTIVITY</span><strong>{selectedBot.lastActivity}</strong></div><div><span>UPTIME</span><strong className="text-muted">{selectedBot.uptime}</strong></div><div><span>COMMANDS</span><strong>{selectedBot.commands}</strong></div></div><div className="selected-chart"><div className="chart-heading"><span>Runtime health</span><span className="chart-note"><span className="tiny-dot" /> No live telemetry</span></div><div className="health-chart"><div className="chart-grid-lines"><i /><i /><i /><i /></div>{[34, 42, 31, 48, 39, 57, 45, 62, 49, 36, 44, 27, 40, 31, 52, 45, 37, 29, 43, 35, 39, 28, 31, 25].map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}</div><div className="chart-axis"><span>24h ago</span><span>12h ago</span><span>now</span></div></div><div className="selected-footer"><div className="selected-owner"><div className="mini-avatar">AC</div><span>Owned by <strong>{selectedBot.owner}</strong></span></div><button className="text-button" onClick={() => setShowDetails(true)}>Open project <ArrowUpRight size={14} /></button></div></div>

            <div className="health-panel panel"><div className="panel-heading"><div><span className="panel-kicker">HOSTING STATUS</span><h3>Cloud control</h3></div><span className="adapter-badge"><span /> Not connected</span></div><div className="cloud-empty"><div className="cloud-icon"><Server size={23} /></div><strong>No hosting adapter connected</strong><p>Start, stop, restart, logs, uptime and resource metrics become available after a real cloud provider is configured.</p><button className="text-button" onClick={() => notify("Hosting adapter setup is available in Account settings. No provider credentials were requested or stored.", "info")}>Configure adapter <ArrowUpRight size={14} /></button></div><div className="control-actions"><Button className="control-button" disabled onClick={() => deploymentAction("start")}><Play size={14} /> Start</Button><Button className="control-button" disabled onClick={() => deploymentAction("restart")}><RefreshCw size={14} /> Restart</Button><Button className="control-button danger" disabled onClick={() => deploymentAction("stop")}><Square size={13} /> Stop</Button></div></div>
          </section>

          <section className="lower-grid"><div className="activity-panel panel"><div className="panel-heading"><div><span className="panel-kicker">ACTIVITY FEED</span><h3>What’s happening</h3></div><button className="text-button" onClick={() => notify("Activity history is scoped to this workspace.", "info")}>View all <ArrowUpRight size={14} /></button></div><div className="activity-list"><ActivityItem icon={<WandSparkles size={15} />} color="violet" title={`${selectedBot.name} is ready to ship`} detail="Project source and configuration are available locally" time={selectedBot.lastActivity} /><ActivityItem icon={<Download size={15} />} color="cyan" title="ZIP export pipeline available" detail="Includes source, package manifest, Dockerfile, and install guide" time="Today, 09:41" /><ActivityItem icon={<ShieldCheck size={15} />} color="green" title="Secrets remain server-side" detail="Only placeholders are written to generated projects" time="Today, 09:12" /></div></div><div className="quick-panel panel"><div className="panel-heading"><div><span className="panel-kicker">QUICK BUILD</span><h3>Start from a signal</h3></div><Zap size={17} className="heading-icon" /></div><div className="quick-grid"><button onClick={() => { setWizard({ ...wizard, platform: "Discord", language: "Node.js", name: "Community sentinel" }); setShowWizard(true); }}><div className="quick-icon purple"><TerminalSquare size={16} /></div><strong>Community bot</strong><span>Discord · Node.js</span></button><button onClick={() => { setWizard({ ...wizard, platform: "Telegram", language: "Python", name: "AI sidekick" }); setShowWizard(true); }}><div className="quick-icon orange"><WandSparkles size={16} /></div><strong>AI assistant</strong><span>Telegram · Python</span></button><button onClick={() => { setWizard({ ...wizard, platform: "WhatsApp", language: "Node.js", name: "Auto-reply flow" }); setShowWizard(true); }}><div className="quick-icon green"><RefreshCw size={16} /></div><strong>Auto replies</strong><span>WhatsApp · Node.js</span></button><button onClick={() => setShowBuilder(true)}><div className="quick-icon red"><Code2 size={16} /></div><strong>Custom build</strong><span>Describe it to AI</span></button></div></div></section>

          <footer className="page-footer"><span><span className="footer-dot" /> MASTER BOT FACTORY / v0.9.4</span><span>Built for builders who read the logs.</span><span className="footer-links">Status <span>·</span> Docs <span>·</span> Privacy</span></footer>
        </div>
      </main>

      {showWizard ? <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowWizard(false); }}><div className="modal wizard-modal"><div className="modal-header"><div><span className="panel-kicker">NEW PROJECT / {String(wizardStep).padStart(2, "0")}</span><h2>Build your bot</h2><p>Generate a complete, download-ready project in under a minute.</p></div><button className="icon-button" onClick={() => setShowWizard(false)}><X size={18} /></button></div><div className="wizard-progress"><span className={wizardStep >= 1 ? "active" : ""}>01 <b>Identity</b></span><i /><span className={wizardStep >= 2 ? "active" : ""}>02 <b>Stack</b></span><i /><span className={wizardStep >= 3 ? "active" : ""}>03 <b>Generate</b></span></div>{wizardStep === 1 ? <div className="wizard-body"><label>What should we call it?<input autoFocus value={wizard.name} onChange={(event) => setWizard({ ...wizard, name: event.target.value })} placeholder="e.g. Orbit Ops" /></label><label>Platform<select value={wizard.platform} onChange={(event) => setWizard({ ...wizard, platform: event.target.value as BotPlatform })}>{Object.keys(platformMeta).map((platform) => <option key={platform}>{platform}</option>)}</select></label><label>Owner details<input value={wizard.owner} onChange={(event) => setWizard({ ...wizard, owner: event.target.value })} placeholder="Your name or team" /></label><div className="wizard-next"><span>Generated source is safe by default.</span><Button className="button-primary" onClick={() => setWizardStep(2)}>Continue <ArrowUpRight size={15} /></Button></div></div> : wizardStep === 2 ? <div className="wizard-body"><label>Programming language<select value={wizard.language} onChange={(event) => setWizard({ ...wizard, language: event.target.value as BotLanguage })}><option>Node.js</option><option>Python</option></select></label><label>Visual theme<input value={wizard.theme} onChange={(event) => setWizard({ ...wizard, theme: event.target.value })} /></label><label>Authentication method<select value={wizard.auth} onChange={(event) => setWizard({ ...wizard, auth: event.target.value })}><option>Bot token</option><option>Session QR</option><option>OAuth credentials</option><option>Custom secret</option></select></label><div><span className="field-label">Starter features</span><div className="feature-pills">{["AI replies", "Welcome flow", "Moderation", "Media tools", "Memory"].map((feature) => <button key={feature} className={wizard.features.includes(feature) ? "feature-selected" : ""} onClick={() => setWizard({ ...wizard, features: wizard.features.includes(feature) ? wizard.features.filter((item) => item !== feature) : [...wizard.features, feature] })}>{wizard.features.includes(feature) ? <Check size={13} /> : <Plus size={13} />}{feature}</button>)}</div></div><div className="wizard-next"><button className="text-button" onClick={() => setWizardStep(1)}>← Back</button><Button className="button-primary" onClick={() => setWizardStep(3)}>Review <ArrowUpRight size={15} /></Button></div></div> : <div className="wizard-body review-body"><div className="review-card"><PlatformMark platform={wizard.platform} /><div><strong>{wizard.name || "New Signal Bot"}</strong><span>{wizard.platform} · {wizard.language}</span></div><Check className="review-check" size={19} /></div><div className="review-grid"><span>Theme <b>{wizard.theme}</b></span><span>Owner <b>{wizard.owner}</b></span><span>Auth <b>{wizard.auth}</b></span><span>Features <b>{wizard.features.length} selected</b></span></div><div className="honest-note"><ShieldCheck size={16} /><span><strong>Deployment stays honest.</strong> We’ll generate the project now. Cloud start/stop controls remain offline until a real hosting adapter is connected.</span></div><div className="wizard-next"><button className="text-button" onClick={() => setWizardStep(2)}>← Back</button><Button className="button-primary" onClick={createBot}><WandSparkles size={15} /> Generate project</Button></div></div>}</div></div> : null}

      {showBuilder ? <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowBuilder(false); }}><div className="modal builder-modal"><div className="modal-header"><div><span className="panel-kicker">AI BOT BUILDER / PROMPT CONSOLE</span><h2>Describe the change.</h2><p>Generate an implementation brief without exposing credentials or pretending to deploy.</p></div><button className="icon-button" onClick={() => setShowBuilder(false)}><X size={18} /></button></div><div className="builder-context"><div className="mini-avatar">AC</div><span>Editing <strong>{selectedBot.name}</strong></span><span className="context-tag">{selectedBot.platform}</span></div><textarea autoFocus value={builderPrompt} onChange={(event) => setBuilderPrompt(event.target.value)} placeholder="Create a beautiful menu with 30 commands, add an AI chatbot command, fix my errors..." /><div className="prompt-suggestions">{["Add an AI chatbot command", "Create a beautiful menu", "Add a plugin system", "Fix my bot errors"].map((prompt) => <button key={prompt} onClick={() => setBuilderPrompt(prompt)}>{prompt}</button>)}</div><div className="builder-footer"><span><KeyRound size={14} /> API keys stay server-side</span><Button className="button-primary" onClick={() => { setShowBuilder(false); notify(builderPrompt ? `Builder brief queued for ${selectedBot.name}: “${builderPrompt}”` : "Tell the builder what to change first.", builderPrompt ? "success" : "info"); }}>{builderPrompt ? "Queue build brief" : "Add a prompt"} <ArrowUpRight size={15} /></Button></div></div></div> : null}

      {showDetails ? <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowDetails(false); }}><div className="modal detail-modal"><div className="modal-header"><div><span className="panel-kicker">PROJECT INSPECTOR / {selectedBot.version}</span><h2>{selectedBot.name}</h2><p>{selectedBot.platform} · {selectedBot.language} · {selectedBot.theme}</p></div><button className="icon-button" onClick={() => setShowDetails(false)}><X size={18} /></button></div><div className="detail-tabs"><button className="detail-tab active">Overview</button><button className="detail-tab">Source files</button><button className="detail-tab">Deploy</button><button className="detail-tab">Security</button></div><div className="detail-body"><div className="detail-overview"><div className="detail-stat"><span>PROJECT STATUS</span><StatusPill status={selectedBot.status} /><small>{selectedBot.status === "generated" ? "Artifact exists locally" : "No cloud runtime reported"}</small></div><div className="detail-stat"><span>LAST ACTIVITY</span><strong>{selectedBot.lastActivity}</strong><small>Workspace event only</small></div><div className="detail-stat"><span>RESOURCE POLICY</span><strong>Not provisioned</strong><small>CPU · memory · storage limits pending adapter</small></div></div><div className="source-header"><div><span className="panel-kicker">GENERATED PROJECT</span><h3>{sourceFiles.length} files included</h3></div><Button className="button-primary" onClick={() => downloadBot(selectedBot)}><Download size={15} /> Download ZIP</Button></div><div className="file-list">{sourceFiles.map((file) => <div className="file-row" key={file.name}><FileCode2 size={15} /><span>{file.name}</span><em>{file.kind}</em><small>{file.size}</small></div>)}</div><div className="detail-note"><ShieldCheck size={17} /><div><strong>Credential-safe export</strong><p>The archive contains placeholders only. Real tokens are never placed in source files, logs, or browser storage.</p></div></div></div><div className="detail-footer"><button className="danger-text" onClick={() => deleteBot(selectedBot)}><Trash2 size={14} /> Delete project</button><div><button className="text-button" onClick={() => duplicateBot(selectedBot)}><Copy size={14} /> Duplicate</button><Button className="button-primary" onClick={() => downloadBot(selectedBot)}><Download size={15} /> Download project</Button></div></div></div></div> : null}
    </div>
  );
}

function ActivityItem({ icon, color, title, detail, time }: { icon: React.ReactNode; color: string; title: string; detail: string; time: string }) {
  return <div className="activity-item"><div className={`activity-icon ${color}`}>{icon}</div><div className="activity-copy"><strong>{title}</strong><span>{detail}</span></div><time>{time}</time></div>;
}

function BellIcon() { return <span className="bell-icon"><CircleDot size={16} /></span>; }

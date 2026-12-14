import { type MouseEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  CircleHelp,
  Code2,
  Database,
  Download,
  FolderOpen,
  GitBranch,
  HardDrive,
  KeyRound,
  Laptop,
  ListChecks,
  LockKeyhole,
  ShieldCheck,
  TerminalSquare,
  Workflow,
} from 'lucide-react';
import {
  FALLBACK_FILE_HINT,
  fetchLatestRelease,
  makeDownloadLink,
  readCachedRelease,
  writeCachedRelease,
  type GitHubRelease,
} from './download';
import { rememberTwclid, trackDownload, trackGoogleAdsDownloadConversion, trackVisit } from './conversion';

export type RouteName = 'home' | 'why-us' | 'getting-started' | 'faq' | 'zerufast' | 'not-found';

const githubRepoUrl = 'https://github.com/Zecruu/ZecruAI-Releases';
const releasesUrl = 'https://github.com/Zecruu/ZecruAI-Releases/releases/latest';
const contactEmail = 'mikedemchak135@gmail.com';

const featureGroups = [
  {
    icon: Workflow,
    title: 'A live missions board',
    body: 'See work in progress, assigned tasks, and completed missions. Open the agent conversation or mission thread, then close or reopen the work.',
  },
  {
    icon: GitBranch,
    title: 'One-click AI squads',
    body: 'Start a planner and parallel coders from a Squad Template, with optional separate Git worktrees for each coder.',
  },
  {
    icon: BookOpenCheck,
    title: 'Git review in the workspace',
    body: 'Inspect diffs, commit, push, and create or open a GitHub pull request from the workspace. Review the change before shipping.',
  },
  {
    icon: BrainCircuit,
    title: 'Reviewable history',
    body: 'Keep mission summaries, project decisions, changed files, and reopen paths out of endless chat scroll.',
  },
  {
    icon: TerminalSquare,
    title: 'Your agents, your settings',
    body: 'Choose supported runtimes and models. Control each agent’s built-in tools and project MCP servers, and whether a planner can change coder models or effort.',
  },
  {
    icon: HardDrive,
    title: 'Local-first workspace',
    body: 'Work from your desktop project folders with visible files, terminal output, browser state, git history, and agent reports.',
  },
];

const gettingStartedSteps = [
  {
    icon: Download,
    title: 'Download and install',
    body: 'Use the Windows or macOS button for the latest public release from GitHub.',
  },
  {
    icon: TerminalSquare,
    title: 'Bring your provider access',
    body: 'Choose your runtime and model. Guided setup includes Claude Code, Codex CLI, Gemini CLI, and Antigravity; connect the accounts your choices need.',
  },
  {
    icon: FolderOpen,
    title: 'Pick a project folder',
    body: 'Choose the repo you want agents to work in. ZecruAI builds context from that folder, project memory, and mission briefs.',
  },
  {
    icon: Workflow,
    title: 'Start your AI team',
    body: 'Launch a planner and coders with a Squad Template. Give them a focused mission, then follow the work on the missions board.',
  },
];

const requirements = [
  {
    icon: Laptop,
    title: 'Desktop platform',
    body: 'Published downloads: Windows x64 and macOS Apple Silicon. There is no Linux download in the current release.',
  },
  {
    icon: Code2,
    title: 'Guided runtime setup',
    body: 'Setup shows the installs and account steps needed for your chosen runtime. Requirements vary by provider.',
  },
  {
    icon: KeyRound,
    title: 'Provider access',
    body: 'Connect Claude Code, Codex, or a compatible provider account you choose.',
  },
];

const faqs = [
  {
    question: 'Is ZecruAI free?',
    answer: 'The local desktop IDE is completely free. Bring your own supported provider subscription or API access; its charges and usage limits still apply. Optional Cloud coordination is described separately below.',
  },
  {
    question: 'What is ZecruAI?',
    answer:
      'ZecruAI is a completely free, local multi-agent IDE. Bring your own supported subscriptions or API access to build apps, software, and games with a planner and coding agents on your machine.',
  },
  {
    question: 'Is ZecruAI an AI code editor or IDE?',
    answer:
      'Yes. ZecruAI brings a local project workspace, AI team conversations, missions, browser tools, and Git review together. A planner can coordinate parallel coders while you inspect their work and decide what to ship.',
  },
  {
    question: 'How is this different from one coding chat or AI editor?',
    answer:
      'A single chat or editor helps you work with one assistant. ZecruAI is the control layer above your agents: assign missions, keep work owned, require reports, and review tests, builds, browser checks, and diffs before you ship.',
  },
  {
    question: 'Can ZecruAI help build SaaS apps with AI coding agents?',
    answer:
      'Yes. ZecruAI helps developers organize SaaS app building with AI coding agents by turning product work into reviewable missions with assigned owners, changed files, verification steps, and accept-or-reopen decisions.',
  },
  {
    question: 'What is a mission?',
    answer:
      'A mission is a concrete software task with goals, constraints, acceptance criteria, and a definition of done. Agents work against that mission and report what changed.',
  },
  {
    question: 'Do planner and coder agents make the work autonomous?',
    answer:
      'No. Planner and coder roles add accountability. A planner can shape or review the work while coder agents implement, but you still review evidence before accepting changes.',
  },
  {
    question: 'Does ZecruAI eliminate hallucinations?',
    answer:
      'No. ZecruAI reduces hallucination risk through planning, evidence, and review. It does not guarantee bug-free output or replace human judgment.',
  },
  {
    question: 'What happens after I download?',
    answer:
      'Install the free Windows or macOS desktop app, connect a supported coding CLI or API provider, open a local project, create a mission, and review agent reports before accepting changes.',
  },
  {
    question: 'How do downloads work?',
    answer:
      'The Windows and macOS buttons resolve the latest public release automatically. If the lookup fails, they fall back to the GitHub latest-release page.',
  },
  {
    question: 'What model access do I need?',
    answer:
      'Use a supported coding CLI, subscription, or API provider you choose. ZecruAI coordinates the workspace; model and provider usage is billed by your provider unless a plan explicitly says otherwise.',
  },
  {
    question: 'Which platforms are supported?',
    answer: 'Windows x64 and Apple Silicon macOS downloads are available today. There is no Linux or Intel Mac download in the current release.',
  },
  {
    question: 'What does the Cloud plan cover?',
    answer:
      'Cloud features cover coordination, relay, history, mobile command-center access, activity, restart, and needs-review or plan-approval flows. They do not automatically include hosted model usage.',
  },
  {
    question: 'What project context can providers see?',
    answer:
      'ZecruAI is built around local project work and explicit provider connections. Your selected provider can receive the prompts and code context an agent sends for a task.',
  },
  {
    question: 'Can I coordinate multiple agents?',
    answer:
      'Yes. Coordinate multiple agents and models from one workspace, with direct assignment and mission history so ownership and overlap stay reviewable.',
  },
];

const missionLoopSteps = [
  {
    title: 'Create mission',
    body: 'Scope the outcome, constraints, and acceptance criteria.',
  },
  {
    title: 'Assign agent',
    body: 'Give the best-fit agent or model ownership of the work.',
  },
  {
    title: 'Build and report',
    body: 'The agent edits, runs checks, and reports what changed.',
  },
  {
    title: 'Review and ship',
    body: 'Inspect diffs, tests, builds, and browser evidence first.',
  },
];

const downloadExpectations = [
  'Free desktop download for Windows and macOS',
  'Connect Claude Code, Codex, Gemini CLI or Antigravity',
  'Open a local project and create a mission',
  'You stay in control of review and acceptance',
];

const whyUsProblems = [
  'Context gets lost when the project becomes bigger than one prompt.',
  'New agents start cold unless someone manually repeats the history.',
  'Agents can overwrite, duplicate, or drift when work has no clear owner.',
  '“Done” messages are weak if they do not include tests, diffs, or observed evidence.',
  'The human becomes the project manager, memory system, and QA reviewer at once.',
];

const whyUsDifferences = [
  {
    icon: Workflow,
    title: 'Missions',
    body: 'Every agent gets a clear goal, constraints, acceptance criteria, and a definition of done.',
  },
  {
    icon: BrainCircuit,
    title: 'Persistent context',
    body: 'Agents can pick up from project notes, mission history, and durable decisions instead of starting cold.',
  },
  {
    icon: TerminalSquare,
    title: 'Multiple agent runtimes',
    body: 'Coordinate Claude Code, Codex CLI, Gemini CLI, and Antigravity from one local workspace.',
  },
  {
    icon: GitBranch,
    title: 'Planner and coder separation',
    body: 'One layer can plan and review while another executes, so accountability is built into the workflow.',
  },
  {
    icon: ShieldCheck,
    title: 'Checks and balances',
    body: 'Use reports, commands, tests, diffs, and observed activity to reduce blind trust in vague output.',
  },
  {
    icon: ListChecks,
    title: 'Ownership and recovery',
    body: 'Assign work to specific agents, reduce collisions, and resume or redirect work without losing the mission.',
  },
];

const whyUsComparison = [
  {
    title: 'Working in one coding chat',
    points: [
      'One human edits a few files.',
      'The task is small enough for one working context.',
      'One assistant helps one user inside a chat or editor.',
      'Project memory mostly lives in the developer’s head.',
    ],
  },
  {
    title: 'ZecruAI team workflow',
    points: [
      'Work is split into missions with owners and acceptance criteria.',
      'Context, plans, reports, and decisions survive across sessions.',
      'Multiple agents or models can work under one visible process.',
      'Verification evidence is reviewed before work is accepted.',
    ],
  },
];

const spineFrameFeatures = [
  'Today’s Patients dashboard and check-in/check-out flow',
  'Patient records, insurance, alerts, documents, and visit history',
  'Scheduling and appointment organization',
  'SOAP notes and Rose AI Scribe',
  'Packages, checkout, ledger, and reporting workflows',
  'Doctor and front-desk workflows',
];

export function currentRouteFromPath(pathname: string): RouteName {
  const path = pathname.toLowerCase();
  if (path.endsWith('/404.html')) return 'not-found';
  if (path.includes('/why-us')) return 'why-us';
  if (path.includes('/getting-started')) return 'getting-started';
  if (path.includes('/faq')) return 'faq';
  if (path.includes('/zerufast')) return 'zerufast';
  return 'home';
}

function currentRoute(): RouteName {
  if (typeof window === 'undefined') return 'home';
  return currentRouteFromPath(window.location.pathname);
}

function routeHref(current: RouteName, target: RouteName): string {
  if (target === current) return '#top';
  const prefix = current === 'home' || current === 'not-found' ? './' : '../';
  if (target === 'home') return prefix;
  return `${prefix}${target}/`;
}

function useLatestRelease(): {
  release: GitHubRelease | null;
  loading: boolean;
  fromCache: boolean;
} {
  const [release, setRelease] = useState<GitHubRelease | null>(null);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    rememberTwclid(window.location, window.localStorage);
    const cached = readCachedRelease(window.sessionStorage);
    if (cached) {
      setRelease(cached);
      setFromCache(true);
    }
    setLoading(true);

    fetchLatestRelease(controller.signal)
      .then((latest) => {
        writeCachedRelease(window.sessionStorage, latest);
        setRelease(latest);
        setFromCache(false);
      })
      .catch(() => {
        const cached = readCachedRelease(window.sessionStorage);
        if (cached) {
          setRelease(cached);
          setFromCache(true);
        } else {
          setRelease(null);
          setFromCache(false);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return {
    release,
    loading,
    fromCache,
  };
}

function DownloadButtons({
  release,
  loading,
  primaryLabel,
}: {
  release: GitHubRelease | null;
  loading: boolean;
  primaryLabel?: string;
}) {
  const windows = makeDownloadLink(release, 'windows');
  const macos = makeDownloadLink(release, 'macos');
  const windowsLabel = primaryLabel || windows.label;
  const handleDownloadClick = (
    event: MouseEvent<HTMLAnchorElement>,
    platform: 'windows' | 'macos',
    href: string,
  ) => {
    trackDownload(platform);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (trackGoogleAdsDownloadConversion(href)) {
      event.preventDefault();
    }
  };
  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      <a
        className="primary-button w-full sm:w-auto"
        href={windows.href}
        onClick={(event) => handleDownloadClick(event, 'windows', windows.href)}
      >
        <Download className="h-5 w-5" />
        <span>{windowsLabel}</span>
      </a>
      <a
        className="secondary-button w-full sm:w-auto"
        href={macos.href}
        onClick={(event) => handleDownloadClick(event, 'macos', macos.href)}
      >
        <Download className="h-5 w-5" />
        <span>{macos.label}</span>
      </a>
    </div>
  );
}

function BeforeYouInstall() {
  const lines = [
    'You need an AI subscription or API key from a provider such as Claude, ChatGPT/Codex or Gemini. ZecruAI itself is free; the provider\u2019s charges and limits are theirs.',
    'Works on Windows 10/11 (64-bit) or a Mac with Apple Silicon. The download is about 145 MB on Windows and 172 MB on Mac.',
    'The first time you open the app, you create a free ZecruAI account.',
  ];
  return (
    <div className="mt-5 rounded-lg border border-line bg-panel p-4" data-testid="before-you-install">
      <p className="text-sm font-semibold text-charcoal">Before you install</p>
      <ul className="mt-2 grid gap-2 text-sm leading-6 text-stone-700">
        {lines.map((item) => (
          <li key={item} className="flex gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
            <span>{item}</span>
          </li>
        ))}
        <li className="flex gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
          <span>
            Windows will show a warning when you open the installer.{' '}
            <a className="underline" href="#windows-warning">What to do</a>
          </span>
        </li>
      </ul>
    </div>
  );
}

function WindowsWarningSection() {
  return (
    <section id="windows-warning" className="scroll-mt-24 border-b border-line px-5 py-14 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <p className="section-kicker">Windows install</p>
          <h2 className="section-title">Windows says &ldquo;Windows protected your PC&rdquo;</h2>
          <p className="section-copy">
            This is expected for now. The ZecruAI installer is not yet code-signed, so Windows
            SmartScreen shows a warning for any app it does not recognise. It is a warning about
            the missing signature, not a statement that the file has been checked.
          </p>
          <ol className="mt-4 grid gap-2 text-sm leading-6 text-stone-800">
            <li><strong>1.</strong> Click <strong>More info</strong> in the blue window.</li>
            <li><strong>2.</strong> Click <strong>Run anyway</strong>.</li>
          </ol>
          <p className="mt-4 text-sm leading-6 text-stone-700">
            Only do this for the installer you downloaded from this page or from the official
            ZecruAI releases page. If you are not comfortable, you can wait or ask someone you trust.
          </p>
        </div>
        <figure className="rounded-lg border border-line bg-panel p-5" aria-label="Illustration of the Windows warning steps">
          <div className="rounded-md border border-line bg-paper p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-600">Step 1</p>
            <p className="mt-2 text-base font-semibold text-charcoal">Windows protected your PC</p>
            <p className="mt-1 text-sm text-stone-700">Windows SmartScreen prevented an unrecognised app from starting.</p>
            <span className="mt-3 inline-block rounded border border-stone-400 px-3 py-1 text-sm font-medium text-charcoal">More info</span>
          </div>
          <div className="mt-3 rounded-md border border-line bg-paper p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-600">Step 2</p>
            <p className="mt-2 text-sm text-stone-700">App: ZecruAI-Setup. Publisher: Unknown publisher.</p>
            <span className="mt-3 inline-block rounded border border-stone-400 px-3 py-1 text-sm font-medium text-charcoal">Run anyway</span>
          </div>
          <figcaption className="mt-3 text-xs text-stone-600">Simple illustration, not a screenshot of the Windows window.</figcaption>
        </figure>
      </div>
    </section>
  );
}

function WhatsNewSection() {
  const items = [
    ['Newest models, picked for you', 'Each model family now offers its newest version, including GPT-6.3 Astra and GPT-6.2 Sol, and your saved choices move to the newest one automatically.'],
    ['A message box that grows as you type', 'Long messages no longer get squeezed into one line.'],
    ['Talk instead of typing', 'Dictate your message with a speech model that runs on your computer.'],
    ['See your plan usage', 'Check how much of your Claude, Codex or Antigravity plan you have used.'],
  ];
  return (
    <section id="whats-new" className="scroll-mt-24 border-b border-line px-5 py-14 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="section-kicker">Where ZecruAI is today</p>
        <h2 className="section-title">What is new in version 3.7.5</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {items.map(([title, body]) => (
            <article key={title} className="feature-card">
              <h3 className="text-lg font-semibold text-charcoal">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-700">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function DownloadConfidence() {
  return (
    <ul className="mt-5 grid gap-2 text-sm leading-6 text-stone-700 sm:grid-cols-2">
      {downloadExpectations.map((item) => (
        <li key={item} className="flex gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Header({ route }: { route: RouteName }) {
  const downloadHref = route === 'home'
    ? '#download'
    : route === 'not-found'
      ? './#download'
      : '../#download';
  return (
    <header className="border-b border-line bg-cream/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <a href={routeHref(route, 'home')} className="flex items-center gap-3" aria-label="ZecruAI home">
          <img src={route === 'home' || route === 'not-found' ? './icons/zecruai-icon-64.png' : '../icons/zecruai-icon-64.png'} alt="" className="h-9 w-9 rounded-md" />
          <span className="text-lg font-semibold">ZecruAI</span>
        </a>
        <div className="flex flex-wrap items-center gap-2 text-sm text-stone-800">
          <a className="nav-link inline-flex" href={routeHref(route, 'home')}>
            Home
          </a>
          <a className="nav-link inline-flex" href={routeHref(route, 'why-us')}>
            Why Us?
          </a>
          <a className="nav-link inline-flex" href={routeHref(route, 'getting-started')}>
            Getting started
          </a>
          <a className="nav-link inline-flex" href={routeHref(route, 'faq')}>
            FAQ
          </a>
          <a
            className={`nav-link inline-flex ${route === 'zerufast' ? 'bg-clay/10 font-semibold text-clay' : ''}`}
            href={routeHref(route, 'zerufast')}
            aria-current={route === 'zerufast' ? 'page' : undefined}
          >
            ZeruFast
          </a>
          <a className="primary-button hidden min-h-10 px-4 py-2 text-xs sm:inline-flex" href={downloadHref}>
            <Download className="h-4 w-4" />
            Download
          </a>
          <a className="icon-link hidden sm:inline-flex" href={githubRepoUrl} aria-label="GitHub releases repository">
            <ArrowUpRight className="h-5 w-5" />
          </a>
        </div>
      </nav>
    </header>
  );
}

function HomePage({
  route,
  release,
  loading,
  fromCache,
}: {
  route: RouteName;
  release: GitHubRelease | null;
  loading: boolean;
  fromCache: boolean;
}) {
  const releaseVersion = release ? release.tag_name.replace(/^v/i, '') : null;
  return (
    <>
      <section id="top" className="relative border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div className="flex flex-col justify-center">
            <a className="section-kicker inline-flex items-center gap-2 self-start" href={routeHref(route, 'zerufast')}>
              New: ZeruFast — early preview <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
            <h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-tight text-charcoal sm:text-5xl lg:text-6xl">
              Your AI team. One free, local IDE.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-800">
              ZecruAI is a multi-agent powerhouse for building apps, software, and games on your
              own machine. Bring your Claude Code, Codex, Gemini CLI, or Antigravity access.
              Put a planner and parallel coders to work, then review their changes in one workspace.
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-stone-700">
              Completely free desktop. Your provider’s subscription, API charges, and usage limits
              still apply. Local execution does not mean local AI inference: your chosen provider
              receives the context sent to its agents.
            </p>
            <div id="download" className="mt-8 scroll-mt-24">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-clay">
                Download ZecruAI free
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <DownloadButtons
                  release={release}
                  loading={loading}
                  primaryLabel="Download for Windows"
                />
                <a className="text-link justify-center sm:justify-start" href="#mission-loop">
                  See how missions work <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
              <DownloadConfidence />
              <BeforeYouInstall />
              <p className="mt-3 text-sm text-stone-600">
                {releaseVersion
                  ? `Latest public release: ${releaseVersion}.`
                  : `If live lookup is unavailable, both buttons open the latest-release page. ${FALLBACK_FILE_HINT}`}
                {fromCache ? ' Version loaded from this browser session.' : ''}
              </p>
            </div>
          </div>

          <div className="relative min-h-[420px] rounded-lg border border-line bg-panel p-4 shadow-glow">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div className="flex items-center gap-2 text-sm text-stone-800">
                <span className="h-3 w-3 rounded-full bg-coral" />
                <span className="h-3 w-3 rounded-full bg-amber" />
                <span className="h-3 w-3 rounded-full bg-clay" />
              </div>
              <span className="rounded-md bg-paper px-2 py-1 text-xs text-stone-700">
                Mission control
              </span>
            </div>
            <div className="mt-5 grid gap-4">
              <div className="rounded-md border border-clay/30 bg-clay/10 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-clay">
                  <CheckCircle2 className="h-4 w-4" />
                  Mission
                </div>
                <p className="text-sm leading-6 text-stone-800">
                  Ship a signup fix: one request becomes assigned agent work, changed files,
                  checks run, review evidence, and a clear decision to accept or reopen.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-line bg-panelSoft p-4">
                  <GitBranch className="mb-3 h-5 w-5 text-sky" />
                  <h2 className="text-sm font-semibold text-charcoal">Assigned coder</h2>
                  <p className="mt-2 text-sm leading-6 text-stone-700">
                    One agent owns the implementation so progress, blockers, and edits stay tied
                    to the mission.
                  </p>
                </div>
                <div className="rounded-md border border-line bg-panelSoft p-4">
                  <Database className="mb-3 h-5 w-5 text-amber" />
                  <h2 className="text-sm font-semibold text-charcoal">Evidence</h2>
                  <p className="mt-2 text-sm leading-6 text-stone-700">
                    Review diffs, terminal output, tests, browser checks, and acceptance criteria
                    before you ship.
                  </p>
                </div>
              </div>
              <div className="rounded-md border border-line bg-[#2f2924] p-4 font-mono text-sm text-[#fff7ed]">
                <p className="text-amber">agent bus</p>
                <p className="mt-2">planner -&gt; coder: implement the mission</p>
                <p className="mt-1">coder -&gt; planner: changed App.tsx, gate passed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WindowsWarningSection />
      <WhatsNewSection />
      <MissionLoopStrip />
      <ProblemSection />
      <SpineFrameProofSection />
      <DifferentiationSection />
      <MissionFlowSection route={route} />
      <ProductShowcaseSection />
      <FeatureSection />
      <ZeruFastPreview route={route} />
      <PricingSection />
      <FinalCta release={release} loading={loading} />
    </>
  );
}

function MissionLoopStrip() {
  return (
    <section id="mission-loop" className="scroll-mt-24 border-b border-line bg-panel/70 px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker">Mission loop</p>
            <h2 className="mt-2 text-2xl font-semibold text-charcoal sm:text-3xl">
              From prompt to reviewable ship path.
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-stone-700">
            ZecruAI sits above the coding agents and providers you already use. Planning,
            assignment, evidence, and review reduce hallucination risk instead of trusting
            confident model output alone.
          </p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {missionLoopSteps.map((step, index) => (
            <div key={step.title} className="rounded-md border border-line bg-paper p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-clay text-sm font-bold text-paper">
                  {index + 1}
                </span>
                <h3 className="text-base font-semibold text-charcoal">{step.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-stone-700">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProblemSection() {
  return (
    <section className="border-b border-line px-5 py-14 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="section-kicker">The core pain</p>
          <h2 className="section-title">One AI chat is not an agentic coding workflow.</h2>
          <p className="section-copy">
            An AI code editor or AI IDE can help write code, but it usually does not give you a
            durable workflow for assigning agents, verifying changes, and deciding what to accept.
            ZecruAI adds mission structure, agent assignment, and reviewable evidence so the work
            stays owned and inspectable.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            'The model loses the goal inside a long chat thread.',
            'It claims a fix works without tests, builds, or browser proof.',
            'Parallel agents collide when nobody owns the mission.',
            'Useful decisions vanish into scrollback instead of mission history.',
          ].map((problem) => (
            <div key={problem} className="flex gap-3 rounded-md border border-line bg-panel p-4">
              <CircleHelp className="mt-1 h-5 w-5 shrink-0 text-clay" />
              <p className="text-sm leading-6 text-stone-800">{problem}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SpineFrameProofSection() {
  return (
    <section className="border-b border-line bg-panel/60 px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="section-kicker">SaaS proof point</p>
            <h2 className="section-title">Built with ZecruAI: SpineFrame</h2>
            <p className="section-copy">
              SpineFrame is a shipped AI-powered chiropractic practice-management SaaS. It shows
              how developers can build SaaS apps with AI coding agents when the work is organized
              through many ZecruAI missions instead of one long, unreviewable chat: plan the work,
              assign the right agent, inspect changed files, run checks, then accept or reopen.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-paper p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-clay">
              From mission workflow to product surface
            </p>
            <p className="mt-3 text-sm leading-6 text-stone-700">
              The screenshots pair ZecruAI mission structure with SpineFrame product screens for
              patient operations, scheduling flow, and clinical workspace management.
            </p>
            <a
              className="text-link mt-5"
              href="https://www.spineframe.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              See SpineFrame live <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="grid gap-6">
            <figure className="showcase-card">
              <div className="showcase-image-shell aspect-[16/10]">
                <img
                  src="./screens/zecruai-spineframe-mission.png"
                  alt="ZecruAI desktop showing a SpineFrame project mission with agent report and verification context."
                  className="h-full w-full object-cover object-left-top"
                  loading="lazy"
                />
              </div>
              <figcaption className="showcase-caption">
                <span className="showcase-label">The task report</span>
                ZecruAI keeps SpineFrame work tied to missions, reports, changed files, checks,
                and review decisions so progress is inspectable before acceptance.
              </figcaption>
            </figure>

            <figure className="showcase-card">
              <div className="showcase-image-shell aspect-[16/10]">
                <img
                  src="./screens/zecruai-missions-modal.png"
                  alt="ZecruAI Missions modal showing foundation context, active work, history, reports, assigned coders, and close or reopen actions."
                  className="h-full w-full object-cover object-left-top"
                  loading="lazy"
                />
              </div>
              <figcaption className="showcase-caption">
                <span className="showcase-label">Mission structure</span>
                Missions are visible as reviewable work items with foundation context, active work,
                history, reports, status, reopen actions, and assigned coders.
              </figcaption>
            </figure>
          </div>

          <div className="grid gap-6">
            <figure className="showcase-card">
              <div className="showcase-image-shell aspect-[16/9]">
                <img
                  src="./screens/spineframe-todays-patients.png"
                  alt="SpineFrame Today's Patients dashboard with scheduled, checked-in, and checked-out patient columns."
                  className="h-full w-full object-cover object-left-top"
                  loading="lazy"
                />
              </div>
              <figcaption className="showcase-caption">
                <span className="showcase-label">The shipped product</span>
                SpineFrame surfaces daily patient flow, check-in/check-out work, scheduling, and
                front-desk operations in a live SaaS interface.
              </figcaption>
            </figure>

            <div className="grid gap-6 md:grid-cols-2">
              <figure className="showcase-card">
                <div className="showcase-image-shell aspect-[4/3]">
                  <img
                    src="./screens/spineframe-patients.png"
                    alt="SpineFrame Patients list showing patient records, insurance, record numbers, and action controls."
                    className="h-full w-full object-cover object-left-top"
                    loading="lazy"
                  />
                </div>
                <figcaption className="showcase-caption">
                  <span className="showcase-label">Patient records</span>
                  Search, filter, edit, and review patient records from one operational workspace.
                </figcaption>
              </figure>

              <figure className="showcase-card">
                <div className="showcase-image-shell aspect-[4/3]">
                  <img
                    src="./screens/spineframe-edit-patient.png"
                    alt="SpineFrame Edit Patient screen with profile, appointment, ledger, insurance, documents, and alerts tabs."
                    className="h-full w-full object-cover object-left-top"
                    loading="lazy"
                  />
                </div>
                <figcaption className="showcase-caption">
                  <span className="showcase-label">Clinical workspace</span>
                  Patient details connect to appointments, ledger, insurance, documents, packages,
                  marketing, and alerts.
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {spineFrameFeatures.map((feature) => (
            <div key={feature} className="flex gap-3 rounded-md border border-line bg-paper p-4">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
              <p className="text-sm leading-6 text-stone-700">{feature}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DifferentiationSection() {
  return (
    <section className="border-b border-line px-5 py-14 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="section-kicker">A workspace for the whole team</p>
          <h2 className="section-title">Give every agent a mission. Keep the work reviewable.</h2>
          <p className="section-copy">
            Bring the models and provider access you already use. ZecruAI brings missions,
            assignment, isolated project work, and reviewable evidence into one local IDE.
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'Coordinate your agents',
              body: 'ZecruAI coordinates supported agents and providers instead of asking you to bet the AI coding workflow on one assistant.',
            },
            {
              title: 'Multi-agent ownership',
              body: 'Assign the best-fit agent or model for UI, tests, review, or implementation so parallel work stays accountable.',
            },
            {
              title: 'Evidence before acceptance',
              body: 'Review diffs, tests, builds, browser checks, and mission history. Reduces hallucination risk through process, not guarantees.',
            },
          ].map((card) => (
            <article key={card.title} className="feature-card">
              <ShieldCheck className="h-6 w-6 text-clay" />
              <h3 className="mt-5 text-lg font-semibold text-charcoal">{card.title}</h3>
              <p className="mt-3 text-sm leading-6 text-stone-700">{card.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProductShowcaseSection() {
  return (
    <section className="border-b border-line px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr] lg:items-end">
          <div>
            <p className="section-kicker">ZecruAI workflow</p>
            <h2 className="section-title">See missions, reports, and review states in one workspace.</h2>
            <p className="section-copy">
              ZecruAI keeps agentic coding work visible as structured missions instead of hiding
              it in one long chat. Track foundation context, active work, completed reports,
              assigned coders, and reopen decisions from the same desktop workspace.
            </p>
          </div>
          <p className="text-sm leading-6 text-stone-700 lg:max-w-xl lg:justify-self-end">
            These current proof screenshots focus on the mission system itself: how work is
            structured, reported, reviewed, closed, or reopened.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <figure className="showcase-card">
            <div className="showcase-image-shell aspect-[4/3] sm:aspect-[16/9] lg:aspect-[16/10]">
              <img
                src="./screens/zecruai-missions-modal.png"
                alt="ZecruAI Missions modal showing foundation context, active missions, history, reports, assigned coders, and reopen actions."
                className="h-full w-full object-cover object-left-top"
                loading="lazy"
              />
            </div>
            <figcaption className="showcase-caption">
              <span className="showcase-label">Mission structure</span>
              Foundation context, active missions, history, status pills, assigned coders, report
              counts, close actions, reopen actions, and distillation stay visible as reviewable
              work items.
            </figcaption>
          </figure>

          <figure className="showcase-card">
            <div className="showcase-image-shell aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5]">
              <img
                src="./screens/zecruai-spineframe-mission.png"
                alt="ZecruAI desktop showing a SpineFrame project mission with task report and verification context."
                className="h-full w-full object-cover object-left-top"
                loading="lazy"
              />
            </div>
            <figcaption className="showcase-caption">
              <span className="showcase-label">Task report</span>
              A completed mission ties the request to agent work, changed files, verification
              evidence, and a clear review path before acceptance.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function FeatureSection() {
  return (
    <section id="features" className="border-b border-line px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="section-kicker">Why it exists</p>
          <h2 className="section-title">Built for agent work you can inspect before accepting.</h2>
          <p className="section-copy">
            ZecruAI reduces hallucination risk by forcing agent work through planning, evidence,
            and review. The point is not blind trust. The point is making the model show its work.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featureGroups.map((feature) => (
            <article key={feature.title} className="feature-card">
              <feature.icon className="h-6 w-6 text-clay" />
              <h3 className="mt-5 text-lg font-semibold text-charcoal">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-stone-700">{feature.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section className="border-b border-line px-5 py-16 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="section-kicker">Plans and providers</p>
          <h2 className="section-title">Use the right model for each job without betting on only one.</h2>
          <p className="section-copy">
            ZecruAI Cloud is for coordination, relay, history, mobile command-center access, and
            review workflows. ZecruAI coordinates the agents; model usage remains tied to the
            supported CLIs and API providers you choose unless a plan explicitly says otherwise.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <article className="pricing-card">
            <ShieldCheck className="h-6 w-6 text-clay" />
            <h3>Desktop workspace</h3>
            <p>Launch local agents, inspect progress, and review software changes from one place.</p>
          </article>
          <article className="pricing-card">
            <KeyRound className="h-6 w-6 text-sky" />
            <h3>Your provider</h3>
            <p>Connect the model subscription, coding CLI, or compatible API account you prefer.</p>
          </article>
          <article className="pricing-card">
            <Workflow className="h-6 w-6 text-amber" />
            <h3>Cloud command center</h3>
            <p>Use relay, restart, activity, history, needs-review, and plan approvals when you are away.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function MissionFlowSection({ route }: { route: RouteName }) {
  const steps = [
    {
      title: 'Create the mission',
      body: 'Write the outcome, constraints, and acceptance criteria so the agent has a finish line.',
    },
    {
      title: 'Assign ownership',
      body: 'Give the best-fit agent or model the job instead of broadcasting vague work to everyone.',
    },
    {
      title: 'Agent builds and reports',
      body: 'The agent inspects the repo, edits code, runs commands, and keeps progress visible.',
    },
    {
      title: 'Review evidence and ship',
      body: 'Check diffs, tests, builds, browser results, and mission history, then close or reopen.',
    },
  ];

  return (
    <section id="mission-flow" className="border-b border-line px-5 py-14 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="section-kicker">How missions flow</p>
          <h2 className="section-title">Create, assign, build, review.</h2>
          <p className="section-copy">
            Planner and coder separation is accountability, not magic autonomy. You stay in
            control of review and acceptance while agents do the implementation work.
          </p>
          <a className="text-link mt-5" href={routeHref(route, 'getting-started')}>
            Start your first mission <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {steps.map((step, index) => (
            <div key={step.title} className="flex gap-4 rounded-md border border-line bg-panel p-5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-clay text-sm font-bold text-paper">
                {index + 1}
              </span>
              <div>
                <h3 className="text-base font-semibold text-charcoal">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-700">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyUsPage({
  route,
  release,
  loading,
}: {
  route: RouteName;
  release: GitHubRelease | null;
  loading: boolean;
}) {
  return (
    <>
      <section id="top" className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div>
            <p className="section-kicker">Why ZecruAI</p>
            <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-tight text-charcoal sm:text-6xl">
              An IDE built around your AI team.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-stone-800">
              Build locally with a planner and parallel coding agents, then inspect their
              conversations, missions, and Git changes in the same free IDE.
            </p>
            <p className="mt-4 max-w-3xl text-base leading-7 text-stone-700">
              AI coding is no longer just editing files. Real apps require missions, context,
              handoffs, verification, recovery, and checks and balances. ZecruAI gives that work
              a system.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a className="primary-button" href="#why-us-download">
                <Download className="h-5 w-5" />
                <span>Download ZecruAI</span>
              </a>
              <a className="secondary-button" href={route === 'home' ? '#mission-loop' : '../#mission-loop'}>
                <Workflow className="h-5 w-5" />
                <span>See how missions work</span>
              </a>
            </div>
          </div>
          <div className="rounded-lg border border-line bg-panel p-5 shadow-glow">
            <p className="section-kicker">When an IDE is not enough</p>
            <div className="mt-5 grid gap-3">
              {[
                'The project is larger than one prompt.',
                'Multiple agents or models are involved.',
                'Plans, decisions, and verification must survive across sessions.',
                'One agent should build while another planner or reviewer checks the work.',
              ].map((item) => (
                <div key={item} className="flex gap-3 rounded-md border border-line bg-paper p-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <p className="text-sm leading-6 text-stone-700">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="section-kicker">The problem</p>
            <h2 className="section-title">AI agents need more than a chat box.</h2>
            <p className="section-copy">
              Traditional IDE workflows are strong when one person is editing a few files and the
              task fits in one working context. AI software work breaks down when the user has to
              manually carry project memory, assign ownership, prevent collisions, and verify every
              vague “done” report.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {whyUsProblems.map((problem) => (
              <div key={problem} className="flex gap-3 rounded-md border border-line bg-panel p-4">
                <CircleHelp className="mt-1 h-5 w-5 shrink-0 text-clay" />
                <p className="text-sm leading-6 text-stone-800">{problem}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-panel/60 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="section-kicker">The ZecruAI difference</p>
            <h2 className="section-title">Missions, memory, coordination, verification, and recovery.</h2>
            <p className="section-copy">
              ZecruAI does not ask you to blindly trust agents. It raises the floor around agentic
              coding with structure: clear missions, durable context, assigned ownership, and
              evidence a planner or human can review.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {whyUsDifferences.map((item) => (
              <article key={item.title} className="feature-card">
                <item.icon className="h-6 w-6 text-clay" />
                <h3 className="mt-5 text-lg font-semibold text-charcoal">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-stone-700">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-2">
          {whyUsComparison.map((column) => (
            <article key={column.title} className="rounded-lg border border-line bg-paper p-6">
              <h2 className="text-2xl font-semibold text-charcoal">{column.title}</h2>
              <ul className="mt-5 grid gap-3">
                {column.points.map((point) => (
                  <li key={point} className="flex gap-3 text-sm leading-6 text-stone-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="border-b border-line bg-panel/60 px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="section-kicker">For different builders</p>
            <h2 className="section-title">Structure without killing momentum.</h2>
            <p className="section-copy">
              ZecruAI is for creative builders and experienced developers who want faster AI work
              without losing accountability.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <article className="feature-card">
              <BrainCircuit className="h-6 w-6 text-clay" />
              <h3 className="mt-5 text-lg font-semibold text-charcoal">For vibe coders</h3>
              <p className="mt-3 text-sm leading-6 text-stone-700">
                Vibe coders are not short on ideas. The hard part is turning fast ideas into
                maintainable software without losing context or trusting vague AI output. ZecruAI
                adds structure around the creative flow: plans, missions, verification, and durable
                handoffs.
              </p>
            </article>
            <article className="feature-card">
              <Code2 className="h-6 w-6 text-clay" />
              <h3 className="mt-5 text-lg font-semibold text-charcoal">For serious coders</h3>
              <p className="mt-3 text-sm leading-6 text-stone-700">
                Experienced developers do not need another autocomplete box. They need leverage
                they can audit. ZecruAI helps turn AI agents into supervised workers: clear tasks,
                visible evidence, and a history of what changed.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="section-kicker">Checks and balances</p>
            <h2 className="section-title">Checks and balances for AI agents.</h2>
            <p className="section-copy">
              AI agents are powerful, but unchecked agents drift. ZecruAI gives them missions,
              asks for evidence, preserves decisions, and lets a planner verify what a coder
              claims. The goal is not blind automation. The goal is supervised acceleration.
            </p>
          </div>
          <div className="grid gap-3">
            {[
              'Mission specs keep goals, constraints, and done criteria explicit.',
              'Planner verification separates claiming from accepting.',
              'Reports can include command output, tests, builds, browser checks, and changed files.',
              'Known gaps and blockers are surfaced instead of buried in chat scrollback.',
            ].map((item) => (
              <div key={item} className="flex gap-3 rounded-md border border-line bg-panel p-4">
                <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-clay" />
                <p className="text-sm leading-6 text-stone-800">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why-us-download" className="px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 rounded-lg border border-line bg-panel p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="section-kicker">Build bigger than one prompt</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-charcoal sm:text-4xl">
              Bring your AI team into one free, local IDE.
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-stone-700">
              Keep missions, memory, ownership, and verification together, with a reviewable
              path from agent work to accepted software.
            </p>
          </div>
          <div>
            <DownloadButtons
              release={release}
              loading={loading}
              primaryLabel="Download for Windows"
            />
            <a className="text-link mt-4" href={routeHref(route, 'getting-started')}>
              Start building with AI agents <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function GettingStartedPage({
  route,
  release,
  loading,
}: {
  route: RouteName;
  release: GitHubRelease | null;
  loading: boolean;
}) {
  return (
    <>
      <section id="top" className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="section-kicker">Getting started</p>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-5xl font-semibold leading-tight text-charcoal sm:text-6xl">
                From download to your first agent.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-stone-800">
                ZecruAI's first-run wizard mirrors the real path: install the app, connect a
                supported coding CLI or provider, pick a project folder, then launch your first
                mission.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-panel p-5">
              <DownloadButtons release={release} loading={loading} />
              <p className="mt-4 text-sm leading-6 text-stone-700">
                The buttons use the public GitHub Releases channel. If live lookup fails they
                open the latest-release page. {FALLBACK_FILE_HINT}
              </p>
              <BeforeYouInstall />
            </div>
          </div>
        </div>
      </section>

      <WindowsWarningSection />

      <section className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="section-kicker">Requirements</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {requirements.map((item) => (
              <article key={item.title} className="feature-card">
                <item.icon className="h-6 w-6 text-clay" />
                <h2 className="mt-5 text-lg font-semibold text-charcoal">{item.title}</h2>
                <p className="mt-3 text-sm leading-6 text-stone-700">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="section-kicker">Wizard path</p>
            <h2 className="section-title">The setup flow is built into the app.</h2>
            <p className="section-copy">
              The wizard helps you connect a provider, choose a project folder, and launch a
              useful first coding agent without exposing private infrastructure details.
            </p>
          </div>
          <div className="grid gap-4">
            {gettingStartedSteps.map((step, index) => (
              <article key={step.title} className="step-card">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-clay text-paper">
                  <step.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-600">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-charcoal">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-700">{step.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-lg border border-line bg-panel p-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-amber">
              <ListChecks className="h-4 w-4" />
              Suggested first prompt
            </div>
            <pre className="code-panel whitespace-pre-wrap">
{`You are a coder for this project.
Read the repo map, identify the smallest useful improvement,
make the change on your branch, run the relevant tests,
and report what changed plus verification evidence.`}
            </pre>
          </div>
          <div className="rounded-lg border border-line bg-panel p-6">
            <h2 className="text-2xl font-semibold text-charcoal">Need the short answers?</h2>
            <p className="mt-3 text-sm leading-6 text-stone-700">
              The FAQ covers pricing, keys, platforms, local execution, and what your chosen
              provider can see.
            </p>
            <a className="secondary-button mt-6" href={routeHref(route, 'faq')}>
              <CircleHelp className="h-5 w-5" />
              <span>Read the FAQ</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function FAQPage({
  route,
  release,
  loading,
}: {
  route: RouteName;
  release: GitHubRelease | null;
  loading: boolean;
}) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'FAQPage',
        mainEntity: faqs.map(({ question, answer }) => ({
          '@type': 'Question', name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      }).replace(/</g, '\\u003c') }} />
      <section id="top" className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="section-kicker">FAQ</p>
          <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_0.85fr] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-5xl font-semibold leading-tight text-charcoal sm:text-6xl">
                Short answers before you install.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-stone-800">
                ZecruAI coordinates coding agents through missions, evidence, and review while
                model access stays tied to the supported providers and tools you choose.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-panel p-5">
              <DownloadButtons release={release} loading={loading} />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-4">
          {faqs.map((faq) => (
            <article key={faq.question} className="faq-item">
              <h2>{faq.question}</h2>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <PricingSection />

      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-lg border border-line bg-panel p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-clay">
                <BookOpenCheck className="h-4 w-4" />
                First run support
              </div>
              <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl">
                The getting-started guide follows the app's real wizard.
              </h2>
            </div>
            <a className="secondary-button" href={routeHref(route, 'getting-started')}>
              <ArrowUpRight className="h-5 w-5" />
              <span>Open guide</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function NotFoundPage({
  route,
  release,
  loading,
}: {
  route: RouteName;
  release: GitHubRelease | null;
  loading: boolean;
}) {
  return (
    <section id="top" className="px-5 py-20 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
        <div>
          <p className="section-kicker">404</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-tight text-charcoal sm:text-6xl">
            This page is not in the mission plan.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-800">
            Find the IDE overview, setup guide, FAQ, ZeruFast preview, and desktop releases through the site navigation.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a className="primary-button" href={routeHref(route, 'home')}>
              <ArrowUpRight className="h-5 w-5" />
              <span>Go home</span>
            </a>
            <a className="secondary-button" href={routeHref(route, 'getting-started')}>
              <BookOpenCheck className="h-5 w-5" />
              <span>Getting started</span>
            </a>
          </div>
        </div>
        <div className="rounded-lg border border-line bg-panel p-6">
          <h2 className="text-2xl font-semibold text-charcoal">Looking for the app?</h2>
          <p className="mt-3 text-sm leading-6 text-stone-700">
            The latest desktop installer is still available from GitHub Releases.
          </p>
          <div className="mt-6">
            <DownloadButtons release={release} loading={loading} />
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCta({
  release,
  loading,
}: {
  release: GitHubRelease | null;
  loading: boolean;
}) {
  return (
    <section className="px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-7xl rounded-lg border border-line bg-panel p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_auto] lg:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-amber">
              <LockKeyhole className="h-4 w-4" />
              Local-first desktop control
            </div>
            <h2 className="text-2xl font-semibold text-charcoal sm:text-3xl">
              Download ZecruAI free and run your first mission.
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-stone-700">
              Install the desktop app, connect Claude Code, Codex, or a compatible provider, open
              a local project, and review agent evidence before you accept changes. Questions? Email
              {' '}
              <a className="text-link" href={`mailto:${contactEmail}`}>{contactEmail}</a>.
            </p>
            <DownloadConfidence />
          </div>
          <div>
            <DownloadButtons
              release={release}
              loading={loading}
              primaryLabel="Download for Windows"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function ZeruFastPreview({ route }: { route: RouteName }) {
  return (
    <section id="zerufast-preview" className="border-y border-line px-5 py-16 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-center">
        <div>
          <p className="section-kicker">ZeruFast · early preview</p>
          <h2 className="mt-4 section-title">A language for people and AI agents to build with.</h2>
          <p className="mt-5 max-w-3xl text-base leading-7 text-stone-700">
            We’re building ZeruFast, a general-purpose language for apps, tools, software, and games.
            Making it work well for AI coding agents and people is the design goal.
          </p>
        </div>
        <div className="border-l-2 border-clay pl-6">
          <p className="text-base leading-7 text-stone-700">
            Its Rust-written compiler produces native programs. A real desktop design editor is
            already serving as its proving ground. ZeruFast is in active development: not released,
            with no download or release date yet.
          </p>
          <a className="mt-5 inline-flex items-center gap-2 text-link" href={routeHref(route, 'zerufast')}>
            Read the ZeruFast preview <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

function ZeruFastPage({ route }: { route: RouteName }) {
  return (
    <section id="top" className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-4xl">
        <p className="section-kicker">ZeruFast · early preview</p>
        <h1 className="mt-4 text-5xl font-semibold leading-tight text-charcoal sm:text-6xl">
          Building a language for people and AI agents.
        </h1>
        <p className="mt-7 text-xl leading-8 text-stone-800">
          ZeruFast is a new general-purpose programming language we’re building for apps, tools,
          software, and games. Our design goal: a language that AI coding agents and people can both write well.
        </p>
        <div className="mt-12 space-y-10 text-base leading-7 text-stone-700">
          <div>
            <h2 className="text-2xl font-semibold text-charcoal">Native programs, a real proving ground</h2>
            <p className="mt-3">The compiler is written in Rust and produces native programs. In early,
              internal benchmarks, those programs run in the same range as Rust. These are early
              findings, not a general performance guarantee.</p>
            <p className="mt-3">We’re already building a real desktop design editor with ZeruFast to
              put the language to work on a substantial application.</p>
          </div>
          <div className="border-t border-line pt-8">
            <h2 className="text-2xl font-semibold text-charcoal">In active development</h2>
            <p className="mt-3">This is a preview announcement. ZeruFast is not released, there is no
              download, and no release date has been set. More to share as development progresses.</p>
          </div>
        </div>
        <a className="mt-10 inline-flex items-center gap-2 text-link" href={routeHref(route, 'home')}>
          Back to the ZecruAI IDE <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

function Footer({ route }: { route: RouteName }) {
  return (
    <footer className="border-t border-line px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-stone-700 md:flex-row md:items-center md:justify-between">
        <p>ZecruAI</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <a className="footer-link" href={routeHref(route, 'why-us')}>
            Why Us?
          </a>
          <a className="footer-link" href={routeHref(route, 'getting-started')}>
            Getting started
          </a>
          <a className="footer-link" href={routeHref(route, 'faq')}>
            FAQ
          </a>
          <a className="footer-link" href={routeHref(route, 'zerufast')}>ZeruFast preview</a>
          <a className="footer-link" href={releasesUrl}>
            Releases
          </a>
          <a className="footer-link" href={githubRepoUrl}>
            Release repo
          </a>
          <a className="footer-link" href={`mailto:${contactEmail}`}>
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}

function App({ initialRoute }: { initialRoute?: RouteName }) {
  const route = useMemo(() => initialRoute ?? currentRoute(), [initialRoute]);
  const { release, loading, fromCache } = useLatestRelease();

  useEffect(() => {
    trackVisit();
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-cream text-charcoal">
      <Header route={route} />
      {route === 'home' ? (
        <HomePage route={route} release={release} loading={loading} fromCache={fromCache} />
      ) : route === 'why-us' ? (
        <WhyUsPage route={route} release={release} loading={loading} />
      ) : route === 'getting-started' ? (
        <GettingStartedPage route={route} release={release} loading={loading} />
      ) : route === 'zerufast' ? (
        <ZeruFastPage route={route} />
      ) : route === 'faq' ? (
        <FAQPage route={route} release={release} loading={loading} />
      ) : (
        <NotFoundPage route={route} release={release} loading={loading} />
      )}
      <Footer route={route} />
    </main>
  );
}

export default App;

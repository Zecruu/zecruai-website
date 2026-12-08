# Website refresh — December 2026

Review branch: `feat/site-refresh-dec`, based on `d4f0bf21eef64820ddb81609904bba0214925912`.
Preview-only delivery; production approval remains with the Planner.

## Facts and scope

Checked on 2026-12-08:

- [Published desktop v3.7.0](https://github.com/Zecruu/ZecruAI-Releases/releases/tag/v3.7.0), published at 16:20:23 UTC. Public assets include the Windows installer, Apple Silicon macOS DMG/ZIP, blockmaps and update feeds. No Linux or Intel Mac download is advertised.
- The desktop source tag `v3.7.0`, `apps/desktop/src/lib/updateNotes.ts`, documents Squad Templates with optional worktrees, Gemini CLI/Antigravity onboarding, the missions board, Git commit/PR controls, and per-agent tool/model settings. The older `docs/desktop-release-notes.md` archive was also read, but currently starts at 3.6.4; it was not treated as the latest release.
- The operator/Planner explicitly approved the desktop positioning: completely free, local, bring your own provider access. Provider usage limits and charges remain separate. Local work is not a claim of local inference: selected providers receive context sent to their agents.
- An HTTP HEAD request to `https://zecruai.com/` returned 308 with `Location: https://www.zecruai.com/`. All canonical, social, sitemap and robots URLs use the www host. No redirect/domain setting was changed.
- ZeruFast statements come solely from the mission's approved announcement claims: general-purpose language; Rust-written native compiler; early internal performance in the same range as Rust; AI/people usability as a design goal; a desktop design editor as proving ground; active development, not released, no download or date. No benchmark figures, model comparisons, internal tasks or repository information are public copy.

## Pages and metadata

All six built pages contain real prerendered body content, one h1, ordered headings and image alt attributes. The five indexable pages are in the sitemap; the 404 is deliberately excluded and marked `noindex, follow`.

| Route | Title | Description | Canonical | Body check |
| --- | --- | --- | --- | --- |
| `/` | ZecruAI — Free Local Multi-Agent IDE | Build apps, software, and games with ZecruAI, a completely free local multi-agent IDE. Bring your subscriptions, launch an AI squad, and review its work. | `https://www.zecruai.com/` | Hero and ZeruFast preview present |
| `/why-us/` | Why ZecruAI? An IDE for Your AI Team | Coordinate a planner and parallel coders in one free, local IDE. Keep missions, agent conversations, evidence, and Git review together with your own provider access. | `https://www.zecruai.com/why-us/` | “An IDE built around your AI team.” present |
| `/getting-started/` | Get Started with ZecruAI — Free Local IDE | Install ZecruAI for Windows x64 or Apple Silicon macOS, choose your runtime and account, open a project, and start your first AI squad. | `https://www.zecruai.com/getting-started/` | Setup steps, requirements and suggested prompt present |
| `/faq/` | ZecruAI FAQ — Downloads, Providers and Local Work | Is ZecruAI free? Learn about the local multi-agent IDE, Windows and macOS downloads, provider subscriptions, and what your AI provider receives. | `https://www.zecruai.com/faq/` | Visible questions/answers and matching FAQPage JSON-LD present |
| `/zerufast/` | ZeruFast — A New Language, Early Preview | Meet ZeruFast, a general-purpose language in active development for people and AI agents. Native programs, a desktop proving ground, and no release date yet. | `https://www.zecruai.com/zerufast/` | Announcement and unreleased status present |
| `/404.html` | Page not found - ZecruAI | This ZecruAI page was not found. Return home, open the getting-started guide, or download the latest desktop app. | `https://www.zecruai.com/404.html` | Recovery links and download fallback present |

Each page has OG/Twitter titles, descriptions, image and image alt. The shared PNG is now 1200×630, 52,702 bytes (previous image was square, 708,904 bytes). It uses the existing ZecruAI icon, wordmark and site palette. Optional reproducible authoring command: `node scripts/share-card.mjs` with ImageMagick; it is not a build dependency. SoftwareApplication JSON-LD identifies the free desktop offer and verified platform architectures. FAQPage is generated from the same data as the visible FAQ, not a separate copy.

## Cloud wording retained for an operator ruling

The entire existing `PricingSection` and existing Cloud FAQ answer remain unchanged. No prices were added or removed. These are the exact Cloud sentences still visible:

> ZecruAI Cloud is for coordination, relay, history, mobile command-center access, and review workflows. ZecruAI coordinates the agents; model usage remains tied to the supported CLIs and API providers you choose unless a plan explicitly says otherwise.

> Use relay, restart, activity, history, needs-review, and plan approvals when you are away.

> Cloud features cover coordination, relay, history, mobile command-center access, activity, restart, and needs-review or plan-approval flows. They do not automatically include hosted model usage.

The existing provider-billing answer is also unchanged:

> Use a supported coding CLI, subscription, or API provider you choose. ZecruAI coordinates the workspace; model and provider usage is billed by your provider unless a plan explicitly says otherwise.

Open question: should optional Cloud coordination remain under “Plans and providers” with the “Cloud command center” label? Its current commercial terms were not independently established by the published desktop release. The desktop is explicitly free; no new claim that Cloud is free or paid has been made. Planner directed preservation of these sentences pending review.

## Verification

- `npm ci --offline --no-audit --no-fund`: exit 0, existing package only, 176 packages from cache. No dependency/lock changes.
- Final `npm run gate`: exit 0. Vitest 14/14 (download 5, conversion 9); `tsc --noEmit`; Vite production build; six successful prerenders; internal links across six HTML files; SEO checks across all routes.
- `npm run check:seo` validates unique metadata, www canonicals/social URLs, share PNG dimensions, one h1/heading order, alt/local image existence, free SoftwareApplication data, visible FAQ/schema agreement, sitemap membership and 404 noindex. Its first run exposed the existing 404 header icon's incorrect parent-relative path; that asset path was corrected and the final gate passed. The red attempt was not a conversion failure.
- `git diff --check`: exit 0. `src/conversion.ts`, `src/download.ts`, `src/main.tsx` and `package-lock.json` have no delta from the baseline. Existing download handlers and GA/Meta/X tracking blocks were preserved. No live conversion/download was fired as a test.
- Impeccable detector on App and the six entry pages returned `[]`, exit 0. Visual review retained the existing cream/clay layout; no site redesign or new external scripts.
- Local SSR visual review: desktop 1440×1000 and mobile 390×844, all six routes; home announcement also inspected separately. Screenshots below cover the main changed surfaces. `node scripts/preview-readonly.mjs` serves the built pages on loopback with scripts, external images, frames and network connections blocked by CSP. This verifies SSR layout/content without firing tracking; it is not a claim of a live analytics or installer test. Download resolution/tracking logic is covered by the existing unit suites.
- Vite reported the existing Browserslist data-age warning; no unrelated database/dependency update was performed. JS bundle: 210.29 kB / 62.13 kB gzip; CSS: 22.21 kB / 4.29 kB gzip. No new runtime dependency.

Review images: [desktop hero](site-refresh-dec/home-desktop.png), [mobile hero](site-refresh-dec/home-mobile.png), [home ZeruFast section](site-refresh-dec/zerufast-section.png), [desktop announcement](site-refresh-dec/zerufast-desktop.png), [mobile announcement](site-refresh-dec/zerufast-mobile.png).

## Preview and remaining limits

Only the feature branch is authorized for push. `.github/workflows/pages.yml` (the existing Website workflow) is main-push/manual-only; no workflow/config was changed or manually dispatched. Vercel branch preview is expected from the existing integration, not a production deployment request. Preview URL will be recorded after the branch build, if exposed by the existing checks/deployments.

Vercel Preview deployment `8387462165` completed successfully for implementation commit `515edf6ec161894caa35681a6246f213e1a5b182` at 2026-12-08 18:24:50 UTC: [review preview](https://zecruai-website-poobg70eh-zecruus-projects.vercel.app). This URL was obtained from GitHub deployment metadata; it was not opened in a browser or used to fire analytics. The follow-up documentation commit only records this receipt. Production/main remain unchanged.

Not verified: search-engine indexing/rich-result eligibility, actual social crawler cache refresh, physical-device/assistive-technology testing, live conversion attribution, provider sign-in, runtime installers, or Cloud commercial terms. ZeruFast is only an announcement, with no download, signup, release date or proven AI-language advantage.

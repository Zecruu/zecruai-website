# First-run download path: change report (branch feat/first-run-download)

Base: origin/main 5c2cad0. Follows the first-run audit findings 3, 4 and 15 (the audit is in ZecruAgentsHive, branch audit/first-run).

## What download.ts did already
`src/download.ts` calls the GitHub latest-release API in the browser. With JavaScript working, the buttons already resolved to the direct `ZecruAI-Setup-*.exe` (Windows) and `ZecruAI-*.dmg` (macOS) assets. The audit saw the releases-page link because it read the prerendered HTML (no JS), which is also the API-failure fallback. So the real gap was the fallback, not the happy path.

## Changes
- `src/download.ts`: new `FALLBACK_FILE_HINT` constant (one line: on the releases page pick the `.exe` or `.dmg`, ignore the rest). Asset picking is unchanged.
- `src/download.test.ts`: new test with the real v3.7.5 asset names (zip, blockmap, yml included) proving only the `.exe` and `.dmg` are picked.
- `src/App.tsx`:
  - New "Before you install" box (4 lines: provider subscription or key needed and ZecruAI is free; Windows 10/11 x64 or Apple Silicon with sizes about 145 MB and 172 MB from the real v3.7.5 assets; free ZecruAI account on first launch; Windows warning link). On home and /getting-started/.
  - New "Windows says 'Windows protected your PC'" section on both pages: says the installer is not yet code-signed, gives the two clicks (More info, Run anyway), no claim of verification, no signing date, HTML/CSS illustration labelled as not a screenshot.
  - New "What is new in version 3.7.5" section on home (newest models incl. GPT-6.3 Astra and GPT-6.2 Sol, growing message box, talk-to-type with an on-device speech model, plan usage for Claude/Codex/Antigravity). Wording taken from the 3.7.4 and 3.7.5 release commits on main.
  - The no-live-lookup fallback lines now include the file hint.
- Unchanged: `conversion.ts`, ZeruFast page, Cloud/pricing wording, page titles/descriptions (copy of metadata not touched), sitemap, JSON-LD, `.github`, `package-lock.json`.

## Gate
`npm run gate` exit 0 (vitest 15/15 passed in 2 files, tsc, build, prerender 6 pages, link check, SEO check). Tail:

```
checked internal links for 6 html files
SEO checks passed: 6 prerendered pages; 5 indexable routes; 1200x630 share image
exit 0
```

## Screenshots
Headless Edge on a local `vite preview` of this branch. Edge headless has a 500 px minimum window width, so the "mobile" shots are 500 px wide (not 390).
- `first-run-download/home-download-desktop.png` (1280 px): home download area with the Before-you-install box
- `first-run-download/windows-section-desktop.png` (1280 px): getting-started page with the Windows section
- `first-run-download/home-download-mobile.png`, `first-run-download/windows-section-mobile.png` (500 px)

## Not checked
Real download from a live browser (the GitHub API fetch was not exercised offline; only the picker is unit-tested), SmartScreen wording on a real Windows PC, real Mac.

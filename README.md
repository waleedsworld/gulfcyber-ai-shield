# Cyber AI — AI Cybersecurity & Compliance for the Gulf 🛡️

<p>
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="shadcn/ui" src="https://img.shields.io/badge/shadcn/ui-Radix-000000" />
  <img alt="Tests" src="https://img.shields.io/badge/tests-24_passing-brightgreen?logo=vitest&logoColor=white" />
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-green" />
</p>

> AI-powered threat detection and **continuous** compliance, built for Saudi & GCC enterprises.
> Because in cybersecurity, the only bad time to prepare is *after* the breach. 🔒

**Cyber AI** is a marketing + product-demo web app for an AI cybersecurity platform tailored to the
Gulf region. It pairs a polished, glow-in-the-dark landing experience with **four genuinely
interactive tools** — a live website **Compliance Check**, a persistent **Compliance Dashboard**, a
2-minute **Readiness Check**, and a raw **API Test** console. Everything is wired to a live
compliance API, so the demo actually *does* something — no smoke, no mirrors. 💨🪞

<p align="center">
  <img src="docs/media/demo.gif" alt="Cyber AI walkthrough — landing, compliance scan, readiness check, and dashboard analytics" width="820" />
</p>

---

## ✨ What's new in this release

This iteration turned a pretty landing page into a small, believable *product*. Highlights:

- 🆕 **Compliance Dashboard** (`/dashboard`) — every scan you run is saved to a local history with a
  0–100 compliance **score**, a **score-over-time trend chart**, a pass/warn/fail **findings
  breakdown**, per-site status rings, and **one-click export** to **PDF, JSON, and CSV**. Audit-ready
  in a click.
- 🆕 **Readiness Check** (`/readiness`) — a free 2-minute, 13-question self-assessment across consent,
  data-subject rights, security controls and breach response, scored instantly against GCC
  data-protection law — *before* you commit to a full scan.
- 🆕 **A/B landing experiment** — `?variant=b` swaps in a challenger hero (split layout, live
  checklist, 99.9% stat) with zero rebuild. Marketing can link-test on the fly. See
  [`docs/LANDING_VARIANTS.md`](docs/LANDING_VARIANTS.md).
- 💅 **Design-system glow-up** — animated gradient headlines, glassmorphism, glow-cards with gradient
  borders, a scan-line sweep on the dashboard preview, reveal-on-scroll, and a tuned cyber scrollbar.
- ♿ **Accessibility + performance** — skip-to-content link, semantic landmarks, visible keyboard
  focus rings, `prefers-reduced-motion` support, code-split routes, and lazy-loaded imagery.
- 🧱 **Robustness** — hardened mobile/tablet layouts (no more horizontal scroll), defensive report
  parsing, and graceful empty/error states everywhere.
- 🧪 **A real test suite** — 24 unit + component tests (Vitest + Testing Library), an e2e smoke run,
  and GitHub Actions CI.
- 🔎 **SEO & PWA** — Open Graph/Twitter cards, Schema.org JSON-LD, `sitemap.xml`, `robots.txt`, a full
  favicon set, and an installable web manifest.

---

## 📸 Screens

### Compliance Dashboard — scoring, trends & audit exports
![Compliance Dashboard](docs/media/desktop-dashboard-dark.png)

### The hero & the tools

| Landing hero (dark) | Readiness Check |
| --- | --- |
| ![hero dark](docs/media/desktop-hero-dark.png) | ![readiness](docs/media/desktop-readiness-dark.png) |

| Compliance Check (dark) | Compliance Check (light) |
| --- | --- |
| ![compliance dark](docs/media/desktop-compliance-dark.png) | ![compliance light](docs/media/desktop-compliance-light.png) |

### Looks great on a phone, too 📱

| Landing (mobile) | Compliance Check (mobile) |
| --- | --- |
| <img src="docs/media/mobile-hero.png" width="260" alt="mobile landing" /> | <img src="docs/media/mobile-compliance.png" width="260" alt="mobile compliance check" /> |

> Every screen is fully theme-aware and responsive — the cyber purple/teal palette holds up in both
> light and dark.

---

## 🧭 The tools, end to end

| Route | What it does |
| --- | --- |
| `/` | Landing page. Add `?variant=b` for the challenger hero. |
| `/compliance-check` | Enter a URL → pick a GCC region → the app calls the live API, streams a scan, and normalizes the report into scored, per-site findings. Results are auto-saved to your dashboard. |
| `/dashboard` | Your saved scans: score trend, findings breakdown, status rings, and PDF/JSON/CSV export. |
| `/readiness` | 13-question self-assessment with an instant readiness score and prioritized guidance. |
| `/api-test` | A hands-on console for hitting backend endpoints and inspecting raw responses. |

The interactive tools talk to a live compliance API at `https://cyberai.techrealm.pk`. Scan history
lives in your browser's `localStorage` (`cyberai.scanHistory.v1`) — private by default, yours to
`Clear all` any time.

---

## 🚀 Getting Started

New to this? You'll be up and running in under two minutes. Promise. ⏱️

### Prerequisites

You only need two things installed:

- **Node.js 18+** (LTS recommended) — grab it from [nodejs.org](https://nodejs.org/), or use
  [nvm](https://github.com/nvm-sh/nvm#installing-and-updating) if you juggle Node versions.
- **npm** — ships with Node, so if you have Node you already have this.

Check you're good to go:

```bash
node -v   # should print v18.x or newer
npm -v
```

### Install & run

One-liner — clone, install, and launch the dev server:

```bash
git clone https://github.com/waleedsworld/gulfcyber-ai-shield.git && cd gulfcyber-ai-shield && npm install && npm run dev
```

Or step by step:

```bash
# 1. Clone the repo
git clone https://github.com/waleedsworld/gulfcyber-ai-shield.git
cd gulfcyber-ai-shield

# 2. Install dependencies
npm install

# 3. Start the dev server (hot-reloading, instant preview)
npm run dev
```

Then open **http://localhost:8080** and you're in. 🎉

### Build, preview & test

```bash
npm run build      # optimized production bundle → dist/
npm run preview    # serve the production build locally (http://localhost:4173)
npm test           # run the Vitest unit + component suite (24 tests)
npm run test:e2e   # run the end-to-end smoke test
npm run lint       # eslint
```

---

## 🧪 A/B landing experiment

The landing page ships a query-param A/B test so you can link-test two hero treatments **without a
rebuild or deploy**:

| Variant | URL | Hero |
| --- | --- | --- |
| **A** (control) | `/` or `/?variant=a` | Centered headline, badge row, single CTA over the photo background. |
| **B** (challenger) | `/?variant=b` | Split layout, live compliance checklist, a 99.9% stat, and a dual CTA. |

Full write-up in [`docs/LANDING_VARIANTS.md`](docs/LANDING_VARIANTS.md).

---

## 🧰 Tech Stack

- **Vite 5** — lightning-fast dev server and build (with vendor-chunk splitting)
- **React 18** + **TypeScript 5**
- **Tailwind CSS** with a custom cyber-themed design system (HSL tokens for purple/teal glow)
- **shadcn/ui** + **Radix UI** primitives (49 components)
- **React Router 6** with lazy-loaded, code-split routes
- **TanStack Query** for data fetching
- **lucide-react** icons
- **Vitest** + **Testing Library** for tests, **GitHub Actions** for CI

---

## 🗂️ Project Structure

```
src/
├── assets/            # Hero + dashboard imagery
├── components/
│   ├── Header.tsx     # Sticky nav with a responsive mobile drawer
│   ├── HeroSection.tsx
│   ├── HeroSectionB.tsx    # A/B challenger hero
│   ├── FeaturesSection.tsx
│   ├── WhySection.tsx
│   ├── TestingSection.tsx
│   ├── TestimonialsSection.tsx
│   ├── CTASection.tsx
│   ├── Footer.tsx
│   └── ui/            # shadcn/ui component library + reveal.tsx
├── pages/
│   ├── Index.tsx           # Landing page (composes all sections)
│   ├── ComplianceCheck.tsx # Live website compliance scanner
│   ├── Dashboard.tsx       # Persistent scan history + analytics + export
│   ├── Readiness.tsx       # GCC readiness self-assessment
│   ├── ApiTest.tsx         # Backend API playground
│   └── NotFound.tsx
├── hooks/
│   └── useVariant.ts       # A/B variant selector
└── lib/
    ├── scanHistory.ts      # normalize/score/persist scans (+ tests)
    └── url.ts              # URL normalization helpers (+ tests)
```

---

## 🌐 Live Demo

**Deploying soon** — a Cloudflare Pages deployment is on the way. In the meantime, `npm run dev`
gives you the full experience locally in seconds.

### SEO & social sharing

This app ships production-grade discoverability out of the box:

- Open Graph + Twitter Card meta and a 1200×630 share image (`public/og-image.png`)
- Schema.org JSON-LD (`SoftwareApplication` + `WebSite`) for rich results
- `sitemap.xml`, `robots.txt` (with a `Sitemap:` directive), and a canonical URL
- A full favicon set (SVG + ICO + PNGs), an Apple touch icon, and a PWA `site.webmanifest`

---

## 📜 License

Released under the MIT License. Build cool, secure things with it. 🛠️

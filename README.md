# Cyber AI — AI Cybersecurity & Compliance for the Gulf 🛡️

> AI-powered threat detection and *continuous* compliance, built for Saudi & GCC enterprises.
> Because in cybersecurity, the only bad time to prepare is *after* the breach.

Cyber AI is a marketing + product-demo web app for an AI cybersecurity platform tailored to
the Gulf region. It pairs a polished landing experience with two genuinely interactive tools:
a **Compliance Check** that scans a website against regional regulations, and an **API Test**
console for exploring the backend directly. Everything is wired to a live compliance API, so
the demo actually *does* something — no smoke, no mirrors.

![Cyber AI landing page](docs/media/home-desktop.png)

---

## ✨ Features

- **AI Threat Detection** — messaging around real-time anomaly detection for ransomware,
  zero-days, and APTs targeting Gulf enterprises.
- **Continuous Compliance** — automated checks framed around NCA ECC-1, the SAMA Cybersecurity
  Framework, Aramco CCC, PCI DSS, and GDPR.
- **Live Compliance Check tool** (`/compliance-check`) — enter a website URL, pick a region, and
  the app talks to the compliance API to run a real scan and stream back a report.
- **API Test console** (`/api-test`) — a hands-on panel for hitting the backend endpoints and
  inspecting responses while you build.
- **Nine product pillars** — dark-web intelligence, phishing defense, SOC copilot, insider-threat
  detection, drone/IoT security, generative-AI threat simulation, and more.
- **Fully responsive** — a proper mobile navigation drawer, fluid typography, and smooth in-page
  scrolling so it feels great on a phone and a 4K monitor alike.

| Landing (mobile) | Compliance Check | API Test |
| --- | --- | --- |
| ![mobile](docs/media/home-mobile.png) | ![compliance](docs/media/compliance-desktop.png) | ![api](docs/media/api-test-desktop.png) |

---

## 🧰 Tech Stack

- **Vite** — lightning-fast dev server and build
- **React 18** + **TypeScript**
- **Tailwind CSS** with a custom cyber-themed design system (HSL tokens for purple/teal glow)
- **shadcn/ui** + **Radix UI** primitives
- **React Router** for multi-page routing
- **TanStack Query** for data fetching
- **lucide-react** icons

---

## 🚀 Getting Started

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

```bash
# 1. Clone the repo
git clone https://github.com/waleedsworld/gulfcyber-ai-shield.git
cd gulfcyber-ai-shield

# 2. Install dependencies
npm install

# 3. Start the dev server (hot-reloading, instant preview)
npm run dev
```

Then open the URL Vite prints (usually **http://localhost:8080**) and you're in. 🎉

### Build for production

```bash
npm run build     # outputs an optimized bundle to dist/
npm run preview   # serve the production build locally to sanity-check it
```

---

## 🗂️ Project Structure

```
src/
├── assets/            # Hero + dashboard imagery
├── components/
│   ├── Header.tsx     # Sticky nav with a responsive mobile drawer
│   ├── HeroSection.tsx
│   ├── FeaturesSection.tsx
│   ├── WhySection.tsx
│   ├── TestingSection.tsx
│   ├── TestimonialsSection.tsx
│   ├── CTASection.tsx
│   ├── Footer.tsx
│   └── ui/            # shadcn/ui component library
├── pages/
│   ├── Index.tsx           # The landing page (all sections composed here)
│   ├── ComplianceCheck.tsx # Live website compliance scanner
│   ├── ApiTest.tsx         # Backend API playground
│   └── NotFound.tsx
├── hooks/
└── lib/
```

---

## 🌐 Live Demo

Live demo — deploying soon.

---

## 📜 License

Released under the MIT License. Build cool, secure things with it.

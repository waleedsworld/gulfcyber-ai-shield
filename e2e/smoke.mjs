/**
 * End-to-end smoke test for the built Cyber AI Shield app.
 *
 * Serves the production `dist/` build with `vite preview`, drives a headless
 * Chromium via playwright-core, and asserts the core routes render and the
 * compliance flow advances from URL entry to region selection.
 *
 * Run with: npm run build && npm run test:e2e
 * Override the browser binary with PW_CHROMIUM_PATH if needed.
 */
import { spawn, execSync } from "node:child_process";
import { chromium } from "playwright-core";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = Number(process.env.E2E_PORT || 9251);
const BASE = `http://localhost:${PORT}`;

function resolveChromiumPath() {
  if (process.env.PW_CHROMIUM_PATH) return process.env.PW_CHROMIUM_PATH;
  const home = process.env.HOME || "";
  const candidates = [
    `${home}/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell`,
    `${home}/.cache/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-linux/chrome-headless-shell`,
  ];
  for (const p of candidates) {
    try {
      execSync(`test -f "${p}"`);
      return p;
    } catch {
      /* keep looking */
    }
  }
  return undefined; // fall back to playwright's bundled resolution
}

const assertions = [];
function check(name, condition) {
  assertions.push({ name, ok: !!condition });
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}`);
}

async function waitForServer(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      /* not up yet */
    }
    await sleep(500);
  }
  throw new Error(`Server at ${url} did not become ready`);
}

async function main() {
  const preview = spawn(
    "npx",
    ["vite", "preview", "--port", String(PORT), "--strictPort"],
    { cwd: process.cwd(), stdio: ["ignore", "inherit", "inherit"] }
  );

  let browser;
  try {
    await waitForServer(BASE);

    browser = await chromium.launch({
      executablePath: resolveChromiumPath(),
      args: ["--no-sandbox"],
    });
    const page = await browser.newPage();

    // 1. Landing page renders hero copy.
    await page.goto(BASE, { waitUntil: "networkidle" });
    const heroText = await page.textContent("body");
    check("landing page mentions AI Cybersecurity", /AI Cybersecurity/i.test(heroText));
    check("header brand 'Cyber AI' present", /Cyber AI/.test(heroText));

    // 2. Compliance route loads and shows the URL input.
    await page.goto(`${BASE}/compliance-check`, { waitUntil: "networkidle" });
    await page.waitForSelector("input[placeholder*='example.com']", { timeout: 10000 });
    check(
      "compliance page shows heading",
      /Check Your Website's Compliance/i.test(await page.textContent("body"))
    );

    // 3. Compliance flow advances to region selection.
    await page.fill("input[placeholder*='example.com']", "example.com");
    await page.getByRole("button", { name: /start check/i }).click();
    await page.waitForSelector("text=Select Your Region", { timeout: 10000 });
    check("region step shows Saudi Arabia", (await page.textContent("body")).includes("Saudi Arabia"));

    // 4. API Test route loads.
    await page.goto(`${BASE}/api-test`, { waitUntil: "networkidle" });
    check("api-test route renders content", (await page.textContent("body")).length > 200);

    // 5. Unknown route hits the 404 page.
    await page.goto(`${BASE}/this-route-does-not-exist`, { waitUntil: "networkidle" });
    check("unknown route shows 404", /404|not found/i.test(await page.textContent("body")));
  } finally {
    if (browser) await browser.close();
    preview.kill("SIGTERM");
  }

  const failed = assertions.filter((a) => !a.ok);
  console.log(`\n${assertions.length - failed.length}/${assertions.length} checks passed`);
  if (failed.length) {
    console.error("FAILED:", failed.map((f) => f.name).join(", "));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

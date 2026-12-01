/** فحص تفاعلات مختبرات الصوت على التصدير النهائي، دون كتابة صور في المستودع. */
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createReadStream, existsSync, statSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, normalize, extname } from "node:path";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const OUT = join(ROOT, "out");
const BASE = "/Physics_Chemistry_7th";
const lib = "/tmp/al2023/lib";
const mime: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".svg": "image/svg+xml", ".png": "image/png" };

test("المختبرات الثلاثة: الرسم والمؤشرات والتغذية الراجعة على ثلاثة عروض", { timeout: 180_000 }, async () => {
  assert.ok(existsSync(join(OUT, "index.html")), "شغّل npm run build أولاً");
  if (!existsSync(join(lib, "libnss3.so"))) {
    const archive = join(ROOT, "node_modules/@sparticuz/chromium/bin/al2023.tar.br");
    execFileSync("node", ["-e", "const z=require('node:zlib'),f=require('node:fs');f.createReadStream(process.argv[1]).pipe(z.createBrotliDecompress()).pipe(f.createWriteStream(process.argv[2]))", archive, "/tmp/sound-al2023.tar"]);
    mkdirSync("/tmp/al2023", { recursive: true });
    execFileSync("tar", ["-xf", "/tmp/sound-al2023.tar", "-C", "/tmp/al2023"]);
  }
  process.env.LD_LIBRARY_PATH = [lib, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":");
  const server = http.createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
    if (rel.startsWith(BASE)) rel = rel.slice(BASE.length);
    if (rel.endsWith("/")) rel += "index.html";
    const file = normalize(join(OUT, rel));
    if (!file.startsWith(`${OUT}/`) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": mime[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as AddressInfo).port;
  const mod = require("@sparticuz/chromium");
  const chrome = mod.default ?? mod;
  const { chromium } = require("playwright-core") as typeof import("playwright-core");
  try {
    for (const width of [1440, 390, 320]) {
      const browser = await chromium.launch({ executablePath: await chrome.executablePath(), args: chrome.args, headless: true });
      try {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        try {
          page.setDefaultTimeout(8_000);
          const errors: string[] = [];
          page.on("pageerror", (e) => errors.push(e.message));
          await page.goto(`http://127.0.0.1:${port}${BASE}/lessons/sound-waves/`, { waitUntil: "networkidle" });
          if (width === 1440) await page.locator('nav[aria-label="مراحل الدرس"] button').filter({ hasText: "المختبر التفاعلي" }).click();
          else await page.locator("div.mt-4.flex.flex-wrap.gap-2 button").nth(3).click();
          const scope = page.locator('[data-sound-lab="scope"]');
          const loud = scope.locator('[data-loudness]');
          const pitch = scope.locator('[data-pitch]');
          const timbre = scope.locator('[data-timbre]');
          const wave = scope.locator('svg polyline').last();
          const initial = await wave.getAttribute("points");
          const peak = (points: string | null) => Math.max(...(points ?? "").split(" ").map((pair) => Math.abs(Number(pair.split(",")[1]) - 204)));
          const initialPeak = peak(initial);
          const level = Number(await loud.getAttribute("data-display-level"));
          await page.getByLabel("بُعد المجهرة", { exact: true }).fill("5");
          assert.equal(await loud.getAttribute("data-loudness"), "lower");
          assert.ok(Number(await loud.getAttribute("data-display-level")) < level);
          assert.notEqual(await wave.getAttribute("points"), initial);
          assert.equal(await pitch.getAttribute("data-pitch"), "same");
          assert.equal(await timbre.getAttribute("data-timbre"), "sine");
          await scope.locator('[data-reset-button]').click();
          await page.getByLabel("تواتر المنبع", { exact: true }).fill("500");
          assert.equal(await pitch.getAttribute("data-pitch"), "higher");
          assert.equal(await loud.getAttribute("data-loudness"), "same");
          assert.equal(Number(await loud.getAttribute("data-display-level")), level);
          assert.equal(await timbre.getAttribute("data-timbre"), "sine");
          assert.notEqual(await wave.getAttribute("points"), initial);
          await scope.locator('[data-reset-button]').click();
          await page.getByLabel("شكل اهتزاز المنبع", { exact: true }).selectOption("rich");
          assert.equal(await timbre.getAttribute("data-timbre"), "rich");
          assert.equal(await pitch.getAttribute("data-pitch"), "same");
          assert.equal(Number(await loud.getAttribute("data-display-level")), level);
          assert.notEqual(await wave.getAttribute("points"), initial);
          assert.ok(Math.abs(peak(await wave.getAttribute("points")) - initialPeak) < 1, "تغيّر الشكل لا يغيّر ذروة السعة التخطيطية");
          await page.getByLabel("سطح المنبع", { exact: true }).selectOption("large");
          assert.equal(await loud.getAttribute("data-loudness"), "higher");
          await scope.locator('[data-choice="frequency"][data-correct="true"]').click();
          await scope.locator('[data-check="frequency"]').click();
          assert.match(await scope.locator('[data-feedback="frequency"]').innerText(), /إجابة صحيحة/);
          await scope.locator('[data-choice="loudness"][data-correct="true"]').click();
          await scope.locator('[data-check="distance"]').click();
          assert.match(await scope.locator('[data-feedback="distance"]').innerText(), /إجابة صحيحة/);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
          await page.getByRole("tab").nth(1).click();
          const marker = page.locator("[data-hearing-marker]");
          const beforeMarker = await marker.getAttribute("transform");
          await page.getByLabel("تواتر النغمة").fill("0");
          assert.equal(await marker.getAttribute("data-hearing-marker"), "10");
          assert.notEqual(await marker.getAttribute("transform"), beforeMarker);
          assert.equal(await page.locator('[data-band]').getAttribute("data-band"), "infra");
          await page.locator('[data-sound-lab="hearing"] [data-choice="not-human"]').click();
          await page.locator('[data-check="hearing"]').click();
          assert.match(await page.locator('[data-feedback="hearing"]').innerText(), /إجابة صحيحة/);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
          await page.getByRole("tab").nth(2).click();
          await page.getByLabel("بُعد الحاجز", { exact: true }).fill("17");
          assert.equal(await page.locator('[data-echo-distinct]').getAttribute("data-echo-distinct"), "true");
          assert.equal(await page.locator('[data-echo-time]').getAttribute("data-echo-time"), "0.100");
          assert.match((await page.locator('[data-sound-lab="echo"] svg').textContent()) ?? "", /الصدى منفصل/);
          await page.locator('[data-sound-lab="echo"] [data-choice="distinct"]').click();
          await page.locator('[data-check="echo"]').click();
          assert.match(await page.locator('[data-feedback="echo"]').innerText(), /بعد انقضاء/);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
          assert.equal(await page.locator('.katex-error').count(), 0);
          assert.deepEqual(errors, []);
        } finally { await page.close(); }
      } finally { await browser.close(); }
    }
  } finally { await new Promise<void>((resolve, reject) => (server.closeAllConnections(), server.close((error) => error ? reject(error) : resolve()))); }
});

/**
 * حارس اتجاه المعادلات على التصدير الثابت المنشور لدرس «الذرّة».
 *
 * يُشغَّل بعد `npm run build` (ضمن `npm run test:export`). يزور كل مراحل الدرس
 * التسع وصفحة الاختبار على 1440 و390 و320، ويكشف التغذية الراجعة والحلول
 * (المختبر، أنشطة الكتاب، التمارين، التسليم)، ثم يقيس في Chromium مواضع
 * المحارف الفعلية:
 *  - كل مؤثّر بين رمزين/عددين مرسوم بترتيب LTR (يسار ← يمين).
 *  - كل مؤثّر بين رمز واسم عربي مرسوم بترتيب LTR (لا «Z − N = A»).
 *  - كل وحدة علاقة `[data-math-relation]` معزولة (direction: ltr؛
 *    unicode-bidi: isolate) وأجزاؤها بالترتيب المنطقي بصريًا (حتى إن التفّت).
 *  - لا TeX خام ظاهر، ولا خطأ KaTeX، ولا صيغة مقصوصة خارج الشاشة أو صندوقها،
 *    ولا تسمية رسم تفيض عن صندوقها، ولا تمرير أفقي للصفحة.
 *  - الدفتر المعتمد: بصمته كما هي، وعلاقاته الثماني معزولة ومرتّبة.
 */
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { extname, join, dirname, normalize } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import type { Locator, Page } from "playwright-core";

const require = createRequire(import.meta.url);
const ROOT = join(dirname(new URL(import.meta.url).pathname), "../..");
const OUT = join(ROOT, "out");
const BASE = "/Physics_Chemistry_7th";
const AL_LIB = "/tmp/al2023/lib";
const NOTEBOOK_SHA = "3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9";
const STAGES = [
  "التهيئة والاستكشاف", "اكتشف المفهوم", "الشرح التفصيلي", "المختبر التفاعلي",
  "افهم وتحقق", "طبّق ما تعلمته", "اختبر نفسك", "مراجعة الدرس", "دفتر الطالب",
] as const;

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".ico": "image/x-icon",
};

function ensureBrowserLibs() {
  if (!existsSync(join(AL_LIB, "libnss3.so"))) {
    const tarBr = join(ROOT, "node_modules/@sparticuz/chromium/bin/al2023.tar.br");
    const tar = join(tmpdir(), "al2023-atom-math.tar");
    execFileSync("bash", ["-c", `node -e 'const{createBrotliDecompress}=require("node:zlib"),fs=require("fs");fs.createReadStream(process.argv[1]).pipe(createBrotliDecompress()).pipe(fs.createWriteStream(process.argv[2])).on("finish",()=>process.exit(0))' "${tarBr}" "${tar}"`], { stdio: "inherit" });
    mkdirSync("/tmp/al2023", { recursive: true });
    execFileSync("tar", ["-xf", tar, "-C", "/tmp/al2023"]);
  }
  process.env.LD_LIBRARY_PATH = [AL_LIB, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":");
}

async function serveOut(): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    let rel = decodeURIComponent(pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = normalize(join(OUT, rel));
    if (!file.startsWith(OUT) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as AddressInfo).port;
  return {
    url: `http://127.0.0.1:${port}${BASE}`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

type AuditReport = {
  /** جملة عربية تحكمها فقرة/عزلة LTR وفيها صيغة أو رمز أو عدد: يبعثرها BiDi. */
  ltrArabic: string[];
  hard: string[];
  mixed: string[];
  mixedSeen: number;
  leaks: string[];
  relations: number;
  relationProblems: string[];
  clipped: string[];
  labelOverflow: string[];
};

/**
 * يعمل داخل الصفحة (يُسلسَل إلى Chromium): يقيس مواضع المحارف المرسومة فعلًا.
 * لا يعتمد على أي رمز خارج هذه الدالة.
 */
function auditMath(root: Element): AuditReport {
  const LATIN_OR_DIGIT = /[A-Za-z0-9\u0660-\u0669\u06F0-\u06F9]/;
  const OPERATORS = /[=+\u2212\-×÷≈]/;
  const ARABIC = /[\u0600-\u06FF]/;
  /** حروف عربية فقط (لا الأرقام الهندية ولا علامات الترقيم). */
  const ARABIC_LETTER = /[\u0621-\u064A\u0671-\u06D3]/;
  const TOL = 1.5;
  type Rec = { ch: string; space: boolean; block: Element; x0: number; x1: number; y0: number; y1: number; inKatex: boolean };

  const hidden = (el: Element | null): boolean => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden") return true;
      if (e.classList.contains("katex-mathml")) return true;
    }
    return false;
  };
  const blockOf = (el: Element): Element => {
    for (let e: Element | null = el; e; e = e.parentElement) {
      if (e instanceof SVGElement) {
        if (e.tagName.toLowerCase() === "text") return e;
        continue;
      }
      const d = getComputedStyle(e).display;
      if (!d.startsWith("inline") && d !== "contents") return e;
    }
    return document.body;
  };
  const records: Rec[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const parent = node.parentElement;
    if (!parent || hidden(parent) || parent.closest("title, desc, script, style, option, select")) continue;
    const inKatex = !!parent.closest(".katex");
    const block = blockOf(parent);
    for (let i = 0; i < node.data.length; i++) {
      const ch = node.data[i];
      if (/\s/.test(ch)) {
        records.push({ ch, space: true, block, x0: 0, x1: 0, y0: 0, y1: 0, inKatex });
        continue;
      }
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getClientRects()[0] ?? range.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) continue;
      records.push({ ch, space: false, block, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom, inKatex });
    }
  }
  const kind = (rec: Rec | null) =>
    !rec || rec.space ? "space" : OPERATORS.test(rec.ch) ? "op" : LATIN_OR_DIGIT.test(rec.ch) ? "math" : ARABIC.test(rec.ch) ? "arabic" : "other";
  const sameLine = (a: Rec, b: Rec) => Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > Math.min(a.y1 - a.y0, b.y1 - b.y0) * 0.25;
  const context = (i: number) => {
    let s = "";
    for (let k = Math.max(0, i - 18); k < Math.min(records.length, i + 18); k++) if (records[k].block === records[i].block) s += records[k].ch;
    return s.replace(/\s+/g, " ").trim();
  };
  const report: AuditReport = { ltrArabic: [], hard: [], mixed: [], mixedSeen: 0, leaks: [], relations: 0, relationProblems: [], clipped: [], labelOverflow: [] };
  // الفقرة (أو العزلة) التي تحكم اتجاه كل محرف عربي: أقرب كتلة أو عنصر معزول.
  const governing = (el: Element): Element => {
    for (let e: Element | null = el; e; e = e.parentElement) {
      if (e instanceof SVGElement) {
        if (e.tagName.toLowerCase() === "text") return e;
        continue;
      }
      const cs = getComputedStyle(e);
      if ((!cs.display.startsWith("inline") && cs.display !== "contents") || cs.unicodeBidi !== "normal") return e;
    }
    return document.body;
  };
  const ltrChecked = new Set<Element>();
  const arabicWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = arabicWalker.nextNode() as Text | null; node; node = arabicWalker.nextNode() as Text | null) {
    const parent = node.parentElement;
    if (!parent || !ARABIC_LETTER.test(node.data) || hidden(parent) || parent.closest(".katex, title, desc, script, style, option, select")) continue;
    const g = governing(parent);
    if (ltrChecked.has(g)) continue;
    ltrChecked.add(g);
    if (getComputedStyle(g).direction !== "ltr") continue;
    const text = (g.textContent ?? "").replace(/\s+/g, " ").trim();
    // جملة عربية (تبدأ بحرف عربي) فيها صيغة أو رمز أو عدد. أمّا قراءة كمية LTR
    // مقصودة تبدأ بعدد (مثل «3 → 8 قطعة» في عدّاد التقطيع) فترتيبها صحيح.
    const holdsMath = !!g.querySelector(".katex, [data-math-relation]") || /[A-Za-z0-9=+\u2212×÷]/.test(text);
    if (holdsMath && ARABIC_LETTER.test(text.charAt(0))) report.ltrArabic.push(text.slice(0, 80));
  }

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (kind(r) !== "op") continue;
    let p = i - 1;
    while (p >= 0 && records[p].space && records[p].block === r.block) p--;
    let n = i + 1;
    while (n < records.length && records[n].space && records[n].block === r.block) n++;
    const pred = p >= 0 && records[p].block === r.block ? records[p] : null;
    const succ = n < records.length && records[n].block === r.block ? records[n] : null;
    const pk = kind(pred);
    const sk = kind(succ);
    const predOk = !pred || pred.space || !sameLine(pred, r) || pred.x1 <= r.x0 + TOL || (pred.inKatex && r.inKatex && pred.x0 < r.x1 && pred.x1 > r.x0);
    const succOk = !succ || succ.space || !sameLine(succ, r) || succ.x0 >= r.x1 - TOL || (succ.inKatex && r.inKatex && succ.x0 < r.x1 && succ.x1 > r.x0);
    const isMath = (k: string) => k === "math" || k === "op";
    if (isMath(pk) && isMath(sk)) {
      if (!(predOk && succOk)) report.hard.push(`«${r.ch}» ${context(i)}`);
    } else if ((isMath(pk) && sk === "arabic") || (pk === "arabic" && isMath(sk))) {
      report.mixedSeen += 1;
      if (!(predOk && succOk)) report.mixed.push(`«${r.ch}» ${context(i)}`);
    }
  }
  const leakWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = leakWalker.nextNode() as Text | null; node; node = leakWalker.nextNode() as Text | null) {
    const parent = node.parentElement;
    if (!parent || hidden(parent) || parent.closest(".katex, title, desc, script, style")) continue;
    if (/\\[a-zA-Z]+|\{\}\^|\^\{|_\{|\$/.test(node.data)) report.leaks.push(node.data.trim().slice(0, 100));
  }
  const viewport = document.documentElement.clientWidth;
  for (const rel of root.querySelectorAll("[data-math-relation]")) {
    if (hidden(rel) || rel.getClientRects().length === 0) continue;
    report.relations += 1;
    const cs = getComputedStyle(rel);
    const label = (rel.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (cs.direction !== "ltr" || cs.unicodeBidi !== "isolate") report.relationProblems.push(`غير معزولة (${cs.direction}/${cs.unicodeBidi}): ${label}`);
    const parts = [...rel.children].map((el) => ({ el, r: el.getBoundingClientRect() })).filter(({ r }) => r.width > 0);
    for (let k = 1; k < parts.length; k++) {
      const a = parts[k - 1].r;
      const b = parts[k].r;
      const same = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
      if (same ? b.left < a.right - TOL : b.top < a.top) report.relationProblems.push(`ترتيب الأجزاء ${k}→${k + 1}: ${label}`);
    }
  }
  for (const el of root.querySelectorAll('.tex-inline, .tex-box, .katex-display, [data-math-relation], [class*="mathScroll"]')) {
    if (hidden(el) || el.getClientRects().length === 0 || el.closest("svg")) continue;
    const r = el.getBoundingClientRect();
    const label = (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 50);
    // جداول الإكمال (ص 129) تمرَّر أفقيًا داخل حاويتها عمدًا على الهاتف
    // (`min-width` لخانات إدخال صالحة للمس)؛ الصفحة نفسها لا تُمرَّر. هذا هو
    // الاستثناء الوحيد المسموح؛ أي صيغة أخرى خارج الشاشة تفشل.
    const inTableScroll = !!el.closest('[class*="tableScroll"]');
    if (!inTableScroll && (r.left < -1 || r.right > viewport + 1)) report.clipped.push(`خارج الشاشة: ${label}`);
    const box = el as HTMLElement;
    if (box.scrollWidth > box.clientWidth + 1 && /auto|hidden|scroll/.test(getComputedStyle(box).overflowX)) {
      report.clipped.push(`مقصوصة داخل صندوقها (${box.scrollWidth}>${box.clientWidth}): ${label}`);
    }
  }
  for (const fo of root.querySelectorAll("foreignObject[data-rich-label]")) {
    if (hidden(fo) || fo.getClientRects().length === 0) continue;
    const box = fo.getBoundingClientRect();
    const content = fo.querySelector("span")?.getBoundingClientRect();
    if (content && (content.left < box.left - 1 || content.right > box.right + 1)) {
      report.labelOverflow.push(`${(fo.textContent ?? "").trim().slice(0, 50)} (${Math.round(content.width)}>${Math.round(box.width)})`);
    }
  }
  return report;
}

function problemsOf(where: string, report: AuditReport): string[] {
  return [
    ...report.ltrArabic.map((x) => `${where}: جملة عربية مع صيغة في فقرة LTR ${x}`),
    ...report.hard.map((x) => `${where}: انقلاب بين رمزين ${x}`),
    ...report.mixed.map((x) => `${where}: علاقة مختلطة غير LTR ${x}`),
    ...report.leaks.map((x) => `${where}: TeX خام ظاهر ${x}`),
    ...report.relationProblems.map((x) => `${where}: ${x}`),
    ...report.clipped.map((x) => `${where}: ${x}`),
    ...report.labelOverflow.map((x) => `${where}: تسمية رسم تفيض عن صندوقها ${x}`),
  ];
}

async function audit(page: Page, root: Locator): Promise<AuditReport> {
  return root.evaluate(auditMath);
}

test("المعادلات في كل أجزاء درس «الذرّة» واختباره بترتيب رياضي LTR سليم على 1440/390/320", { timeout: 600_000 }, async () => {
  assert.ok(existsSync(join(OUT, "index.html")), "مجلد out/ غير موجود — شغّل npm run build أولاً");
  ensureBrowserLibs();
  const { url, close } = await serveOut();
  const mod = require("@sparticuz/chromium") as { default?: { executablePath(): Promise<string>; args: string[] } } & { executablePath(): Promise<string>; args: string[] };
  const chromiumMod = mod.default ?? mod;
  const { chromium } = require("playwright-core") as typeof import("playwright-core");

  try {
    for (const width of [1440, 390, 320]) {
      const browser = await chromium.launch({ executablePath: await chromiumMod.executablePath(), args: chromiumMod.args, headless: true });
      try {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        // tsx يلفّ الدوال المسمّاة بـ __name؛ تعريفه في الصفحة يسمح بتسلسل دالة الفحص.
        await page.addInitScript({ content: "globalThis.__name = (fn) => fn;" });
        const pageErrors: string[] = [];
        page.on("pageerror", (e) => pageErrors.push(e.message));
        const problems: string[] = [];
        let lessonRelations = 0;
        let mixedSeen = 0;

        await page.goto(`${url}/lessons/atom/`, { waitUntil: "networkidle" });
        const openStage = async (label: (typeof STAGES)[number]) => {
          const index = STAGES.indexOf(label);
          if (width >= 1024) await page.locator('nav[aria-label="مراحل الدرس"] button').nth(index).click();
          else await page.locator("div.mt-4.flex.flex-wrap.gap-2 button").nth(index).click();
          await page.waitForTimeout(220);
          return page.locator("section").filter({ has: page.locator("h2", { hasText: label }) }).first();
        };

        for (const label of STAGES) {
          const section = await openStage(label);
          await section.waitFor();
          // أسئلة «افهم وتحقق» داخل المراحل: تكشف التغذية الراجعة.
          const checks = section.locator(".card").filter({ hasText: "افهم وتحقق" });
          for (let i = 0; i < (await checks.count()); i++) {
            const button = checks.nth(i).locator("button").first();
            if (await button.isEnabled()) await button.click();
          }
          if (label === "المختبر التفاعلي") {
            const cutting = section.locator('[data-atom-lab="cutting"]');
            await cutting.locator('[data-cut-choice="idea"]').click();
            for (let i = 0; i < 3; i++) await cutting.locator("[data-cut-button]").click();
            const cutReport = await audit(page, section);
            problems.push(...problemsOf(`${width} ${label} (التقطيع)`, cutReport));
            await section.locator('[role="tab"]').nth(1).click();
            const build = section.locator('[data-atom-lab="build"]');
            await build.locator('[data-prediction-group="build"] button').first().click();
            await build.locator("#atom-preset").selectOption("Li");
            await build.getByRole("button", { name: /تحقّق من التحدي/ }).click();
          }
          if (label === "افهم وتحقق") {
            const book = section.locator("[data-atom-book]");
            for (const input of await book.locator("table input").all()) await input.fill("0");
            for (const button of await book.getByRole("button", { name: "تحقّق من إجاباتي" }).all()) if (await button.isEnabled()) await button.click();
            await book.getByLabel("عدد إلكترونات الحديد").fill("26");
            await book.getByLabel("عدد بروتونات الحديد").fill("26");
            await book.getByLabel("عدد نيوترونات الحديد").fill("30");
            await book.getByRole("button", { name: "تحقّق من الفراغات الثلاثة" }).click();
          }
          if (label === "طبّق ما تعلمته") {
            const cards = section.locator("[data-atom-extra] > div > div:last-child > div");
            for (let i = 0; i < (await cards.count()); i++) {
              const card = cards.nth(i);
              const hint = card.getByRole("button", { name: /تلميح/ });
              if (await hint.count()) await hint.click();
              const input = card.locator("input");
              if (await input.count()) await input.fill("1");
              else await card.locator("button").filter({ hasText: /^[أبجد]/ }).first().click();
              const check = card.getByRole("button", { name: "تحقّق من إجابتي" });
              if (await check.isEnabled()) await check.click();
            }
          }
          const report = await audit(page, label === "دفتر الطالب" ? page.locator('[data-approved-notebook="atom"]') : section);
          problems.push(...problemsOf(`${width} ${label}`, report));
          lessonRelations += report.relations;
          mixedSeen += report.mixedSeen;
          if (label === "دفتر الطالب") {
            const notebook = page.locator('[data-approved-notebook="atom"]');
            assert.equal(await notebook.getAttribute("data-notebook-sha256"), NOTEBOOK_SHA, `بصمة الدفتر عند ${width}`);
            assert.equal(report.relations, 8, `علاقات الدفتر المعزولة عند ${width}`);
          }
        }
        assert.ok(lessonRelations >= 25, `وحدات علاقة قليلة على غير المتوقع عند ${width}: ${lessonRelations}`);
        assert.ok(mixedSeen >= 25, `علاقات مختلطة مفحوصة قليلة على غير المتوقع عند ${width}: ${mixedSeen}`);
        const lessonOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(lessonOverflow <= 1, `تمرير أفقي في الدرس ${lessonOverflow}px عند ${width}`);
        assert.deepEqual(await page.locator(".katex-error").allTextContents(), [], `أخطاء KaTeX في الدرس عند ${width}`);

        // صفحة الاختبار: قبل التسليم وبعده (التغذية الراجعة وخطوات الحل).
        await page.goto(`${url}/quizzes/quiz-atom-8/`, { waitUntil: "networkidle" });
        await page.getByRole("button", { name: "ابدأ الاختبار" }).click();
        problems.push(...problemsOf(`${width} الاختبار قبل التسليم`, await audit(page, page.locator("main").first())));
        const questions = page.locator('section[id^="atom-"]');
        for (let i = 0; i < (await questions.count()); i++) {
          const question = questions.nth(i);
          if ((await question.getAttribute("id")) === "atom-10") continue;
          if (await question.locator("input").count()) await question.locator("input").fill("1");
          else await question.locator("button").nth(1).click();
        }
        await page.getByRole("button", { name: "سلّم الاختبار" }).last().click();
        await page.waitForTimeout(300);
        const after = await audit(page, page.locator("main").first());
        problems.push(...problemsOf(`${width} الاختبار بعد التسليم`, after));
        assert.ok(after.relations >= 3, `وحدات علاقة التغذية الراجعة قليلة عند ${width}: ${after.relations}`);
        const quizOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(quizOverflow <= 1, `تمرير أفقي في الاختبار ${quizOverflow}px عند ${width}`);
        assert.deepEqual(await page.locator(".katex-error").allTextContents(), [], `أخطاء KaTeX في الاختبار عند ${width}`);

        assert.deepEqual(problems, [], `مشكلات اتجاه/عرض المعادلات عند ${width}`);
        assert.deepEqual(pageErrors, [], `أخطاء الصفحة عند ${width}`);
      } finally {
        await browser.close();
      }
    }
  } finally {
    await close();
  }
});

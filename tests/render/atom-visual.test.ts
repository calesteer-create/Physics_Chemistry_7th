/**
 * فحص بصري حقيقي لدرس «الذرّة» في Chromium:
 *  - الرسوم الثماني تُصيَّر بنسختين (واسعة/هاتف) بلا أخطاء KaTeX.
 *  - لا تداخل بين التسميات ولا قصّ خارج اللوحة ولا تمرير أفقي على 1440/390/320.
 *  - المختبران التفاعليان يعملان فعلياً (توقّع → تقطيع → إعادة ضبط،
 *    وبناء ذرّة متعادلة مع اشتقاق الإلكترونات تلقائياً).
 *  - أنشطة الكتاب والتمارين الثمانية والدفتر المعتمد تُحمَّل فعلياً.
 *  - تُحفظ لقطات حقيقية داخل مساحة العمل.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h, type ReactElement } from "react";
import "./css-stub";
import {
  AtomCuttingFigure,
  AtomModelFigure,
  AtomThreeElementsFigure,
  AtomSymbolNotationFigure,
  AtomScaleFigure,
  AtomMassFigure,
  AtomModelActivityFigure,
  AtomConceptMapFigure,
} from "@/components/figures/atom-figures";

const require = createRequire(import.meta.url);
const ROOT = join(dirname(new URL(import.meta.url).pathname), "../..");
const AL_LIB = "/tmp/al2023/lib";
const SHOTS = join(ROOT, "docs/review/atom/screenshots");

const FIGURES: Array<[string, () => ReactElement]> = [
  ["cutting", AtomCuttingFigure],
  ["model", AtomModelFigure],
  ["three-elements", AtomThreeElementsFigure],
  ["symbol-notation", AtomSymbolNotationFigure],
  ["scale", AtomScaleFigure],
  ["mass", AtomMassFigure],
  ["model-activity", AtomModelActivityFigure],
  ["concept-map", AtomConceptMapFigure],
];

function ensureBrowserLibs() {
  if (!existsSync(join(AL_LIB, "libnss3.so"))) {
    const tarBr = join(ROOT, "node_modules/@sparticuz/chromium/bin/al2023.tar.br");
    const tar = join(tmpdir(), "al2023-atom.tar");
    execFileSync("bash", [
      "-c",
      `node -e 'const{createBrotliDecompress}=require("node:zlib"),fs=require("fs");fs.createReadStream(process.argv[1]).pipe(createBrotliDecompress()).pipe(fs.createWriteStream(process.argv[2])).on("finish",()=>process.exit(0))' "${tarBr}" "${tar}"`,
    ], { stdio: "inherit" });
    mkdirSync("/tmp/al2023", { recursive: true });
    execFileSync("tar", ["-xf", tar, "-C", "/tmp/al2023"]);
  }
}

const entry = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import {
  AtomCuttingFigure, AtomModelFigure, AtomThreeElementsFigure, AtomSymbolNotationFigure,
  AtomScaleFigure, AtomMassFigure, AtomModelActivityFigure, AtomConceptMapFigure,
} from "@/components/figures/atom-figures";
import { AtomLabs } from "@/components/lab/AtomLabs";
import { AtomNotebook } from "@/components/lesson/AtomNotebook";
import { AtomBookQuestions, AtomExtraExercises } from "@/components/lesson/AtomExercises";
const figures = [
  AtomCuttingFigure, AtomModelFigure, AtomThreeElementsFigure, AtomSymbolNotationFigure,
  AtomScaleFigure, AtomMassFigure, AtomModelActivityFigure, AtomConceptMapFigure,
];
createRoot(document.getElementById("root")!).render(h("div", { dir: "rtl", lang: "ar", className: "demo" },
  h("h1", null, "الذرّة — فحص بصري"),
  h("div", { "data-figure-check": "true" }, figures.map((F, i) => h("section", { key: i, "data-figure": i + 1 }, h(F)))),
  h("section", { "data-labs": "true" }, h(AtomLabs)),
  h("section", { "data-book": "true" }, h(AtomBookQuestions)),
  h("section", { "data-extra": "true" }, h(AtomExtraExercises)),
  h("section", { "data-notebook": "true" }, h(AtomNotebook)),
));
`;

const cssProxy = {
  name: "css-module-proxy",
  setup(build: import("esbuild").PluginBuild) {
    build.onResolve({ filter: /\.css$/ }, (args) => ({ path: args.path, namespace: "css-proxy" }));
    build.onLoad({ filter: /.*/, namespace: "css-proxy" }, () => ({
      contents: "export default new Proxy({}, { get: (_, p) => String(p) });",
      loader: "js",
    }));
  },
};

/**
 * يُسلسَل إلى Chromium: يفحص كل تسمية مختلطة مرئية (`RichLabel`):
 *  - فقرتها RTL فعلًا (computed direction)، لا LTR موروثة من قاعدة اللوحة؛
 *  - أجزاؤها العليا (نص عربي، صيغة، وحدة علاقة) مرتّبة من اليمين إلى اليسار؛
 *  - محتواها محاذى لمرساتها (`data-rich-label`) ولا يفيض عن صندوقها.
 */
function richLabelReport(): { checked: number; problems: string[] } {
  const problems: string[] = [];
  let checked = 0;
  const TOL = 1.5;
  for (const fo of document.querySelectorAll("foreignObject[data-rich-label]")) {
    let hidden = fo.getClientRects().length === 0;
    for (let e: Element | null = fo; e && !hidden; e = e.parentElement) hidden = getComputedStyle(e).display === "none";
    if (hidden) continue;
    checked += 1;
    const div = fo.firstElementChild as HTMLElement;
    const span = div.firstElementChild as HTMLElement;
    const label = (fo.textContent ?? "").replace(/\s+/g, " ").trim();
    if (getComputedStyle(div).direction !== "rtl") problems.push(`فقرة LTR لجملة عربية: ${label}`);
    const items: Array<{ text: string; r: DOMRect }> = [];
    for (const node of span.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? "";
        // نص فيه رمز لاتيني أو عدد قد ينقسم إلى أكثر من مقطع؛ لا يُقارن.
        if (!text.trim() || /[A-Za-z0-9]/.test(text)) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        items.push({ text: text.trim(), r: range.getBoundingClientRect() });
      } else if (node instanceof Element) {
        items.push({ text: (node.textContent ?? "").replace(/\s+/g, " ").trim(), r: node.getBoundingClientRect() });
      }
    }
    for (let k = 1; k < items.length; k++) {
      const a = items[k - 1].r;
      const b = items[k].r;
      const sameLine = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
      if (sameLine && b.right > a.left + TOL) problems.push(`ترتيب الجملة مقلوب «${items[k - 1].text}» ثم «${items[k].text}»: ${label}`);
    }
    const box = fo.getBoundingClientRect();
    const content = span.getBoundingClientRect();
    const anchor = fo.getAttribute("data-rich-label");
    const misaligned =
      anchor === "end" ? Math.abs(content.right - box.right) > TOL
        : anchor === "start" ? Math.abs(content.left - box.left) > TOL
          : Math.abs((content.left + content.right) / 2 - (box.left + box.right) / 2) > TOL;
    if (misaligned) problems.push(`محاذاة لا تطابق المرساة ${anchor}: ${label}`);
    if (content.left < box.left - 1 || content.right > box.right + 1) problems.push(`تفيض عن صندوقها: ${label}`);
  }
  return { checked, problems };
}

test("الرسوم الثماني تُصيَّر بنسختين وبلا أخطاء KaTeX", () => {
  for (const [name, Fig] of FIGURES) {
    const html = renderToStaticMarkup(h(Fig));
    assert.equal((html.match(/<svg/g) ?? []).length, 2, `${name}: يجب أن تحمل نسختين`);
    assert.ok(!html.includes("katex-error"), `${name}: خطأ KaTeX`);
    assert.ok(html.includes("aria-label"), `${name}: بلا وصف وصول`);
    assert.ok(!html.includes("$"), `${name}: صيغة TeX خام ظاهرة كنص`);
  }
});

test("رسم كتلة الذرّة: الرقم 1860 مرة واحدة في كل نسخة، والهاتفية دون تغيير", () => {
  // اللوحة العريضة ثمّ الهاتفية، بترتيب `Dual` (wide أولًا).
  const [wide, narrow] = renderToStaticMarkup(h(AtomMassFigure)).split("<svg").slice(1, 3);
  // النصّ المرئي فقط: تُستثنى عناصر الوصف لسهولة الوصول (`title`/`desc`) لأنّ
  // وصف اللوحة يذكر المقارنة نفسها ولا يُرى داخل الرسم.
  const visible = (markup: string) => markup.replace(/<(title|desc)>[\s\S]*?<\/\1>/g, "");
  const count1860 = (markup: string) => visible(markup).split("1860").length - 1;
  // النسخة العريضة: الرقم في التسمية الواحدة المرافقة للإلكترون فقط،
  // ولا لفظ TeX منفصل يعيده بجانبها.
  assert.equal(count1860(wide), 1, "الرقم 1860 مكرّر أو مفقود في النسخة العريضة");
  assert.ok(wide.includes("أصغر بحدود 1860 مرة من كتلة البروتون والنيوترون"), "تفسير الكتلة مفقود");
  assert.ok(!wide.includes("كتلة كبيرة نسبياً</span>1860"), "بقي رقم منفصل بجانب التسمية");
  // النسخة الهاتفية: تسمية واحدة أصلًا، لم تُمسّ.
  assert.equal(count1860(narrow), 1, "النسخة الهاتفية تغيّرت");
  assert.ok(narrow.includes("إلكترون — أصغر بحدود 1860 مرة"), "تسمية الهاتف تغيّرت");
  // المعلومة العلمية باقية في النسختين.
  for (const markup of [wide, narrow]) {
    assert.ok(markup.includes("تتمثّل كتلة الذرّة بكتلة النواة") || markup.includes("وتتمثّل كتلة الذرّة بكتلة النواة"),
      "استنتاج كتلة الذرّة مفقود");
  }
});

test("لا تداخل ولا قصّ ولا تمرير أفقي على 1440 و390 و320", { timeout: 480_000 }, async () => {
  ensureBrowserLibs();
  mkdirSync(SHOTS, { recursive: true });
  const outDir = join(tmpdir(), "atom-visual-test");
  mkdirSync(outDir, { recursive: true });
  const { build } = require("esbuild") as typeof import("esbuild");
  await build({
    stdin: { contents: entry, resolveDir: ROOT, sourcefile: "atom-visual-entry.tsx", loader: "tsx" },
    bundle: true, outfile: join(outDir, "bundle.js"), format: "iife", platform: "browser", jsx: "automatic",
    alias: { "@": join(ROOT, "src") }, nodePaths: [join(ROOT, "node_modules")],
    plugins: [cssProxy], define: { "process.env.NODE_ENV": '"development"' }, logLevel: "silent",
  });
  const katexCss = readFileSync(join(ROOT, "node_modules/katex/dist/katex.min.css"), "utf8");
  const shellCss = `
    :root { color-scheme: light; }
    body { margin: 0; background: #f6f8fb; color: #14202e; font-family: "IBM Plex Sans Arabic", system-ui, sans-serif; }
    .demo { max-width: 1120px; margin: 0 auto; padding: 22px 18px 80px; min-width: 0; }
    h1 { font-size: 26px; font-weight: 900; }
    section { min-width: 0; margin: 30px 0; }
    .card, .panel, .paper, .lab, .wrap, .question { min-width: 0; }
    .holder { width: 100%; min-width: 0; }
    .plate, .svg { display: block; width: 100%; height: auto; min-width: 0; margin-inline: auto; direction: ltr; }
    .onlyWide { display: block; }
    .onlyNarrow { display: none; }
    @media (max-width: 40rem) { .onlyWide { display: none; } .onlyNarrow { display: block; } }
    .mathScroll, .tex-inline, .tex-box { max-width: 100%; overflow-x: auto; overflow-y: hidden; direction: ltr; unicode-bidi: isolate; }
    .tableScroll { max-width: 100%; overflow-x: auto; }
    input, select, button { max-width: 100%; }
  `;
  const htmlPath = join(outDir, "index.html");
  // CSS اللوحات الحقيقي (أسماء الأصناف تمرّ عبر الوكيل كما هي): قاعدته
  // `.plate foreignObject > div { direction: ltr }` هي ما قلب جمل التسميات
  // المختلطة سابقًا، فيجب أن يُختبر العرض بها لا بنسخة مبسّطة عنها.
  const plateCss = readFileSync(join(ROOT, "src/components/figures/atom.module.css"), "utf8").replace(/:global\(([^)]+)\)/g, "$1");
  // خط الموقع الحقيقي (IBM Plex Sans Arabic) مضمَّنًا data: — لا خط احتياطي
  // أعرض أو أضيق — حتى تطابق قياسات التسميات والصناديق الموقعَ المنشور.
  const fontCss = readFileSync(join(ROOT, "src/app/fonts.css"), "utf8").replace(/url\("\.\/fonts\/([^"]+)"\)/g, (_m, file: string) =>
    `url("data:font/woff2;base64,${readFileSync(join(ROOT, "src/app/fonts", file)).toString("base64")}")`);
  writeFileSync(htmlPath, `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${fontCss}\n${katexCss}\n${shellCss}\n${plateCss}</style></head><body><div id="root"></div><script src="bundle.js"></script></body></html>`);

  const mod = require("@sparticuz/chromium") as { default?: { executablePath(): Promise<string>; args: string[] } } & { executablePath(): Promise<string>; args: string[] };
  const chromiumMod = mod.default ?? mod;
  const { chromium } = require("playwright-core") as typeof import("playwright-core");

  for (const width of [1440, 390, 320]) {
    const browser = await chromium.launch({
      executablePath: await chromiumMod.executablePath(), args: chromiumMod.args, headless: true,
      env: { ...process.env, LD_LIBRARY_PATH: AL_LIB },
    });
    try {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      // tsx يلفّ الدوال المسمّاة بـ __name؛ تعريفه يسمح بتسلسل دوال الفحص إلى الصفحة.
      await page.addInitScript({ content: "globalThis.__name = (fn) => fn;" });
      const pageErrors: string[] = [];
      page.on("pageerror", (e) => pageErrors.push(e.message));
      await page.goto(pathToFileURL(htmlPath).href);
      await page.locator('[data-figure-check] svg[role="img"]').first().waitFor({ state: "attached" });
      await page.locator('[data-approved-notebook="atom"]').waitFor({ state: "attached" });
      await page.evaluate(async () => { await document.fonts.ready; });

      const plates = await page.evaluate(() => {
        const root = document.querySelector("[data-figure-check]");
        if (!root) return [] as Array<{ label: string; overlaps: string[]; outside: string[] }>;
        const result: Array<{ label: string; overlaps: string[]; outside: string[] }> = [];
        for (const svg of root.querySelectorAll('svg[role="img"]')) {
          const el = svg as SVGElement;
          const holder = el.parentElement;
          if (!holder || getComputedStyle(holder).display === "none") continue;
          const r = el.getBoundingClientRect();
          if (r.width < 150) continue;
          const texts: Array<{ text: string; x: number; y: number; w: number; h: number }> = [];
          for (const node of el.querySelectorAll("foreignObject, text")) {
            const b = node.getBoundingClientRect();
            if (b.width > 0 && b.height > 0) texts.push({ text: (node.textContent ?? "").trim().slice(0, 60), x: b.x, y: b.y, w: b.width, h: b.height });
          }
          const overlaps: string[] = [];
          for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) {
            const ix = Math.min(texts[a].x + texts[a].w, texts[b].x + texts[b].w) - Math.max(texts[a].x, texts[b].x);
            const iy = Math.min(texts[a].y + texts[a].h, texts[b].y + texts[b].h) - Math.max(texts[a].y, texts[b].y);
            if (ix > 3 && iy > 3) overlaps.push(`${texts[a].text} ↔ ${texts[b].text}`);
          }
          const outside = texts.filter((t) => t.x < r.x - 2 || t.y < r.y - 2 || t.x + t.w > r.x + r.width + 2 || t.y + t.h > r.y + r.height + 2)
            .map((t) => t.text);
          result.push({ label: el.getAttribute("aria-label") ?? el.querySelector("title")?.textContent ?? "", overlaps, outside });
        }
        return result;
      });
      assert.equal(plates.length, 8, `عدد اللوحات المرئية ${plates.length} عند ${width}`);
      for (const plate of plates) {
        assert.deepEqual(plate.overlaps, [], `تداخل تسميات في ${plate.label} عند ${width}`);
        assert.deepEqual(plate.outside, [], `قصّ تسمية في ${plate.label} عند ${width}`);
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 1, `تمرير أفقي ${overflow}px عند ${width}`);
      assert.deepEqual(await page.locator(".katex-error").allTextContents(), []);
      assert.deepEqual(pageErrors, []);

      // المختبر الأول: توقّع ← تقطيع ↔ إعادة ضبط، ولوحة فكرة الذرّة.
      const cutting = page.locator('[data-atom-lab="cutting"]');
      await cutting.waitFor({ state: "attached" });
      const beforeCuts = await cutting.locator("text=عدد القطع").count();
      assert.ok(beforeCuts > 0, "لوحة التقطيع لا تعرض عدد القطع");
      await cutting.locator('[data-prediction-group="cutting"] button').nth(1).click();
      const cutButton = cutting.locator('[data-cut-button]');
      assert.ok(!(await cutButton.isDisabled()), "زرّ التقطيع معطّل بعد التوقّع");
      for (let i = 0; i < 3; i++) await cutButton.click();
      const pieces = await cutting.locator("[data-cut-pieces]").first().getAttribute("data-cut-pieces");
      assert.equal(pieces, "8", "عدد القطع لم يتضاعف بعد ثلاث قطع");
      await cutting.locator('[data-idea-toggle]').click();
      await cutting.locator('[data-reset-button]').click();
      // المختبر الثاني: ذرّة متعادلة، الإلكترونات مشتقّة تلقائياً.
      await page.locator('[role="tab"]').nth(1).click();
      const build = page.locator('[data-atom-lab="build"]');
      await build.waitFor({ state: "attached" });
      await build.locator('[data-prediction-group="build"] button').first().click();
      const z = await build.locator("[data-atom-z]").first().getAttribute("data-atom-z");
      const electrons = await build.locator("[data-atom-electrons]").first().getAttribute("data-atom-electrons");
      assert.equal(z, electrons, "عدد الإلكترونات لا يساوي عدد البروتونات");
      await build.locator("#atom-protons").fill("11");
      await build.locator("#atom-protons").dispatchEvent("change");
      const electrons2 = await build.locator("[data-atom-electrons]").first().getAttribute("data-atom-electrons");
      assert.equal(electrons2, "11", "الإلكترونات لا تُشتق تلقائياً");
      await build.locator("#atom-neutrons").fill("12");
      await build.locator("#atom-neutrons").dispatchEvent("change");
      const a = await build.locator("[data-atom-a]").first().getAttribute("data-atom-a");
      assert.equal(a, "23", "العدد الكلي لا يطابق 23 للصوديوم المتعادل");
      const electrons3 = await build.locator("[data-atom-electrons]").first().getAttribute("data-atom-electrons");
      assert.equal(electrons3, "11", "عدد الإلكترونات لا يبقى مساوياً لعدد البروتونات");

      // التسميات المختلطة (جملة عربية + صيغة) في الرسوم والمختبر: فقرة RTL،
      // وترتيب الجملة من اليمين، ومحاذاة بحسب المرساة، وبلا فيض عن صندوقها.
      const labels = await page.evaluate(richLabelReport);
      assert.ok(labels.checked >= 5, `تسميات مختلطة مرئية قليلة على غير المتوقع عند ${width}: ${labels.checked}`);
      assert.deepEqual(labels.problems, [], `تسميات مختلطة معطوبة عند ${width}`);

      // أنشطة الكتاب والتمارين الثمانية والدفتر المعتمد.
      assert.ok((await page.locator("[data-atom-book]").count()) === 1);
      assert.equal(await page.locator("[data-atom-extra]").getAttribute("data-extra-count"), "8");
      const notebook = page.locator('[data-approved-notebook="atom"]');
      assert.equal(
        await notebook.getAttribute("data-notebook-sha256"),
        "3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9",
      );
      assert.ok((await notebook.innerText()).includes("الدرس الأول: الذرّة"));
      // كل صيغ الدفتر صُيّرت KaTeX سليمة، ولا `$` خام في الدفتر.
      assert.deepEqual(await notebook.locator(".katex-error").allTextContents(), []);
      assert.ok(!(await notebook.innerText()).includes("$"), "صيغة TeX خام ظاهرة في الدفتر");

      if (width === 1440) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: join(SHOTS, "visual-1440.png") });
      } else if (width === 390) {
        await page.locator("[data-atom-extra]").scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(SHOTS, "visual-390.png") });
      } else {
        await notebook.scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(SHOTS, "visual-320.png") });
      }
      await page.close();
    } finally {
      await browser.close();
    }
  }
});

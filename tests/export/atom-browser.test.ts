/**
 * فحص متصفح حقيقي على التصدير الثابت المنشور لدرس «الذرّة».
 *
 * يُشغَّل بعد `npm run build` عبر `npm run test:export`: يبدأ خادماً ثابتاً
 * محلياً يخدم مجلد `out/` تحت `basePath`، ثم يزور صفحة الدرس وصفحة الاختبار
 * على 1440 و390 و320، ويتحقق من المراحل والدفتر المعتمد (نصّه وصيغه وبصمته)
 * والمختبرَين والتفاعل، ومن عدم كشف الإجابات قبل التسليم، ويحفظ لقطات فعلية
 * داخل `docs/review/atom/screenshots`.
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

const require = createRequire(import.meta.url);
const ROOT = join(dirname(new URL(import.meta.url).pathname), "../..");
const OUT = join(ROOT, "out");
const BASE = "/Physics_Chemistry_7th";
const SHOTS = join(ROOT, "docs/review/atom/screenshots");
const AL_LIB = "/tmp/al2023/lib";
const NOTEBOOK_SHA = "3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9";

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".ico": "image/x-icon",
};

function ensureBrowserLibs() {
  if (!existsSync(join(AL_LIB, "libnss3.so"))) {
    const tarBr = join(ROOT, "node_modules/@sparticuz/chromium/bin/al2023.tar.br");
    const tar = join(tmpdir(), "al2023-atom-export.tar");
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

test("صفحتا الدرس والاختبار تعملان في التصدير الثابت على 1440/390/320", { timeout: 480_000 }, async () => {
  assert.ok(existsSync(join(OUT, "index.html")), "مجلد out/ غير موجود — شغّل npm run build أولاً");
  ensureBrowserLibs();
  mkdirSync(SHOTS, { recursive: true });
  const { url, close } = await serveOut();
  const mod = require("@sparticuz/chromium") as { default?: { executablePath(): Promise<string>; args: string[] } } & { executablePath(): Promise<string>; args: string[] };
  const chromiumMod = mod.default ?? mod;
  const { chromium } = require("playwright-core") as typeof import("playwright-core");

  try {
    for (const width of [1440, 390, 320]) {
      const browser = await chromium.launch({
        executablePath: await chromiumMod.executablePath(), args: chromiumMod.args, headless: true,
      });
      try {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        const pageErrors: string[] = [];
        page.on("pageerror", (e) => pageErrors.push(e.message));

        await page.goto(`${url}/lessons/atom/`, { waitUntil: "networkidle" });
        await page.getByRole("heading", { name: "الذرّة" }).first().waitFor();

        const openStage = async (label: string) => {
          if (width === 1440) {
            await page.locator('nav[aria-label="مراحل الدرس"] button').filter({ hasText: label }).first().click();
          } else {
            const chips = page.locator("div.mt-4.flex.flex-wrap.gap-2 button");
            const index = ["التهيئة والاستكشاف", "اكتشف المفهوم", "الشرح التفصيلي", "المختبر التفاعلي",
              "افهم وتحقق", "طبّق ما تعلمته", "اختبر نفسك", "مراجعة الدرس", "دفتر الطالب"].indexOf(label);
            await chips.nth(index).click();
          }
          await page.waitForTimeout(220);
        };

        // ١) المختبر التفاعلي: التقطيع ثم بناء الذرّة المتعادلة.
        await openStage("المختبر التفاعلي");
        const cutting = page.locator('[data-atom-lab="cutting"]');
        await cutting.waitFor();
        // الخيار الصحيح الوحيد هو «فكرة الذرّة»؛ والخيار الذي يقول إن السكين
        // تصل إلى الذرّات موسوم خطأً، ولا يُعرض كتوقّع مقبول.
        const cutChoices = cutting.locator("[data-cut-choice]");
        assert.equal(await cutChoices.count(), 3, "خيارات التقطيع ليست ثلاثة");
        const correctIds = await cutting.locator('[data-cut-correct="true"]').evaluateAll(
          (nodes) => nodes.map((node) => node.getAttribute("data-cut-choice")),
        );
        assert.deepEqual(correctIds, ["idea"], "الإجابة الصحيحة للتقطيع ليست خيار «فكرة الذرّة»");
        const reachLabel = await cutting
          .locator('[data-cut-choice="reaches"]')
          .innerText();
        assert.ok(
          reachLabel.includes("تصل إلى الذرّات"),
          "خيار الخطأ الصريح لم يبقَ ظاهراً للتشخيص",
        );
        // اختيار الخيار الخطأ يعطي تغذية راجعة تحذيرية تنفي وصول السكين إلى الذرّات.
        await cutting.locator('[data-cut-choice="reaches"]').click();
        const wrongFeedback = await cutting.locator("[data-cut-feedback]").innerText();
        assert.equal(
          await cutting.locator("[data-cut-feedback]").getAttribute("data-cut-feedback"),
          "wrong",
          "الخيار المضلّل لا يُصنَّف خطأً",
        );
        assert.ok(
          wrongFeedback.includes("السكين لا تصل إلى الذرّات") ||
            wrongFeedback.includes("لا تصل إلى الذرّات"),
          "تغذية الخيار الخطأ لا تنفي وصول السكين إلى الذرّات",
        );
        for (let i = 0; i < 3; i++) await cutting.locator("[data-cut-button]").click();
        assert.equal(
          await cutting.locator("[data-cut-pieces]").first().getAttribute("data-cut-pieces"),
          "8",
          "مختبر التقطيع لا يضاعف القطع فعلياً",
        );
        await cutting.locator("[data-idea-toggle]").click();
        await cutting.locator("[data-reset-button]").click();
        assert.equal(
          await cutting.locator("[data-cut-pieces]").first().getAttribute("data-cut-pieces"),
          "1",
          "إعادة الضبط لم تُعِد عدد القطع",
        );
        await page.locator('[role="tab"]').nth(1).click();
        const build = page.locator('[data-atom-lab="build"]');
        await build.waitFor();
        await build.locator('[data-prediction-group="build"] button').first().click();
        await build.locator("#atom-protons").fill("11");
        await build.locator("#atom-protons").dispatchEvent("change");
        await build.locator("#atom-neutrons").fill("12");
        await build.locator("#atom-neutrons").dispatchEvent("change");
        assert.equal(await build.locator("[data-atom-z]").first().getAttribute("data-atom-z"), "11");
        assert.equal(await build.locator("[data-atom-electrons]").first().getAttribute("data-atom-electrons"), "11",
          "الإلكترونات لا تُشتق تلقائياً من البروتونات");
        assert.equal(await build.locator("[data-atom-a]").first().getAttribute("data-atom-a"), "23");
        assert.equal(await build.locator("#atom-electrons").count(), 0, "عدد الإلكترونات قابل للاختيار (يجب ألا يكون)");

        // ٢) أنشطة الكتاب والتمارين الثمانية.
        await openStage("افهم وتحقق");
        await page.locator("[data-atom-book]").waitFor();
        await openStage("طبّق ما تعلمته");
        assert.equal(await page.locator("[data-atom-extra]").getAttribute("data-extra-count"), "8");

        // ٣) اختبر نفسك: رابط الاختبار المستقل موجود.
        await openStage("اختبر نفسك");
        const quizLink = page.getByRole("link", { name: /ابدأ الاختبار الإلكتروني/ });
        await quizLink.waitFor();
        assert.ok((await quizLink.getAttribute("href"))?.includes("quiz-atom-8"));

        // ٤) الدفتر المعتمد: نصّه الحرفي، بصمته، وصيغه عبر KaTeX.
        if (width === 1440) {
          await page.locator('nav[aria-label="مراحل الدرس"] button').last().click();
        } else {
          await page.getByRole("button", { name: "📒" }).click();
        }
        const notebook = page.locator('[data-approved-notebook="atom"]');
        await notebook.waitFor();
        assert.equal(await notebook.getAttribute("data-notebook-sha256"), NOTEBOOK_SHA);
        const notebookText = await notebook.innerText();
        for (const required of [
          "الدرس الأول: الذرّة",
          "أولاً: أهداف الدرس والكلمات المفتاحية",
          "ثانياً: تجربة الكتاب — تقطيع التفاحة (ص 123)",
          "سابعاً: العدد الكلي (A) وكتلة الذرّة (ص 127)",
          "ثامناً: التمثيل الرمزي للذرّة (ص 127–128)",
          "سادس عشر: ما تعلّمته (ص 128)",
          "وحده هو ما يحدّد هوية العنصر",
          "ثالث عشر: صواب وخطأ — الصفحة 130 (السؤال الثالث)",
        ]) {
          assert.ok(notebookText.includes(required), `الدفتر المنشور تنقصه فقرة معتمدة: ${required}`);
        }
        assert.ok(!notebookText.includes("$"), "صيغة TeX خام ظاهرة في الدفتر المنشور");
        assert.deepEqual(await notebook.locator(".katex-error").allTextContents(), []);
        assert.ok(await notebook.locator(".katex").count() >= 20, "الدفتر المنشور لا يحمل صيغاً مصيَّرة");
        // الدفتر المعتمد يحوي جدولين: ص 127 وص 129، مع وسوم وصول لكل خلية.
        assert.equal(await notebook.locator('[role="table"]').count(), 2, "جداول الدفتر المعتمدة مفقودة");
        assert.ok(await notebook.locator("[data-label]").count() >= 27, "خلايا الجدول بلا وسوم وصول");
        for (const forbidden of ["النظائر", "الأيونات", "شحنة صافية"]) {
          assert.ok(!notebookText.includes(forbidden), `مفهوم خارج النطاق في الدفتر: ${forbidden}`);
        }
        await notebook.scrollIntoViewIfNeeded();
        await page.screenshot({ path: join(SHOTS, `site-${width}-notebook.png`) });

        let overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 1, `تمرير أفقي في صفحة الدرس ${overflow}px عند ${width}`);
        assert.deepEqual(await page.locator(".katex-error").allTextContents(), []);

        // ٥) صفحة الاختبار المستقلة: لا كشف قبل التسليم، ثم تصحيح محلي حقيقي.
        await page.goto(`${url}/quizzes/quiz-atom-8/`, { waitUntil: "networkidle" });
        await page.getByRole("button", { name: "ابدأ الاختبار" }).waitFor();
        assert.equal(await page.locator('[data-answer-revealed="true"]').count(), 0, "كُشفت إجابة قبل بدء الاختبار");
        await page.getByRole("button", { name: "ابدأ الاختبار" }).click();
        assert.equal(await page.locator('[data-answer-revealed="true"]').count(), 0, "كُشفت إجابة قبل التسليم");
        assert.equal(await page.getByText("الإجابة الصحيحة").count(), 0, "ظهرت إجابة صحيحة قبل التسليم");
        assert.equal(await page.getByText("الترتيب الصحيح").count(), 0, "ظهر الترتيب الصحيح قبل التسليم");
        assert.equal(await page.locator('[data-ordering-correct="true"]').count(), 0, "كُشف نسق الترتيب قبل التسليم");

        const sections = page.locator('section[id^="atom-"]');
        assert.equal(await sections.count(), 10, "عدد أسئلة الاختبار ليس 10");
        for (let i = 0; i < 10; i++) {
          const section = sections.nth(i);
          const id = await section.getAttribute("id");
          if (id === "atom-10") continue;
          if (await section.locator("input").count()) await section.locator("input").fill("1");
          else await section.locator("button").first().click();
        }

        const q10 = page.locator("#atom-10");
        await q10.locator('[data-ordering-question="true"]').waitFor();
        assert.equal(await q10.locator("[data-ordering-item]").count(), 4, "بنود الترتيب ليست أربعة");
        const initialOrder = await q10.locator('[data-ordering-question="true"]').getAttribute("data-ordering-current");
        // الترتيب المعروض هو ترتيب البنود في المصفوفة (0,1,2,3)، والنسق
        // الصحيح مختلف: [1,0,3,2] — فلا يكشف العرض الأولي الحلّ.
        assert.equal(initialOrder, "0,1,2,3");
        assert.notEqual(initialOrder, "1,0,3,2", "الترتيب الابتدائي يكشف الحل");
        await q10.locator('li[data-ordering-item="1"] [data-ordering-move="up"]').click();
        const movedOrder = await q10.locator('[data-ordering-question="true"]').getAttribute("data-ordering-current");
        assert.notEqual(movedOrder, initialOrder, "أزرار الترتيب لم تغيّر النسق الفعلي");
        assert.equal(await page.locator('[data-ordering-correct="true"]').count(), 0, "كُشف الحل قبل التسليم");

        await page.getByRole("button", { name: "سلّم الاختبار" }).last().click();
        await page.locator('[data-answer-revealed="true"]').waitFor();
        assert.ok(await page.getByText("الإجابة الصحيحة").count() > 0, "لم تظهر التفسيرات بعد التسليم");
        assert.equal(await page.locator('[data-ordering-correct="true"]').count(), 1, "لم يُصحَّح الترتيب بعد التسليم");
        assert.equal(await page.locator('[data-ordering-list="correct"]').count(), 1);
        assert.equal(await page.locator('[data-ordering-list="mine"]').count(), 1);
        await page.getByRole("button", { name: "محاولة جديدة" }).click();
        assert.equal(await page.locator('[data-ordering-correct="true"]').count(), 0, "الحل ما زال ظاهرًا بعد إعادة المحاولة");

        overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 1, `تمرير أفقي في صفحة الاختبار ${overflow}px عند ${width}`);
        assert.deepEqual(await page.locator(".katex-error").allTextContents(), []);
        assert.deepEqual(pageErrors, []);
        await page.screenshot({ path: join(SHOTS, `site-${width}-quiz.png`) });
        await page.close();
      } finally {
        await browser.close();
      }
    }
  } finally {
    await close();
  }
});

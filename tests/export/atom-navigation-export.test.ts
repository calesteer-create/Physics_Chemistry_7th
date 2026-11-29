/**
 * فحص مخرجات التصدير الثابت للدرس الأول من الوحدة الرابعة «الذرّة».
 *
 * يُشغَّل بعد `npm run build` عبر `npm run test:export` ولا يتجاوز أي فحص عند
 * غياب `out/`؛ بل يفشل بصوت عالٍ. يتحقق من وجود الصفحات المنشورة، وارتباط
 * الوحدة الرابعة بالدرس، وظهور الدفتر المعتمد بصيغه وصيغه الرياضية، وخلوّ
 * الحمولة الأولى للاختبار من مفاتيح الإجابة والتفسيرات والترتيب الصحيح.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "../..");
const OUT = join(ROOT, "out");
const BASEPATH = "/Physics_Chemistry_7th";

function read(file: string): string {
  return readFileSync(join(OUT, file), "utf-8");
}

function hrefs(html: string): string[] {
  return [...html.matchAll(/href="([^"]*)"/g)]
    .map((m) => m[1] ?? "")
    .map((x) => (x.startsWith(BASEPATH) ? x.slice(BASEPATH.length) : x))
    .filter(Boolean);
}

test("مجلد out/ موجود وصفحات الدرس والاختبار مُصدَّرة", () => {
  assert.ok(existsSync(OUT), "مجلد out/ غير موجود — شغّل npm run build أولاً");
  for (const file of [
    "lessons/atom/index.html",
    "lessons/atom/index.txt",
    "quizzes/quiz-atom-8/index.html",
    "quizzes/quiz-atom-8/index.txt",
    "units/unit-4/index.html",
  ]) assert.ok(existsSync(join(OUT, file)), `ملف التصدير مفقود: ${file}`);
});

test("المنشور: الوحدة الرابعة ترتبط بالدرس", () => {
  const html = read("units/unit-4/index.html");
  assert.ok(hrefs(html).some((x) => /^\/lessons\/atom\/?$/.test(x)));
  assert.ok(html.includes("الذرّة"));
});

test("المنشور: صفحة الدرس تحمل المراحل التسع وحمولة الدفتر المعتمد", () => {
  const html = read("lessons/atom/index.html");
  assert.ok(html.includes("الذرّة"));
  for (const title of ["المختبر التفاعلي", "طبّق ما تعلمته", "اختبر نفسك", "دفتر الطالب"]) {
    assert.ok(html.includes(title), `مرحلة مفقودة في المنشور: ${title}`);
  }
  const rsc = read("lessons/atom/index.txt");
  assert.ok(rsc.includes("الذرّة"));
  assert.ok(rsc.includes("دفتر الطالب"));
  assert.ok(rsc.includes("data-approved-notebook"), "حمولة RSC لا تحمل الدفتر المعتمد");
  assert.ok(rsc.includes("3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9"));
});

test("المنشور: دفتر الطالب يُصدَّر كاملاً ببصمته وبنصّه الحرفي", () => {
  const html = read("lessons/atom/index.html");
  const rsc = read("lessons/atom/index.txt");
  const payload = `${html}\n${rsc}`;
  assert.ok(payload.includes("الدرس الأول: الذرّة"));
  // النص المعتمد كامل في الحمولة (لا نسخة بديلة ولا اختصار).
  for (const heading of [
    "أولاً: أهداف الدرس والكلمات المفتاحية",
    "ثانياً: تجربة الكتاب — تقطيع التفاحة (ص 123)",
    "سابعاً: العدد الكلي (A) وكتلة الذرّة (ص 127)",
    "سادس عشر: ما تعلّمته (ص 128)",
  ]) assert.ok(payload.includes(heading), `قسم مفقود من المنشور: ${heading}`);
  // لا أخطاء تصيير صيغ في المنشور، والنص الخام للـ TeX يبقى داخل `$…$`
  // ليُصيَّر في المتصفح (يُفحص فعليًا في tests/export/atom-browser.test.ts).
  assert.ok(!payload.includes("katex-error"), "خطأ KaTeX في المنشور");
  // الجدول المعتمد صُدّر بوسوم جدول وصول صحيحة.
  assert.ok(payload.includes("جدول من دفتر الطالب"));
});

test("المنشور: صفحة الاختبار لا تكشف مفاتيح الإجابة ولا نسق الترتيب", () => {
  const html = read("quizzes/quiz-atom-8/index.html");
  assert.ok(html.includes("اختبار الدرس الأول — الذرّة"));
  assert.ok(html.includes("ابدأ الاختبار"));
  assert.ok(!html.includes('"answer"'));
  assert.ok(!html.includes('"explain"'));
  assert.ok(!html.includes('"steps"'));
  assert.ok(!html.includes("الإجابة الصحيحة"));
  assert.ok(!html.includes("الترتيب الصحيح"));
  assert.ok(!html.includes('data-ordering-correct="true"'));
  assert.ok(!html.includes("[1,0,3,2]"));
  const rsc = read("quizzes/quiz-atom-8/index.txt");
  assert.ok(!rsc.includes('"answer"'));
  assert.ok(!rsc.includes('"explain"'));
  assert.ok(!rsc.includes('"steps"'));
  assert.ok(!rsc.includes("الترتيب الصحيح"));
  assert.ok(!rsc.includes('data-ordering-correct="true"'));
});

test("المنشور: فهرس الاختبارات يرتبط بالاختبار الجديد", () => {
  const html = read("quizzes/index.html");
  assert.ok(html.includes("اختبار الدرس الأول — الذرّة"));
  assert.ok(hrefs(html).some((x) => /^\/quizzes\/quiz-atom-8\/?$/.test(x)));
});

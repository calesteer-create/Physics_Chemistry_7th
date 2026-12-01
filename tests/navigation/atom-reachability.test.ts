/**
 * حارس تنقّل وظهور خاص بالدرس الأول من الوحدة الرابعة «الذرّة».
 *
 * يُصيِّر الصفحات من المصدر (لا من `out/`) فيعمل قبل البناء أيضاً، ويتحقق أن
 * الدرس ليس يتيماً: الوحدة الرابعة → الدرس → اختباره → دفتر الطالب، مع بقاء
 * دروس الوحدة الأخرى «قيد الإعداد» ومراجعة الوحدة الأولى في مكانها.
 * لا تعديل على اختبارات التنقّل القديمة.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import "../render/css-stub";
import UnitPage from "@/app/units/[slug]/page";
import UnitsPage from "@/app/units/page";
import LessonPage from "@/app/lessons/[slug]/page";
import QuizzesPage from "@/app/quizzes/page";
import { AtomNotebook } from "@/components/lesson/AtomNotebook";
import { getLesson, listPublishedLessons, units } from "@/content/registry";

const BASEPATH = "/Physics_Chemistry_7th";

function hrefs(html: string): string[] {
  return [...html.matchAll(/href="([^"]*)"/g)]
    .map((m) => m[1] ?? "")
    .map((x) => (x.startsWith(BASEPATH) ? x.slice(BASEPATH.length) : x))
    .filter(Boolean);
}

async function renderUnit(slug: string): Promise<string> {
  const el = await (UnitPage as unknown as (props: { params: Promise<{ slug: string }> }) => Promise<React.ReactElement>)({
    params: Promise.resolve({ slug }),
  });
  return renderToStaticMarkup(el);
}

async function renderLesson(slug: string): Promise<string> {
  const el = await (LessonPage as unknown as (props: { params: Promise<{ slug: string }> }) => Promise<React.ReactElement>)({
    params: Promise.resolve({ slug }),
  });
  return renderToStaticMarkup(el);
}

test("الدرس منشور في الوحدة الرابعة وبقية دروسها مقفلة", () => {
  const lesson = getLesson("atom");
  assert.ok(lesson);
  assert.equal(lesson.status, "published");
  assert.equal(lesson.unitSlug, "unit-4");
  assert.equal(lesson.quizId, "quiz-atom-8");
  assert.ok(listPublishedLessons().some((item) => item.slug === "atom"));
  const unit4 = units.find((unit) => unit.slug === "unit-4");
  assert.equal(unit4?.status, "active");
  assert.equal(unit4?.lessons.find((item) => item.slug === "atom")?.status, "published");
  // «الأمواج الصوتية» نُشر في مهمّة لاحقة (خط أساس مستقل في notebook-invariance)؛
  // يبقى هنا التحقق من بقاء درس المشروع «قيد الإعداد» فقط.
  for (const slug of ["thermal-container-project"]) {
    assert.equal(unit4?.lessons.find((item) => item.slug === slug)?.status, "pending", slug);
    assert.equal(getLesson(slug), undefined, slug);
  }
});

test("صفحة الوحدات وصفحة الوحدة الرابعة تقودان إلى درس الذرّة", async () => {
  const unitsHtml = renderToStaticMarkup(h(UnitsPage));
  assert.ok(hrefs(unitsHtml).some((x) => /^\/units\/unit-4\/?$/.test(x)), "بطاقة الوحدة الرابعة مفقودة");
  const html = await renderUnit("unit-4");
  assert.ok(hrefs(html).some((x) => /^\/lessons\/atom\/?$/.test(x)), "الوحدة الرابعة لا ترتبط بدرس الذرّة");
  assert.ok(html.includes("الذرّة"));
  // دروس الوحدة الرابعة الأخرى لا تُفتح من الوحدة.
  assert.ok(!hrefs(html).some((x) => /^\/lessons\/thermal-container-project\/?$/.test(x)));
  // لا يتسرّب درس «الضغط في السوائل» إلى الوحدة الرابعة.
  assert.ok(!html.includes("الضغط في السوائل"));
});

test("صفحة الدرس تعرض المراحل التسع والدفتر المعتمد ورابط الاختبار", async () => {
  const html = await renderLesson("atom");
  assert.ok(html.includes("الذرّة"));
  for (const title of [
    "التهيئة والاستكشاف", "اكتشف المفهوم", "الشرح التفصيلي", "المختبر التفاعلي",
    "افهم وتحقق", "طبّق ما تعلمته", "اختبر نفسك", "مراجعة الدرس", "دفتر الطالب",
  ]) assert.ok(html.includes(title), `مرحلة مفقودة: ${title}`);
  const notebookHtml = renderToStaticMarkup(h(AtomNotebook));
  assert.ok(notebookHtml.includes('data-approved-notebook="atom"'));
  assert.ok(notebookHtml.includes("الدرس الأول: الذرّة"));
  assert.ok(notebookHtml.includes("3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9"));
  assert.equal(getLesson("atom")?.quizId, "quiz-atom-8");
});

test("صفحة الاختبارات تعرض الاختبار الجديد ولا تكشف مفاتيح الإجابة", () => {
  const html = renderToStaticMarkup(h(QuizzesPage));
  assert.ok(html.includes("اختبار الدرس الأول — الذرّة"));
  assert.ok(hrefs(html).some((x) => /^\/quizzes\/quiz-atom-8\/?$/.test(x)));
  assert.ok(!html.includes('"answer"'));
  assert.ok(!html.includes('"explain"'));
});

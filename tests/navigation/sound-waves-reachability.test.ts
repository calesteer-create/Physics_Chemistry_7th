/**
 * حارس تنقّل وظهور خاص بالدرس الثالث من الوحدة الرابعة «الأمواج الصوتية».
 *
 * يُصيِّر الصفحات من المصدر (لا من `out/`) ويتحقق أن الدرس ليس يتيماً:
 * الوحدة الرابعة → الدرس → مراحله التسع → مختبره التفاعلي → دفتره المعتمد →
 * اختباره المستقل، مع روابط الذهاب والعودة إلى الدرس السابق والوحدة.
 * ملف جديد بالكامل؛ لم تُعدَّل اختبارات تنقّل الدروس السابقة.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import "../render/css-stub";
import UnitPage from "@/app/units/[slug]/page";
import LessonPage from "@/app/lessons/[slug]/page";
import QuizzesPage from "@/app/quizzes/page";
import * as QuizPageModule from "@/app/quizzes/quiz-sound-waves-10/page";
import { SoundNotebook } from "@/components/lesson/SoundNotebook";
import { getLesson, listPublishedLessons, units } from "@/content/registry";
import { soundQuizPublic } from "@/content/sound-waves-quiz";
import { soundAnswerKey } from "@/content/sound-waves-answers";

const BASEPATH = "/Physics_Chemistry_7th";

/** صفحة الاختبار تُصدَّر كوحدة فيها `metadata`؛ نستخرج المكوّن الافتراضي بأمان. */
const quizPageModule = QuizPageModule as unknown as { default: unknown };
const QuizPage = (
  typeof quizPageModule.default === "function"
    ? quizPageModule.default
    : (quizPageModule.default as { default: unknown }).default
) as () => React.ReactElement;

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

test("الدرس منشور في الوحدة الرابعة ويُفتح من صفحة الوحدة", async () => {
  const lesson = getLesson("sound-waves");
  assert.ok(lesson, "الدرس غير موجود في السجل");
  assert.equal(lesson.status, "published");
  assert.equal(lesson.unitSlug, "unit-4");
  assert.equal(lesson.quizId, "quiz-sound-waves-10");
  assert.ok(listPublishedLessons().some((item) => item.slug === "sound-waves"));
  const unit4 = units.find((unit) => unit.slug === "unit-4");
  assert.equal(unit4?.lessons.find((item) => item.slug === "sound-waves")?.status, "published");
  assert.equal(unit4?.lessons.find((item) => item.slug === "thermal-container-project")?.status, "pending");

  const html = await renderUnit("unit-4");
  assert.ok(hrefs(html).some((x) => /^\/lessons\/sound-waves\/?$/.test(x)), "الوحدة الرابعة لا ترتبط بدرس الأمواج الصوتية");
  assert.ok(html.includes("الأمواج الصوتية"));
});

test("صفحة الدرس تعرض المراحل التسع والدفتر المعتمد والمختبر", async () => {
  const html = await renderLesson("sound-waves");
  assert.ok(html.includes("الأمواج الصوتية"));
  for (const title of [
    "التهيئة والاستكشاف", "اكتشف المفهوم", "الشرح التفصيلي", "المختبر التفاعلي",
    "افهم وتحقق", "طبّق ما تعلمته", "اختبر نفسك", "مراجعة الدرس", "دفتر الطالب",
  ]) assert.ok(html.includes(title), `مرحلة مفقودة: ${title}`);

  const notebookHtml = renderToStaticMarkup(h(SoundNotebook));
  assert.ok(notebookHtml.includes('data-approved-notebook="sound-waves"'));
  assert.ok(notebookHtml.includes('data-notebook-sha256="065e5f93d357b12f43a667f6cfd1ae5333fb2cf165fb55129e3af3a8762aa8c4"'));
  assert.ok(notebookHtml.includes("سادس عشر: ما تعلّمته"));
  assert.ok(!notebookHtml.includes("$"), "تسرّبت صيغة رياضية خام إلى النص المعروض");

  // روابط الوحدة والدرس السابق موجودة داخل صفحة الدرس.
  assert.ok(hrefs(html).some((x) => /^\/units\/unit-4\/?$/.test(x)), "رابط العودة إلى الوحدة مفقود");
  assert.ok(hrefs(html).some((x) => /^\/lessons\/elements-and-compounds\/?$/.test(x)), "رابط الدرس السابق مفقود");
});

test("الدرس السابق يعرض رابط الانتقال إلى الأمواج الصوتية", async () => {
  const html = await renderLesson("elements-and-compounds");
  assert.ok(hrefs(html).some((x) => /^\/lessons\/sound-waves\/?$/.test(x)), "لا رابط من الدرس السابق إلى الأمواج الصوتية");
});

test("الاختبار مستقل وعشرة أسئلة بثلاثة مستويات ولا يكشف مفتاحاً قبل التسليم", () => {
  const pageHtml = renderToStaticMarkup(h(QuizPage));
  assert.ok(pageHtml.includes('data-quiz-count="10"'));
  assert.ok(pageHtml.includes('data-submitted="false"'));
  assert.ok(pageHtml.includes('data-answer-revealed="false"'));
  assert.equal(soundQuizPublic.questions.length, 10);
  assert.equal(Object.keys(soundAnswerKey).length, 10);
  const levels = new Map<string, number>();
  for (const q of soundQuizPublic.questions) levels.set(q.level, (levels.get(q.level) ?? 0) + 1);
  assert.equal(levels.get("أساسي"), 3);
  assert.equal(levels.get("متوسط"), 4);
  assert.equal(levels.get("متقدم"), 3);
  // لا يتسرّب أي تفسير أو مفتاح إلى الصفحة المُصيَّرة قبل التسليم.
  for (const key of Object.values(soundAnswerKey)) {
    assert.ok(!pageHtml.includes(String(key.explain)), "تسرّب تفسير إلى الحمولة الأولى");
  }
  // الترتيب التفاعلي موجود وبعدد بنود مطابق للمفتاح.
  const ordering = soundQuizPublic.questions.find((q) => q.type === "ordering");
  assert.ok(ordering && ordering.type === "ordering");
  assert.equal(ordering.items.length, (soundAnswerKey[ordering.id].answer as number[]).length);
  // صفحة فهرس الاختبارات تربط الاختبار الجديد.
  const indexHtml = renderToStaticMarkup(h(QuizzesPage));
  assert.ok(hrefs(indexHtml).some((x) => /^\/quizzes\/quiz-sound-waves-10\/?$/.test(x)));
});

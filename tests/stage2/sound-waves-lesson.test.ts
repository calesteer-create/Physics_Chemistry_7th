/**
 * اختبار محتوى وبنية درس «الأمواج الصوتية» (الوحدة الرابعة — ص 141–152).
 *
 * يتحقق من:
 *  - تسجيل الدرس ونشره داخل الوحدة الرابعة ودون المساس ببقية الدروس.
 *  - المراحل الثماني في نموذج البيانات + المرحلة التاسعة (الدفتر) في الصفحة.
 *  - الأهداف الخمسة، والرسوم الأحد عشر، والمختبر التفاعلي.
 *  - حدود المحتوى: لا طول موجة ولا v = λ f ولا ديسيبل ولا رنين ولا تداخل،
 *    ولا أرقام سمع غير الواردة في الكتاب، والنتيجة التجريبية لسطح المنبع مقيَّدة.
 *  - الاختبار المستقل: عشرة أسئلة، 3/4/3، بلا تسريب مفتاح في الوحدة العامة.
 *  - نموذج الحساب `sound-model` مطابق لأرقام الكتاب المعتمدة.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../render/css-stub";
import { getLesson, listLessons, listPublishedLessons, units } from "../../src/content/registry";
import { soundWavesLesson } from "../../src/content/lessons/unit4/sound-waves";
import { soundQuizPublic, soundQuizMeta, SOUND_QUIZ_IDS, SOUND_QUIZ_LEVELS } from "../../src/content/sound-waves-quiz";
import { soundAnswerKey } from "../../src/content/sound-waves-answers";
import {
  BAND_LABEL, BOOK_CURVES, HEARING_MAX_HZ, HEARING_MIN_HZ, airEchoMinimumDistanceM,
  bandOf, boatDepth, cameraDistanceM, echoDistanceM, echoTimeS, readCurves, speedFromEcho,
} from "../../src/lib/sound-model";
import { SOUND_FIGURES } from "../../src/components/figures/sound-figures";

const ROOT = new URL("../../", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, ROOT), "utf8");

/** كل النصوص العربية/اللاتينية المصدَّرة من الدرس، للتفتيش الموحّد. */
function lessonPlainText(): string {
  const parts: string[] = [];
  const walk = (node: unknown): void => {
    if (node === null || node === undefined) return;
    if (typeof node === "string") { parts.push(node); return; }
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (typeof node === "object") {
      const record = node as Record<string, unknown>;
      if (typeof record.t === "string") parts.push(record.t);
      for (const value of Object.values(record)) walk(value);
    }
  };
  walk({
    title: soundWavesLesson.title,
    subtitle: soundWavesLesson.subtitle,
    objectives: soundWavesLesson.objectives,
    stages: soundWavesLesson.stages,
    // نصوص الدفتر مستثناة: هي النص المقفل، ويُفتَّش في اختباره المستقل.
    notebook: undefined,
  });
  return parts.join("\n");
}

const TEXT = lessonPlainText();

test("الدرس مسجّل ومنشور داخل الوحدة الرابعة وبقية الدروس لم تُمسّ", () => {
  const lesson = getLesson("sound-waves");
  assert.ok(lesson, "الدرس غير مسجّل");
  assert.equal(lesson.status, "published");
  assert.equal(lesson.unitSlug, "unit-4");
  assert.equal(lesson.quizId, "quiz-sound-waves-10");
  assert.equal(lesson.labWidget, "sound-lab");
  assert.equal(lesson.number, "الدرس الثالث");
  assert.ok(listPublishedLessons().some((item) => item.slug === "sound-waves"));
  // الدرسان السابقان في الوحدة نفسها باقيان منشورين.
  const unit4 = units.find((unit) => unit.slug === "unit-4");
  for (const slug of ["atom", "elements-and-compounds", "sound-waves"]) {
    assert.equal(unit4?.lessons.find((item) => item.slug === slug)?.status, "published", slug);
  }
  assert.equal(unit4?.lessons.find((item) => item.slug === "thermal-container-project")?.status, "pending");
});

test("الكائن التعليمي: ستة أهداف وثماني مراحل + دفتر", () => {
  assert.equal(soundWavesLesson.objectives.length, 6);
  assert.deepEqual(soundWavesLesson.stages.map((s) => s.id), ["warmup", "concept", "explain", "lab", "check", "apply", "quiz", "review"]);
  // كل سطر معتمد بند مستقلّ في خط الأساس (العنوان + سطور الأقسام).
  assert.ok(soundWavesLesson.notebook.length > 100, `عدد بنود الدفتر ${soundWavesLesson.notebook.length}`);
  const first = soundWavesLesson.notebook[0];
  assert.equal(first.kind, "h1");
  assert.equal((first as { text: string }).text, "الدرس الثالث: الأمواج الصوتية");
  assert.ok(soundWavesLesson.sources.some((s) => s.pages === "141–152"));
});

test("الرسوم الأحد عشر مستخدمة داخل الدرس والاختبار", () => {
  const keys = Object.keys(SOUND_FIGURES);
  assert.equal(keys.length, 11, `عدد الرسوم ${keys.length}`);
  const used = new Set<string>();
  const walk = (node: unknown): void => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    const record = node as Record<string, unknown>;
    if (record.type === "figure") {
      const figure = record.figure as { src?: string } | undefined;
      if (figure?.src) used.add(figure.src);
    }
    for (const value of Object.values(record)) walk(value);
  };
  walk(soundWavesLesson.stages);
  for (const key of keys) {
    assert.ok(used.has(key), `رسم مسجّل غير مستخدم في الدرس: ${key}`);
  }
  for (const q of soundQuizPublic.questions) {
    if ("figure" in q && q.figure) assert.ok(keys.includes(q.figure.src), `رسم اختبار غير مسجّل: ${q.figure.src}`);
  }
});

test("حدود المحتوى: خارج النطاق لا يدخل الدرس", () => {
  for (const forbidden of ["طول الموجة", "طول موجة", "ديسيبل", "الرنين", "الرنين الصوتي", "التداخل", "λ"]) {
    assert.ok(!TEXT.includes(forbidden), `مفهوم خارج نطاق الدرس: ${forbidden}`);
  }
  assert.ok(!/v\s*=\s*f|f\s*\^?\s*2/u.test(TEXT), "ظهرت علاقة تواتر خاطئة");
  // لا ترد قيمة سمعية غير واردة في الكتاب.
  for (const forbidden of ["18000", "22000", "15000 هرتز", "0 Hz"]) {
    assert.ok(!TEXT.includes(forbidden), `قيمة سمع غير واردة: ${forbidden}`);
  }
  // النتيجة التجريبية لسطح المنبع مقيَّدة بظروف التجربة.
  assert.ok(TEXT.includes("ولا تُعمَّم على كل المنابع الصوتية"), "قيد عدم التعميم مفقود");
  // التواتر مصطلح موحّد، ولفظ «التوتر» مبيَّن كاستعمال غير صحيح.
  assert.ok(TEXT.includes("استعمال اصطلاحي غير صحيح"), "بيان لفظ التوتر مفقود");
  // إثراء الفراغ معلَّم ولا يُحفظ.
  assert.ok(TEXT.includes("إثراء لا يُحفظ"), "تعليم إثراء الفراغ مفقود");
});

test("نموذج الحساب يطابق أرقام الكتاب المعتمدة", () => {
  assert.equal(HEARING_MIN_HZ, 20);
  assert.equal(HEARING_MAX_HZ, 20000);
  assert.equal(bandOf(15), "infra");
  assert.equal(bandOf(20), "audible");
  assert.equal(bandOf(20000), "audible");
  assert.equal(bandOf(25000), "ultra");
  assert.equal(BAND_LABEL.audible, "أمواج مسموعة لدى الإنسان");
  // عتبة 17 m من زمن تمييز 0.1 s في الهواء.
  assert.equal(airEchoMinimumDistanceM(), 17);
  // 340 × 0.1/2 = 17
  assert.ok(Math.abs(airEchoMinimumDistanceM() - 17) < 1e-9);
  // عمق البحر 630 m وسبق 8 m? لا: 1400 × 0.9/2 = 630.
  assert.deepEqual(boatDepth(0.9, 1400), { oneWayS: 0.45, depthM: 630 });
  assert.equal(echoDistanceM(340, 4), 680);
  assert.ok(Math.abs(echoTimeS(34, 340) - 0.2) < 1e-9);
  // آلة التصوير: 340 × 0.15/2 = 25.5
  assert.ok(Math.abs(cameraDistanceM(0.15) - 25.5) < 1e-9);
  // سرعة من صدى 1000 m في 6 s ≈ 333
  assert.ok(Math.abs(speedFromEcho(1000, 6) - 2000 / 6) < 1e-9);
  // المنحنيات: ب أكبر سعة، أ أعلى ارتفاع، ج أقل تواتر.
  const curves = readCurves(BOOK_CURVES);
  assert.equal(curves.largestAmplitude, "b");
  assert.equal(curves.largestPitch, "a");
  assert.equal(curves.lowestFrequency, "c");
  assert.deepEqual(Object.keys(BOOK_CURVES), ["a", "b", "c"]);
});

test("الاختبار المستقل: 10 أسئلة 3/4/3 ولا مفتاح في الوحدة العامة", () => {
  assert.equal(soundQuizMeta.id, "quiz-sound-waves-10");
  assert.equal(soundQuizMeta.lessonSlug, "sound-waves");
  assert.equal(soundQuizPublic.questions.length, 10);
  assert.deepEqual(SOUND_QUIZ_LEVELS, { أساسي: 3, متوسط: 4, متقدم: 3 });
  assert.equal(new Set(SOUND_QUIZ_IDS).size, 10);
  assert.equal(Object.keys(soundAnswerKey).length, 10);
  for (const id of SOUND_QUIZ_IDS) assert.ok(soundAnswerKey[id], `مفتاح مفقود: ${id}`);
  // وحدة الأسئلة لا تستورد المفاتيح ولا تحمل نص تفسير.
  const quizSource = read("src/content/sound-waves-quiz.ts");
  assert.ok(!/from\s+"@\/content\/sound-waves-answers"/u.test(quizSource), "وحدة الأسئلة تستورد المفاتيح");
  const answersSource = read("src/content/sound-waves-answers.ts");
  assert.ok(answersSource.includes('"use client"') === false, "وحدة المفاتيح لا تحمل توجيه عميل — تُستورد في مكوّن عميل فقط");
  for (const key of Object.values(soundAnswerKey)) {
    assert.ok(!quizSource.includes(JSON.stringify(key.explain).slice(1, -1)), "تسرّب تفسير إلى وحدة الأسئلة");
  }
  // أنواع متنوعة وترتيب تفاعلي واحد.
  const kinds = soundQuizPublic.questions.map((q) => q.type);
  assert.equal(kinds.filter((k) => k === "mcq").length, 5);
  assert.equal(kinds.filter((k) => k === "tf").length, 2);
  assert.equal(kinds.filter((k) => k === "fill").length, 2);
  assert.equal(kinds.filter((k) => k === "ordering").length, 1);
});

test("كل صيغة رياضية معروضة تمرّ عبر عزل KaTeX", () => {
  // نفحص مقاطع النص `t` وحدها (حقول `tex` و`rel` تُعرض داخل TeX أصلاً).
  const plain: string[] = [];
  const walk = (node: unknown): void => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    const record = node as Record<string, unknown>;
    if (typeof record.t === "string") plain.push(record.t);
    for (const [key, value] of Object.entries(record)) {
      if (key === "tex" || key === "rel" || key === "relationship") continue;
      walk(value);
    }
  };
  walk({ stages: soundWavesLesson.stages });
  const dollars = (TEXT.match(/\$/g) ?? []).length;
  assert.equal(dollars % 2, 0, "عدد علامات $ فردي: صيغة غير مغلقة");
  const withoutMath = plain.filter((segment) => segment.includes("\\dfrac") && !segment.includes("$"));
  assert.deepEqual(withoutMath, [], `صيغ LaTeX بلا عزل: ${withoutMath.slice(0, 2).join(" | ").slice(0, 120)}`);
});

/**
 * اختبار محتوى وبنية درس «الذرّة» (الوحدة الرابعة — ص 123–130).
 *
 * يتحقق من:
 *  - تسجيل الدرس ونشره داخل الوحدة الرابعة دون المساس ببقية الوحدات.
 *  - المراحل الثماني في نموذج البيانات + المرحلة التاسعة (الدفتر) في الصفحة.
 *  - أهداف الدرس الستة كما في ص 123.
 *  - الرسوم الثمانية المسجّلة والمستعملة داخل الدرس.
 *  - حدود المحتوى: لا نظائر، لا أيونات، لا قيم مترية غير الواردة في الكتاب،
 *    وتسمية «العدد الكلي (A)» موحّدة، وقاعدة هوية العنصر بصياغتها المثبّتة.
 *  - بيانات أنشطة الكتاب والتمارين الثمانية والاختبار المستقل.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../render/css-stub";
import { getLesson, listLessons, listPublishedLessons, units } from "../../src/content/registry";
import { atomLesson } from "../../src/content/lessons/unit4/atom";
import { atomQuizPublic, atomQuizMeta, ATOM_QUIZ_IDS, ATOM_QUIZ_LEVELS } from "../../src/content/atom-quiz";
import { atomAnswerKey, atomOrderingKey } from "../../src/content/atom-answers";
import { BOOK_ELEMENTS, TABLE_129, TABLE_127, massNumber, neutronCount } from "../../src/lib/atom-model";
import { ATOM_FIGURES } from "../../src/components/figures/atom-figures";

const ROOT = new URL("../../", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, ROOT), "utf8");

/** كل النصوص العربية/اللاتينية المصدَّرة من الدرس، للتفتيش الموحّد. */
function lessonPlainText(): string {
  const parts: string[] = [];
  const walk = (node: unknown): void => {
    if (node === null || node === undefined) return;
    if (typeof node === "string") {
      parts.push(node);
      return;
    }
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node === "object") {
      const record = node as Record<string, unknown>;
      // حقل `t` هو مقطع نصي داخل `Rich`، وبقية الحقول تُزار كائنات/مصفوفات.
      if (typeof record.t === "string") parts.push(record.t);
      for (const value of Object.values(record)) walk(value);
    }
  };
  walk({ title: atomLesson.title, subtitle: atomLesson.subtitle, objectives: atomLesson.objectives, stages: atomLesson.stages });
  return parts.join("\n");
}

const TEXT = lessonPlainText();

test("الدرس مسجّل ومنشور داخل الوحدة الرابعة وبقية الوحدات لم تُمسّ", () => {
  const lesson = getLesson("atom");
  assert.ok(lesson, "الدرس غير مسجّل");
  assert.equal(lesson.status, "published");
  assert.equal(lesson.unitSlug, "unit-4");
  assert.equal(lesson.quizId, "quiz-atom-8");
  assert.equal(lesson.labWidget, "atom-lab");
  assert.equal(lesson.number, "الدرس الأول");
  assert.ok(listPublishedLessons().some((item) => item.slug === "atom"));
  const unit4 = units.find((unit) => unit.slug === "unit-4");
  assert.equal(unit4?.status, "active");
  assert.equal(unit4?.lessons.find((item) => item.slug === "atom")?.status, "published");
  // الدرسان الثاني والثالث نُشرا لاحقاً؛ بقي درس المشروع قيد الإعداد.
  for (const slug of ["thermal-container-project"]) {
    assert.equal(unit4?.lessons.find((item) => item.slug === slug)?.status, "pending", slug);
    assert.equal(getLesson(slug), undefined, slug);
  }
  assert.equal(unit4?.lessons.find((item) => item.slug === "sound-waves")?.status, "published");
  // الوحدات 1–3 كما هي.
  assert.equal(units.find((unit) => unit.slug === "unit-1")?.lessons.length, 5);
  assert.equal(units.find((unit) => unit.slug === "unit-2")?.lessons.find((l) => l.slug === "pressure-in-liquids")?.status, "published");
  assert.equal(listLessons().filter((item) => item.status === "published").length, 11);
});

test("المراحل الثماني وأهداف الصفحة 123 والرسوم الثمانية", () => {
  assert.deepEqual(atomLesson.stages.map((stage) => stage.id), [
    "warmup", "concept", "explain", "lab", "check", "apply", "quiz", "review",
  ]);
  assert.deepEqual(atomLesson.objectives, [
    "أعرّف الذرّة.",
    "أتعرّف الإلكترونات.",
    "أتعرّف كتلة الذرّة.",
    "أصف أبعاد النواة والذرّة.",
    "أكتب التمثيل الرمزي للذرّة.",
    "أتعرّف العدد الذري والعدد الكلي والعلاقة بينهما.",
  ]);
  assert.deepEqual(atomLesson.sources, [
    { label: "كتاب الفيزياء والكيمياء — الصف السابع", pages: "123–130" },
  ]);

  const figureIds = Object.keys(ATOM_FIGURES);
  assert.equal(figureIds.length, 8, "عدد مجموعات الرسوم ثماني");
  assert.deepEqual(
    [...figureIds].sort(),
    [
      "atom-concept-map",
      "atom-cutting",
      "atom-mass",
      "atom-model",
      "atom-model-activity",
      "atom-scale",
      "atom-symbol-notation",
      "atom-three-elements",
    ].sort(),
  );
  const used = new Set<string>();
  for (const stage of atomLesson.stages) {
    for (const block of stage.blocks) {
      if (block.type === "figure") used.add(String(block.figure.src));
    }
  }
  for (const id of figureIds) assert.ok(used.has(id), `الرسم غير مستعمل داخل الدرس: ${id}`);
  // السجل الموحّد للرسوم يعرضها كلها.
  const registry = read("src/components/figures/index.tsx");
  assert.ok(registry.includes("ATOM_FIGURES"), "سجل الرسوم لا يدمج رسوم الذرّة");
});

test("حساب الدرس سليم على بيانات الكتاب", () => {
  assert.deepEqual(
    BOOK_ELEMENTS.map((element) => element.z),
    [1, 3, 6, 7, 11, 13, 16, 17, 19, 26],
  );
  assert.equal(massNumber(26, 30), 56, "الحديد: 26 + 30 = 56");
  assert.equal(neutronCount(56, 26), 30, "الحديد: 56 − 26 = 30");
  assert.equal(massNumber(11, 12), 23, "الصوديوم: 11 + 12 = 23");
  assert.equal(massNumber(6, 6), 12, "الكربون: 6 + 6 = 12");
  assert.equal(neutronCount(32, 16), 16, "الكبريت: 32 − 16 = 16");
  // جدول الصفحة 127 وجدول الصفحة 129 بالمعطيات نفسها.
  assert.equal(TABLE_127.length, 3);
  assert.equal(TABLE_129.length, 5);
  assert.deepEqual(TABLE_129.map((row) => row.symbol), ["Al", "N", "Cl", "S", "K"]);
  assert.equal(TABLE_129.find((row) => row.symbol === "Cl")?.neutrons, 20);
});

test("حدود المحتوى: لا نظائر ولا أيونات ولا قيم مترية مضافة", () => {
  for (const forbidden of ["نظير", "النظائر", "أيون", "الأيونات", "شحنة صافية", "الشحنة الصافية"]) {
    assert.ok(!TEXT.includes(forbidden), `مفهوم خارج النطاق داخل الدرس: ${forbidden}`);
  }
  for (const forbidden of ["10^{-10}", "10^{-14}", "نانومتر", "فيمتومتر", "بيكومتر", "وحدة كتلة ذرية", "u)"] ) {
    assert.ok(!TEXT.includes(forbidden), `قيمة/وحدة غير واردة في الكتاب: ${forbidden}`);
  }
  // القيم المسموحة فقط.
  assert.ok(TEXT.includes("\\dfrac{1}{100000}"), "نسبة الأبعاد من ص 124 مفقودة");
  assert.ok(TEXT.includes("1860"), "مقارنة كتلة الإلكترون مفقودة");
  assert.ok(TEXT.includes("رأس الدبوس") && TEXT.includes("الغرفة"), "تشبيه ص 124 مفقود");
});

test("قاعدة الهوية والتسمية الموحّدة مثبّتة في كل سطح", () => {
  assert.ok(
    TEXT.includes("العدد الذري وحده هو ما يحدّد هوية العنصر"),
    "قاعدة الهوية بصياغتها المثبّتة مفقودة من الدرس",
  );
  assert.ok(
    TEXT.includes("العدد الكلي A هو عدد البروتونات في النواة + عدد النيوترونات في النواة"),
    "تعريف العدد الكلي بصياغته المثبّتة مفقود",
  );
  assert.ok(
    TEXT.includes("العدد الكلي A فهو مجموع عدد البروتونات والنيوترونات") ||
      TEXT.includes("العدد الكلي $A$ مجموع عدد البروتونات والنيوترونات في النواة") ||
      TEXT.includes("العدد الكلي مجموع البروتونات والنيوترونات"),
    "جملة «العدد الكلي مجموع البروتونات والنيوترونات» مفقودة",
  );
  assert.ok(TEXT.includes("العدد الكتلي"), "بيان تسمية ص 123 مفقود من الشرح");
  assert.ok(TEXT.includes("توضيح من المنصة"), "توضيحات المنصة موسومة");
  // لا يجوز إسناد هوية العنصر إلى العدد الكلي: يُرفض فقط النمط الذي يجعل
  // «العدد الكلي» فاعل التحديد، ما لم تكن الجملة نافية أو واصفة لخطأ شائع.
  const sentences = TEXT.split(/[.؛\n]/u).map((part) => part.trim()).filter(Boolean);
  for (const sentence of sentences) {
    const at = sentence.indexOf("العدد الكلي");
    const verb = sentence.search(/يحدّد هوية العنصر|هو الذي يحدّد/u);
    if (at === -1 || verb === -1 || verb < at) continue;
    const negated = /(?:لا|ليس|فلا|دون أن|اعتبار|خطأ)/u.test(sentence);
    assert.ok(negated, `إسناد هوية العنصر إلى العدد الكلي: ${sentence}`);
  }
});

test("الاختبار المستقل quiz-atom-8 مكتمل ومتوازن", () => {
  assert.equal(atomQuizMeta.id, "quiz-atom-8");
  assert.equal(atomQuizMeta.lessonSlug, "atom");
  assert.equal(atomQuizPublic.questions.length, 10);
  assert.deepEqual(atomQuizPublic.questions.map((q) => q.id), ATOM_QUIZ_IDS);
  const byType = atomQuizPublic.questions.reduce<Record<string, number>>((acc, q) => {
    acc[q.type] = (acc[q.type] ?? 0) + 1;
    return acc;
  }, {});
  assert.equal(byType.mcq, 4);
  assert.equal(byType.tf, 2);
  assert.equal(byType.fill, 3);
  assert.equal(byType.ordering, 1);
  assert.deepEqual(ATOM_QUIZ_LEVELS, { "أساسي": 3, "متوسط": 4, "متقدم": 3 });
  // كل سؤال له مفتاح تصحيح، والترتيب له مفتاح مستقل.
  for (const id of ATOM_QUIZ_IDS) assert.ok(id in atomAnswerKey, `مفتاح مفقود: ${id}`);
  assert.deepEqual(atomOrderingKey, [1, 0, 3, 2]);
  assert.ok(!JSON.stringify(atomQuizPublic).includes("[1,0,3,2]"));
  // لا تسرّب للإجابات في المحتوى العام.
  const serialized = JSON.stringify(atomQuizPublic);
  assert.ok(!serialized.includes('"answer"'), "الحمولة العامة تحمل مفاتيح إجابة");
  assert.ok(!serialized.includes('"explain"'), "الحمولة العامة تحمل تفسيرات");
  // الاختبار خارج بنك الاختبارات القائم (البنك لا يُمسّ).
  assert.ok(!read("src/content/quiz-bank.ts").includes("quiz-atom-8"));
});

test("أنشطة الكتاب والتمارين الثمانية وصفحات التطبيق موجودة فعلياً", () => {
  const exercises = read("src/components/lesson/AtomExercises.tsx");
  for (const component of [
    "AtomSelfTest126",
    "AtomTable127Activity",
    "AtomTable129Question",
    "AtomFill130Question",
    "AtomTrueFalse130",
    "AtomBookQuestions",
    "AtomExtraExercises",
  ]) {
    assert.ok(exercises.includes(`export function ${component}`), `مكوّن مفقود: ${component}`);
  }
  assert.equal((exercises.match(/^\s{2}\{\n\s{4}id: "ex-\d"/gm) ?? []).length, 8, "عدد تمارين المنصة ثمانية");
  assert.ok(exercises.includes('data-extra-count="8"'));
  const quizPage = read("src/app/quizzes/quiz-atom-8/page.tsx");
  assert.ok(quizPage.includes("sanitizeAtomQuiz"));
  assert.ok(read("src/app/quizzes/page.tsx").includes('id:"quiz-atom-8"'));
  assert.ok(read("CONTENT_INDEX.md").includes("الذرّة (`atom`)"));
});

test("صفحة الدرس تربط مختبر الذرّة وأنشطة الكتاب والدفتر المعتمد", () => {
  const page = read("src/app/lessons/[slug]/page.tsx");
  assert.ok(page.includes('lesson.labWidget === "atom-lab"'), "مختبر الذرّة غير مربوط");
  assert.ok(page.includes("<AtomBookQuestions />"), "أنشطة الكتاب غير مربوطة");
  assert.ok(page.includes("<AtomExtraExercises />"), "تمارين المنصة غير مربوطة");
  assert.ok(page.includes("<AtomNotebook/>") || page.includes("<AtomNotebook />"), "دفتر الطالب المعتمد غير مربوط");
  const notebook = read("src/components/lesson/AtomNotebook.tsx");
  assert.ok(notebook.includes('data-approved-notebook="atom"'));
  assert.ok(notebook.includes("3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9"));
  assert.ok(notebook.includes("atomNotebookText.split"));
});

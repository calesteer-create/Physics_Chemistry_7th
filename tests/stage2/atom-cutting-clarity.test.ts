/**
 * حارس علمي: منع عودة الالتباس في تجربة تقطيع التفاحة.
 *
 * القاعدة المثبَّتة (موافقة المستخدم، وهي القاعدة العلمية الصحيحة):
 *   التقطيع الحقيقي يفصل قطعاً من المادة، ولا يصل إلى الذرّات ولا «يتوقّف عندها»؛
 *   وفكرة الذرّة مفهوم نصل إليه بالسؤال والتجربة الفكرية وتعريف الصفحة 124.
 *
 * الاختبار يفحص كل سطح يعرض السؤال أو خياراته أو تغذيته الراجعة:
 *  - مختبر التقطيع في `AtomLabs.tsx` (الخيارات، الإجابة الصحيحة، التغذية الراجعة).
 *  - سؤال التهيئة في محتوى الدرس `atom.ts`.
 *  - تصيير المختبر فعليًا (SSR) في `tests/render/atom-cutting-clarity.test.ts`،
 *    والتفاعل الحقيقي في `tests/export/atom-browser.test.ts`.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { atomLesson } from "../../src/content/lessons/unit4/atom";

const ROOT = new URL("../../", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, ROOT), "utf8");

const LAB = read("src/components/lab/AtomLabs.tsx");
const LESSON = read("src/content/lessons/unit4/atom.ts");

/** العبارات التي تُوهم بأن الأداة تصل إلى الذرّات أو تتوقّف عندها كإجابة صحيحة. */
const MISLEADING = [
  "يتوقّف التقطيع عند أصغر جزء من المادة، وهو الذرّة",
  "السكين تصل إلى الذرّات ويتوقّف التقطيع عندها",
];

test("خيارات مختبر التقطيع: الإجابة الصحيحة وحيدة وواضحة علمياً", () => {
  assert.ok(LAB.includes('const CUTTING_ANSWER_ID = "idea" as const;'), "معرّف الإجابة الصحيحة مفقود");
  assert.ok(
    !/CUTTING_ANSWER_ID = "reaches"/.test(LAB),
    "الخيار الذي يقول إن السكين تصل إلى الذرّات صار هو الإجابة الصحيحة",
  );
  // الصياغة المعتمدة للإجابة الصحيحة، بنصّها.
  assert.ok(
    LAB.includes("التقطيع الحقيقي يفصل قطعاً من المادة، أما فكرة الذرّة فهي مفهوم نصل إليه") &&
      LAB.includes("لا بالتقطيع الفعلي."),
    "صياغة الإجابة الصحيحة لا تنصّ على أن التقطيع الحقيقي لا يصل إلى الذرّات",
  );
  // التغذية الراجعة للخيار الصحيح لا تستعمل صيغة الالتباس.
  const feedbackBlock = LAB.slice(LAB.indexOf("const CUTTING_FEEDBACK"), LAB.indexOf("function WedgeShape"));
  assert.ok(feedbackBlock.includes("idea:"), "تغذية راجعة مفقودة للخيار الصحيح");
  assert.ok(
    feedbackBlock.includes("السكين لا تصل إلى الذرّات ولا تتوقّف عندها"),
    "التغذية الراجعة لا تنفي وصول السكين إلى الذرّات",
  );
});

test("لا توجد أي إجابة صحيحة تقول إن الأداة تصل إلى الذرّات", () => {
  for (const phrase of MISLEADING) {
    const labHits = LAB.split(phrase).length - 1;
    const lessonHits = LESSON.split(phrase).length - 1;
    // العبارة يجوز أن تظهر مرة واحدة كخيار خطأ صريح في كل سطح، لا أكثر.
    assert.ok(labHits <= 1, `تكرار صياغة مضلّلة في المختبر: ${phrase} (${labHits})`);
    assert.ok(lessonHits <= 1, `تكرار صياغة مضلّلة في الدرس: ${phrase} (${lessonHits})`);
  }
  // ولا تُقرن هذه الصياغة أبداً بالوسم «صحيح».
  for (const phrase of MISLEADING) {
    assert.ok(
      !new RegExp(`${phrase.slice(0, 25)}[^]{0,120}?data-cut-correct="true"`, "u").test(LAB),
      "الصياغة المضلّلة موسومة كإجابة صحيحة في المختبر",
    );
  }
});

test("سؤال التهيئة في الدرس يطلب أدقّ وصف ولا يجعل الوصول إلى الذرّات صواباً", () => {
  assert.ok(LESSON.includes("ما أدقّ وصف لما يحدث في هذا التقطيع؟"), "نصّ سؤال التهيئة لم يُصحَّح");
  const warmup = atomLesson.stages.find((stage) => stage.id === "warmup");
  assert.ok(warmup, "مرحلة التهيئة مفقودة");
  const check = warmup.blocks.find((block) => block.type === "check");
  assert.ok(check && check.type === "check", "سؤال التهيئة مفقود");
  const correctOption = check.options[check.correct]
    .map((segment) => ("t" in segment ? segment.t : ""))
    .join(" ");
  assert.ok(
    correctOption.includes("التقطيع الحقيقي يفصل قطعاً من المادة") &&
      correctOption.includes("لا بالتقطيع الفعلي"),
    "الإجابة الصحيحة في الدرس لا تنصّ على أن التقطيع الفعلي لا يصل إلى الذرّات",
  );
  for (const [index, option] of check.options.entries()) {
    if (index === check.correct) continue;
    assert.ok(option.length > 0);
  }
  assert.ok(
    check.explain.some((segment) => "t" in segment && segment.t.includes("لا بأن تتوقّف السكين عند الذرّة")),
    "تعليل سؤال التهيئة لا ينفي توقّف السكين عند الذرّة",
  );
});

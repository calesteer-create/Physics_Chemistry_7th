/**
 * اختبار منطق اختبار «الذرّة» المستقل (quiz-atom-8).
 *
 * يتحقق من:
 *  - بنية الأسئلة العشرة (٤ mcq + ٢ tf + ٣ fill + ١ ordering) ومستوياتها.
 *  - مفتاح الإجابات والتحقق من التسامح العددي، والترتيب الصحيح.
 *  - أن التصحيح محلي ولا يُبنى على بنك الاختبارات القائم، وأن الأسئلة العامة
 *    لا تحمل إجابات ولا تفسيرات.
 *  - مطابقة كل سؤال لمحتوى الدرس (ص 123–130 فقط، بلا نظائر ولا أيونات).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { atomAnswerKey, atomOrderingKey } from "../../src/content/atom-answers";
import { atomQuizMeta, atomQuizPublic, ATOM_QUIZ_IDS, sanitizeAtomQuiz } from "../../src/content/atom-quiz";

const ROOT = new URL("../../", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, ROOT), "utf8");

const questions = atomQuizPublic.questions;

function questionText(): string {
  const parts: string[] = [];
  const walk = (node: unknown): void => {
    if (typeof node === "string") return void parts.push(node);
    if (Array.isArray(node)) return void node.forEach(walk);
    if (node && typeof node === "object") {
      const record = node as Record<string, unknown>;
      if (typeof record.t === "string") parts.push(record.t);
      for (const value of Object.values(record)) walk(value);
    }
  };
  walk(questions.map((q) => ({ prompt: q.prompt, options: q.type === "mcq" ? q.options : [], items: q.type === "ordering" ? q.items : [] })));
  return parts.join("\n");
}

test("هوية الاختبار واستقلاله عن بنك الاختبارات", () => {
  assert.equal(atomQuizMeta.id, "quiz-atom-8");
  assert.equal(atomQuizMeta.lessonSlug, "atom");
  assert.equal(questions.length, 10);
  assert.ok(read("src/app/quizzes/quiz-atom-8/page.tsx").includes("quiz-atom-8") === false);
  assert.ok(!read("src/content/quiz-bank.ts").includes("atom-1"), "بنك الاختبارات القائم لا يُمسّ");
  assert.ok(read("src/app/quizzes/quiz-atom-8/page.tsx").includes("AtomQuizRunner"));
});

test("البنية: عشرة أسئلة بترتيب ثابت وأربعة أنواع", () => {
  assert.equal(questions.length, 10);
  assert.deepEqual(questions.map((q) => q.id), ATOM_QUIZ_IDS);
  assert.deepEqual(
    questions.map((q) => q.type),
    ["mcq", "tf", "mcq", "fill", "tf", "fill", "mcq", "fill", "mcq", "ordering"],
  );
  const levels = questions.reduce<Record<string, number>>((acc, q) => {
    acc[q.level] = (acc[q.level] ?? 0) + 1;
    return acc;
  }, {});
  assert.deepEqual(levels, { "أساسي": 3, "متوسط": 4, "متقدم": 3 });
  // كل سؤال له شرح تعليلي بعد التسليم في وحدة المفاتيح.
  for (const q of questions) {
    const key = atomAnswerKey[q.id];
    assert.ok(key?.explain, `شرح مفقود: ${q.id}`);
    // الكلمات العربية داخل وحدة علاقة (`rel`، مثل «عدد البروتونات + عدد النيوترونات»)
    // جزء من الشرح المكتوب، والصيغ الرمزية تبقى « · » كما كانت.
    const explainText = key.explain
      .map((segment) =>
        "t" in segment && typeof segment.t === "string"
          ? segment.t
          : "rel" in segment
            ? segment.rel.map((part) => ("t" in part ? part.t : " · ")).join("")
            : " · ",
      )
      .join(" ")
      .trim();
    assert.ok(explainText.length >= 40, `شرح غير وافٍ: ${q.id}`);
  }
});

test("المفاتيح صحيحة ومطابقة لحسابات الكتاب", () => {
  assert.equal(atomAnswerKey["atom-1"].answer, 1);
  assert.equal(atomAnswerKey["atom-2"].answer, false);
  assert.equal(atomAnswerKey["atom-3"].answer, 1);
  assert.equal(atomAnswerKey["atom-4"].answer, 14);
  assert.equal(atomAnswerKey["atom-5"].answer, false);
  assert.equal(atomAnswerKey["atom-6"].answer, 39);
  assert.equal(atomAnswerKey["atom-7"].answer, 0);
  assert.equal(atomAnswerKey["atom-8"].answer, 20);
  assert.equal(atomAnswerKey["atom-9"].answer, 0);
  assert.deepEqual(atomOrderingKey, [1, 0, 3, 2]);
  // فحص الحساب صراحةً: الأعداد الواردة في الأسئلة الرقمية.
  assert.equal(atomAnswerKey["atom-4"].answer, 20 - 6, "النيوترونات = A − Z");
  assert.equal(atomAnswerKey["atom-6"].answer, 19 + 20, "A = Z + N");
  for (const id of ATOM_QUIZ_IDS) assert.ok(id in atomAnswerKey, `مفتاح مفقود: ${id}`);
});

test("الحمولة العامة لا تحمل إجابة ولا تفسيراً", () => {
  const serialized = JSON.stringify(atomQuizPublic);
  assert.ok(!serialized.includes('"answer"'), "الحمولة العامة تحمل مفاتيح");
  assert.ok(!serialized.includes('"explain"'), "الحمولة العامة تحمل تفسيرات");
  assert.ok(!serialized.includes('"correct"'), "الحمولة العامة تحمل الفهرس الصحيح");
  const sanitized = JSON.stringify(sanitizeAtomQuiz());
  assert.ok(!sanitized.includes('"answer"'));
  assert.ok(!sanitized.includes('"explain"'));
  assert.ok(!sanitized.includes("atomOrderingKey"));
  // الترتيب الصحيح لا يظهر في نص السؤال (العناصر معروضة مبعثرة).
  const ordering = questions.find((q) => q.type === "ordering");
  assert.ok(ordering && ordering.type === "ordering");
  assert.deepEqual(atomOrderingKey, [1, 0, 3, 2]);
  assert.equal(ordering.items.length, 4);
  // الترتيب الابتدائي المعروض (0,1,2,3) لا يساوي النسق الصحيح: لا كشف للحل.
  assert.notDeepEqual(atomOrderingKey, ordering.items.map((_, i) => i));
});

test("حدود المحتوى داخل أسئلة الاختبار", () => {
  const text = questionText();
  for (const forbidden of ["نظير", "النظائر", "أيون", "الأيونات", "شحنة صافية", "10^{-10}", "نانومتر"]) {
    assert.ok(!text.includes(forbidden), `مفهوم/قيمة خارج النطاق في الاختبار: ${forbidden}`);
  }
  assert.ok(text.includes("العدد الذري"), "الاختبار يقيس المفهوم المحوري");
  assert.ok(text.includes("العدد الكلي") || text.includes("العدد الكلي A"));
});

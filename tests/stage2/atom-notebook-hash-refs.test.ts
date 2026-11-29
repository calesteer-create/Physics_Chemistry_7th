/**
 * حارس مراجع بصمة دفتر الذرّة.
 *
 * البصمة المعتمدة واحدة ومصدرها الوحيد محتوى الملف المعتمد:
 *   docs/review/atom/approved/notebook.txt
 *
 * هذا الاختبار يمنع:
 *  ١) عودة البصمة القديمة `f22be04f…6a0840` (التي تخصّ النسخة قبل استعادة
 *     علامة الاقتباس الختامية) إلى أي مرجع في المستودع، بما فيه `CONTENT_INDEX.md`.
 *  ٢) أي بصمة أخرى تُنسب إلى دفتر الذرّة في مرجع أو واجهة أو اختبار.
 *  ٣) انحراف وثائق المشروع (الفهرس، السجل) عن البصمة الفعلية للملف المعتمد.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { atomNotebookText } from "@/content/lessons/unit4/atom-notebook";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const sha = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

const APPROVED = "docs/review/atom/approved/notebook.txt";
const APPROVED_SHA = "3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9";
const STALE_SHA = "f22be04f288e50eae0447a63351145f5d90318cafc1bd3c9f8b2d277ad6a0840";
const STALE_SHORT = "f22be04f…6a0840";

/** كل ملف في المستودع يجوز أن يحمل بصمة دفتر الذرّة (مرجعًا أو عرضًا أو اختبارًا). */
const REFERENCING_FILES = [
  "CONTENT_INDEX.md",
  "PROJECT_CHANGELOG.md",
  "docs/review/atom/approved/notebook.sha256",
  "src/components/lesson/AtomNotebook.tsx",
  "src/content/lessons/unit4/atom-notebook.ts",
  "tests/export/atom-browser.test.ts",
  "tests/export/atom-navigation-export.test.ts",
  "tests/navigation/atom-reachability.test.ts",
  "tests/render/atom-visual.test.ts",
  "tests/stage2/atom-lesson.test.ts",
  "tests/stage2/atom-notebook-lock.test.ts",
  "tests/stage2/notebook-invariance.test.ts",
];

test("البصمة المعتمدة هي بصمة الملف المعتمد وسلسلة العرض نفسها", () => {
  const approved = read(APPROVED);
  assert.equal(sha(approved), APPROVED_SHA, "بصمة الملف المعتمد تغيّرت");
  assert.equal(atomNotebookText, approved, "سلسلة العرض لا تطابق الملف المعتمد حرفياً");
  assert.equal(sha(atomNotebookText), APPROVED_SHA);
  assert.match(read("docs/review/atom/approved/notebook.sha256"), new RegExp(APPROVED_SHA));
});

test("كل مرجع للبصمة في المستودع يحمل البصمة المعتمدة", () => {
  for (const file of REFERENCING_FILES) {
    const text = read(file);
    assert.ok(text.includes(APPROVED_SHA), `الملف لا يحمل البصمة المعتمدة: ${file}`);
  }
});

test("لا يعود الرقم القديم ولا اختصاره في أي مرجع", () => {
  for (const file of REFERENCING_FILES) {
    const text = read(file);
    assert.ok(!text.includes(STALE_SHA), `البصمة القديمة ما زالت في: ${file}`);
    assert.ok(!text.includes(STALE_SHORT), `الاختصار القديم ما زال في: ${file}`);
  }
});

test("فهرس المحتوى ينسب البصمة المعتمدة إلى درس الذرّة تحديداً", () => {
  const index = read("CONTENT_INDEX.md");
  const row = index
    .split("\n")
    .find((line) => line.startsWith("|") && line.includes("(`atom`)"));
  assert.ok(row, "صف درس الذرّة مفقود من فهرس المحتوى");
  assert.ok(row.includes("ص 123–130"), "نطاق صفحات الدرس في الفهرس غير صحيح");
  assert.ok(row.includes(APPROVED_SHA), "صف درس الذرّة لا يحمل البصمة المعتمدة");
  assert.ok(!row.includes(STALE_SHORT), "صف درس الذرّة ما زال يعرض الاختصار القديم");
  // ولا تُنسب هذه البصمة إلى درس آخر (مثلاً «الضغط في السوائل» له بصمته الخاصة).
  for (const line of index.split("\n")) {
    if (!line.startsWith("|") || line.includes("(`atom`)")) continue;
    assert.ok(!line.includes(APPROVED_SHA), `البصمة منسوبة إلى صفّ آخر: ${line.slice(0, 60)}`);
  }
});

test("لقطات المراجعة تحمل البصمة المعتمدة عبر واجهة الدفتر", () => {
  const notebookComponent = read("src/components/lesson/AtomNotebook.tsx");
  assert.ok(notebookComponent.includes(`data-notebook-sha256="${APPROVED_SHA}"`));
  const changelog = read("PROJECT_CHANGELOG.md");
  assert.ok(changelog.includes(APPROVED_SHA), "سجل المشروع لم يُحدَّث بالبصمة المعتمدة");
  assert.ok(!changelog.includes(STALE_SHA), "سجل المشروع ما زال يذكر البصمة القديمة");
});

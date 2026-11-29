/**
 * قفل دفتر الطالب المعتمد — الدرس الأول من الوحدة الرابعة «الذرّة» (ص 123–130).
 *
 * المصدر الوحيد للحقيقة:
 *   docs/review/atom/approved/notebook.txt
 * وهو النص الكامل الذي اعتمده المستخدم حرفيًا (أقسامه، معلوماته، أمثلته،
 * رسوماته، ترتيبه). بعد الاعتماد أصبح Untouchable: لا إعادة صياغة، ولا حذف،
 * ولا إضافة، ولا تغيير ترتيب، ولا تعديل أي بند؛ يُسمح فقط بتحسين العرض البصري
 * مع التطابق الحرفي الكامل.
 *
 * القرارات المثبتة داخل النص المقفل:
 *  - توضيح تقطيع التفاحة (الفصل بين التجربة الفعلية وفكرة الذرّة) داخل القسم الثاني.
 *  - «العدد الكلي (A)» تسمية موحّدة، مع بيان أن ص 123 استعملت «العدد الكتلي».
 *  - «العدد الذري وحده هو ما يحدّد هوية العنصر، والعدد الكلي مجموع البروتونات
 *    والنيوترونات في النواة».
 *
 * هذا اختبار جديد خاص بهذا الدرس فقط. لا يُعدّل ولا يُستبدل
 * `tests/stage2/notebook-invariance.test.ts` ولا أي بصمة أو اختبار محمي
 * للدروس السابقة؛ بل يتحقق من بقاء بصماتها كما هي (قراءة فقط).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { atomNotebookText } from "../../src/content/lessons/unit4/atom-notebook";

const APPROVED = new URL("../../docs/review/atom/approved/notebook.txt", import.meta.url);
const CHECKSUM = new URL("../../docs/review/atom/approved/notebook.sha256", import.meta.url);
const PROTECTED_BASELINES = new URL("./notebook-invariance.test.ts", import.meta.url);

/** SHA-256 لبايتات UTF-8 للملف المعتمد، بما فيه سطر جديد ختامي واحد. */
const APPROVED_SHA256 = "3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9";
const APPROVED_BYTES = 12686;

/** عناوين الأقسام الستة عشر بترتيبها المعتمد — تُقفل البنية أيضاً لا النص وحده. */
const SECTION_HEADINGS = [
  "أولاً: أهداف الدرس والكلمات المفتاحية",
  "ثانياً: تجربة الكتاب — تقطيع التفاحة (ص 123)",
  "ثالثاً: مكوّنات الذرّة (ص 124)",
  "رابعاً: أبعاد النواة والذرّة (ص 124)",
  "خامساً: خصائص الذرّة — الهيدروجين والليثيوم والكربون (ص 125)",
  "سادساً: العدد الذري (ص 126)",
  "سابعاً: العدد الكلي (A) وكتلة الذرّة (ص 127)",
  "ثامناً: التمثيل الرمزي للذرّة (ص 127–128)",
  "تاسعاً: جدول الصفحة 127 (الهيدروجين والليثيوم والكربون)",
  "عاشراً: أمثلة محلولة",
  "حادي عشر: جدول الصفحة 129 — الأعداد المطلوبة",
  "ثاني عشر: أكمل — الصفحة 130 (السؤال الثاني)",
  "ثالث عشر: صواب وخطأ — الصفحة 130 (السؤال الثالث)",
  "رابع عشر: أخطاء شائعة أنتبه إليها",
  "خامس عشر: رسومات أدوّنها في دفتري",
  "سادس عشر: ما تعلّمته (ص 128)",
];

/** البصمات الثمانية المحمية للدروس المنشورة سابقاً — يُمنع فقدان أي منها. */
const PREVIOUS_BASELINES = [
  "22b525b055dbcb43383b83911e8aa43cdcb7d994b9c479ee053b83dc79f7c402",
  "ced181969a16d872527d69cc3b2c90f8cdd34a20c07694280c5e0b2188111530",
  "3c6c15db863fcd452bfa693aea65cd8da8ba935ca496f04f3b2db2c2537608e4",
  "2e3afb768c31ac5a810cd8cd013928abd29244f929610c8701c34e42185dcc0f",
  "b0320f71ae611d10425dc0bf8fd7259849825d68582f7a6d57e4a2d942a44d08",
  "ed55fc49a39afa36e9e0e0a0c2cad956798c4e108f5ba0c1e04e2afeb7eae970",
  "768aa060284dac364475e3baccdb5110810db7c3fc4a0816cb505608726f7f3b",
  "44edfe6994369bc62af1708543fb27b583fba2e897c5df267052d7da2d3b13fd",
];

test("دفتر الطالب المعتمد للذرّة: بصمة وبنية وقرارات مطابقة حرفياً", () => {
  const raw = readFileSync(APPROVED, "utf8");
  const hash = createHash("sha256").update(raw, "utf8").digest("hex");
  assert.equal(hash, APPROVED_SHA256, "تغيّر نص دفتر الطالب المعتمد — ممنوع دون موافقة صريحة");
  assert.equal(Buffer.byteLength(raw, "utf8"), APPROVED_BYTES, "تغيّر حجم النص المعتمد");
  assert.ok(raw.endsWith("\n"), "السطر الختامي المعتمد مفقود");
  assert.ok(!raw.includes("\r"), "تبدّلت نهايات الأسطر");

  const checksum = readFileSync(CHECKSUM, "utf8");
  assert.ok(checksum.includes(APPROVED_SHA256), "ملف البصمة لا يحمل البصمة المعتمدة");

  const lines = raw.split("\n");
  assert.equal(lines[0], "الدرس الأول: الذرّة");
  assert.equal(lines[1], "الوحدة الرابعة: المادة والطاقة");
  assert.equal(lines[2], "مصدر الدرس: كتاب الفيزياء والكيمياء — الصف السابع، الصفحات 123–130");

  let previous = -1;
  for (const heading of SECTION_HEADINGS) {
    const index = lines.indexOf(heading);
    assert.ok(index > previous, `عنوان مفقود أو ترتيبه تغيّر: ${heading}`);
    previous = index;
  }
  assert.equal(SECTION_HEADINGS.length, 16, "عدد الأقسام المعتمدة ستة عشر");
});

test("مصدر العرض هو الملف المعتمد حرفياً بايتاً ببايت", () => {
  const raw = readFileSync(APPROVED, "utf8");
  assert.equal(atomNotebookText, raw, "مصدر العرض لا يطابق الملف المعتمد حرفياً");
  assert.equal(
    createHash("sha256").update(atomNotebookText, "utf8").digest("hex"),
    APPROVED_SHA256,
  );
});

test("القرارات الملزمة مثبّتة داخل النص المقفل", () => {
  const raw = readFileSync(APPROVED, "utf8");
  // (أ) توضيح تقطيع التفاحة داخل القسم الثاني، لا في الواجهة وحدها.
  assert.ok(raw.includes("ثانياً: تجربة الكتاب — تقطيع التفاحة (ص 123)"));
  assert.ok(raw.includes("التقطيع الحقيقي"), "توضيح التقطيع الحقيقي مفقود من الدفتر");
  assert.ok(raw.includes("مدخل إلى فكرة الذرّة"), "فصل التجربة عن فكرة الذرّة مفقود");
  // (ب) القاعدة المثبتة: العدد الذري وحده يحدّد الهوية، والعدد الكلي مجموع مكوّنات النواة.
  assert.ok(
    raw.includes("العدد الذري $Z$ وحده هو ما يحدّد هوية العنصر"),
    "قاعدة الهوية مفقودة أو أُضعفت",
  );
  assert.ok(
    raw.includes("والعدد الكلي $A$ يمثّل مجموع عدد البروتونات والنيوترونات في النواة"),
    "تعريف العدد الكلي في الخلاصة تغيّر",
  );
  // توحيد التسمية مع بيان تسمية ص 123، مع إغلاق علامة الاقتباس العربية.
  assert.ok(raw.includes("«العدد الكتلي»"), "بيان تسمية ص 123 مفقود");
  assert.ok(raw.includes("«العدد الكلي $A$»"), "التسمية الموحّدة مفقودة أو بلا علامة اقتباس ختامية");
  assert.ok(
    !raw.includes("«العدد الكلي $A$."),
    "علامة الاقتباس العربية الختامية مفقودة في توضيح تسمية العدد الكلي",
  );
  assert.ok(raw.includes("لا يوجد تغيير في المضمون العلمي") || raw.includes("المقصود بهما الكمية نفسها"));
  // القيم الوحيدة المسموحة من الكتاب.
  assert.ok(raw.includes("$\\dfrac{1}{100000}$"), "نسبة أبعاد النواة مفقودة");
  assert.ok(raw.includes("رأس الدبوس") && raw.includes("الغرفة"), "تشبيه الصفحة 124 مفقود");
  assert.ok(raw.includes("$1860$"), "مقارنة كتلة الإلكترون مفقودة");
});

test("حدود الدرس: لا نظائر ولا أيونات ولا قيم مترية مضافة", () => {
  const raw = readFileSync(APPROVED, "utf8");
  for (const forbidden of ["نظير", "النظائر", "أيون", "الأيونات", "الشحنة الصافية", "شحنة صافية"]) {
    assert.ok(!raw.includes(forbidden), `مفهوم خارج نطاق الدرس داخل الدفتر: ${forbidden}`);
  }
  for (const forbidden of ["10^{-10}", "10^{-14}", "10^{-15}", "نانومتر", "فيمتومتر", "u =", "وحدة كتلة ذرية"]) {
    assert.ok(!raw.includes(forbidden), `قيمة مترية غير واردة في الكتاب: ${forbidden}`);
  }
  // لا مقارنة بين ذرّتين لهما العدد الذري نفسه بصيغتين مختلفتين.
  assert.ok(!/العدد الذري\s*\$?Z\$?\s*(?:هو\s*)?(?:نفسه|متساو)/u.test(raw), "ظهرت مقارنة نظائر محتملة");
});

test("بصمات الدروس المحمية السابقة باقية كما هي (قراءة فقط)", () => {
  const source = readFileSync(PROTECTED_BASELINES, "utf8");
  assert.ok(source.includes("const baseline: Record<string, string>"), "ملف خط الأساس المحمي تعرّض لاستبدال");
  for (const hash of PREVIOUS_BASELINES) {
    assert.ok(source.includes(`"${hash}"`), `بصمة محمية مفقودة أو معدّلة: ${hash}`);
  }
  assert.equal(PREVIOUS_BASELINES.length, 8, "عدد البصمات المحمية ثمانية");
});

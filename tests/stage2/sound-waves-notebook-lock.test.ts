/**
 * قفل دفتر الطالب المعتمد — الدرس الثالث من الوحدة الرابعة «الأمواج الصوتية»
 * (ص 141–152).
 *
 * المصدر الوحيد للحقيقة:
 *   docs/review/sound-waves/approved/notebook.txt
 * وهو النص الكامل الذي اعتمده المستخدم اعتماداً نهائياً («معتمد ومقفل»).
 * بعد الاعتماد أصبح Untouchable: لا إعادة صياغة، ولا حذف، ولا إضافة، ولا تغيير
 * ترتيب، ولا تعديل أي رقم؛ يُسمح فقط بتحسين العرض البصري مع التطابق الحرفي.
 *
 * القرارات الملتزمة المثبّتة داخل النص:
 *  - «التواتر» مصطلح موحّد، مع بيان أن كلمة «التوتر» في ص 145 استعمال غير صحيح.
 *  - شدّة الصوت تزداد بنقصان بُعد السامع، وبزيادة سطح المنبع «في تجربة الكتاب»
 *    فقط، ولا تُعمَّم النتيجة.
 *  - إثراء الفراغ معلَّم «إثراء لا يُحفظ» في القسم الثاني بنداً ٧.
 *  - حدود سمع الإنسان 20 و20000 Hz فقط، والأشرطة الأخرى تُقرأ تقديرياً.
 *  - المسألة الأولى ص 152 تُحلّ بمعطياتها (≈333 m/s) دون تغيير أي معطى.
 *  - 1400 m/s قيمة معطاة لمسألة القارب، لا ثابت عام.
 *
 * هذا اختبار جديد خاص بهذا الدرس فقط. لا يُعدّل ولا يُستبدل
 * `tests/stage2/notebook-invariance.test.ts` ولا أي بصمة محمية للدروس
 * السابقة؛ بل يتحقق من بقائها كما هي (قراءة فقط).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { soundNotebookText } from "../../src/content/lessons/unit4/sound-waves-notebook";

const APPROVED = new URL("../../docs/review/sound-waves/approved/notebook.txt", import.meta.url);
const CHECKSUM = new URL("../../docs/review/sound-waves/approved/notebook.sha256", import.meta.url);
const PROTECTED_BASELINES = new URL("./notebook-invariance.test.ts", import.meta.url);

/** SHA-256 لبايتات UTF-8 للملف المعتمد، بما فيه سطر جديد ختامي واحد. */
const APPROVED_SHA256 = "065e5f93d357b12f43a667f6cfd1ae5333fb2cf165fb55129e3af3a8762aa8c4";
const APPROVED_BYTES = 24290;

/** عناوين الأقسام الستة عشر بترتيبها المعتمد — تُقفل البنية لا النص وحده. */
const SECTION_HEADINGS = [
  "أولاً: أهداف الدرس والكلمات المفتاحية",
  "ثانياً: تجربة الكتاب — الرنانة (ص 142) وتعريف الصوت",
  "ثالثاً: شدّة الصوت (ص 143–144)",
  "رابعاً: ارتفاع الصوت والتواتر (ص 144–145)",
  "خامساً: طابع الصوت (ص 145–146)",
  "سادساً: المدى المسموع وحدود سمع الإنسان (ص 146)",
  "سابعاً: ظاهرة الصدى (ص 147)",
  "ثامناً: تطبيقات ظاهرة الصدى (ص 148)",
  "تاسعاً: مثالان محلولان (ص 148–149)",
  "عاشراً: السؤال الأول (ص 151) — خريطة المفاهيم",
  "حادي عشر: السؤال الثاني (ص 152) — تفسير علمي",
  "ثاني عشر: السؤال الثالث (ص 152) — المنحنيات الثلاثة",
  "ثالث عشر: السؤال الرابع (ص 152) — المسألتان",
  "رابع عشر: أخطاء شائعة أنتبه إليها",
  "خامس عشر: رسومات أدوّنها في دفتري",
  "سادس عشر: ما تعلّمته (ص 150)",
];

/** البصمات المحمية للدروس المنشورة سابقاً — يُمنع فقدان أي منها. */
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

test("دفتر الطالب المعتمد للأمواج الصوتية: بصمة وبنية مطابقة حرفياً", () => {
  const raw = readFileSync(APPROVED, "utf8");
  const hash = createHash("sha256").update(raw, "utf8").digest("hex");
  assert.equal(hash, APPROVED_SHA256, "تغيّر نص دفتر الطالب المعتمد — ممنوع دون موافقة صريحة");
  assert.equal(Buffer.byteLength(raw, "utf8"), APPROVED_BYTES, "تغيّر حجم النص المعتمد");
  assert.ok(raw.endsWith("\n"), "السطر الختامي المعتمد مفقود");
  assert.ok(!raw.includes("\r"), "تبدّلت نهايات الأسطر");

  const checksum = readFileSync(CHECKSUM, "utf8");
  assert.ok(checksum.includes(APPROVED_SHA256), "ملف البصمة لا يحمل البصمة المعتمدة");

  const lines = raw.split("\n");
  assert.equal(lines[0], "الدرس الثالث: الأمواج الصوتية");
  assert.equal(lines[1], "الوحدة الرابعة: المادة والطاقة");
  assert.equal(lines[2], "مصدر الدرس: كتاب الفيزياء والكيمياء — الصف السابع، الصفحات 141–152");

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
  assert.equal(soundNotebookText, raw, "مصدر العرض لا يطابق الملف المعتمد حرفياً");
  assert.equal(
    createHash("sha256").update(soundNotebookText, "utf8").digest("hex"),
    APPROVED_SHA256,
  );
});

test("القرارات الملزمة مثبّتة داخل النص المقفل", () => {
  const raw = readFileSync(APPROVED, "utf8");
  // (أ) مصطلح التواتر، وبيان أن «التوتر» استعمال اصطلاحي غير صحيح.
  assert.ok(raw.includes("«التواتر»"), "مصطلح التواتر الموحّد مفقود");
  assert.ok(raw.includes("استعمال اصطلاحي غير صحيح"), "بيان خطأ لفظ «التوتر» مفقود");
  assert.ok(!raw.includes("توتر الصوت"), "ظهر استعمال خاطئ لمصطلح التوتر");
  // (ب) نتيجة سطح المنبع مقيَّدة بالتجربة ولا تُعمَّم.
  assert.ok(
    raw.includes("لوحظ أنّ شدّة الصوت تزداد بزيادة سطح المنبع الصوتي"),
    "نتيجة تجربة سطح المنبع مفقودة",
  );
  assert.ok(
    raw.includes("ولا تُعمَّم على كل المنابع الصوتية"),
    "قيد عدم التعميم مفقود — نتيجة تجريبية لا قاعدة عامة",
  );
  // (ج) لا تتغيّر المسافة الزمنية بين الاهتزازات على الشاشة.
  assert.ok(
    raw.includes("ولا تتغيّر المسافة الزمنية بين الاهتزازات على الشاشة"),
    "توضيح ثبات التواتر على الشاشة مفقود",
  );
  // (د) إثراء الفراغ معلَّم ومقصود على أنحاء الوحدة، وليس حقيقة تُحفظ.
  assert.ok(raw.includes("إثراء لا يُحفظ") && raw.includes("الفراغ"), "تعليم إثراء الفراغ مفقود");
  // (هـ) حدود السمع: الرقمان المحفوظان فقط، والباقي تقديري.
  assert.ok(raw.includes("$20\\ \\mathrm{Hz}$") && raw.includes("$20000\\ \\mathrm{Hz}$"), "حدّا السمع مفقودان");
  for (const forbidden of ["$18\\ \\mathrm{Hz}$", "$22000\\ \\mathrm{Hz}$", "$2000\\ \\mathrm{Hz}$"]) {
    assert.ok(!raw.includes(forbidden), `قيمة حدّ سمع غير واردة في الكتاب: ${forbidden}`);
  }
  // (و) نتائج مسائل ص 152 بمعطياتها: 630 و25.5 و≈333 و17.
  assert.ok(raw.includes("630"), "عمق القاع 630 م مفقود");
  assert.ok(raw.includes("25.5"), "بُعد 25.5 م مفقود");
  assert.ok(raw.includes("333"), "سرعة ≈333 م/ث مفقودة");
  assert.ok(raw.includes("$17\\ \\mathrm{m}$"), "عتبة 17 م مفقودة");
  // (ز) 1400 قيمة معطاة لا ثابت عام.
  assert.ok(raw.includes("1400"), "قيمة 1400 م/ث مفقودة");
  assert.ok(
    raw.includes("ليست قيمة ثابتة لكل المياه") || raw.includes("قيمة معطاة"),
    "قيد «قيمة معطاة» على 1400 مفقود",
  );
  // (ح) الأسئلة الثلاثة ص 152: (ب) للسعة، (أ) للارتفاع، (ج) للأقل تواتراً.
  assert.ok(raw.includes("الموجة (ب)") && raw.includes("الموجة (أ)") && raw.includes("الموجة (ج)"));
  // (ط) نتيجة الشدّة/المسافة.
  assert.ok(raw.includes("تزداد شدّة الصوت بنقصان بُعد السامع"), "علاقة المسافة بالشدّة مفقودة");
});

test("حدود الدرس: لا طول موجة ولا v = λ f ولا ديسيبل ولا رنين ولا تداخل", () => {
  const raw = readFileSync(APPROVED, "utf8");
  for (const forbidden of ["طول الموجة", "طول موجة", "\\lambda", "ديسيبل", "dB", "الرنين", "التداخل", "تردد"]) {
    assert.ok(!raw.includes(forbidden), `مفهوم خارج نطاق الدرس داخل الدفتر: ${forbidden}`);
  }
  assert.ok(!/v\s*=\s*\\?lambda|f\s*\\lambda/u.test(raw), "ظهرت علاقة طول الموجة الممنوعة");
});

test("بصمات الدروس المحمية السابقة باقية كما هي (قراءة فقط)", () => {
  const source = readFileSync(PROTECTED_BASELINES, "utf8");
  assert.ok(source.includes("const baseline: Record<string, string>"), "ملف خط الأساس المحمي تعرّض لاستبدال");
  for (const hash of PREVIOUS_BASELINES) {
    assert.ok(source.includes(`"${hash}"`), `بصمة محمية مفقودة أو معدّلة: ${hash}`);
  }
  assert.equal(PREVIOUS_BASELINES.length, 8, "عدد البصمات المحمية ثمانية");
});

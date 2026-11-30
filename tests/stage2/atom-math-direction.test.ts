/**
 * حارس اتجاه المعادلات في درس «الذرّة» (ص 123–130): ترتيب رياضي LTR سليم
 * لكل علاقة داخل الجمل العربية، في الشرح والأمثلة والأسئلة والتغذية الراجعة
 * والدفتر — دون تغيير أي محتوى علمي.
 *
 * ما يُمنع (وكان سبب الانقلاب «Z − N = A» و«= A − Z عدد النيوترونات»):
 *  - مؤثّر (= + − × ÷ …) يلامس رمزًا لاتينيًا أو عددًا داخل نص عادي، فيعيد
 *    BiDi ترتيب طرفيه في السطر العربي.
 *  - علاقة مقسومة بين مقطع نصي ومقطع رياضي (المؤثّر خارج عزل KaTeX).
 *  - صيغة TeX خام تظهر نصًّا، أو رموز Unicode مرفوعة/منخفضة بدل KaTeX.
 *  - تحويل `N` (عدد النيوترونات) إلى وحدة النيوتن المنتصبة.
 *
 * والدفتر المعتمد مقفل: يُفحص هنا أن العرض يجمع علاقاته الثماني دون تغيير
 * أي محرف، وأن بصمته SHA-256 لم تتغيّر.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import katex from "katex";
import { atomLesson } from "../../src/content/lessons/unit4/atom";
import { atomQuizPublic } from "../../src/content/atom-quiz";
import { atomAnswerKey } from "../../src/content/atom-answers";
import { atomNotebookText } from "../../src/content/lessons/unit4/atom-notebook";
import { splitAutoTex } from "../../src/lib/auto-tex";
import { normalizeTex } from "../../src/lib/tex-format";
import { rich } from "../../src/lib/atom-rich";
import { groupRelations, splitDollarMath, splitRelationTex } from "../../src/lib/math-relation";
import type { RelationPart, Rich, RichSegment } from "../../src/content/types";

const APPROVED_SHA256 = "3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9";
const CHECKSUM = new URL("../../docs/review/atom/approved/notebook.sha256", import.meta.url);

/** مؤثّرات العلاقات (لا الشَّرطتان «–» «—» ولا «/» في نسبة عددية). */
const OPERATOR = "=+\\u2212×÷≈≠≤≥";
const LATIN_OR_DIGIT = "A-Za-z0-9\\u0660-\\u0669\\u06F0-\\u06F9";
/** مؤثّر يلامس (مع مسافات) رمزًا لاتينيًا أو عددًا — أو «-» محاطة بمسافتين بينهما. */
const OPERATOR_TOUCHES_MATH = new RegExp(
  `[${LATIN_OR_DIGIT}]\\s*[${OPERATOR}]|[${OPERATOR}]\\s*[${LATIN_OR_DIGIT}]|[${LATIN_OR_DIGIT}]\\s+-\\s+|\\s+-\\s+[${LATIN_OR_DIGIT}]`,
  "u",
);
const STARTS_WITH_OPERATOR = new RegExp(`^\\s*[${OPERATOR}]`, "u");
const ENDS_WITH_OPERATOR = new RegExp(`[${OPERATOR}]\\s*$`, "u");
/** صيغة TeX خام (أمر، أسّ، دليل، دولار) داخل نص يُعرض كما هو. */
const RAW_TEX = /\\[A-Za-z]+|\^\{|_\{|\{\}|\$/;
/** أرقام Unicode مرفوعة أو منخفضة (³²₁₆S) — ليست رموزًا علمية في KaTeX. */
const UNICODE_SCRIPT_DIGITS = /[\u00B2\u00B3\u00B9\u2070-\u209F]/u;
/** حقول معرّفات لا تُعرض نصًّا. */
const ID_KEYS = new Set(["id", "slug", "unitSlug", "quizId", "lessonSlug", "kind", "type", "tone", "level", "src", "status", "labWidget"]);
/** حقول تُعرض عبر KaTeX مباشرة. */
const TEX_KEYS = new Set(["tex", "formula", "sym"]);

/**
 * `atomLesson.notebook` نسخة خط أساس مشتقة حرفيًا من الدفتر المقفل، بصمتها
 * محمية في `notebook-invariance.test.ts`، ولا تُعرض: صفحة الدرس تعرض الدفتر
 * عبر `AtomNotebook` من النص المقفل مباشرة (يُثبت ذلك اختبار أدناه). لذا تُستثنى
 * من المسح هنا، ويُفحص عرض الدفتر الفعلي عبر `groupRelations` (والمتصفح).
 */
const { notebook: _protectedNotebookBaseline, ...renderedLesson } = atomLesson;
void _protectedNotebookBaseline;

const SOURCES: Array<[string, unknown]> = [
  ["lesson", renderedLesson],
  ["quiz", atomQuizPublic],
  ["answers", atomAnswerKey],
];

function isSegment(value: unknown): value is RichSegment {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  return keys.length === 1 && ["t", "tex", "q", "rel"].includes(keys[0]);
}

/** كل مصفوفة `Rich` في المحتوى، مع مسارها. */
function collectRich(): Array<{ path: string; rich: Rich }> {
  const found: Array<{ path: string; rich: Rich }> = [];
  const walk = (value: unknown, path: string) => {
    if (Array.isArray(value)) {
      if (value.length > 0 && value.every(isSegment)) {
        found.push({ path, rich: value as Rich });
        return;
      }
      value.forEach((item, i) => walk(item, `${path}[${i}]`));
      return;
    }
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`);
    }
  };
  for (const [name, source] of SOURCES) walk(source, name);
  return found;
}

/** كل نص يُعرض كما هو خارج `Rich` (عناوين، أهداف، تسميات…)، مع مفتاحه. */
function collectPlainStrings(): Array<{ path: string; key: string; text: string }> {
  const found: Array<{ path: string; key: string; text: string }> = [];
  const walk = (value: unknown, path: string, key: string) => {
    if (typeof value === "string") {
      found.push({ path, key, text: value });
      return;
    }
    if (Array.isArray(value)) {
      if (value.length > 0 && value.every(isSegment)) return; // يُفحص في collectRich
      value.forEach((item, i) => walk(item, `${path}[${i}]`, key));
      return;
    }
    if (value && typeof value === "object") {
      for (const [k, child] of Object.entries(value)) walk(child, `${path}.${k}`, k);
    }
  };
  for (const [name, source] of SOURCES) walk(source, name, "");
  return found;
}

/** كل صيغة TeX في المحتوى (مقاطع tex، وأجزاء العلاقات، والصيغ المعروضة). */
function collectTex(): Array<{ path: string; tex: string }> {
  const found: Array<{ path: string; tex: string }> = [];
  for (const { path, rich: r } of collectRich()) {
    r.forEach((segment, i) => {
      if ("tex" in segment) found.push({ path: `${path}[${i}]`, tex: segment.tex });
      if ("rel" in segment) {
        segment.rel.forEach((part, k) => {
          if ("tex" in part) found.push({ path: `${path}[${i}].rel[${k}]`, tex: part.tex });
        });
      }
    });
  }
  for (const { path, key, text } of collectPlainStrings()) {
    if (TEX_KEYS.has(key)) found.push({ path, tex: text });
  }
  return found;
}

const isMath = (segment: RichSegment | undefined) =>
  !!segment && ("tex" in segment || "q" in segment || "rel" in segment);

test("المسح يغطي محتوى الدرس والاختبار والإجابات فعلًا", () => {
  const all = collectRich();
  const relations = all.flatMap(({ rich: r }) => r.filter((segment) => "rel" in segment));
  assert.ok(all.length >= 150, `مقاطع Rich قليلة على غير المتوقع: ${all.length}`);
  assert.ok(relations.length >= 25, `وحدات العلاقة قليلة على غير المتوقع: ${relations.length}`);
  for (const [name] of SOURCES) {
    assert.ok(all.some(({ path }) => path.startsWith(name)), `لم يُمسح ${name}`);
  }
});

test("لا مؤثّر يلامس رمزًا أو عددًا داخل نص عادي، ولا TeX خام ظاهر", () => {
  const offenders: string[] = [];
  for (const { path, rich: r } of collectRich()) {
    r.forEach((segment, i) => {
      if (!("t" in segment)) return;
      if (OPERATOR_TOUCHES_MATH.test(segment.t)) offenders.push(`${path}[${i}] مؤثّر خارج KaTeX: ${JSON.stringify(segment.t)}`);
      if (RAW_TEX.test(segment.t)) offenders.push(`${path}[${i}] TeX خام: ${JSON.stringify(segment.t)}`);
    });
  }
  for (const { path, key, text } of collectPlainStrings()) {
    if (ID_KEYS.has(key) || TEX_KEYS.has(key)) continue;
    if (OPERATOR_TOUCHES_MATH.test(text)) offenders.push(`${path} مؤثّر في نص عادي: ${JSON.stringify(text)}`);
    if (RAW_TEX.test(text)) offenders.push(`${path} TeX خام: ${JSON.stringify(text)}`);
  }
  assert.deepEqual(offenders, []);
});

test("لا علاقة مقسومة بين نص وصيغة (المؤثّر داخل وحدة LTR واحدة دائمًا)", () => {
  const offenders: string[] = [];
  for (const { path, rich: r } of collectRich()) {
    r.forEach((segment, i) => {
      if (!("t" in segment)) return;
      if (ENDS_WITH_OPERATOR.test(segment.t) && isMath(r[i + 1])) offenders.push(`${path}[${i}] ينتهي بمؤثّر قبل صيغة: ${JSON.stringify(segment.t)}`);
      if (STARTS_WITH_OPERATOR.test(segment.t) && isMath(r[i - 1])) offenders.push(`${path}[${i}] يبدأ بمؤثّر بعد صيغة: ${JSON.stringify(segment.t)}`);
    });
  }
  assert.deepEqual(offenders, []);
});

test("كل علاقة باسم كمية عربي وحدة `rel`؛ وكل صيغة تُقرأ KaTeX سليمة", () => {
  const offenders: string[] = [];
  for (const { path, rich: r } of collectRich()) {
    r.forEach((segment, i) => {
      if ("tex" in segment && splitRelationTex(segment.tex)) {
        offenders.push(`${path}[${i}] علاقة عربية داخل صيغة واحدة: ${JSON.stringify(segment.tex)}`);
      }
      if ("rel" in segment) {
        assert.ok(segment.rel.some((part) => "tex" in part), `${path}[${i}] وحدة علاقة بلا صيغة`);
        for (const part of segment.rel) {
          if ("t" in part && part.t.trim()) {
            assert.ok(/[\u0600-\u06FF]/u.test(part.t), `${path}[${i}] طرف نصي غير عربي في علاقة: ${JSON.stringify(part.t)}`);
          }
        }
      }
    });
  }
  assert.deepEqual(offenders, []);
  for (const { path, tex } of collectTex()) {
    assert.doesNotThrow(
      () => katex.renderToString(normalizeTex(tex), { throwOnError: true, strict: false }),
      `${path}: ${JSON.stringify(tex)}`,
    );
  }
});

test("لا أرقام Unicode مرفوعة/منخفضة بدل رموز KaTeX (³²₁₆S)", () => {
  const offenders: string[] = [];
  for (const { path, rich: r } of collectRich()) {
    r.forEach((segment, i) => {
      const text = "t" in segment ? segment.t : "tex" in segment ? segment.tex : "rel" in segment
        ? segment.rel.map((part) => ("t" in part ? part.t : part.tex)).join("")
        : `${segment.q.v}${segment.q.u ?? ""}`;
      if (UNICODE_SCRIPT_DIGITS.test(text)) offenders.push(`${path}[${i}]: ${JSON.stringify(text)}`);
    });
  }
  for (const { path, key, text } of collectPlainStrings()) {
    if (!ID_KEYS.has(key) && UNICODE_SCRIPT_DIGITS.test(text)) offenders.push(`${path}: ${JSON.stringify(text)}`);
  }
  assert.deepEqual(offenders, []);
});

test("`N` عدد النيوترونات يبقى رمزًا مائلًا، لا وحدة النيوتن المنتصبة", () => {
  // `\mathrm{N}` المكتوب في المصدر رمز عنصر (النيتروجين) صحيح؛ الممنوع أن يضيف
  // التطبيع نسخةً منتصبة لم يكتبها المؤلف (أي أن يقرأ N وحدةً).
  const upright = (tex: string) => (tex.match(/\\(?:text|mathrm)\{N\}/g) ?? []).length;
  const symbolN = /(^|[^A-Za-z\\{])\{N\}|(^|[^A-Za-z\\{])N(?![A-Za-z])/;
  const checked = collectTex().filter(({ tex }) => symbolN.test(tex));
  assert.ok(checked.length >= 3, `صيغ N قليلة على غير المتوقع: ${checked.length}`);
  for (const { path, tex } of checked) {
    assert.equal(upright(normalizeTex(tex)), upright(tex), `${path}: N صار منتصبًا في ${JSON.stringify(normalizeTex(tex))}`);
  }
});

test("AutoTex: علامة الطرح U+2212 داخل المعادلة والكمية، والشَّرطة تبقى نصًّا", () => {
  const texOf = (text: string) => splitAutoTex(text).filter((s) => s.type === "tex").map((s) => s.value);
  const textOf = (text: string) => splitAutoTex(text).filter((s) => s.type === "text").map((s) => s.value).join("");
  // المعادلة كلها قطعة KaTeX واحدة: لا يخرج «−» منها فيُعاد ترتيب طرفيها.
  assert.deepEqual(texOf("N = A − Z"), ["N = A - Z"]);
  assert.deepEqual(texOf("أطرح: 27 − 13 = 14."), ["27 - 13 = 14"]);
  assert.deepEqual(texOf("الشغل −200 J"), ["-200\\,\\text{J}"]);
  assert.ok(!textOf("N = A − Z").includes("\u2212"));
  // الشَّرطة «–» ليست طرحًا: نطاق صفحات أو سنوات أو فاصل بين كلمتين يبقى نصًّا.
  for (const text of ["ص 17–28", "1642–1727", "نواة – بروتون"]) {
    assert.deepEqual(texOf(text), [], text);
    assert.equal(textOf(text), text, text);
  }
});

test("splitRelationTex: يفصل أسماء الكميات العربية في المستوى الأعلى فقط", () => {
  const relation = (parts: RelationPart[] | null) => parts?.map((p) => ("tex" in p ? `[${p.tex}]` : p.t)).join("");
  assert.equal(relation(splitRelationTex(String.raw`\text{عدد النيوترونات} = A - Z`)), "عدد النيوترونات [= A - Z]");
  assert.equal(relation(splitRelationTex(String.raw`A = Z + \text{عدد النيوترونات}`)), "[A = Z +] عدد النيوترونات");
  assert.equal(
    relation(splitRelationTex(String.raw`\text{عدد إلكتروناتها} = \text{عدد بروتوناتها} = 26`)),
    "عدد إلكتروناتها [=] عدد بروتوناتها [= 26]",
  );
  assert.equal(splitRelationTex(String.raw`F = 5\,\text{N}`), null, "وحدة لاتينية ليست اسم كمية");
  assert.equal(splitRelationTex(String.raw`\frac{\text{كتلة}}{2} = m`), null, "لا يُفصل نص داخل كسر");
  assert.equal(splitRelationTex(String.raw`{}^{32}_{16}\mathrm{S}`), null);
  // rich(): العلاقة بأسماء عربية تصير `rel`، والصيغة الرمزية تبقى `tex`.
  assert.deepEqual(rich(String.raw`أي $Z = 3$ و $\text{عدد النيوترونات} = A - Z$.`), [
    { t: "أي " },
    { tex: "Z = 3" },
    { t: " و " },
    { rel: [{ t: "عدد النيوترونات" }, { t: " " }, { tex: "= A - Z" }] },
    { t: "." },
  ]);
});

test("صفحة الدرس تعرض الدفتر المقفل عبر AtomNotebook بمجمّع العلاقات", () => {
  const page = readFileSync(new URL("../../src/app/lessons/[slug]/page.tsx", import.meta.url), "utf8");
  assert.ok(page.includes(`lesson.slug === "atom" ? <AtomNotebook/>`), "الدفتر لم يعد يُعرض عبر AtomNotebook");
  const renderer = readFileSync(new URL("../../src/components/lesson/AtomNotebook.tsx", import.meta.url), "utf8");
  assert.ok(renderer.includes("groupRelations(splitDollarMath(text))"), "عارض الدفتر لا يجمع العلاقات");
  assert.ok(renderer.includes("<MathRelation parts={node.relation} />"), "عارض الدفتر لا يعرض وحدات العلاقة");
});

test("الدفتر المقفل: البصمة كما هي، والعلاقات الثماني تُجمع دون تغيير أي محرف", () => {
  const sha = createHash("sha256").update(atomNotebookText, "utf8").digest("hex");
  assert.equal(sha, APPROVED_SHA256);
  assert.equal(readFileSync(CHECKSUM, "utf8").trim().split(/\s+/)[0], APPROVED_SHA256);

  const found: Array<[number, string]> = [];
  atomNotebookText.split("\n").forEach((line, index) => {
    const nodes = groupRelations(splitDollarMath(line));
    // إعادة البناء حرفيًا: لا حذف ولا إضافة ولا إعادة ترتيب.
    const rebuilt = nodes
      .map((node) =>
        "text" in node ? node.text : "math" in node ? `$${node.math}$` : node.relation.map((p) => ("tex" in p ? `$${p.tex}$` : p.t)).join(""),
      )
      .join("");
    assert.equal(rebuilt, line, `السطر ${index + 1} لا يُعاد بناؤه حرفيًا`);
    for (const node of nodes) {
      if ("relation" in node) found.push([index + 1, node.relation.map((p) => ("tex" in p ? `$${p.tex}$` : p.t)).join("")]);
    }
  });
  assert.deepEqual(found, [
    [47, "$Z$ = عدد البروتونات في النواة = عدد الإلكترونات في الذرّة المتعادلة"],
    [54, "$A = Z +$ عدد النيوترونات"],
    [55, "عدد النيوترونات $= A - Z$"],
    [70, "وعدد النيوترونات $= 12 - 6 = 6$"],
    [71, "والنيوترونات $= 23 - 11 = 12$"],
    [72, "والنيوترونات $= 56 - 26 = 30$"],
    [73, "العدد الذري $= 17$"],
    [73, "والنيوترونات $= 37 - 17 = 20$"],
  ]);
});

test("الدفتر: الجُمل العربية الخالصة والصيغ المنفردة لا تُجمع علاقاتٍ زائفة", () => {
  const kinds = (line: string) =>
    groupRelations(splitDollarMath(line)).map((node) => ("relation" in node ? "rel" : "math" in node ? "math" : "text"));
  // علاقة بكلمات عربية فقط تبقى جملة RTL.
  assert.deepEqual(kinds("العدد الذري = عدد البروتونات"), ["text"]);
  // صيغة كاملة منفردة تبقى صيغة.
  assert.deepEqual(kinds("الرمز $^{12}_{6}C$ يدل على الكربون."), ["text", "math", "text"]);
  // شرطة ونطاق صفحات ليسا مؤثّرين.
  assert.deepEqual(kinds("ص 126–127 — $Z$ فقط"), ["text", "math", "text"]);
});

/**
 * «وحدة العلاقة» الرياضية داخل النص العربي — دوال نقية بلا React.
 *
 * المشكلة التي تحلّها: علاقة مثل «عدد النيوترونات = A − Z» أو
 * «A = Z + عدد النيوترونات» تجمع رموزًا لاتينية وأسماء كميات عربية. إن تُركت
 * أجزاؤها قطعًا متجاورة داخل فقرة RTL، أعادت خوارزمية BiDi ترتيبها فظهرت
 * «Z − N = A» أو «= A − Z عدد النيوترونات». الحل الجذري: تُعرض العلاقة كلها
 * وحدةً واحدة باتجاه LTR معزول (ترتيب رياضي من اليسار إلى اليمين)، الرموز
 * والمؤثّرات فيها عبر KaTeX، وكل اسم كمية عربي داخلها مقطع RTL معزول يُقرأ
 * سليمًا ويلتفّ داخل صندوقه على الشاشات الضيقة.
 *
 * - `splitRelationTex`: يحوّل صيغة KaTeX مكتوبة بالعرف المعتمد في المشروع
 *   (`\text{اسم عربي}` داخل `$…$`) إلى أجزاء وحدة علاقة.
 * - `groupRelations`: يبني وحدات العلاقة من سطر نصّه مقفل (دفتر الطالب) دون
 *   تغيير أي حرف: يعيد القطع نفسها بترتيبها، ويجمع فقط ما ينتمي إلى علاقة واحدة.
 */
import type { RelationPart } from "@/content/types";

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** هل في النص حرف عربي؟ */
export function hasArabic(text: string): boolean {
  return ARABIC.test(text);
}

/**
 * يقرأ مجموعة `{…}` متوازنة تبدأ عند `open` (موضع `{`)، ويعيد موضع ما بعد `}`.
 * يعيد -1 إن لم تُغلق المجموعة.
 */
function groupEnd(tex: string, open: number): number {
  let depth = 0;
  for (let i = open; i < tex.length; i++) {
    const ch = tex[i];
    if (ch === "\\") {
      i += 1; // تخطّي المحرف المهروب مثل `\{`
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/**
 * يقسم صيغة KaTeX عند كل `\text{…}` عربي في المستوى الأعلى (لا داخل كسر أو أسّ)
 * إلى أجزاء: صيغ KaTeX، وأسماء عربية، مع مسافة واحدة بين كل جزأين.
 * يعيد `null` إن لم تحمل الصيغة اسمًا عربيًا في مستواها الأعلى (فتبقى `{tex}`).
 */
export function splitRelationTex(tex: string): RelationPart[] | null {
  const parts: RelationPart[] = [];
  let depth = 0;
  let buffer = "";
  let found = false;
  const pushTex = () => {
    const value = buffer.trim();
    if (value) parts.push({ tex: value });
    buffer = "";
  };
  for (let i = 0; i < tex.length; i++) {
    const ch = tex[i];
    if (depth === 0 && tex.startsWith("\\text{", i)) {
      const end = groupEnd(tex, i + 5);
      if (end !== -1) {
        const inner = tex.slice(i + 6, end - 1);
        if (hasArabic(inner) && !/[{}\\$]/.test(inner)) {
          pushTex();
          const phrase = inner.trim();
          if (phrase) parts.push({ t: phrase });
          found = true;
          i = end - 1;
          continue;
        }
      }
    }
    if (ch === "\\") {
      buffer += ch + (tex[i + 1] ?? "");
      i += 1;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}") depth -= 1;
    buffer += ch;
  }
  pushTex();
  if (!found) return null;
  // مسافة واحدة بين الأجزاء: فاصل مرئي وفرصة التفاف بين طرفين لا داخل طرف.
  const spaced: RelationPart[] = [];
  parts.forEach((part, index) => {
    if (index > 0) spaced.push({ t: " " });
    spaced.push(part);
  });
  return spaced;
}

/* ═══════════════ تجميع العلاقات في سطر مقفل (دفتر الطالب) ═══════════════ */

/** قطعة من سطر: نص حرفي، أو صيغة `$…$` (بلا علامتي الدولار). */
export type LineSegment = { text: string } | { math: string };

/** ناتج التجميع: نص حرفي، صيغة مفردة، أو وحدة علاقة. */
export type LineNode = { text: string } | { math: string } | { relation: RelationPart[] };

/** المؤثّرات النصية التي تربط طرفي علاقة (لا الشَّرطات «–» و«—»). */
const TEXT_OPERATOR = /^[=+\u2212]$/;
/** فواصل تُنهي اسم الكمية (طرف العلاقة النصي). */
const DELIMITER = /^[.,،؛:؟!()«»\u2013\u2014|[\]]$/;
/** صيغة تبدأ أو تنتهي بمؤثّر: طرفها الآخر خارجها. */
const LEADING_OPERATOR = /^\s*(?:=|\+|-|\u2212|\\(?:times|div|approx)\b)/;
const TRAILING_OPERATOR = /(?:=|\+|-|\u2212|\\(?:times|div|approx))\s*$/;

type Token =
  | { kind: "math"; value: string }
  | { kind: "op"; value: string }
  | { kind: "delim"; value: string }
  | { kind: "space"; value: string }
  | { kind: "word"; value: string };

function tokenize(segments: LineSegment[]): Token[] {
  const tokens: Token[] = [];
  for (const segment of segments) {
    if ("math" in segment) {
      tokens.push({ kind: "math", value: segment.math });
      continue;
    }
    for (const piece of segment.text.match(/\s+|[^\s]/gu) ?? []) {
      if (/^\s+$/u.test(piece)) tokens.push({ kind: "space", value: piece });
      else if (TEXT_OPERATOR.test(piece)) tokens.push({ kind: "op", value: piece });
      else if (DELIMITER.test(piece)) tokens.push({ kind: "delim", value: piece });
      else {
        const last = tokens[tokens.length - 1];
        if (last && last.kind === "word") last.value += piece;
        else tokens.push({ kind: "word", value: piece });
      }
    }
  }
  return tokens;
}

/**
 * طرف نصي: كلمات متتالية تفصلها مسافات، يبدأ وينتهي بكلمة.
 * يعيد [start, end) أو null.
 */
function phraseBackward(tokens: Token[], endExclusive: number): [number, number] | null {
  let end = endExclusive;
  while (end > 0 && tokens[end - 1].kind === "space") end -= 1;
  if (end === 0 || tokens[end - 1].kind !== "word") return null;
  let start = end - 1;
  while (start > 0) {
    const prev = tokens[start - 1];
    if (prev.kind === "word") start -= 1;
    else if (prev.kind === "space" && start > 1 && tokens[start - 2].kind === "word") start -= 2;
    else break;
  }
  return [start, end];
}

function phraseForward(tokens: Token[], from: number): [number, number] | null {
  let start = from;
  while (start < tokens.length && tokens[start].kind === "space") start += 1;
  if (start >= tokens.length || tokens[start].kind !== "word") return null;
  let end = start + 1;
  while (end < tokens.length) {
    const next = tokens[end];
    if (next.kind === "word") end += 1;
    else if (next.kind === "space" && end + 1 < tokens.length && tokens[end + 1].kind === "word") end += 2;
    else break;
  }
  return [start, end];
}

/** موضع أول قطعة غير مسافة بدءًا من `i` (أو الطول). */
function skipSpacesForward(tokens: Token[], i: number): number {
  let k = i;
  while (k < tokens.length && tokens[k].kind === "space") k += 1;
  return k;
}

function skipSpacesBackward(tokens: Token[], i: number): number {
  let k = i;
  while (k >= 0 && tokens[k].kind === "space") k -= 1;
  return k;
}

/**
 * يجمع العلاقات التي يلامس فيها مؤثّرٌ صيغةً رياضية:
 *  - صيغة تنتهي بمؤثّر (`$A = Z +$ عدد النيوترونات`) → يُضمّ طرفها النصي التالي.
 *  - صيغة تبدأ بمؤثّر (`عدد النيوترونات $= A - Z$`) → يُضمّ طرفها النصي السابق.
 *  - مؤثّر نصي يجاور صيغة (`$Z$ = عدد البروتونات …`) → تمتد السلسلة بأطرافها.
 * العلاقات المكتوبة بكلمات عربية فقط (بلا صيغة ملامسة لمؤثّر) تبقى جملة RTL.
 * لا يُحذف ولا يُضاف أي محرف: كل قطعة تعود بنصّها الأصلي.
 */
export function groupRelations(segments: LineSegment[]): LineNode[] {
  const tokens = tokenize(segments);
  const inRelation = new Array<number>(tokens.length).fill(-1);
  let relationId = 0;

  const mark = (start: number, end: number, id: number) => {
    for (let k = start; k < end; k++) inRelation[k] = id;
  };

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.kind !== "math" || inRelation[i] !== -1) continue;
    const leads = LEADING_OPERATOR.test(token.value);
    const trails = TRAILING_OPERATOR.test(token.value);
    const nextIdx = skipSpacesForward(tokens, i + 1);
    const prevIdx = skipSpacesBackward(tokens, i - 1);
    const opAfter = nextIdx < tokens.length && tokens[nextIdx].kind === "op";
    const opBefore = prevIdx >= 0 && tokens[prevIdx].kind === "op";
    if (!leads && !trails && !opAfter && !opBefore) continue;

    let start = i;
    let end = i + 1;

    // يسارًا منطقيًا: طرف سابق إن بدأت الصيغة بمؤثّر أو سبقها مؤثّر نصي.
    let cursor = i;
    let needLeft = leads;
    for (;;) {
      if (needLeft) {
        const phrase = phraseBackward(tokens, cursor);
        const prev = skipSpacesBackward(tokens, cursor - 1);
        if (prev >= 0 && tokens[prev].kind === "math") {
          start = prev;
          cursor = prev;
        } else if (phrase) {
          start = phrase[0];
          cursor = phrase[0];
        } else break;
        needLeft = false;
      }
      const before = skipSpacesBackward(tokens, cursor - 1);
      if (before >= 0 && tokens[before].kind === "op") {
        start = before;
        cursor = before;
        needLeft = true;
        continue;
      }
      if (before >= 0 && tokens[before].kind === "math" && TRAILING_OPERATOR.test(tokens[before].value)) {
        start = before;
        cursor = before;
        continue;
      }
      break;
    }

    // يمينًا منطقيًا: طرف تالٍ إن انتهت الصيغة بمؤثّر أو تلاها مؤثّر نصي.
    cursor = i + 1;
    let needRight = trails;
    for (;;) {
      if (needRight) {
        const next = skipSpacesForward(tokens, cursor);
        if (next < tokens.length && tokens[next].kind === "math") {
          end = next + 1;
          cursor = next + 1;
          needRight = TRAILING_OPERATOR.test(tokens[next].value);
          if (needRight) continue;
        } else {
          const phrase = phraseForward(tokens, cursor);
          if (!phrase) break;
          end = phrase[1];
          cursor = phrase[1];
          needRight = false;
        }
      }
      const after = skipSpacesForward(tokens, cursor);
      if (after < tokens.length && tokens[after].kind === "op") {
        end = after + 1;
        cursor = after + 1;
        needRight = true;
        continue;
      }
      if (after < tokens.length && tokens[after].kind === "math" && LEADING_OPERATOR.test(tokens[after].value)) {
        end = after + 1;
        cursor = after + 1;
        needRight = TRAILING_OPERATOR.test(tokens[after].value);
        continue;
      }
      break;
    }

    // علاقة حقيقية فقط: أكثر من قطعة، ولا مؤثّر معلّق على حافتها.
    if (end - start < 2) continue;
    const first = tokens[start];
    const last = tokens[end - 1];
    if (first.kind === "op" || last.kind === "op") continue;
    if (first.kind === "math" && LEADING_OPERATOR.test(first.value)) continue;
    if (last.kind === "math" && TRAILING_OPERATOR.test(last.value)) continue;
    mark(start, end, relationId);
    relationId += 1;
  }

  // إعادة البناء بالترتيب الأصلي.
  const nodes: LineNode[] = [];
  let k = 0;
  while (k < tokens.length) {
    const id = inRelation[k];
    if (id === -1) {
      const token = tokens[k];
      if (token.kind === "math") nodes.push({ math: token.value });
      else {
        const last = nodes[nodes.length - 1];
        if (last && "text" in last) last.text += token.value;
        else nodes.push({ text: token.value });
      }
      k += 1;
      continue;
    }
    // داخل العلاقة: الكلمات المتتالية (ومسافاتها الداخلية) طرفٌ نصي واحد؛
    // المؤثّرات والمسافات الفاصلة والصيغ أجزاء مستقلة بنصّها الأصلي.
    const parts: RelationPart[] = [];
    let phrase = "";
    const flush = () => {
      if (phrase) parts.push({ t: phrase });
      phrase = "";
    };
    const startK = k;
    while (k < tokens.length && inRelation[k] === id) {
      const token = tokens[k];
      if (token.kind === "word") phrase += token.value;
      else if (token.kind === "space") {
        const between = k > startK && tokens[k - 1].kind === "word"
          && k + 1 < tokens.length && inRelation[k + 1] === id && tokens[k + 1].kind === "word";
        if (between) phrase += token.value;
        else {
          flush();
          parts.push({ t: token.value });
        }
      } else if (token.kind === "math") {
        flush();
        parts.push({ tex: token.value });
      } else {
        flush();
        parts.push({ t: token.value });
      }
      k += 1;
    }
    flush();
    nodes.push({ relation: parts });
  }
  return nodes;
}

/** تقسيم سطر إلى قطع نص/صيغة بالعلامة `$…$` (كما في دفتر الطالب). */
export function splitDollarMath(text: string): LineSegment[] {
  return text
    .split(/(\$[^$]+\$)/g)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("$") && part.endsWith("$") && part.length > 2 ? { math: part.slice(1, -1) } : { text: part },
    );
}

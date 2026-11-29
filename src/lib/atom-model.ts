/**
 * نموذج درس «الذرّة» — دوال صرفية نقية تعمل في المتصفح وفي الاختبارات.
 *
 * حدود صارمة مضبوطة على صفحات 123–130:
 * - لا نظائر، ولا أيونات، ولا شحنات صافية: كل ذرّة في هذا النموذج متعادلة،
 *   وعدد الإلكترونات = عدد البروتونات دائمًا ولا يمكن فصله عنه.
 * - كل العناصر المتاحة هنا وردت في صفحات الدرس فقط.
 * - لا وحدات كتلة ذرية ولا قيم مترية مضافة.
 *
 * المصدر الوحيد للتعريفات: `docs/review/atom/approved/notebook.txt`.
 */

export interface AtomElement {
  /** العدد الذري Z — عدد البروتونات. */
  z: number;
  /** الرمز الكيميائي كما ورد في صفحات الدرس. */
  symbol: string;
  /** الاسم العربي المستخدم في صفحات الدرس. */
  name: string;
  /** العدد الكلي A = Z + N كما ورد في صفحات الدرس. */
  a: number;
  /** الصفحة التي ورد فيها العنصر في الكتاب. */
  page: number;
}

/**
 * عناصر الدرس فقط: ذرّات ص 125 (هيدروجين، ليثيوم، كربون)، وردت أيضًا في
 * جدول ص 127 وص 129 (ألومنيوم، نيتروجين، كلور، كبريت، بوتاسيوم)، وفي
 * سؤال ص 130 والسؤال ص 127 (حديد، صوديوم).
 */
export const BOOK_ELEMENTS: readonly AtomElement[] = [
  { z: 1, symbol: "H", name: "الهيدروجين", a: 1, page: 125 },
  { z: 3, symbol: "Li", name: "الليثيوم", a: 7, page: 125 },
  { z: 6, symbol: "C", name: "الكربون", a: 12, page: 125 },
  { z: 7, symbol: "N", name: "النيتروجين", a: 14, page: 127 },
  { z: 11, symbol: "Na", name: "الصوديوم", a: 23, page: 127 },
  { z: 13, symbol: "Al", name: "الألومنيوم", a: 27, page: 129 },
  { z: 16, symbol: "S", name: "الكبريت", a: 32, page: 129 },
  { z: 17, symbol: "Cl", name: "الكلور", a: 37, page: 129 },
  { z: 19, symbol: "K", name: "البوتاسيوم", a: 39, page: 129 },
  { z: 26, symbol: "Fe", name: "الحديد", a: 56, page: 130 },
] as const;

/** اسم الذرّة مثال الكتاب ص 125 — الأعداد كما في الرسم حرفيًا. */
export interface BookAtomExample {
  name: string;
  symbol: string;
  protons: number;
  neutrons: number | null;
  electrons: number;
  page: number;
}

export const BOOK_ATOMS_125: readonly BookAtomExample[] = [
  { name: "الهيدروجين", symbol: "H", protons: 1, neutrons: null, electrons: 1, page: 125 },
  { name: "الليثيوم", symbol: "Li", protons: 3, neutrons: 4, electrons: 3, page: 125 },
  { name: "الكربون", symbol: "C", protons: 6, neutrons: 6, electrons: 6, page: 125 },
] as const;

/** أعداد جدول ص 127 (الهيدروجين والليثيوم والكربون) كما يحلّها الطالب. */
export const TABLE_127: readonly {
  name: string;
  protons: number;
  massSum: number;
  neutrons: number;
  electrons: number;
}[] = [
  { name: "هيدروجين", protons: 1, massSum: 1, neutrons: 0, electrons: 1 },
  { name: "ليثيوم", protons: 3, massSum: 7, neutrons: 4, electrons: 3 },
  { name: "كربون", protons: 6, massSum: 12, neutrons: 6, electrons: 6 },
] as const;

/** جدول ص 129 — الرموز ورموزها، والأعداد المطلوبة كاملة. */
export interface SymbolRow {
  symbol: string;
  a: number;
  z: number;
  protons: number;
  neutrons: number;
  electrons: number;
  /** الخانة المعطاة في الكتاب كما هي (لتُعرض وحدها في نسخة السؤال). */
  given: readonly ("z" | "a" | "protons" | "neutrons" | "electrons")[];
}

export const TABLE_129: readonly SymbolRow[] = [
  { symbol: "Al", a: 27, z: 13, protons: 13, neutrons: 14, electrons: 13, given: ["z", "neutrons"] },
  { symbol: "N", a: 14, z: 7, protons: 7, neutrons: 7, electrons: 7, given: ["electrons"] },
  { symbol: "Cl", a: 37, z: 17, protons: 17, neutrons: 20, electrons: 17, given: ["protons"] },
  { symbol: "S", a: 32, z: 16, protons: 16, neutrons: 16, electrons: 16, given: [] },
  { symbol: "K", a: 39, z: 19, protons: 19, neutrons: 20, electrons: 19, given: ["electrons", "a"] },
] as const;

/** العدد الكلي A = عدد البروتونات Z + عدد النيوترونات N. */
export function massNumber(z: number, neutrons: number): number {
  return z + neutrons;
}

/** عدد النيوترونات N = A − Z. */
export function neutronCount(a: number, z: number): number {
  return a - z;
}

/** عدد الإلكترونات في الذرّة المتعادلة = عدد البروتونات = Z. */
export function electronCount(z: number): number {
  return z;
}

/** هل الأعداد تمثّل ذرّة متعادلة؟ (تحقّق داخلي فقط؛ لا يُعرض مفهوم الشحنة الصافية). */
export function isNeutralAtom(protons: number, electrons: number): boolean {
  return protons === electrons;
}

/** العنصر من العدد الذري، ضمن عناصر الدرس فقط. */
export function elementByZ(z: number): AtomElement | undefined {
  return BOOK_ELEMENTS.find((element) => element.z === z);
}

/** العنصر من الرمز الكيميائي. */
export function elementBySymbol(symbol: string): AtomElement | undefined {
  const key = symbol.trim().replace(/^[A-Z][a-z]?/, (m) => m);
  return BOOK_ELEMENTS.find((element) => element.symbol === key);
}

/**
 * قراءة رمز كامل من نوع `X` + A + Z.
 * تُستخدم في المختبر والتمارين لعرض `${}^{A}_{Z}\mathrm{X}$`.
 */
export interface SymbolParts {
  symbol: string;
  a: number;
  z: number;
}

export function parseSymbolParts(symbol: string, a: number, z: number): SymbolParts {
  return { symbol, a, z };
}

/** صيغة KaTeX للرمز `${}^{A}_{Z}\mathrm{X}$`. */
export function symbolTeX(symbol: string, a: number, z: number): string {
  return `{}^{${a}}_{${z}}\\mathrm{${symbol}}`;
}

/** العنصر الأقرب لعدد بروتونات المعطى (ضمن عناصر الدرس) أو undefined. */
export function elementForProtons(protons: number): AtomElement | undefined {
  return elementByZ(protons);
}

/**
 * تحقّق حدود الدرس: مجموع البروتونات والنيوترونات فقط، وكتلة الذرّة تتمثّل
 * بكتلة النواة. تُستعمل في الشرح والاختبارات كتحقّق مفهومي صريح.
 */
export function massOfAtomDependsOn(protons: number, neutrons: number): number {
  return protons + neutrons;
}

/** نطاق أعداد المختبر: 1..26 بروتونًا و0..32 نيوترونًا (ضمن عناصر الدرس). */
export const LAB_LIMITS = { minProtons: 1, maxProtons: 26, maxNeutrons: 32 } as const;

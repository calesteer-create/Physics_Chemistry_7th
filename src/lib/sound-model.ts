/**
 * نموذج درس «الأمواج الصوتية» — دوال صرفية نقية تعمل في المتصفح وفي الاختبارات.
 *
 * حدود صارمة مضبوطة على صفحات 141–152 من كتاب الفيزياء والكيمياء للصف السابع:
 *  - القيم الرقمية الوحيدة المسموح بها هي القيم الواردة في الكتاب:
 *    `20 Hz` و`20000 Hz` (حدّا مدى الإنسان)، `17 m` (عتبة الصدى)،
 *    `0.1 s` (زمن بقاء الإحساس بالصوت)، `340 m.s⁻¹` (سرعة الصوت في الهواء)،
 *    `1400 m.s⁻¹` (القيمة المعطاة في مسألة القارب لسرعة الصوت في الماء)،
 *    وزمن مسألة القارب `0.9 s` والناتج `630 m`، وزمن مسألة آلة التصوير `0.15 s`
 *    والناتج `25.5 m`، ومعطيات مسألة ص 152 (`1000 m` في `6 s`).
 *  - لا طول موجـة ولا `v = λ f` ولا ديسيبل ولا رنين ولا تداخل: هذه خارج نطاق الدرس.
 *  - «فوق الصوتية» و«تحت الصوتية» تصنيفٌ بالتواتر فقط، وليستا أشدّ ولا أضعف.
 *
 * قاعدة الصدق في العلاقات: الكتاب يعطي علاقتين تجريبيتين (الشدّة مع بُعد السامع،
 * والشدّة مع سطح المنبع) بلا صيغة رياضية، فلا يُبنى لهما قانون هنا؛ العلاقة
 * الرياضية الوحيدة في الدرس هي علاقة الصدى الهندسية `d = v × t / 2`.
 */

/** حدّا مدى سمع الإنسان كما في ص 146. */
export const HEARING_MIN_HZ = 20;
export const HEARING_MAX_HZ = 20000;

/** عتبة تمييز الصدى كما في ص 147. */
export const ECHO_MIN_DISTANCE_M = 17;
/** زمن بقاء الإحساس بالصوت في الأذن كما في ص 147 (إثراء). */
export const EAR_PERSISTENCE_S = 0.1;
/** سرعة انتشار الصوت في الهواء كما تُستعمل في الدرس. */
export const SPEED_AIR = 340;
/** قيمة ص 148 المعطاة لسرعة الصوت في الماء في مسألة القارب (ليست ثابتًا عامًّا). */
export const SPEED_WATER_GIVEN = 1400;

export type SoundBand = "infra" | "audible" | "ultra";

/** تصنيف التواتر إلى تحت صوتي / مسموع لدى الإنسان / فوق صوتي (ص 146). */
export function bandOf(frequencyHz: number): SoundBand {
  if (frequencyHz < HEARING_MIN_HZ) return "infra";
  if (frequencyHz > HEARING_MAX_HZ) return "ultra";
  return "audible";
}

export const BAND_LABEL: Record<SoundBand, string> = {
  infra: "أمواج تحت صوتية",
  audible: "أمواج مسموعة لدى الإنسان",
  ultra: "أمواج فوق صوتية",
};

/** هل يسمع الإنسان هذا التواتر؟ (حدّا المدى داخلان في المدى). */
export function isAudibleToHuman(frequencyHz: number): boolean {
  return frequencyHz >= HEARING_MIN_HZ && frequencyHz <= HEARING_MAX_HZ;
}

/* ═══════════════ خصائص الصوت الثلاث ═══════════════ */

/** شكل اهتزاز المنبع (طابع الصوت). */
export type Timbre = "pure" | "rich";
export type Surface = "small" | "medium" | "large";
export type Relative = "lower" | "same" | "higher";

export interface ScopeInputs {
  amplitude: number;
  frequency: number;
  distance: number;
  surface: Surface;
  waveform: Timbre;
}

/** مرجع اختياري للمقارنة، وليس حدًا علميًا لتصنيف الأصوات. */
export const SCOPE_REFERENCE: ScopeInputs = {
  amplitude: 60, frequency: 250, distance: 1, surface: "medium", waveform: "pure",
};

/**
 * موضع تخطيطي على الشاشة، لا شدة مقيسة ولا قانونًا فيزيائيًا.
 * السطح ترتيب لفئات تجربة الكتاب فقط؛ لا يعبّر عن نسب مساحات أو معاملات.
 * التطبيع هنا يتيح رسم أثر كل تحكم عند تثبيت البقية، لا استنتاج علاقة كمية.
 */
export function scopeDisplayLevel({ amplitude, distance, surface }: ScopeInputs): number {
  const surfaceOrder: Record<Surface, number> = { small: 0, medium: 1, large: 2 };
  if (amplitude === 0) return 0;
  return 0.1 + 0.6 * (amplitude / 100 + (10 - distance) / 9.5 + surfaceOrder[surface] / 2) / 3;
}

export function compareScopeValues(value: number, reference: number): Relative {
  const delta = value - reference;
  return Math.abs(delta) < 1e-9 ? "same" : delta > 0 ? "higher" : "lower";
}

/** المؤشرات تقارن بالحالة المرجعية؛ التواتر والطابع لا يدخلان في رسم الشدة. */
export function scopeIndicators(inputs: ScopeInputs) {
  const displayLevel = scopeDisplayLevel(inputs);
  return {
    displayLevel,
    loudness: compareScopeValues(displayLevel, scopeDisplayLevel(SCOPE_REFERENCE)),
    pitch: compareScopeValues(inputs.frequency, SCOPE_REFERENCE.frequency),
    timbre: inputs.waveform,
  };
}

export function timbreOf(waveform: Timbre): Timbre {
  return waveform;
}

/* ═══════════════ الصدى ═══════════════ */

/** زمن رحلة الصوت كاملة (ذهابًا وإيابًا) لبُعد حاجز معيّن. */
export function echoTimeS(distanceM: number, speedMs: number): number {
  return (2 * distanceM) / speedMs;
}

/** المسافة إلى الحاجز من الزمن الكامل: d = v × t / 2. */
export function echoDistanceM(timeS: number, speedMs: number): number {
  return (speedMs * timeS) / 2;
}

/**
 * هل يُسمع الصدى منفصلًا؟ الشرط: زمن الرحلة الكاملة لا يقلّ عن زمن بقاء
 * الإحساس في الأذن (0.1 s)، أي أن البُعد لا يقلّ عن 17 m في الهواء.
 */
export function echoIsDistinct(timeS: number): boolean {
  return timeS >= EAR_PERSISTENCE_S;
}

/** أقلّ بُعد حاجز يُسمع عنده صدى في وسط سرعته v (ص 147–149). */
export function minimumEchoDistanceM(speedMs: number): number {
  return echoDistanceM(EAR_PERSISTENCE_S, speedMs);
}

/* ═══════════════ مسائل الكتاب ═══════════════ */

/** ص 148: مسألة القارب — الزمن إلى القاع ثم العمق. */
export function boatDepth(depthTimeS = 0.9, speedMs = SPEED_WATER_GIVEN) {
  const oneWayS = depthTimeS / 2;
  return { oneWayS, depthM: speedMs * oneWayS };
}

/** ص 149: أقلّ بُعد حاجز في الهواء (340 m/s × 0.1 s ÷ 2). */
export function airEchoMinimumDistanceM(speedMs = SPEED_AIR) {
  return echoDistanceM(EAR_PERSISTENCE_S, speedMs);
}

/** ص 152 — المسألة الأولى: سرعة الصوت من مسافة وجدار وزمن صدى. */
export function speedFromEcho(distanceM: number, timeS: number): number {
  return (2 * distanceM) / timeS;
}

/** ص 152 — المسألة الثانية: آلة التصوير الفوق صوتية. */
export function cameraDistanceM(timeS = 0.15, speedMs = SPEED_AIR): number {
  return echoDistanceM(timeS, speedMs);
}

/**
 * قراءة المنحنيات الثلاثة في ص 152 (السؤال الثالث).
 *
 * تُقاس السعة من قمّة المنحنى، والتواتر من عدد الدورات في المدة نفسها.
 * النتيجة كما في الكتاب: أكبر سعة (ب)، وأكبر ارتفاع (أ) لأن دوراته أكثر،
 * وأقل تواتر (ج).
 */
export interface CurveReading {
  /** السعة النسبية المقروءة من الرسم (0…1). */
  amplitude: number;
  /** عدد الدورات الكاملة في المدة المعروضة. */
  cycles: number;
}

export function readCurves(curves: Record<"a" | "b" | "c", CurveReading>) {
  const entries = Object.entries(curves) as [keyof typeof curves, CurveReading][];
  const largestAmplitude = entries.reduce((best, cur) => (cur[1].amplitude > best[1].amplitude ? cur : best))[0];
  const largestPitch = entries.reduce((best, cur) => (cur[1].cycles > best[1].cycles ? cur : best))[0];
  const lowestFrequency = entries.reduce((best, cur) => (cur[1].cycles < best[1].cycles ? cur : best))[0];
  return { largestAmplitude, largestPitch, lowestFrequency };
}

/** قيم المنحنيات الثلاثة كما ترسمها المنصة (مطابقة للشكل في ص 152). */
export const BOOK_CURVES: Record<"a" | "b" | "c", CurveReading> = {
  a: { amplitude: 0.5, cycles: 9 },
  b: { amplitude: 0.8, cycles: 3 },
  c: { amplitude: 0.5, cycles: 2 },
};

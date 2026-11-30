/**
 * عزل اتجاهي في السياقات النصية الخالصة فقط — حيث لا يمكن تضمين وسوم HTML
 * ولا KaTeX، مثل نص `<option>` داخل `<select>` الأصلي.
 *
 * علامات العزل في Unicode (UAX #9) هي المكافئ النصي الرسمي لـ
 * `dir="ltr"` + `unicode-bidi: isolate`: لا تقلب أي رمز يدويًا ولا تضيف مسافة؛
 * فقط تحصر التعبير الرياضي في نطاق LTR مستقل، فيظهر «Z = 3» بترتيبه لا «3 = Z».
 * علامات غير مرئية وعرضها صفر.
 */
export const LRI = "\u2066";
export const PDI = "\u2069";

/** تعبير رياضي (رموز/أعداد/مؤثّرات) معزول باتجاه LTR. */
export function ltrIsolate(expression: string): string {
  return `${LRI}${expression}${PDI}`;
}

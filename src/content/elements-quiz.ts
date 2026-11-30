import { rich } from "@/lib/atom-rich";
const R=rich, C=String.raw;
/** الإجابات والتفسيرات محلية ولا تُعرض قبل التسليم. */
export const elementsQuestions = [
  {q:"ما تعريف العنصر؟", choices:["مادة من نوع واحد من الذرّات", "مادة من نوعين بالضرورة", "أي خليط من مادتين"], answer:0, explanation:"العنصر مادة نقية تتكون من نوع واحد من الذرّات."},
  {q:C`الأوزون $\mathrm{O}_{3}$ مركّب.`,choices:["صحيح", "خطأ"],answer:1,explanation:"الأوزون يتكون من ذرّات الأكسجين وحدها فهو صورة لعنصر الأكسجين."},
  {q:C`كم ذرّة أكسجين في $\mathrm{CO}_{2}$؟`,choices:["واحدة", "اثنتان", "ثلاث"],answer:1,explanation:"العدد السفلي 2 يتبع رمز الأكسجين."},
  {q:C`كم ذرّة هيدروجين في $\mathrm{C}_{2}\mathrm{H}_{5}\mathrm{OH}$؟`,choices:["5", "6", "1"],answer:1,explanation:"نجمع خمس ذرّات من الجزء الأول وذرّة من الجزء الأخير."},
  {q:C`ما الفرق بين $\mathrm{O}_{2}$ و$\mathrm{O}_{3}$؟`,choices:["كلّ منهما عنصر مختلف", "عدد ذرّات الأكسجين في الجزيء", "نوع الذرّات مختلف"],answer:1,explanation:"كلاهما صورتان للعنصر نفسه، لكن الجزيء يحوي ذرّتين أو ثلاثاً."},
  {q:C`صيغة $\mathrm{NaCl}$ تصف جزيئاً منفرداً مثل الماء.`,choices:["صحيح", "خطأ"],answer:1,explanation:"الصيغة تبين أبسط نسبة بين مكونات الشبكة ولا تعني جزيئاً منفرداً."},
  {q:C`ما صيغة جزيء من ذرّة نتروجين وثلاث ذرّات هيدروجين؟`,choices:[C`$\mathrm{NH}_{3}$`,C`$\mathrm{N}_{3}\mathrm{H}$`,C`$\mathrm{NH}$`],answer:0,explanation:"العدد السفلي 3 يتبع رمز الهيدروجين."},
  {q:C`أي رمز يدل على الكلور؟`,choices:[C`$\mathrm{C}$`,C`$\mathrm{Cl}$`,C`$\mathrm{Ca}$`],answer:1,explanation:"الرمز Cl للكلور، وC للكربون."},
  {q:C`كم نوعاً من الذرّات يوجد في $\mathrm{HNO}_{3}$؟`,choices:["1", "2", "3"],answer:2,explanation:"الصيغة تحوي الهيدروجين والنتروجين والأكسجين: ثلاثة أنواع."},
  {q:"أي إجراء يقلّل خطر التسمّم بأحادي أكسيد الكربون؟",choices:["تشغيل المحرّك في مكان مغلق", "صيانة أجهزة الاحتراق والتهوية واستخدام كاشف", "إغلاق فتحات التهوية"],answer:1,explanation:"الصيانة والتهوية والكاشف تساعد على تقليل خطر تراكم الغاز السام."},
].map((x,i) => ({...x,id:`elements-${i+1}`, numericAnswer: ({2:"2",3:"6",8:"3"} as Record<number,string>)[i], kind: [2,3,8].includes(i) ? "fill" as const : [1,5].includes(i) ? "tf" as const : "mcq" as const, prompt:R(x.q), options:x.choices.map(R), explain:R(x.explanation)}));

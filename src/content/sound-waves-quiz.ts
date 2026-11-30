/**
 * اختبار مستقل لدرس «الأمواج الصوتية» (`quiz-sound-waves-10`).
 *
 * عشرة أسئلة مستقلّة تمامًا عن أسئلة الكتاب: ٤ اختيار من متعدد، ٢ صحيح/خطأ،
 * ٢ إكمال رقمي، ١ ترتيب تفاعلي، ١ تفسير (اختيار مبنيّ على العلّة الفيزيائية).
 * ثلاثة مستويات: ٣ أساسي، ٤ متوسط، ٣ متقدم.
 *
 * الأسئلة فقط تُرسل إلى المتصفح في الحمولة الأولى؛ مفاتيح الإجابة والتفسيرات
 * في وحدة عميل منفصلة (`sound-waves-answers.ts`) ولا تُعرض قبل التسليم.
 *
 * حدود الدرس مضبوطة هنا: لا طول موجـة ولا v = λ f، ولا ديسيبل، ولا رنين ولا
 * تداخل، ولا أرقام خارج قيم الكتاب (20، 20000، 17، 0.1، 340، 1400).
 */
import type { FigureRef, QuizPublic, QuizQuestion, Rich } from "@/content/types";
import { rich } from "@/lib/atom-rich";

export type SoundQuizLevel = "أساسي" | "متوسط" | "متقدم";
export type SoundQuizKind = "mcq" | "tf" | "fill" | "ordering";

interface SoundQuizMeta<K extends SoundQuizKind> {
  level: SoundQuizLevel;
  kind: K;
  unit?: string;
}

/** سؤال ترتيب تفاعلي: البنود مخلوطة، والنسق المعتمد في وحدة المفاتيح فقط. */
export interface SoundQuizOrderingQuestion extends SoundQuizMeta<"ordering"> {
  id: string;
  type: "ordering";
  prompt: Rich;
  items: Rich[];
}

export type SoundQuizQuestion =
  | (Extract<QuizQuestion, { type: "mcq" }> & SoundQuizMeta<"mcq">)
  | (Extract<QuizQuestion, { type: "tf" }> & SoundQuizMeta<"tf">)
  | (Extract<QuizQuestion, { type: "fill" }> & SoundQuizMeta<"fill">)
  | SoundQuizOrderingQuestion;

export type SoundQuizPublic = Omit<QuizPublic, "questions"> & {
  questions: SoundQuizQuestion[];
};

const R = (s: string): Rich => rich(s);
const C = String.raw;

const CURVES_FIG: FigureRef = {
  id: "quiz-sound-curves",
  kind: "svg",
  src: "sound-book-curves",
  alt: "المنحنيات الثلاثة لسؤال الكتاب الثالث",
  bookPage: 152,
  reproduction: "redrawn",
  notebook: false,
};

const HEARING_FIG: FigureRef = {
  id: "quiz-sound-hearing",
  kind: "svg",
  src: "sound-hearing-range",
  alt: "شكل حدود سمع الإنسان",
  bookPage: 146,
  reproduction: "redrawn",
  notebook: false,
};

const ECHO_FIG: FigureRef = {
  id: "quiz-sound-echo",
  kind: "svg",
  src: "sound-echo",
  alt: "ظاهرة الصدى: ذهاب الموجة وانعكاسها",
  bookPage: 147,
  reproduction: "redrawn",
  notebook: false,
};

export const soundQuizMeta = {
  id: "quiz-sound-waves-10",
  lessonSlug: "sound-waves",
  title: "اختبار الدرس الثالث — الأمواج الصوتية",
  description:
    "عشرة أسئلة مستقلة بثلاثة مستويات، منها ترتيب تفاعلي، بتصحيح محلي وتفسيرات بعد التسليم فقط.",
  durationMin: 20,
  curricular: true,
} as const;

export const soundQuizPublic: SoundQuizPublic = {
  ...soundQuizMeta,
  questions: [
    {
      id: "sound-1",
      type: "mcq",
      kind: "mcq",
      level: "أساسي",
      prompt: R("ما الخاصية التي تُقابل سعة اهتزاز المنبع الصوتي؟"),
      options: [R("شدّة الصوت"), R("ارتفاع الصوت"), R("طابع الصوت"), R("سرعة الصوت")],
    },
    {
      id: "sound-2",
      type: "tf",
      kind: "tf",
      level: "أساسي",
      prompt: R(C`زيادة تواتر المنبع تجعل الصوت أقوى (أكبر شدّة).`),
    },
    {
      id: "sound-3",
      type: "mcq",
      kind: "mcq",
      level: "أساسي",
      prompt: R("ما مدى الأمواج المسموعة لدى الإنسان؟"),
      options: [
        R(C`من $20\,\mathrm{Hz}$ إلى $20000\,\mathrm{Hz}$`),
        R(C`من $0\,\mathrm{Hz}$ إلى $20000\,\mathrm{Hz}$`),
        R(C`من $20\,\mathrm{Hz}$ إلى $2000\,\mathrm{Hz}$`),
        R(C`أعلى من $20000\,\mathrm{Hz}$ فقط`),
      ],
    },
    {
      id: "sound-4",
      type: "fill",
      kind: "fill",
      level: "متوسط",
      prompt: R(C`صدى وصل بعد $t = 4\,\mathrm{s}$ في الهواء الذي سرعة الصوت فيه $340\,\mathrm{m\,s^{-1}}$. ما بُعد الحاجز بالأمتار؟`),
      placeholder: "اكتب البُعد بالمتر",
      unit: C`\mathrm{m}`,
    },
    {
      id: "sound-5",
      type: "mcq",
      kind: "mcq",
      level: "متوسط",
      prompt: R("ما العلّة الفيزيائية لاختلاف طابع الصوت بين منبعين؟"),
      options: [
        R("اختلاف شكل اهتزاز المنبع الصوتي"),
        R("اختلاف تواتر اهتزاز الموجة"),
        R("اختلاف سعة اهتزاز المنبع"),
        R("اختلاف بُعد السامع عن المنبع"),
      ],
    },
    {
      id: "sound-6",
      type: "tf",
      kind: "tf",
      level: "متوسط",
      prompt: R(C`في الهواء يُسمع الصدى منفصلًا عن الصوت الأصلي إذا كان بُعد الحاجز أقلّ من $17\,\mathrm{m}$.`),
      figure: ECHO_FIG,
    },
    {
      id: "sound-7",
      type: "fill",
      kind: "fill",
      level: "متوسط",
      prompt: R(C`مرسل صوتي في سفينة بعث موجة إلى القاع فعاد صدىها بعد $t = 1.2\,\mathrm{s}$، وسرعة الصوت في الماء المعطاة $1400\,\mathrm{m\,s^{-1}}$. ما العمق بالأمتار؟`),
      placeholder: "اكتب العمق بالمتر",
      unit: C`\mathrm{m}`,
    },
    {
      id: "sound-8",
      type: "mcq",
      kind: "mcq",
      level: "متقدم",
      prompt: R("ثلاثة أصوات لها الشدّة والارتفاع نفساهما وتصدر عن ثلاثة منابيع مختلفة. ما الذي يميّز بينها؟"),
      options: [R("الطابع"), R("الشدّة"), R("الارتفاع"), R("سرعة انتشارها")],
    },
    {
      id: "sound-9",
      type: "mcq",
      kind: "mcq",
      level: "متقدم",
      prompt: R("في المنحنيات الثلاثة المسجّلة في المدة نفسها، أي موجة لها أقلّ تواتر؟"),
      options: [R("الموجة (ج)"), R("الموجة (أ)"), R("الموجة (ب)"), R("لها التواتر نفسه")],
      figure: CURVES_FIG,
    },
    {
      id: "sound-10",
      type: "ordering",
      kind: "ordering",
      level: "متقدم",
      prompt: R("رتّب خطوات حدوث الصدى وسماعه من الأول إلى الأخير."),
      items: [
        R("يصدر المنبع الصوتي اهتزازًا ينتقل في الهواء كموجة."),
        R("تصل الموجة إلى حاجز متسع على بُعد مناسب فتنعكس."),
        R("تعود الموجة المنعكسة إلى أذن السامع بعد الرحلة كاملة."),
        R("تميّز الأذن الصدى عن الصوت الأصلي إذا كان الزمن كافيًا."),
      ],
    },
  ],
};

/** النسخة المرسلة إلى المتصفح: الأسئلة فقط، بلا مفاتيح ولا تفسيرات. */
export function sanitizeSoundQuiz(): SoundQuizPublic {
  return {
    ...soundQuizPublic,
    questions: soundQuizPublic.questions.map((question) => ({ ...question })),
  };
}

export const SOUND_QUIZ_IDS = soundQuizPublic.questions.map((question) => question.id);
export const SOUND_QUIZ_LEVELS = soundQuizPublic.questions.reduce<Record<string, number>>((acc, question) => {
  acc[question.level] = (acc[question.level] ?? 0) + 1;
  return acc;
}, {});
export { HEARING_FIG as SOUND_QUIZ_HEARING_FIG };

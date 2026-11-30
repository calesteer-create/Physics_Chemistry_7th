/**
 * اختبار مستقل لدرس «الذرّة» (الوحدة الرابعة، ص 123–130).
 *
 * عشرة أسئلة مستقلة: ٤ اختيار من متعدد، ٢ صح/خطأ، ٣ إكمال رقمي، و١ ترتيب
 * تفاعلي حقيقي. ثلاثة مستويات: ٣ أساسية، ٤ متوسطة، ٣ متقدمة.
 * الأسئلة فقط تُرسل إلى المتصفح في الحمولة الأولى؛ مفاتيح الإجابة والتفسيرات
 * في وحدة عميل منفصلة (`atom-answers.ts`) ولا تُعرض قبل التسليم.
 *
 * حدود الدرس مضبوطة هنا: لا نظائر (لا سؤال يقارن ذرّتين لهما Z نفسه، ولا عن
 * تغيير النيوترونات مع تثبيت البروتونات)، ولا أيونات ولا شحنات صافية، ولا
 * وحدات كتلة ذرية، ولا عناصر خارج صفحات الدرس.
 */
import type { FigureRef, QuizPublic, QuizQuestion, Rich } from "@/content/types";
import { atomFigure, rich } from "@/lib/atom-rich";

export type AtomQuizLevel = "أساسي" | "متوسط" | "متقدم";
export type AtomQuizKind = "mcq" | "tf" | "fill" | "ordering";

interface AtomQuizMeta<K extends AtomQuizKind> {
  level: AtomQuizLevel;
  kind: K;
  /** وحدة الإجابة إن وُجدت — للعرض فقط، وليست مفتاح إجابة. */
  unit?: string;
}

/** سؤال ترتيب تفاعلي: البنود مخلوطة، والنسق المعتمد في وحدة المفاتيح فقط. */
export interface AtomQuizOrderingQuestion extends AtomQuizMeta<"ordering"> {
  id: string;
  type: "ordering";
  prompt: Rich;
  items: Rich[];
  figure?: FigureRef;
}

export type AtomQuizQuestion =
  | (Extract<QuizQuestion, { type: "mcq" }> & AtomQuizMeta<"mcq">)
  | (Extract<QuizQuestion, { type: "tf" }> & AtomQuizMeta<"tf">)
  | (Extract<QuizQuestion, { type: "fill" }> & AtomQuizMeta<"fill">)
  | AtomQuizOrderingQuestion;

export type AtomQuizPublic = Omit<QuizPublic, "questions"> & {
  questions: AtomQuizQuestion[];
};

const R = (s: string): Rich => rich(s);

const T = {
  carbon: String.raw`{}^{12}_{6}\mathrm{C}`,
  al: String.raw`{}^{27}_{13}\mathrm{Al}`,
  fe: String.raw`{}^{56}_{26}\mathrm{Fe}`,
  cl: String.raw`{}^{37}_{17}\mathrm{Cl}`,
  s: String.raw`{}^{32}_{16}\mathrm{S}`,
  generic: String.raw`{}^{A}_{Z}\mathrm{X}`,
  // `{N}` متغيّر (عدد النيوترونات)، لا وحدة النيوتن التي ينصّبها منسّق الوحدات.
  aLaw: String.raw`A=Z+{N}`,
  nLaw: String.raw`{N}=A-Z`,
} as const;

const MODEL_FIG = atomFigure(
  "quiz-atom-model",
  "atom-model",
  "رسم مكوّنات الذرّة من صفحة 124",
  124,
);

const THREE_ELEMENTS_FIG = atomFigure(
  "quiz-atom-three",
  "atom-three-elements",
  "ذرّات الهيدروجين والليثيوم والكربون من صفحة 125",
  125,
);

export const atomQuizMeta = {
  id: "quiz-atom-8",
  lessonSlug: "atom",
  title: "اختبار الدرس الأول — الذرّة",
  description:
    "عشرة أسئلة مستقلة بثلاثة مستويات، منها ترتيب تفاعلي، بتصحيح محلي وتفسيرات بعد التسليم فقط.",
  durationMin: 20,
  curricular: true,
} as const;

/** الأسئلة العامة — بلا إجابات ولا تفسيرات ولا ترتيب صحيح. */
export const atomQuizPublic: AtomQuizPublic = {
  ...atomQuizMeta,
  questions: [
    {
      id: "atom-1",
      type: "mcq",
      kind: "mcq",
      level: "أساسي",
      prompt: R("أيّ الجسيمات يحدّد هوية العنصر؟"),
      options: [
        R("النيوترونات"),
        R("البروتونات"),
        R("الإلكترونات"),
        R("النواة كما هي"),
      ],
      figure: MODEL_FIG,
    },
    {
      id: "atom-2",
      type: "tf",
      kind: "tf",
      level: "أساسي",
      prompt: R("الإلكترونات جسيمات تقع داخل النواة."),
    },
    {
      id: "atom-3",
      type: "mcq",
      kind: "mcq",
      level: "أساسي",
      prompt: R("كتلة الذرّة تتمثّل بكتلة…"),
      options: [
        R("الإلكترونات فقط"),
        R("النواة"),
        R("الفراغ حول النواة"),
        R("مجموع كتل الإلكترونات والبروتونات"),
      ],
    },
    {
      id: "atom-4",
      type: "fill",
      kind: "fill",
      level: "متوسط",
      prompt: R(`ذرّة عددها الذري $Z=13$ وعددها الكلي $A=27$. ما عدد النيوترونات فيها؟`),
      placeholder: "اكتب عدد النيوترونات",
    },
    {
      id: "atom-5",
      type: "tf",
      kind: "tf",
      level: "متوسط",
      prompt: R("في الذرّة المتعادلة كهربائياً، عدد الإلكترونات يساوي عدد النيوترونات."),
    },
    {
      id: "atom-6",
      type: "fill",
      kind: "fill",
      level: "متوسط",
      prompt: R("ذرّة فيها $19$ بروتوناً و$20$ نيوتروناً. ما عددها الكلي $A$؟"),
      placeholder: "اكتب العدد الكلي",
    },
    {
      id: "atom-7",
      type: "mcq",
      kind: "mcq",
      level: "متوسط",
      prompt: R(`في الرمز $${T.fe}$ ما عدد البروتونات في نواة الذرّة؟`),
      options: [R("$26$"), R("$30$"), R("$56$"), R("$82$")],
    },
    {
      id: "atom-8",
      type: "fill",
      kind: "fill",
      level: "متقدم",
      prompt: R(`في الرمز $${T.cl}$ ما عدد النيوترونات في نواة الذرّة؟`),
      placeholder: "اكتب عدد النيوترونات",
    },
    {
      id: "atom-9",
      type: "mcq",
      kind: "mcq",
      level: "متقدم",
      prompt: R("ذرّة متعادلة فيها $16$ إلكتروناً و$16$ نيوتروناً. أيّ رمز يعبّر عنها؟"),
      options: [R(`$${T.s}$`), R(`$${T.cl}$`), R(`$${T.al}$`), R(`$${T.carbon}$`)],
    },
    {
      id: "atom-10",
      type: "ordering",
      kind: "ordering",
      level: "متقدم",
      prompt: R(`رتّب خطوات إيجاد عدد النيوترونات في ذرّة معطاة بالرمز $${T.generic}$.`),
      // البنود معروضة بترتيب مختلط (كما تُعرض للطالب)، والنسق الصحيح في
      // `atomOrderingKey` = [1, 0, 3, 2]؛ أي أن الترتيب الابتدائي لا يكشف الحل.
      items: [
        R("أقرأ العدد الذري $Z$ المكتوب أسفل رمز العنصر."),
        R("أقرأ العدد الكلي $A$ المكتوب أعلى رمز العنصر."),
        R("أتحقّق من النتيجة مع عدد البروتونات وعدد الإلكترونات في الذرّة المتعادلة."),
        R(`أحسب عدد النيوترونات بالعلاقة $${T.nLaw}$.`),
      ],
    },
  ],
};

/**
 * النسخة المرسلة إلى المتصفح: الأسئلة فقط، بلا مفاتيح ولا تفسيرات.
 * (الأسئلة معرفة أصلًا بلا حقول إجابة، وهذه الدالة تضمن بقاء ذلك صريحًا.)
 */
export function sanitizeAtomQuiz(): AtomQuizPublic {
  return {
    ...atomQuizPublic,
    questions: atomQuizPublic.questions.map((question) => ({ ...question })),
  };
}

export const ATOM_QUIZ_IDS = atomQuizPublic.questions.map((question) => question.id);
export const ATOM_QUIZ_LEVELS = atomQuizPublic.questions.reduce<Record<string, number>>((acc, question) => {
  acc[question.level] = (acc[question.level] ?? 0) + 1;
  return acc;
}, {});
export { T as ATOM_QUIZ_TEX };

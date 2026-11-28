import type { Lesson, LessonBlock } from "@/content/types";

// Historical fixture retains the original string-based check options.
type LegacyCheck = Omit<Extract<LessonBlock, { type: "check" }>, "options"> & { options: string[] };
type LegacyLesson = Omit<Lesson, "stages"> & { stages: (Omit<Lesson["stages"][number], "blocks"> & { blocks: (Exclude<LessonBlock, { type: "check" }> | LegacyCheck)[] })[] };

export const forceOnOneSupportLesson: LegacyLesson = {
  slug: "forces-on-one-support",
  unitSlug: "unit-1",
  number: "الدرس الثالث",
  title: "القوى على حامل واحد",
  subtitle: "كيف نحسب محصلة قوتين على خط واحد؟ وكيف نفسر الفعل ورد الفعل؟",
  status: "published",
  curricular: true,
  sources: [{ label: "كتاب الفيزياء والكيمياء — الصف السابع", pages: "29–38" }],
  duration: "95 دقيقة",
  labWidget: "one-support-lab",
  objectives: [
    "يوضح بالرسم القوى على حامل واحد.",
    "يحدد عناصر محصلة قوتين على حامل واحد وبجهة واحدة.",
    "يحدد عناصر محصلة قوتين على حامل واحد وبجهتين متعاكستين.",
    "يتعرف تجريبياً إلى القوتين المتعاكستين مباشرة.",
    "يشرح بأسلوبه الخاص مبدأ الفعل ورد الفعل.",
    "يذكر بعض تطبيقات مبدأ الفعل ورد الفعل في الحياة.",
  ],
  stages: [
    {
      id: "warmup",
      blocks: [
        { type: "heading", text: "إذا أثرت قوتان في اللحظة نفسها، من الذي يحدد النتيجة؟" },
        {
          type: "paragraph",
          rich: [{ t: "في بداية الدرس يعرض الكتاب كتابًا على طاولة تؤثر فيه قوتان متعاكستان. هذا مثال بسيط لكنه يفتح سؤالًا عميقًا: عندما تؤثر قوتان على الجسم نفسه وعلى نفس المستقيم، هل نجمعهما أم نطرحهما؟ وكيف نعرف جهة الحركة؟" }],
        },
        {
          type: "figure",
          figure: { id: "book-table-intro", kind: "svg", src: "book-on-table", alt: "كتاب على طاولة تؤثر فيه قوتان على حامل واحد", bookPage: 29, reproduction: "redrawn", notebook: true },
          caption: [{ t: "القوتان في الشكل تقعان على نفس الحامل، لكن في جهتين مختلفتين." }],
        },
        {
          type: "check",
          question: [{ t: "إذا أثرت قوتان متساويتان ومتعاكستان على نفس الحامل، فالمحصلة:" }],
          options: ["تساوي المجموع", "تساوي صفرًا", "تساوي القوة الأكبر"],
          correct: 1,
          explain: [{ t: "عندما تتساوى شدتا القوتين وتتعاكسان في الجهة على نفس الحامل، تلغي كل واحدة أثر الأخرى فتكون المحصلة صفرًا." }],
        },
      ],
    },
    {
      id: "concept",
      blocks: [
        { type: "heading", text: "القوى على حامل واحد (ص 29–30)", book: true },
        {
          type: "definition",
          title: "القوى على حامل واحد",
          book: true,
          rich: [{ t: "هي القوى التي تؤثر وفق مستقيم واحد." }],
        },
        {
          type: "paragraph",
          rich: [{ t: "أوضح مثال على ذلك لعبة شد الحبل: الحبل نفسه يمثل الحامل الذي تؤثر وفقه القوتان، ولهذا يسهل تحليل النتيجة النهائية للحركة." }],
        },
        {
          type: "figure",
          figure: { id: "rope-fig", kind: "svg", src: "tug-of-war", alt: "تجربة شد الحبل", bookPage: 30, reproduction: "redrawn", notebook: true },
          caption: [{ t: "الحبل هو حامل القوتين، لأن كلا الشخصين يشدان على المستقيم نفسه." }],
        },
        {
          type: "figure",
          figure: { id: "car-pullers-fig", kind: "svg", src: "car-pullers", alt: "سيارة يسحبها أشخاص عدة", bookPage: 30, reproduction: "redrawn", notebook: false },
          caption: [{ t: "قوى متعددة في الجهة نفسها وعلى نفس الحامل تتجمع في محصلة أكبر تساعد على سحب السيارة." }],
        },
      ],
    },
    {
      id: "explain",
      blocks: [
        { type: "heading", text: "محصلة قوتين على حامل واحد وبجهة واحدة (ص 31–32)", book: true },
        {
          type: "definition",
          title: "المحصلة في الجهة نفسها",
          book: true,
          rich: [{ t: "محصلة قوتين على حامل واحد وبجهة واحدة هي قوة واحدة عناصرها: نقطة التأثير المشتركة، نفس الحامل، نفس الجهة، وشدتها مجموع شدتي القوتين." }],
        },
        {
          type: "law",
          name: "قانون المحصلة في الجهة نفسها",
          book: true,
          formula: "F = F_1 + F_2",
          symbols: [
            { sym: "F", meaning: "شدة المحصلة", unit: "N" },
            { sym: "F_1", meaning: "شدة القوة الأولى", unit: "N" },
            { sym: "F_2", meaning: "شدة القوة الثانية", unit: "N" },
          ],
        },
        {
          type: "figure",
          figure: { id: "same-dir", kind: "svg", src: "resultant-same-direction", alt: "محصلة قوتين بجهة واحدة", bookPage: 31, reproduction: "redrawn", notebook: true },
          caption: [{ t: "عندما تكون الجهتان متماثلتين، يزداد طول شعاع المحصلة لأنه يساوي مجموع الشدتين." }],
        },
        {
          type: "example",
          title: "التطبيق المحلول من ص 32",
          book: true,
          steps: [
            [{ t: "قوتان على حامل واحد وبجهة واحدة شدتهما " }, { tex: "F_1 = 20\,N" }, { t: " و " }, { tex: "F_2 = 30\,N" }, { t: "." }],
            [{ t: "القانون: " }, { tex: "F = F_1 + F_2" }],
            [{ t: "التعويض: " }, { tex: "F = 20 + 30" }],
          ],
          result: [{ tex: "F = 50\,N" }],
        },

        { type: "heading", text: "محصلة قوتين على حامل واحد وبجهتين متعاكستين (ص 33–34)", book: true },
        {
          type: "definition",
          title: "المحصلة في جهتين متعاكستين",
          book: true,
          rich: [{ t: "إذا أثرت قوتان على حامل واحد وبجهتين متعاكستين، فإن جهة المحصلة تكون جهة القوة الأكبر، وشدتها تساوي الفرق بين شدتي القوتين." }],
        },
        {
          type: "law",
          name: "قانون المحصلة في جهتين متعاكستين",
          book: true,
          formula: "F = F_2 - F_1 \;\; \text{إذا كانت} \; F_2 > F_1",
          symbols: [
            { sym: "F", meaning: "شدة المحصلة", unit: "N" },
            { sym: "F_1", meaning: "القوة الأصغر", unit: "N" },
            { sym: "F_2", meaning: "القوة الأكبر", unit: "N" },
          ],
        },
        {
          type: "figure",
          figure: { id: "opposite-exp", kind: "svg", src: "opposite-forces-ring", alt: "تجربة ربيعتين متعاكستين", bookPage: 33, reproduction: "redrawn", notebook: false },
          caption: [{ t: "في تجربة الحلقة والربيعتين يتحدد اتجاه الحركة بجهة القوة الأكبر." }],
        },
        {
          type: "figure",
          figure: { id: "opposite-solved", kind: "svg", src: "resultant-opposite-forces", alt: "تمثيل محصلة قوتين متعاكستين", bookPage: 34, reproduction: "redrawn", notebook: true },
          caption: [{ t: "المحصلة أصغر من القوة الأكبر وتبقى في جهتها لأنها ناتجة عن فرق الشدتين." }],
        },
        {
          type: "example",
          title: "التطبيق المحلول من ص 34",
          book: true,
          steps: [
            [{ t: "قوتان متعاكستان على حامل واحد شدتهما " }, { tex: "F_1 = 20\,N" }, { t: " و " }, { tex: "F_2 = 30\,N" }, { t: "." }],
            [{ t: "بما أن " }, { tex: "F_2 > F_1" }, { t: " فجهة المحصلة هي جهة " }, { tex: "F_2" }, { t: "." }],
            [{ t: "القانون: " }, { tex: "F = F_2 - F_1" }],
            [{ t: "التعويض: " }, { tex: "F = 30 - 20" }],
          ],
          result: [{ tex: "F = 10\,N" }],
        },

        { type: "heading", text: "القوتان المتعاكستان مباشرة", book: true },
        {
          type: "definition",
          title: "القوتان المتعاكستان مباشرة",
          book: true,
          rich: [{ t: "هما قوتان منطبقتان حاملاً، متعاكستان جهة، ومتساويتان شدة، لهما نقطة تأثير مشتركة." }],
        },
        {
          type: "figure",
          figure: { id: "direct-opp", kind: "svg", src: "direct-opposite-equal", alt: "القوتان المتعاكستان مباشرة", bookPage: 34, reproduction: "redrawn", notebook: true },
          caption: [{ t: "عندما تتساوى شدتا القوتين المتعاكستين مباشرة تكون المحصلة صفرًا." }],
        },

        { type: "heading", text: "مبدأ الفعل ورد الفعل (ص 35–36)", book: true },
        {
          type: "definition",
          title: "مبدأ الفعل ورد الفعل",
          book: true,
          rich: [{ t: "لكل فعل رد فعل يطبق عليه حامل ويعاكسه جهة ويساويه شدة." }],
        },
        {
          type: "figure",
          figure: { id: "action-reaction-fig", kind: "svg", src: "action-reaction", alt: "مبدأ الفعل ورد الفعل بالمغناطيسين والبالون", bookPage: 35, reproduction: "redrawn", notebook: true },
          caption: [{ t: "في المغناطيسين والبالون نلاحظ بوضوح أن كل تأثير يقابله تأثير مساوٍ له ومعاكس في الجهة." }],
        },
        {
          type: "note",
          tone: "warn",
          rich: [{ t: "قوتا الفعل ورد الفعل لا تؤثران في الجسم نفسه، لذلك لا تلغي إحداهما الأخرى. كل قوة تؤثر في جسم مختلف." }],
        },
      ],
    },
    {
      id: "lab",
      blocks: [
        { type: "heading", text: "مختبر القوى على حامل واحد" },
        {
          type: "paragraph",
          rich: [{ t: "في هذا المختبر ستبني المحصلة بنفسك: جرّب حالة الجمع، ثم حالة الطرح، ثم أطلق بالونًا افتراضيًا على سلك لترى الفعل ورد الفعل في صورة حركية مباشرة." }],
        },
      ],
    },
    {
      id: "check",
      blocks: [
        { type: "heading", text: "تحقق سريع" },
        {
          type: "check",
          question: [{ t: "إذا كانت القوتان على حامل واحد وبجهة واحدة، فالمحصلة تُحسب من خلال:" }],
          options: ["الطرح", "الجمع", "القسمة"],
          correct: 1,
          explain: [{ t: "لأن القوتين تتعاونان في الجهة نفسها، فالمحصلة تساوي مجموع الشدتين." }],
        },
        {
          type: "check",
          question: [{ t: "قوتان متعاكستان شدتهما " }, { tex: "50\,N" }, { t: " و " }, { tex: "80\,N" }, { t: ". ما شدة المحصلة؟" }],
          options: ["130 N", "30 N", "0 N"],
          correct: 1,
          explain: [{ tex: "F = 80 - 50 = 30\,N" }, { t: " وتكون الجهة جهة القوة الأكبر." }],
        },
      ],
    },
    {
      id: "apply",
      blocks: [
        { type: "heading", text: "طبّق ما تعلمته" },
        {
          type: "example",
          title: "مسألة شد الحبل بين فريقين (ص 36)",
          book: true,
          steps: [
            [{ t: "الفريق الأول: " }, { tex: "230 + 350 + 220 = 800\,N" }],
            [{ t: "الفريق الثاني: " }, { tex: "360 + 340 = 700\,N" }],
            [{ t: "بما أن القوتين متعاكستان على حامل واحد: " }, { tex: "F = F' - F'' = 800 - 700" }],
          ],
          result: [{ tex: "F = 100\,N" }, { t: " وتكون الجهة جهة الفريق الأول، لذلك هو الفائز." }],
        },
      ],
    },
    {
      id: "quiz",
      blocks: [
        { type: "heading", text: "اختبر نفسك — أسئلة الكتاب (ص 37–38)", book: true },
        {
          type: "paragraph",
          rich: [{ t: "أسئلة الكتاب موجودة هنا بتصميم تفاعلي مستقل. أجب أولًا ثم راجع الحل عند الحاجة. كما يوجد اختبار إلكتروني مستقل من 10 أسئلة غير مأخوذة من الكتاب." }],
        },
      ],
    },
    {
      id: "review",
      blocks: [
        { type: "heading", text: "تعلمت" },
        {
          type: "list",
          book: true,
          items: [
            [{ t: "القوى على حامل واحد هي القوى التي تؤثر وفق مستقيم واحد." }],
            [{ t: "محصلة قوتين على حامل واحد وبجهة واحدة تعطى بالعلاقة " }, { tex: "F = F_1 + F_2" }, { t: "." }],
            [{ t: "محصلة قوتين على حامل واحد وبجهتين متعاكستين تعطى بالعلاقة " }, { tex: "F = F_2 - F_1" }, { t: " إذا كانت القوة الثانية أكبر." }],
            [{ t: "القوتان المتعاكستان مباشرة متساويتان في الشدة ومتعاكستان في الجهة، ومحصّلتهما صفر." }],
            [{ t: "لكل فعل رد فعل يساويه شدة ويعاكسه جهة ويطبق على حامل نفسه." }],
          ],
        },
      ],
    },
  ],
  notebook: [
    { kind: "h1", text: "القوى على حامل واحد — الدرس الثالث" },
    { kind: "h2", text: "أولاً: تعريف القوى على حامل واحد" },
    {
      kind: "definition",
      title: "القوى على حامل واحد",
      rich: [{ t: "القوى التي تؤثر وفق مستقيم واحد." }],
    },
    { kind: "h2", text: "ثانياً: محصلة قوتين بجهة واحدة" },
    {
      kind: "definition",
      title: "استنتاج الجهة نفسها",
      rich: [{ t: "إذا أثرت قوتان على حامل واحد وبجهة واحدة فإن المحصلة قوة واحدة عناصرها: نقطة التأثير المشتركة، نفس الحامل، نفس الجهة، وشدتها مجموع شدتي القوتين." }],
    },
    {
      kind: "law",
      name: "القانون",
      formula: "F = F_1 + F_2",
      symbols: [
        { sym: "F", meaning: "شدة المحصلة", unit: "N" },
        { sym: "F_1", meaning: "القوة الأولى", unit: "N" },
        { sym: "F_2", meaning: "القوة الثانية", unit: "N" },
      ],
    },
    {
      kind: "draw",
      instruction: [{ t: "ارسم شعاعين " }, { tex: "\vec{F_1}" }, { t: " و " }, { tex: "\vec{F_2}" }, { t: " في نفس الجهة وعلى نفس الحامل، ثم ارسم شعاع المحصلة " }, { tex: "\vec{F}" }, { t: " أطول منهما في نفس الجهة." }],
      figure: { id: "same-nb", kind: "svg", src: "resultant-same-direction", alt: "محصلة قوتين بجهة واحدة للدفتر", bookPage: 31, reproduction: "redrawn", notebook: true },
    },
    { kind: "h2", text: "ثالثاً: محصلة قوتين بجهتين متعاكستين" },
    {
      kind: "definition",
      title: "استنتاج الجهتين المتعاكستين",
      rich: [{ t: "إذا أثرت قوتان على حامل واحد وبجهتين متعاكستين فإن المحصلة تكون جهة القوة الأكبر، وشدتها الفرق بين شدتي القوتين." }],
    },
    {
      kind: "law",
      name: "القانون",
      formula: "F = F_2 - F_1 \;\; \text{إذا كانت} \; F_2 > F_1",
      symbols: [
        { sym: "F", meaning: "شدة المحصلة", unit: "N" },
        { sym: "F_1", meaning: "القوة الأصغر", unit: "N" },
        { sym: "F_2", meaning: "القوة الأكبر", unit: "N" },
      ],
    },
    {
      kind: "draw",
      instruction: [{ t: "ارسم شعاعين متعاكسين على حامل واحد، ثم ارسم المحصلة في جهة القوة الأكبر وأقصر منها طولًا." }],
      figure: { id: "opp-nb", kind: "svg", src: "resultant-opposite-forces", alt: "محصلة قوتين متعاكستين للدفتر", bookPage: 34, reproduction: "redrawn", notebook: true },
    },
    { kind: "h2", text: "رابعاً: القوتان المتعاكستان مباشرة" },
    {
      kind: "definition",
      title: "القوتان المتعاكستان مباشرة",
      rich: [{ t: "هما قوتان منطبقتان حاملاً، متعاكستان جهة، ومتساويتان شدة، لهما نقطة تأثير مشتركة." }],
    },
    { kind: "h2", text: "خامساً: مبدأ الفعل ورد الفعل" },
    {
      kind: "definition",
      title: "مبدأ الفعل ورد الفعل",
      rich: [{ t: "لكل فعل رد فعل يطبق عليه حامل ويعاكسه جهة ويساويه شدة." }],
    },
    {
      kind: "important",
      rich: [{ t: "قوتا الفعل ورد الفعل لا تؤثران في الجسم نفسه، لذلك لا تلغي إحداهما الأخرى." }],
    },
    {
      kind: "checklist",
      items: [
        "كتبت تعريف القوى على حامل واحد",
        "كتبت قانون المحصلة في الجهة نفسها F = F1 + F2",
        "كتبت قانون المحصلة في جهتين متعاكستين F = F2 - F1",
        "رسمت الحالتين مع تسمية الأسهم والجهة",
        "كتبت تعريف القوتين المتعاكستين مباشرة",
        "كتبت مبدأ الفعل ورد الفعل",
      ],
    },
  ],
  quizId: "quiz-one-support-3",
};

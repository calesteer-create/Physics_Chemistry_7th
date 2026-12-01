"use client";

/**
 * الرسوم الأصلية لدرس «الأمواج الصوتية» (الوحدة الرابعة — الدرس الثالث، ص 141–152).
 *
 * عشرة رسوم، لكل واحد نسختان: لوحة واسعة ولوحة هاتف تحملان المعلومات والتسميات
 * نفسها بترتيب مختلف. كل صيغة رياضية تمرّ عبر `Label` (KaTeX معزول LTR)، وكل
 * تسمية عربية عبر `ArabicLabel`، وكل جملة فيها علاقة عبر `RichLabel`.
 *
 * قيود الدرس المطبَّقة هنا:
 * - لا رقم في المخططات إلا ما ورد في الكتاب (`20 Hz`، `20000 Hz`، `17 m`،
 *   `0.1 s`، `340 m.s⁻¹`، `1400 m.s⁻¹`)، والأشرطة التي تُقرأ تقديريًا مسوّاة
 *   صراحةً بـ «نطاق تقريبي يُقرأ من الشكل».
 * - كل منحنى موجة «رسم تخطيطي» ولا يُقيَّم منه قيمة فيزيائية مطلقة.
 * - الطابع يعتمد شكل الاهتزاز فقط؛ فلا تُرسم قيمته من التواتر ولا من السعة.
 */
import type { ReactNode } from "react";
import type { Rich } from "@/content/types";
import { rich } from "@/lib/atom-rich";
import { BOOK_CURVES, HEARING_MAX_HZ, HEARING_MIN_HZ } from "@/lib/sound-model";
import {
  AmplitudeMark,
  ArabicLabel,
  Backdrop,
  C,
  Carrier,
  Dual,
  Ear,
  Label,
  Microphone,
  PeriodMark,
  Reflector,
  RichLabel,
  SchematicBadge,
  ScopeScreen,
  Title,
  TuningFork,
  Vector,
  WaveFronts,
  Waveform,
} from "./sound-drawing";

const T = {
  hz: String.raw`\mathrm{Hz}`,
  f20: String.raw`20\,\mathrm{Hz}`,
  f20000: String.raw`20000\,\mathrm{Hz}`,
  d17: String.raw`17\,\mathrm{m}`,
  t01: String.raw`0.1\,\mathrm{s}`,
  vAir: String.raw`340\,\mathrm{m\,s^{-1}}`,
  vWater: String.raw`1400\,\mathrm{m\,s^{-1}}`,
  law: String.raw`d=v\times\dfrac{t}{2}`,
  d: String.raw`d`,
  v: String.raw`v`,
  t: String.raw`t`,
  weak: String.raw`\text{صوت ضعيف}`,
  strong: String.raw`\text{صوت قوي}`,
  low: String.raw`\text{صوت غليظ}`,
  high: String.raw`\text{صوت حاد}`,
} as const;

const REL: Record<string, Rich> = {
  freq: [{ tex: String.raw`\text{التواتر}=\text{عدد الاهتزازات في الثانية}` }],
  loudSource: [{ tex: String.raw`\text{الشدّة}=\text{سعة اهتزاز المنبع}` }],
  pitchFreq: [{ tex: String.raw`\text{الارتفاع}=\text{تواتر الموجة}` }],
  timbreShape: [{ tex: String.raw`\text{الطابع}=\text{شكل اهتزاز المنبع}` }],
  echoLaw: [{ tex: String.raw`d=v\times\dfrac{t}{2}` }],
  audible: [{ tex: String.raw`\text{مسموع لدى الإنسان}` }],
};

function Panel({ w, h }: { w: number; h: number }) {
  return <Backdrop w={w} h={h} />;
}

/* ═══════════════ ١) التهيئة: الإسعاف والدلفين — ص 141 ═══════════════ */

function SoundOpeningFigure() {
  const wide = (
    <>
      <Panel w={900} h={340} />
      <Title w={900} text="كيف نعرف ما لا نراه؟" sub="الصوت يصل قبل أن نرى مصدره" />
      <SchematicBadge w={900} />

      {/* سيارة إسعاف */}
      <g transform="translate(70 110)">
        <rect x={0} y={40} width={210} height={72} rx={10} fill="#f4f7fa" stroke={C.metalEdge} strokeWidth={2.2} />
        <path d="M210 62 H256 L286 96 V112 H210 Z" fill="#f4f7fa" stroke={C.metalEdge} strokeWidth={2.2} strokeLinejoin="round" />
        <rect x={232} y={72} width={34} height={24} rx={4} fill="#cfe4f2" stroke={C.metalEdge} strokeWidth={1.4} />
        <rect x={16} y={54} width={70} height={40} rx={5} fill="#e8f1f7" stroke={C.metalEdge} strokeWidth={1.3} />
        <line x1={51} y1={58} x2={51} y2={90} stroke={C.source} strokeWidth={5} />
        <line x1={35} y1={74} x2={67} y2={74} stroke={C.source} strokeWidth={5} />
        <rect x={150} y={30} width={34} height={12} rx={5} fill={C.source} />
        <circle cx={54} cy={116} r={16} fill="#2f3d4d" />
        <circle cx={54} cy={116} r={6.5} fill="#b9c6d2" />
        <circle cx={244} cy={116} r={16} fill="#2f3d4d" />
        <circle cx={244} cy={116} r={6.5} fill="#b9c6d2" />
        <ArabicLabel at={[143, 196]} text="سيارة إسعاف" size={16} weight={900} />
      </g>
      {/* جبهات موجية من السيارة */}
      <WaveFronts cx={360} cy={190} radii={[26, 48, 70]} direction="right" color={C.waveSoft} width={2} />
      <Vector from={[368, 190]} to={[452, 190]} color={C.wave} />
      <ArabicLabel at={[412, 172]} text="موجة صوتية" size={13.5} color={C.wave} />
      <Ear at={[500, 182]} scale={1.15} />
      <ArabicLabel at={[500, 240]} text="نسمعه" size={14} weight={900} />

      {/* دلفين */}
      <g transform="translate(620 100)">
        <rect x={0} y={0} width={220} height={112} rx={12} fill={C.water} stroke={C.waterEdge} strokeWidth={2} />
        <path d="M28 66 C46 40 96 34 132 48 C150 55 166 68 176 78 C150 84 120 82 96 78 C72 74 48 74 28 66 Z" fill="#5f8fa8" stroke="#3d6a80" strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M96 40 L106 22 L118 42 Z" fill="#5f8fa8" stroke="#3d6a80" strokeWidth={1.6} strokeLinejoin="round" />
        <circle cx={48} cy={60} r={2.6} fill="#1f3b49" />
        <ArabicLabel at={[110, 132]} text="الدلفين يسمع صدى صوته" size={14} weight={900} />
      </g>
      <WaveFronts cx={700} cy={140} radii={[18, 34]} direction="left" color={C.wave} width={1.8} />

      <ArabicLabel at={[450, 286]} text="في الحالتين: مصدر لا نراه، وموجة تصل إلى أذننا أو إلى الدلفين فتُعلمه بما حوله" size={14} color={C.ink2} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={520} />
      <Title w={400} text="كيف نعرف ما لا نراه؟" sub="الصوت يصل قبل أن نرى مصدره" size={18} />
      <SchematicBadge w={400} />

      <g transform="translate(40 104)">
        <rect x={0} y={30} width={170} height={58} rx={9} fill="#f4f7fa" stroke={C.metalEdge} strokeWidth={2} />
        <path d="M170 48 H206 L230 76 V90 H170 Z" fill="#f4f7fa" stroke={C.metalEdge} strokeWidth={2} strokeLinejoin="round" />
        <rect x={12} y={42} width={54} height={32} rx={4} fill="#e8f1f7" stroke={C.metalEdge} strokeWidth={1.2} />
        <line x1={39} y1={45} x2={39} y2={71} stroke={C.source} strokeWidth={4} />
        <line x1={26} y1={58} x2={52} y2={58} stroke={C.source} strokeWidth={4} />
        <circle cx={44} cy={92} r={12} fill="#2f3d4d" />
        <circle cx={196} cy={92} r={12} fill="#2f3d4d" />
        <ArabicLabel at={[115, 138]} text="سيارة إسعاف" size={14} weight={900} />
      </g>
      <WaveFronts cx={300} cy={176} radii={[20, 36]} direction="right" color={C.waveSoft} width={1.8} />
      <Ear at={[336, 168]} scale={0.95} />
      <ArabicLabel at={[330, 216]} text="نسمعه" size={13} weight={900} />

      <g transform="translate(70 240)">
        <rect x={0} y={0} width={260} height={120} rx={12} fill={C.water} stroke={C.waterEdge} strokeWidth={2} />
        <path d="M40 78 C60 52 118 46 158 60 C176 67 194 80 206 90 C176 96 140 94 112 90 C84 86 60 86 40 78 Z" fill="#5f8fa8" stroke="#3d6a80" strokeWidth={1.8} strokeLinejoin="round" />
        <path d="M112 52 L122 34 L136 54 Z" fill="#5f8fa8" stroke="#3d6a80" strokeWidth={1.6} strokeLinejoin="round" />
        <ArabicLabel at={[130, 146]} text="الدلفين يسمع صدى صوته" size={14} weight={900} />
      </g>
      <WaveFronts cx={324} cy={282} radii={[14, 26]} direction="left" color={C.wave} width={1.6} />

      <g transform="translate(20 400)">
        <rect x={0} y={0} width={360} height={92} rx={12} fill="rgba(31,95,156,0.06)" stroke="rgba(31,95,156,0.25)" strokeWidth={1.4} />
        <RichLabel at={[180, 30]} rich={rich("مصدر لا نراه، وموجة تصل إلى أذننا")} width={330} size={14} color={C.ink2} />
        <RichLabel at={[180, 58]} rich={rich("أو إلى الدلفين فتُعلمه بما حوله")} width={330} size={14} color={C.ink2} />
      </g>
    </>
  );

  return (
    <Dual
      title="مقدمة الدرس: سيارة الإسعاف والدلفين"
      desc="سيارة إسعاف تقترب ونسمع صوتها قبل رؤيتها، ودلفين يطلق موجات صوتية ويستقبل صدىها ليعرف ما حوله."
      wideBox="0 0 900 340"
      narrowBox="0 0 400 520"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٢) الرنانة والاهتزاز — ص 142 ═══════════════ */

function SoundForkVibrationFigure() {
  const wide = (
    <>
      <Panel w={900} h={320} />
      <Title w={900} text="أطرق الرنانة ثم ألمسها" sub="الأجسام المهتزّة تصدر أصواتًا (ص 142)" />
      <SchematicBadge w={900} />

      {/* الحالة ١: بعد الطرق، الفرعان يهتزّان */}
      <g transform="translate(120 90)">
        <rect x={-60} y={86} width={160} height={54} rx={8} fill={C.wood} stroke={C.woodEdge} strokeWidth={2} />
        <TuningFork at={[20, 40]} scale={0.92} showVibration />
        <ArabicLabel at={[20, 172]} text="١) بعد الطرق: الفرعان يهتزّان" size={14} weight={900} />
        <RichLabel at={[20, 200]} rich={rich("ونسمع صوتًا")} width={220} size={13.5} color={C.green} />
      </g>

      {/* الحالة ٢: بعد اللمس، الاهتزاز يتوقّف */}
      <g transform="translate(520 90)">
        <rect x={-60} y={86} width={160} height={54} rx={8} fill={C.wood} stroke={C.woodEdge} strokeWidth={2} />
        <TuningFork at={[20, 40]} scale={0.92} />
        <path d="M-46 6 C-10 -14 22 10 60 -6 C86 -18 104 2 96 18" fill="none" stroke={C.source} strokeWidth={2.4} strokeDasharray="6 4" />
        <circle cx={96} cy={18} r={5} fill={C.source} />
        <ArabicLabel at={[20, 172]} text="٢) بعد اللمس: الاهتزاز يتوقّف" size={14} weight={900} />
        <RichLabel at={[20, 200]} rich={rich("فيتوقّف الصوت")} width={220} size={13.5} color={C.source} />
      </g>

      <Carrier from={[250, 106]} to={[400, 106]} />
      <ArabicLabel at={[325, 96]} text="لمس" size={13} color={C.ink2} />
      <ArabicLabel at={[450, 268]} text="الاهتزاز سبب الصوت، وليس نتيجةً له" size={14.5} color={C.gold} weight={900} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={520} />
      <Title w={400} text="أطرق الرنانة ثم ألمسها" sub="الأجسام المهتزّة تصدر أصواتًا (ص 142)" size={17} />
      <SchematicBadge w={400} />

      <g transform="translate(110 110)">
        <rect x={-48} y={74} width={136} height={46} rx={7} fill={C.wood} stroke={C.woodEdge} strokeWidth={2} />
        <TuningFork at={[20, 32]} scale={0.78} showVibration />
        <ArabicLabel at={[20, 150]} text="١) يهتزّ ← نسمع" size={13.5} weight={900} />
      </g>
      <g transform="translate(110 280)">
        <rect x={-48} y={74} width={136} height={46} rx={7} fill={C.wood} stroke={C.woodEdge} strokeWidth={2} />
        <TuningFork at={[20, 32]} scale={0.78} />
        <path d="M-34 8 C-6 -8 20 10 48 -4" fill="none" stroke={C.source} strokeWidth={2} strokeDasharray="5 4" />
        <ArabicLabel at={[20, 150]} text="٢) نلمسه ← يتوقّف" size={13.5} weight={900} />
      </g>

      <g transform="translate(20 430)">
        <rect x={0} y={0} width={360} height={70} rx={12} fill="rgba(138,90,0,0.07)" stroke="rgba(138,90,0,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 24]} rich={rich("الاهتزاز سبب الصوت،")} width={330} size={13.5} color={C.gold} />
        <RichLabel at={[180, 50]} rich={rich("وليس نتيجةً له")} width={330} size={13.5} color={C.gold} />
      </g>
    </>
  );

  return (
    <Dual
      title="رنانة على صندوق خشبي: الاهتزاز والصوت"
      desc="رنانة مثبّتة على صندوق خشبي: بعد الطرق تهتزّ فرعاها فيُسمع الصوت، وعند لمس أحد الفرعين يتوقّف الاهتزاز فيتوقّف الصوت."
      wideBox="0 0 900 320"
      narrowBox="0 0 400 520"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٣) الشدّة على شاشة الراسم — ص 143 ═══════════════ */

function SoundLoudnessWaveformFigure() {
  const wide = (
    <>
      <Panel w={900} h={360} />
      <Title w={900} text="شدّة الصوت على شاشة الراسم" sub="طرق خفيف ثم طرق أقوى — التواتر نفسه (ص 143)" />
      <SchematicBadge w={900} />

      {/* سلسلة القياس */}
      <g transform="translate(40 90)">
        <TuningFork at={[28, 34]} scale={0.5} />
        <ArabicLabel at={[28, 86]} text="منبع" size={12.5} color={C.ink2} />
        <Vector from={[64, 30]} to={[104, 30]} color={C.wave} width={2.6} />
        <Microphone at={[128, 28]} scale={0.72} />
        <ArabicLabel at={[128, 86]} text="مجهرة" size={12.5} color={C.ink2} />
        <Vector from={[158, 30]} to={[198, 30]} color={C.wave} width={2.6} />
        <rect x={214} y={-4} width={86} height={62} rx={8} fill={C.screen} stroke={C.metalEdge} strokeWidth={2.4} />
        <polyline points="222,27 232,10 242,44 252,10 262,44 272,10 282,44 292,27" fill="none" stroke={C.screenGlow} strokeWidth={1.8} />
        <ArabicLabel at={[257, 86]} text="راسم الاهتزاز" size={12.5} color={C.ink2} />
      </g>
      <ArabicLabel at={[102, 60]} text="سلسلة القياس: اهتزاز ← هواء ← إشارة كهربائية ← شاشة" size={13} color={C.ink2} />

      {/* الشاشة أ: طرق خفيف */}
      <ScopeScreen x={40} y={148} w={360} h={150} label="(أ) طرق خفيف">
        <Waveform x={52} y={168} w={336} h={110} amplitude={0.34} cycles={4} color={C.screenGlow} width={2.4} />
      </ScopeScreen>
      <AmplitudeMark x={200} yTop={197} yAxis={223} color={C.violet} />
      <RichLabel at={[220, 316]} rich={rich(T.weak)} width={160} size={13} color={C.ink2} />

      {/* الشاشة ب: طرق أقوى */}
      <ScopeScreen x={480} y={148} w={360} h={150} label="(ب) طرق أقوى">
        <Waveform x={492} y={168} w={336} h={110} amplitude={0.9} cycles={4} color={C.screenGlow} width={2.4} />
      </ScopeScreen>
      <AmplitudeMark x={640} yTop={173} yAxis={223} color={C.violet} />
      <RichLabel at={[660, 316]} rich={rich(T.strong)} width={160} size={13} color={C.ink2} />

      <ArabicLabel at={[450, 340]} text="السعة أكبر والمسافة بين الاهتزازات لم تتغيّر ← الشدّة تغيّرت، والتواتر لم يتغيّر" size={13.5} color={C.gold} weight={900} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={620} />
      <Title w={400} text="شدّة الصوت على الشاشة" sub="طرق خفيف ثم أقوى — التواتر نفسه" size={18} />
      <SchematicBadge w={400} />

      <g transform="translate(30 98)">
        <TuningFork at={[24, 26]} scale={0.4} />
        <Vector from={[50, 22]} to={[80, 22]} color={C.wave} width={2.2} />
        <Microphone at={[96, 20]} scale={0.55} />
        <Vector from={[118, 22]} to={[148, 22]} color={C.wave} width={2.2} />
        <rect x={160} y={0} width={60} height={46} rx={7} fill={C.screen} stroke={C.metalEdge} strokeWidth={2} />
        <polyline points="166,23 174,10 182,36 190,10 198,36 206,10 214,23" fill="none" stroke={C.screenGlow} strokeWidth={1.5} />
        <ArabicLabel at={[190, 66]} text="منبع ← مجهرة ← راسم" size={12} color={C.ink2} />
      </g>

      <ScopeScreen x={24} y={168} w={352} h={120} label="(أ) خفيف">
        <Waveform x={34} y={184} w={332} h={88} amplitude={0.34} cycles={4} color={C.screenGlow} width={2.2} />
      </ScopeScreen>
      <RichLabel at={[100, 308]} rich={rich(T.weak)} width={140} size={12.5} color={C.ink2} />

      <ScopeScreen x={24} y={330} w={352} h={120} label="(ب) أقوى">
        <Waveform x={34} y={346} w={332} h={88} amplitude={0.9} cycles={4} color={C.screenGlow} width={2.2} />
      </ScopeScreen>
      <RichLabel at={[100, 470]} rich={rich(T.strong)} width={140} size={12.5} color={C.ink2} />

      <g transform="translate(20 500)">
        <rect x={0} y={0} width={360} height={96} rx={12} fill="rgba(138,90,0,0.07)" stroke="rgba(138,90,0,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 28]} rich={rich("السعة أكبر، والمسافة بين")} width={330} size={13} color={C.gold} />
        <RichLabel at={[180, 52]} rich={rich("الاهتزازات لم تتغيّر")} width={330} size={13} color={C.gold} />
        <RichLabel at={[180, 76]} rich={rich("← الشدّة تغيّرت والتواتر ثابت")} width={330} size={12.5} color={C.ink2} />
      </g>
    </>
  );

  return (
    <Dual
      title="أثر قوة الطرق في شكل الموجة على راسم الاهتزاز"
      desc="منبع صوتي ومجهرة وراسم اهتزاز إلكتروني: طرق خفيف يعطي موجة صغيرة السعة، وطرق أقوى يعطي موجة أكبر سعة بالمسافة الزمنية نفسها بين الاهتزازات."
      wideBox="0 0 900 360"
      narrowBox="0 0 400 620"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٤) عاملان يؤثّران في الشدّة — ص 144 ═══════════════ */

function SoundLoudnessFactorsFigure() {
  const wide = (
    <>
      <Panel w={900} h={320} />
      <Title w={900} text="نتيجتان تجريبيتان في الشدّة" sub="من تجربة الكتاب ص 144 — لا صيغة رياضية لهما" />
      <SchematicBadge w={900} />

      {/* بُعد السامع */}
      <g transform="translate(60 96)">
        <circle cx={30} cy={96} r={13} fill={C.source} />
        <ArabicLabel at={[30, 132]} text="المنبع" size={13} color={C.ink2} />
        <WaveFronts cx={30} cy={96} radii={[34, 56, 78]} direction="right" color={C.waveSoft} width={1.6} />
        <Ear at={[126, 84]} scale={0.85} />
        <ArabicLabel at={[126, 132]} text="قريب" size={12.5} color={C.green} />
        <Ear at={[248, 84]} scale={0.85} />
        <ArabicLabel at={[248, 132]} text="بعيد" size={12.5} color={C.source} />
        <Carrier from={[52, 40]} to={[122, 66]} />
        <Carrier from={[52, 40]} to={[242, 66]} />
        <RichLabel at={[150, 24]} rich={rich("شدّة أعلى عند القريب")} width={260} size={13} color={C.green} />
        <RichLabel at={[150, 172]} rich={rich("تزداد الشدّة بنقصان بُعد السامع")} width={330} size={13} color={C.ink2} />
      </g>

      {/* سطح المنبع */}
      <g transform="translate(486 96)">
        <circle cx={22} cy={96} r={7} fill={C.source} />
        <WaveFronts cx={22} cy={96} radii={[20, 34]} color={C.waveSoft} width={1.4} />
        <Ear at={[96, 84]} scale={0.8} />
        <ArabicLabel at={[22, 132]} text="سطح صغير" size={12.5} color={C.ink2} />
        <rect x={252} y={56} width={22} height={80} rx={5} fill={C.source} />
        <WaveFronts cx={274} cy={96} radii={[26, 44, 62]} direction="right" color={C.waveSoft} width={1.6} />
        <Ear at={[356, 84]} scale={0.8} />
        <ArabicLabel at={[274, 152]} text="سطح أكبر" size={12.5} color={C.green} />
        <RichLabel at={[200, 24]} rich={rich("سطح أكبر ← شدّة أعلى في التجربة")} width={330} size={13} color={C.green} />
        <RichLabel at={[200, 190]} rich={rich("نتيجة في ظروف التجربة، لا تُعمَّم")} width={330} size={12.5} color={C.gold} />
      </g>
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={540} />
      <Title w={400} text="نتيجتان تجريبيتان في الشدّة" sub="من تجربة الكتاب ص 144" size={17} />
      <SchematicBadge w={400} />

      <g transform="translate(24 110)">
        <circle cx={18} cy={40} r={9} fill={C.source} />
        <WaveFronts cx={18} cy={40} radii={[28, 44]} direction="right" color={C.waveSoft} width={1.5} />
        <Ear at={[104, 30]} scale={0.7} />
        <ArabicLabel at={[104, 70]} text="قريب" size={12} color={C.green} />
        <Ear at={[220, 30]} scale={0.7} />
        <ArabicLabel at={[220, 70]} text="بعيد" size={12} color={C.source} />
        <RichLabel at={[180, 108]} rich={rich("تزداد الشدّة بنقصان بُعد السامع")} width={340} size={12.5} color={C.ink2} />
      </g>

      <g transform="translate(24 260)">
        <circle cx={18} cy={40} r={5} fill={C.source} />
        <WaveFronts cx={18} cy={40} radii={[16, 26]} color={C.waveSoft} width={1.3} />
        <ArabicLabel at={[18, 74]} text="سطح صغير" size={11.5} color={C.ink2} />
        <rect x={220} y={10} width={18} height={60} rx={5} fill={C.source} />
        <WaveFronts cx={238} cy={40} radii={[22, 36]} direction="right" color={C.waveSoft} width={1.5} />
        <ArabicLabel at={[238, 96]} text="سطح أكبر" size={11.5} color={C.green} />
        <RichLabel at={[180, 130]} rich={rich("تزداد الشدّة بزيادة سطح المنبع")} width={340} size={12.5} color={C.ink2} />
      </g>

      <g transform="translate(20 440)">
        <rect x={0} y={0} width={360} height={70} rx={12} fill="rgba(138,90,0,0.07)" stroke="rgba(138,90,0,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 24]} rich={rich("نتيجتان في ظروف التجربة،")} width={330} size={12.5} color={C.gold} />
        <RichLabel at={[180, 50]} rich={rich("ولا تُعمَّمان على كل المنابع")} width={330} size={12.5} color={C.gold} />
      </g>
    </>
  );

  return (
    <Dual
      title="أثر بُعد السامع وسطح المنبع في شدّة الصوت"
      desc="الشدّة تزداد بنقصان بُعد السامع عن المنبع، وتزداد بزيادة سطح المنبع الصوتي؛ وهما نتيجتان تجريبيتان في ظروف تجربة الكتاب."
      wideBox="0 0 900 320"
      narrowBox="0 0 400 540"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٥) الارتفاع والتواتر — ص 144–145 ═══════════════ */

function SoundPitchWaveformFigure() {
  const wide = (
    <>
      <Panel w={900} h={340} />
      <Title w={900} text="ارتفاع الصوت والتواتر" sub="السعة نفسها، والتواتر مختلف (ص 144–145)" />
      <SchematicBadge w={900} />

      <ScopeScreen x={40} y={86} w={370} h={150} label="(أ) رنانة ذات تواتر أعلى">
        <Waveform x={52} y={104} w={346} h={112} amplitude={0.55} cycles={9} color={C.screenGlow} width={2.3} />
      </ScopeScreen>
      <RichLabel at={[230, 258]} rich={rich(T.high)} width={180} size={13} color={C.ink2} />
      <PeriodMark x1={52 + (346 / 9) * 1} x2={52 + (346 / 9) * 2} y={272} color={C.green} />

      <ScopeScreen x={490} y={86} w={370} h={150} label="(ب) رنانة ذات تواتر أقل">
        <Waveform x={502} y={104} w={346} h={112} amplitude={0.55} cycles={3} color={C.screenGlow} width={2.3} />
      </ScopeScreen>
      <RichLabel at={[680, 258]} rich={rich(T.low)} width={180} size={13} color={C.ink2} />
      <PeriodMark x1={502 + (346 / 3) * 0.4} x2={502 + (346 / 3) * 1.4} y={272} color={C.green} />

      <RichLabel at={[450, 306]} rich={REL.pitchFreq} width={620} size={14} color={C.gold} />
      <ArabicLabel at={[450, 328]} text="عدد الدورات في المدة نفسها أكبر ← تواتر أكبر ← صوت أحدّ" size={13} color={C.ink2} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={520} />
      <Title w={400} text="ارتفاع الصوت والتواتر" sub="السعة نفسها والتواتر مختلف" size={18} />
      <SchematicBadge w={400} />

      <ScopeScreen x={24} y={98} w={352} h={120} label="(أ) تواتر أعلى">
        <Waveform x={34} y={114} w={332} h={88} amplitude={0.55} cycles={9} color={C.screenGlow} width={2.1} />
      </ScopeScreen>
      <RichLabel at={[110, 238]} rich={rich(T.high)} width={150} size={12.5} color={C.ink2} />
      <PeriodMark x1={34 + (332 / 9)} x2={34 + (332 / 9) * 2} y={250} color={C.green} />

      <ScopeScreen x={24} y={276} w={352} h={120} label="(ب) تواتر أقل">
        <Waveform x={34} y={292} w={332} h={88} amplitude={0.55} cycles={3} color={C.screenGlow} width={2.1} />
      </ScopeScreen>
      <RichLabel at={[110, 416]} rich={rich(T.low)} width={150} size={12.5} color={C.ink2} />
      <PeriodMark x1={34 + (332 / 3) * 0.4} x2={34 + (332 / 3) * 1.4} y={428} color={C.green} />

      <g transform="translate(20 452)">
        <rect x={0} y={0} width={360} height={52} rx={12} fill="rgba(138,90,0,0.07)" stroke="rgba(138,90,0,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 26]} rich={REL.pitchFreq} width={330} size={13} color={C.gold} />
      </g>
    </>
  );

  return (
    <Dual
      title="علاقة ارتفاع الصوت بتواتر الموجة"
      desc="منحنيان لهما السعة نفسها: الأول دوراته أكثر في المدة نفسها فيكون تواتره أكبر وصوته أحدّ، والثاني دوراته أقل فيكون أغْلظ."
      wideBox="0 0 900 340"
      narrowBox="0 0 400 520"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٦) طابع الصوت — ص 145–146 ═══════════════ */

function SoundTimbreFigure() {
  const wide = (
    <>
      <Panel w={900} h={330} />
      <Title w={900} text="طابع الصوت: شكل الاهتزاز" sub="السعة والتواتر متساويان، والشكل مختلف (ص 146)" />
      <SchematicBadge w={900} />

      <ScopeScreen x={40} y={86} w={250} h={140} label="منبع أول (شكل بسيط)">
        <Waveform x={50} y={104} w={230} h={104} amplitude={0.6} cycles={4} color={C.screenGlow} width={2.2} />
      </ScopeScreen>
      <ScopeScreen x={330} y={86} w={250} h={140} label="منبع ثانٍ (شكل مركّب)">
        <Waveform x={340} y={104} w={230} h={104} amplitude={0.6} cycles={4} shape="rich" color={C.screenGlow} width={2.2} />
      </ScopeScreen>

      <g transform="translate(612 92)">
        <rect x={0} y={0} width={250} height={130} rx={12} fill="rgba(15,107,82,0.06)" stroke="rgba(15,107,82,0.3)" strokeWidth={1.4} />
        <RichLabel at={[125, 30]} rich={rich("الشكل نفسه؟ لا")} width={220} size={13.5} color={C.ink2} />
        <RichLabel at={[125, 58]} rich={rich("السعة والتواتر متساويان")} width={230} size={13} color={C.ink2} />
        <RichLabel at={[125, 86]} rich={rich("والأذن تميّز الصوتين")} width={230} size={13} color={C.ink2} />
      </g>

      <RichLabel at={[450, 262]} rich={REL.timbreShape} width={640} size={14.5} color={C.gold} />
      <ArabicLabel at={[450, 292]} text="تسمع الآلات المختلفة وهي تعزف المقطوعة ذاتها، فتميّز كل واحدة بطابعها" size={13.5} color={C.ink2} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={500} />
      <Title w={400} text="طابع الصوت: شكل الاهتزاز" sub="السعة والتواتر متساويان" size={17} />
      <SchematicBadge w={400} />

      <ScopeScreen x={24} y={98} w={352} h={110} label="منبع أول">
        <Waveform x={34} y={112} w={332} h={80} amplitude={0.6} cycles={4} color={C.screenGlow} width={2} />
      </ScopeScreen>
      <ScopeScreen x={24} y={240} w={352} h={110} label="منبع ثانٍ">
        <Waveform x={34} y={254} w={332} h={80} amplitude={0.6} cycles={4} shape="rich" color={C.screenGlow} width={2} />
      </ScopeScreen>

      <g transform="translate(20 372)">
        <rect x={0} y={0} width={360} height={56} rx={12} fill="rgba(138,90,0,0.07)" stroke="rgba(138,90,0,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 28]} rich={REL.timbreShape} width={330} size={13} color={C.gold} />
      </g>
      <g transform="translate(20 440)">
        <rect x={0} y={0} width={360} height={46} rx={12} fill="rgba(15,107,82,0.06)" stroke="rgba(15,107,82,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 23]} rich={rich("السعة والتواتر متساويان، والشكل مختلف")} width={340} size={12} color={C.ink2} />
      </g>
    </>
  );

  return (
    <Dual
      title="طابع الصوت واختلاف شكل اهتزاز المنبع"
      desc="منحنيان متساويان في السعة والتواتر ومختلفان في شكل الاهتزاز: هذا الاختلاف في الشكل هو ما يميّز به السمع طابع كل منبع."
      wideBox="0 0 900 330"
      narrowBox="0 0 400 500"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٧) حدود سمع الإنسان — ص 146 ═══════════════ */

/** مقياس لوغاريتمي: من 1 Hz إلى 200000 Hz على 6 عقود. */
const LOG_MIN = 0;
const LOG_MAX = Math.log10(200000);

function logY(freq: number, top: number, height: number): number {
  const p = (Math.log10(freq) - LOG_MIN) / (LOG_MAX - LOG_MIN);
  return top + height - p * height;
}

const HEARING_ROWS = [
  { key: "bat", label: "خفاش", from: 2000, to: 110000, color: "#c98a5a" },
  { key: "dolphin", label: "دولفين", from: 150, to: 150000, color: "#5f8fa8" },
  { key: "cat", label: "قطة", from: 45, to: 64000, color: "#c9a227" },
  { key: "whale", label: "حوت", from: 20, to: 30000, color: "#3f6f9c" },
  { key: "bird", label: "طائر", from: 100, to: 8000, color: "#6f9c5b" },
  { key: "human", label: "إنسان", from: HEARING_MIN_HZ, to: HEARING_MAX_HZ, color: "#a8304a" },
  { key: "dog", label: "كلب", from: 40, to: 45000, color: "#8a5a3a" },
] as const;

function SoundHearingRangeFigure() {
  const wide = (
    <>
      <Panel w={900} h={430} />
      <Title w={900} text="حدود سمع الإنسان" sub="لكل كائن حيّ مدى تواترات خاصّ به — محور لوغاريتمي (ص 146)" />
      <SchematicBadge w={900} />

      {/* المحور */}
      <line x1={110} y1={330} x2={864} y2={330} stroke={C.rule} strokeWidth={2} />
      <line x1={110} y1={86} x2={110} y2={330} stroke={C.rule} strokeWidth={2} />
      <Label at={[70, 74]} tex={String.raw`\text{تواتر }(\mathrm{Hz})`} size={13} width={150} />
      {[
        { f: 1, label: "1" },
        { f: 10, label: "10" },
        { f: 100, label: "100" },
        { f: 1000, label: "1000" },
        { f: 10000, label: "10000" },
        { f: 100000, label: "100000" },
      ].map(({ f, label }) => {
        const y = logY(f, 86, 244);
        return (
          <g key={f}>
            <line x1={104} y1={y} x2={860} y2={y} stroke="rgba(93,112,134,0.22)" strokeWidth={1} />
            <Label at={[74, y]} tex={label} size={11.5} color={C.ink2} width={54} />
          </g>
        );
      })}

      {/* حدّا مدى الإنسان كخطّين مرجعيين */}
      {[HEARING_MIN_HZ, HEARING_MAX_HZ].map((f) => (
        <g key={f}>
          <line x1={110} y1={logY(f, 86, 244)} x2={864} y2={logY(f, 86, 244)} stroke="rgba(168,48,74,0.45)" strokeWidth={1.5} strokeDasharray="7 5" />
          <Label at={[872, logY(f, 86, 244) - 14]} tex={f === 20 ? T.f20 : T.f20000} color={C.source} size={11.5} width={96} />
        </g>
      ))}

      {/* الأشرطة */}
      {HEARING_ROWS.map((row, i) => {
        const x = 148 + i * 102;
        const yTop = logY(row.to, 86, 244);
        const yBot = logY(row.from, 86, 244);
        const highlight = row.key === "human";
        return (
          <g key={row.key}>
            <rect
              x={x}
              y={yTop}
              width={64}
              height={Math.max(4, yBot - yTop)}
              rx={6}
              fill={row.color}
              opacity={highlight ? 0.92 : 0.5}
              stroke={highlight ? "#7d2136" : "rgba(26,36,56,0.35)"}
              strokeWidth={highlight ? 2 : 1}
            />
            <ArabicLabel at={[x + 32, 352]} text={row.label} size={12.5} color={highlight ? C.source : C.ink} weight={highlight ? 900 : 700} />
          </g>
        );
      })}

      <ArabicLabel at={[486, 402]} text="أطوال الأشرطة نطاقات تقريبية تُقرأ من الشكل؛ والمحفوظ هو حدّا مدى الإنسان فقط" size={12.5} color={C.violet} weight={800} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={560} />
      <Title w={400} text="حدود سمع الإنسان" sub="محور لوغاريتمي (ص 146)" size={17} />
      <SchematicBadge w={400} />

      <line x1={78} y1={470} x2={384} y2={470} stroke={C.rule} strokeWidth={2} />
      <line x1={78} y1={92} x2={78} y2={470} stroke={C.rule} strokeWidth={2} />
      <Label at={[52, 80]} tex={String.raw`(\mathrm{Hz})`} size={11} width={80} />
      {[
        { f: 1, label: "1" },
        { f: 10, label: "10" },
        { f: 100, label: "100" },
        { f: 1000, label: "1000" },
        { f: 10000, label: "10k" },
        { f: 100000, label: "100k" },
      ].map(({ f, label }) => {
        const y = logY(f, 92, 378);
        return (
          <g key={f}>
            <line x1={72} y1={y} x2={380} y2={y} stroke="rgba(93,112,134,0.2)" strokeWidth={1} />
            <Label at={[50, y]} tex={label} size={10.5} color={C.ink2} width={44} />
          </g>
        );
      })}
      {[HEARING_MIN_HZ, HEARING_MAX_HZ].map((f) => (
        <g key={f}>
          <line x1={78} y1={logY(f, 92, 378)} x2={380} y2={logY(f, 92, 378)} stroke="rgba(168,48,74,0.45)" strokeWidth={1.3} strokeDasharray="6 4" />
          <Label at={[356, logY(f, 92, 378) - 12]} tex={f === 20 ? T.f20 : T.f20000} color={C.source} size={10.5} width={86} />
        </g>
      ))}
      {HEARING_ROWS.map((row, i) => {
        const x = 96 + i * 41;
        const yTop = logY(row.to, 92, 378);
        const yBot = logY(row.from, 92, 378);
        const highlight = row.key === "human";
        return (
          <g key={row.key}>
            <rect
              x={x}
              y={yTop}
              width={30}
              height={Math.max(4, yBot - yTop)}
              rx={4}
              fill={row.color}
              opacity={highlight ? 0.92 : 0.5}
              stroke={highlight ? "#7d2136" : "rgba(26,36,56,0.35)"}
              strokeWidth={highlight ? 1.8 : 0.9}
            />
            <ArabicLabel at={[x + 15, 490]} text={row.label} size={9.5} color={highlight ? C.source : C.ink} weight={highlight ? 900 : 700} />
          </g>
        );
      })}
      <g transform="translate(18 508)">
        <rect x={0} y={0} width={364} height={44} rx={10} fill="rgba(91,71,129,0.08)" stroke="rgba(91,71,129,0.3)" strokeWidth={1.3} />
        <RichLabel at={[182, 22]} rich={rich("أطوال الأشرطة تقريبية؛ المحفوظ حدّا الإنسان")} width={340} size={11.5} color={C.violet} />
      </g>
    </>
  );

  return (
    <Dual
      title="حدود سمع الإنسان مقارنة ببعض الكائنات الحية"
      desc="مخطط بمحور تواترات لوغاريتمي يبيّن مدى سمع الإنسان بين 20 و20000 هرتز، ومديات تقريبية لخفاش ودولفين وقطة وحوت وطائر وكلب."
      wideBox="0 0 900 430"
      narrowBox="0 0 400 560"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٨) ظاهرة الصدى — ص 147 ═══════════════ */

function SoundEchoFigure() {
  const wide = (
    <>
      <Panel w={900} h={330} />
      <Title w={900} text="كيف يحدث الصدى؟" sub="ذهاب الصوت ثم انعكاسه عن حاجز مناسب (ص 147)" />
      <SchematicBadge w={900} />

      <Reflector x={700} y={92} w={44} h={170} />
      <ArabicLabel at={[722, 284]} text="حاجز متسع" size={12.5} color={C.ink2} />
      <circle cx={130} cy={176} r={12} fill={C.source} />
      <ArabicLabel at={[130, 208]} text="المنبع" size={12.5} color={C.ink2} />

      <WaveFronts cx={130} cy={176} radii={[52, 88, 124, 160]} direction="right" color={C.waveSoft} width={1.6} />
      <WaveFronts cx={700} cy={176} radii={[52, 88, 124, 160]} direction="left" color="rgba(15,107,82,0.5)" width={1.6} />

      <Vector from={[196, 128]} to={[300, 128]} color={C.wave} width={3} />
      <ArabicLabel at={[248, 112]} text="ذهاب" size={12.5} color={C.wave} />
      <Vector from={[470, 226]} to={[366, 226]} color={C.green} width={3} />
      <ArabicLabel at={[418, 252]} text="عودتها بعد الانعكاس" size={12.5} color={C.green} />

      <Ear at={[262, 160]} scale={0.7} />
      <RichLabel at={[450, 306]} rich={rich("ولمنع الاندماج يجب أن يصل الصدى بعد ≥ 0.1 s من الصوت الأصلي")} width={780} size={13} color={C.gold} />
      <Label at={[560, 288]} tex={String.raw`d\ge 17\,\mathrm{m}`} color={C.source} size={14} width={140} />
      <Carrier from={[560, 278]} to={[560, 180]} color={C.source} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={500} />
      <Title w={400} text="كيف يحدث الصدى؟" sub="ذهاب وانعكاس (ص 147)" size={18} />
      <SchematicBadge w={400} />

      <Reflector x={318} y={104} w={34} h={130} />
      <ArabicLabel at={[335, 252]} text="حاجز" size={11.5} color={C.ink2} />
      <circle cx={64} cy={170} r={10} fill={C.source} />
      <WaveFronts cx={64} cy={170} radii={[42, 72, 102, 132, 162, 192, 222]} direction="right" color={C.waveSoft} width={1.3} />
      <WaveFronts cx={318} cy={170} radii={[42, 72, 102]} direction="left" color="rgba(15,107,82,0.5)" width={1.3} />
      <Vector from={[104, 120]} to={[176, 120]} color={C.wave} width={2.6} />
      <Vector from={[248, 226]} to={[184, 226]} color={C.green} width={2.6} />
      <ArabicLabel at={[212, 246]} text="عودتها" size={11.5} color={C.green} />

      <g transform="translate(20 286)">
        <rect x={0} y={0} width={360} height={96} rx={12} fill="rgba(168,48,74,0.06)" stroke="rgba(168,48,74,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 28]} rich={rich("يجب أن يصل الصدى بعد ≥ 0.1 s")} width={330} size={12.5} color={C.ink} />
        <Label at={[180, 58]} tex={String.raw`d\ge 17\,\mathrm{m}`} color={C.source} size={14} width={140} />
        <RichLabel at={[180, 82]} rich={rich("في الهواء، وإلا اندمج الصوتان")} width={330} size={11.5} color={C.ink2} />
      </g>

      <g transform="translate(20 400)">
        <rect x={0} y={0} width={360} height={78} rx={12} fill="rgba(138,90,0,0.07)" stroke="rgba(138,90,0,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 24]} rich={rich("السطح المسامي كالفلين أو الستارة")} width={340} size={11.5} color={C.gold} />
        <RichLabel at={[180, 48]} rich={rich("يمتصّ جزءًا كبيرًا من الصوت")} width={340} size={11.5} color={C.gold} />
        <RichLabel at={[180, 68]} rich={rich("فلا يصلح حاجزًا جيدًا")} width={340} size={11} color={C.ink2} />
      </g>
    </>
  );

  return (
    <Dual
      title="ظاهرة الصدى: الذهاب والانعكاس والشرط الزمني"
      desc="منبع صوتي أمام حاجز متسع: تنتقل الموجة إليه وتنعكس، ويُسمع الصدى منفصلًا إذا لم يقلّ بُعد الحاجز عن 17 مترًا في الهواء."
      wideBox="0 0 900 330"
      narrowBox="0 0 400 500"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ٩) تطبيقات الصدى — ص 148 ═══════════════ */

function SoundEchoAppsFigure() {
  const wide = (
    <>
      <Panel w={900} h={340} />
      <Title w={900} text="تطبيقات ظاهرة الصدى" sub="قياس بُعد حاجز وقياس أعماق البحار (ص 148)" />
      <SchematicBadge w={900} />

      {/* قياس بُعد حاجز */}
      <g transform="translate(50 88)">
        <rect x={0} y={0} width={370} height={210} rx={14} fill="rgba(31,95,156,0.05)" stroke="rgba(31,95,156,0.25)" strokeWidth={1.4} />
        <circle cx={34} cy={92} r={10} fill={C.source} />
        <WaveFronts cx={34} cy={92} radii={[30, 54, 78]} direction="right" color={C.waveSoft} width={1.4} />
        <Reflector x={306} y={40} w={30} h={112} />
        <WaveFronts cx={306} cy={92} radii={[26, 46]} direction="left" color="rgba(15,107,82,0.5)" width={1.4} />
        <line x1={34} y1={148} x2={336} y2={148} stroke={C.rule} strokeWidth={1.6} />
        <path d="M34 143 V153 M336 143 V153" stroke={C.rule} strokeWidth={1.6} />
        <Label at={[185, 168]} tex={T.d} color={C.ink} size={15} width={40} />
        <ArabicLabel at={[185, 36]} text="قياس البُعد عن حاجز" size={14} weight={900} />
        <RichLabel at={[185, 192]} rich={rich("الزمن t هو زمن الرحلة كاملة، ولذلك نقسم على 2")} width={340} size={11.5} color={C.ink2} />
      </g>

      {/* قياس أعماق البحار */}
      <g transform="translate(480 88)">
        <rect x={0} y={0} width={370} height={210} rx={14} fill="rgba(31,95,156,0.05)" stroke="rgba(31,95,156,0.25)" strokeWidth={1.4} />
        <rect x={10} y={70} width={350} height={130} rx={8} fill={C.water} stroke={C.waterEdge} strokeWidth={1.4} />
        <path d="M10 74 H360" stroke={C.waterEdge} strokeWidth={2} />
        {/* السفينة */}
        <g transform="translate(150 44)">
          <path d="M0 16 H64 L56 34 H8 Z" fill="#e8eef4" stroke={C.metalEdge} strokeWidth={1.8} strokeLinejoin="round" />
          <rect x={22} y={0} width={20} height={16} rx={3} fill="#e8eef4" stroke={C.metalEdge} strokeWidth={1.6} />
        </g>
        <WaveFronts cx={182} cy={96} radii={[26, 62, 98]} direction="both" color={C.wave} width={1.4} />
        <line x1={182} y1={96} x2={182} y2={196} stroke={C.ink2} strokeWidth={1.2} strokeDasharray="5 4" />
        <Label at={[214, 160]} tex={T.d} color={C.ink} size={15} width={40} />
        <ArabicLabel at={[185, 24]} text="قياس أعماق البحار" size={14} weight={900} />
      </g>

      <RichLabel at={[450, 318]} rich={REL.echoLaw} width={240} size={16} color={C.gold} />
      <ArabicLabel at={[450, 334]} text="حيث d البُعد، وv سرعة انتشار الصوت في الوسط، وt الزمن بين الإصدار وسماع الصدى" size={12} color={C.ink2} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={560} />
      <Title w={400} text="تطبيقات ظاهرة الصدى" sub="بُعد حاجز وأعماق البحار (ص 148)" size={17} />
      <SchematicBadge w={400} />

      <g transform="translate(20 100)">
        <rect x={0} y={0} width={360} height={170} rx={12} fill="rgba(31,95,156,0.05)" stroke="rgba(31,95,156,0.25)" strokeWidth={1.3} />
        <circle cx={26} cy={70} r={8} fill={C.source} />
        <WaveFronts cx={26} cy={70} radii={[24, 44, 64, 84, 104]} direction="right" color={C.waveSoft} width={1.2} />
        <Reflector x={312} y={30} w={24} h={90} />
        <line x1={26} y1={124} x2={336} y2={124} stroke={C.rule} strokeWidth={1.4} />
        <Label at={[180, 144]} tex={T.d} color={C.ink} size={13} width={34} />
        <ArabicLabel at={[180, 24]} text="بُعد حاجز" size={12.5} weight={900} />
      </g>

      <g transform="translate(20 290)">
        <rect x={0} y={0} width={360} height={170} rx={12} fill="rgba(31,95,156,0.05)" stroke="rgba(31,95,156,0.25)" strokeWidth={1.3} />
        <rect x={8} y={54} width={344} height={106} rx={8} fill={C.water} stroke={C.waterEdge} strokeWidth={1.3} />
        <g transform="translate(150 20)">
          <path d="M0 14 H58 L50 30 H8 Z" fill="#e8eef4" stroke={C.metalEdge} strokeWidth={1.6} strokeLinejoin="round" />
        </g>
        <WaveFronts cx={180} cy={72} radii={[26, 58, 90]} direction="both" color={C.wave} width={1.3} />
        <line x1={180} y1={72} x2={180} y2={150} stroke={C.ink2} strokeWidth={1.1} strokeDasharray="5 4" />
        <Label at={[208, 118]} tex={T.d} color={C.ink} size={13} width={34} />
        <ArabicLabel at={[180, 24]} text="عمق البحر" size={12.5} weight={900} />
      </g>

      <g transform="translate(20 476)">
        <rect x={0} y={0} width={360} height={66} rx={12} fill="rgba(138,90,0,0.07)" stroke="rgba(138,90,0,0.3)" strokeWidth={1.4} />
        <RichLabel at={[180, 30]} rich={REL.echoLaw} width={300} size={15} color={C.gold} />
        <RichLabel at={[180, 54]} rich={rich("t زمن الرحلة كاملة، فاقسم على 2")} width={330} size={11} color={C.ink2} />
      </g>
    </>
  );

  return (
    <Dual
      title="تطبيقا الصدى: بُعد الحاجز وعمق البحر"
      desc="منبع صوتي أمام حاجز لقياس بُعده، وسفينة ترسل موجات صوتية إلى قاع المحيط وتستقبل صدىها لقياس العمق بالعلاقة d = v × t ÷ 2."
      wideBox="0 0 900 340"
      narrowBox="0 0 400 560"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ١٠) خريطة مفاهيم الدرس ═══════════════ */

function SoundConceptMapFigure() {
  const wide = (
    <>
      <Panel w={900} h={400} />
      <Title w={900} text="خريطة مفاهيم الأمواج الصوتية" sub="الخصائص الثلاث والمدى المسموع والصدى في نظرة واحدة" />
      <SchematicBadge w={900} />

      {/* المركز */}
      <g>
        <rect x={334} y={84} width={232} height={52} rx={12} fill="rgba(31,95,156,0.1)" stroke={C.wave} strokeWidth={2} />
        <ArabicLabel at={[450, 116]} text="خصائص الصوت" size={18} weight={900} color={C.wave} />
      </g>

      {/* الفروع الثلاثة */}
      {[
        { x: 60, label: "شدّة الصوت", rel: REL.loudSource, color: C.source },
        { x: 330, label: "ارتفاع الصوت", rel: REL.pitchFreq, color: C.green },
        { x: 600, label: "طابع الصوت", rel: REL.timbreShape, color: C.gold },
      ].map((b) => (
        <g key={b.label}>
          <line x1={450} y1={136} x2={b.x + 120} y2={186} stroke="rgba(93,112,134,0.55)" strokeWidth={1.6} />
          <rect x={b.x} y={186} width={240} height={44} rx={10} fill="rgba(255,255,255,0.9)" stroke={b.color} strokeWidth={1.6} />
          <ArabicLabel at={[b.x + 120, 214]} text={b.label} size={14.5} weight={900} color={b.color} />
          <line x1={b.x + 120} y1={230} x2={b.x + 120} y2={252} stroke="rgba(93,112,134,0.55)" strokeWidth={1.4} />
          <rect x={b.x - 16} y={252} width={272} height={40} rx={10} fill="rgba(91,71,129,0.06)" stroke="rgba(91,71,129,0.35)" strokeWidth={1.3} />
          <RichLabel at={[b.x + 120, 278]} rich={b.rel} width={260} size={12.5} color={C.ink} />
        </g>
      ))}

      {/* الصف السفلي */}
      <rect x={40} y={312} width={380} height={62} rx={12} fill="rgba(168,48,74,0.06)" stroke="rgba(168,48,74,0.3)" strokeWidth={1.4} />
      <RichLabel at={[230, 336]} rich={rich("المدى المسموع لدى الإنسان: 20 Hz ← 20000 Hz")} width={350} size={12.5} color={C.ink} />
      <RichLabel at={[230, 360]} rich={rich("تحته تحت صوتية، وفوقه فوق صوتية")} width={350} size={11.5} color={C.ink2} />

      <rect x={470} y={312} width={380} height={62} rx={12} fill="rgba(15,107,82,0.06)" stroke="rgba(15,107,82,0.3)" strokeWidth={1.4} />
      <RichLabel at={[660, 336]} rich={rich("الصدى: انعكاس الصوت عن حاجز مناسب")} width={350} size={12.5} color={C.ink} />
      <RichLabel at={[660, 360]} rich={rich("بُعد الحاجز ≥ 17 m في الهواء")} width={350} size={11.5} color={C.ink2} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={660} />
      <Title w={400} text="خريطة مفاهيم الأمواج الصوتية" sub="الخصائص والمدى والصدى" size={16} />
      <SchematicBadge w={400} />

      <rect x={96} y={82} width={208} height={44} rx={10} fill="rgba(31,95,156,0.1)" stroke={C.wave} strokeWidth={1.8} />
      <ArabicLabel at={[200, 110]} text="خصائص الصوت" size={15} weight={900} color={C.wave} />

      {[
        { y: 150, label: "شدّة الصوت", rel: REL.loudSource, color: C.source },
        { y: 268, label: "ارتفاع الصوت", rel: REL.pitchFreq, color: C.green },
        { y: 386, label: "طابع الصوت", rel: REL.timbreShape, color: C.gold },
      ].map((b) => (
        <g key={b.label}>
          <line x1={200} y1={b.y - 24} x2={200} y2={b.y} stroke="rgba(93,112,134,0.55)" strokeWidth={1.4} />
          <rect x={44} y={b.y} width={312} height={40} rx={10} fill="rgba(255,255,255,0.9)" stroke={b.color} strokeWidth={1.5} />
          <ArabicLabel at={[200, b.y + 26]} text={b.label} size={13.5} weight={900} color={b.color} />
          <line x1={200} y1={b.y + 40} x2={200} y2={b.y + 58} stroke="rgba(93,112,134,0.55)" strokeWidth={1.3} />
          <rect x={30} y={b.y + 58} width={340} height={38} rx={9} fill="rgba(91,71,129,0.06)" stroke="rgba(91,71,129,0.35)" strokeWidth={1.2} />
          <RichLabel at={[200, b.y + 81]} rich={b.rel} width={326} size={11.5} color={C.ink} />
        </g>
      ))}

      <rect x={20} y={508} width={360} height={62} rx={11} fill="rgba(168,48,74,0.06)" stroke="rgba(168,48,74,0.3)" strokeWidth={1.3} />
      <RichLabel at={[200, 530]} rich={rich("المدى المسموع لدى الإنسان")} width={330} size={12} color={C.ink} />
      <RichLabel at={[200, 554]} rich={rich("من 20 Hz إلى 20000 Hz")} width={330} size={12} color={C.ink2} />

      <rect x={20} y={582} width={360} height={62} rx={11} fill="rgba(15,107,82,0.06)" stroke="rgba(15,107,82,0.3)" strokeWidth={1.3} />
      <RichLabel at={[200, 604]} rich={rich("الصدى: انعكاس عن حاجز مناسب")} width={330} size={11.5} color={C.ink} />
      <RichLabel at={[200, 628]} rich={rich("بُعده ≥ 17 m في الهواء")} width={330} size={11.5} color={C.ink2} />
    </>
  );

  return (
    <Dual
      title="خريطة مفاهيم درس الأمواج الصوتية"
      desc="خريطة تجمع خصائص الصوت الثلاث وعللها الفيزيائية، ومدى السمع لدى الإنسان وحدّيه، وظاهرة الصدى وشرطيها."
      wideBox="0 0 900 400"
      narrowBox="0 0 400 660"
      wide={wide}
      narrow={narrow}
    />
  );
}

/* ═══════════════ ١١) منحنيات السؤال الثالث ص 152 (رسم مساعد) ═══════════════ */

function SoundBookCurvesFigure() {
  const wide = (
    <>
      <Panel w={900} h={300} />
      <Title w={900} text="المنحنيات الثلاثة — السؤال الثالث ص 152" sub="أي الموجات أكبر سعة؟ وأيها أكبر ارتفاعًا؟ وأيها أقل تواترًا؟" size={19} />
      <SchematicBadge w={900} />

      {(["c", "b", "a"] as const).map((key, i) => {
        const curve = BOOK_CURVES[key];
        const x = 60 + i * 290;
        return (
          <g key={key}>
            <rect x={x} y={94} width={250} height={132} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.5} />
            <Waveform x={x + 14} y={106} w={222} h={108} amplitude={curve.amplitude} cycles={curve.cycles} color={C.wave} width={2.6} />
            <ArabicLabel at={[x + 125, 248]} text={`(${["ج", "ب", "أ"][i]})`} size={15} weight={900} color={C.ink} />
          </g>
        );
      })}
      <ArabicLabel at={[450, 282]} text="المدة الزمنية نفسها في المنحنيات الثلاثة؛ فعدد الدورات فيها هو ما يحدّد التواتر" size={13} color={C.ink2} />
    </>
  );

  const narrow = (
    <>
      <Panel w={400} h={520} />
      <Title w={400} text="المنحنيات الثلاثة — ص 152" sub="السعة والارتفاع والتواتر" size={16} />
      <SchematicBadge w={400} />

      {(["c", "b", "a"] as const).map((key, i) => {
        const curve = BOOK_CURVES[key];
        const y = 88 + i * 138;
        return (
          <g key={key}>
            <rect x={24} y={y} width={352} height={118} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.4} />
            <Waveform x={36} y={y + 12} w={328} h={94} amplitude={curve.amplitude} cycles={curve.cycles} color={C.wave} width={2.2} />
            <ArabicLabel at={[200, y + 110]} text={`(${["ج", "ب", "أ"][i]})`} size={12} weight={900} color={C.ink} />
          </g>
        );
      })}
      <ArabicLabel at={[200, 506]} text="المدة نفسها؛ عدد الدورات يحدّد التواتر" size={11} color={C.ink2} />
    </>
  );

  return (
    <Dual
      title="المنحنيات الثلاثة لسؤال الكتاب الثالث"
      desc="ثلاث موجات مسجّلة في المدة نفسها: (أ) دوراتها كثيرة وسعتها متوسطة، (ب) سعتها أكبر ودوراتها قليلة، (ج) سعتها متوسطة ودوراتها أقل."
      wideBox="0 0 900 300"
      narrowBox="0 0 400 520"
      wide={wide}
      narrow={narrow}
    />
  );
}

export const SOUND_FIGURES = {
  "sound-opening": SoundOpeningFigure,
  "sound-fork": SoundForkVibrationFigure,
  "sound-loudness-waveform": SoundLoudnessWaveformFigure,
  "sound-loudness-factors": SoundLoudnessFactorsFigure,
  "sound-pitch": SoundPitchWaveformFigure,
  "sound-timbre": SoundTimbreFigure,
  "sound-hearing-range": SoundHearingRangeFigure,
  "sound-echo": SoundEchoFigure,
  "sound-echo-apps": SoundEchoAppsFigure,
  "sound-concept-map": SoundConceptMapFigure,
  "sound-book-curves": SoundBookCurvesFigure,
} as const;

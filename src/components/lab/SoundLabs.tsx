"use client";

/**
 * ثلاثة مختبرات تفاعلية لدرس «الأمواج الصوتية» (الوحدة الرابعة، ص 141–152).
 *
 * L1 مختبر الرنانة وراسم الاهتزاز: السعة والتواتر والمسافة والطابع بأربعة
 *    متغيّرات مستقلّة. كل متغيّر يؤثّر في ناتجه وحده، ولا يُغيّر متغيّرٌ آخرَ
 *    صامتًا؛ والاستثناء الوحيد هو المسافة، وهي تؤثّر في الشدّة الواصلة وحدها
 *    وقد أُعلنت في جدول «ما تغيّر وما ثبت» وفي التغذية الراجعة.
 * L2 مختبر حدود السمع: التصنيف يأتي من موضع التواتر على المخطّط، لا من سماع
 *    مكبّر الجهاز؛ والمخطط بنطاقات تقريبية لا أرقام مخترعة.
 * L3 مختبر الصدى: بُعد الحاجز والوسط، ثم زمن الرحلة وتمييز الصدى، وحساب
 *    المسافة بالعلاقة d = v × t ÷ 2.
 *
 * لا رقم في هذه المختبرات خارج قيم الكتاب: 20، 20000، 17، 0.1، 340، 1400.
 */
import { useMemo, useState, type ReactNode } from "react";
import { FlaskConical, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { TeX } from "@/components/math/TeX";
import { RichText } from "@/components/content/RichText";
import type { Rich } from "@/content/types";
import { rich } from "@/lib/atom-rich";
import {
  ArabicLabel,
  C,
  Ear,
  Label,
  Reflector,
  RichLabel,
  Vector,
  WaveFronts,
  Waveform,
} from "@/components/figures/sound-drawing";
import {
  BAND_LABEL,
  EAR_PERSISTENCE_S,
  HEARING_MAX_HZ,
  HEARING_MIN_HZ,
  SPEED_AIR,
  SPEED_WATER_GIVEN,
  bandOf,
  scopeIndicators,
  echoDistanceM,
  echoIsDistinct,
  echoTimeS,
} from "@/lib/sound-model";
import styles from "./SoundLabs.module.css";

const LAB_TABS = [
  { id: "scope", title: "الرنانة وراسم الاهتزاز", page: "ص 143–146" },
  { id: "hearing", title: "حدود السمع", page: "ص 146" },
  { id: "echo", title: "الصدى", page: "ص 147–149" },
] as const;

type TabId = (typeof LAB_TABS)[number]["id"];

function Scene({ title, desc, viewBox, children }: { title: string; desc: string; viewBox: string; children: ReactNode }) {
  return (
    <div className={styles.sceneWrap}>
      <h4 className={styles.sceneTitle}>{title}</h4>
      <svg className={styles.svg} viewBox={viewBox} role="img" aria-label={desc} preserveAspectRatio="xMidYMid meet">
        <title>{desc}</title>
        {children}
      </svg>
    </div>
  );
}

function Assumptions({ items }: { items: readonly string[] }) {
  return (
    <div className={styles.assumptions}>
      <h4>حدود النموذج المعلنة</h4>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Prediction({
  label,
  options,
  value,
  onChange,
  reviewed,
  correctId,
}: {
  label: string;
  options: readonly { id: string; text: string }[];
  value: string | null;
  onChange: (id: string) => void;
  reviewed: boolean;
  correctId: string;
}) {
  return (
    <div className={styles.prediction} data-prediction-group>
      <span className={styles.predictionHead}>{label}</span>
      {options.map((opt) => {
        const active = value === opt.id;
        const state = !reviewed
          ? active ? styles.predictChoiceActive : ""
          : opt.id === correctId
            ? styles.predictChoiceCorrect
            : active
              ? styles.predictChoiceWrong
              : "";
        return (
          <button
            key={opt.id}
            type="button"
            className={`${styles.predictChoice} ${state}`}
            data-choice={opt.id}
            data-correct={opt.id === correctId ? "true" : "false"}
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
          >
            {opt.text}
          </button>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   L1 — الرنانة وراسم الاهتزاز
   ═══════════════════════════════════════════════════════════════ */

const LOUDNESS_ANSWER = "amplitude";

const LOUDNESS_QUESTIONS = [
  {
    id: "amplitude",
    label: "ماذا تتوقّع إذا ضاعفت قوّة الطرق (سعة الاهتزاز)؟",
    options: [
      { id: "amplitude", text: "يكبر ارتفاع المنحنى على الشاشة، وتبقى المسافة الزمنية بين الاهتزازات كما هي." },
      { id: "frequency", text: "تقصر المسافة الزمنية بين الاهتزازات، فيصبح الصوت أحدّ." },
      { id: "distance", text: "لا يتغيّر شيء على الشاشة إطلاقًا." },
    ],
    correctId: "amplitude",
    explain: "قوّة الطرق تغيّر سعة الاهتزاز وحدها؛ والسعة تقابل الشدّة. أما ما يقابل الارتفاع فهو التواتر، وهو لم يتغيّر في هذه التجربة.",
  },
  {
    id: "frequency",
    label: "ماذا تتوقّع إذا ضاعفت تواتر المنبع؟",
    options: [
      { id: "amplitude", text: "يزداد ارتفاع المنحنى." },
      { id: "frequency", text: "يزداد عدد الاهتزازات في المدة نفسها، فيصبح الصوت أحدّ، والشدّة لا تتغيّر." },
      { id: "timbre", text: "يتغيّر طابع الصوت وحده." },
    ],
    correctId: "frequency",
    explain: "التواتر هو عدد الاهتزازات خلال وحدة الزمن؛ فزيادته تقصّر المسافة الزمنية بين الاهتزازات وتجعل الصوت أحدّ، ولا تزيد الشدّة.",
  },
  {
    id: "distance",
    label: "ماذا تتوقّع إذا بعّدت المجهرة عن المنبع؟",
    options: [
      { id: "loudness", text: "تنقص الشدّة الواصلة، فيصغر المنحنى على الشاشة، ولا يتغيّر تواتره." },
      { id: "pitch", text: "ينخفض ارتفاع الصوت، فيصبح أغْلظ." },
      { id: "nothing", text: "لا يتغيّر المنحنى." },
    ],
    correctId: "loudness",
    explain: "بُعد السامع يؤثّر في الشدّة وحدها؛ والمسافة لا تغيّر تواتر المنبع ولا طابعه.",
  },
  {
    id: "timbre",
    label: "ماذا تتوقّع إذا غيّرت شكل اهتزاز المنبع مع تثبيت السعة والتواتر والمسافة؟",
    options: [
      { id: "timbre", text: "يتغيّر شكل المنحنى وطابع الصوت، وتبقى السعة والتواتر كما هما." },
      { id: "loud", text: "تصبح الشدّة أعلى." },
      { id: "high", text: "يصبح الصوت أحدّ." },
    ],
    correctId: "timbre",
    explain: "الطابع هو الخاصية التي تميّز بين صوتين متساويين في الشدّة والارتفاع؛ وعلّته الفيزيائية اختلاف شكل اهتزاز المنبع.",
  },
] as const;

const SURFACE_OPTIONS = [
  { id: "small", label: "سطح صغير" },
  { id: "medium", label: "سطح متوسط" },
  { id: "large", label: "سطح كبير" },
] as const;

const WAVEFORM_OPTIONS = [
  { id: "pure", label: "اهتزاز بسيط (رنانة)" },
  { id: "rich", label: "اهتزاز مركّب (آلة موسيقية)" },
] as const;

function ScopeScene({
  shown,
  frequency,
  waveform,
}: {
  shown: number;
  frequency: number;
  waveform: "sine" | "rich";
}) {
  const cycles = Math.max(1, Math.round(frequency / 60));
  const gap = 640 / cycles;
  return (
    <Scene
      title="شاشة راسم الاهتزاز (رسم تخطيطي)"
      desc="شاشة راسم اهتزاز إلكتروني تعرض منحنى الإشارة القادمة من المجهرة."
      viewBox="0 0 680 320"
    >
      {/* سلسلة القياس */}
      <rect x={12} y={16} width={656} height={72} rx={12} fill="#fff" stroke={C.panelEdge} strokeWidth={1.4} />
      <circle cx={54} cy={52} r={13} fill={C.source} />
      <ArabicLabel at={[54, 82]} text="المنبع" size={11.5} color={C.ink2} />
      <Vector from={[80, 52]} to={[118, 52]} color={C.wave} width={2.4} />
      <rect x={126} y={36} width={22} height={32} rx={9} fill={C.metal} stroke={C.metalEdge} strokeWidth={1.6} />
      <path d="M124 62 Q137 74 150 62" fill="none" stroke={C.metalEdge} strokeWidth={1.7} />
      <line x1={137} y1={70} x2={137} y2={82} stroke={C.metalEdge} strokeWidth={2} />
      <ArabicLabel at={[137, 84]} text="مجهرة" size={11.5} color={C.ink2} />
      <Vector from={[164, 52]} to={[202, 52]} color={C.wave} width={2.4} />
      <rect x={212} y={26} width={470} height={52} rx={10} fill={C.screen} stroke={C.metalEdge} strokeWidth={2.6} />
      <Waveform x={226} y={34} w={444} h={36} amplitude={shown} cycles={cycles} shape={waveform} normalizeShape color={C.screenGlow} width={1.9} />
      <ArabicLabel at={[447, 98]} text="راسم الاهتزاز الإلكتروني" size={11.5} color={C.ink2} />

      {/* الشاشة الكبيرة */}
      <rect x={40} y={120} width={600} height={168} rx={14} fill={C.screen} stroke={C.metalEdge} strokeWidth={4} />
      {[0.25, 0.5, 0.75].map((t) => (
        <g key={`g${t}`}>
          <line x1={40} y1={120 + 168 * t} x2={640} y2={120 + 168 * t} stroke="rgba(120,220,200,0.14)" strokeWidth={1} />
          <line x1={40 + 600 * t} y1={120} x2={40 + 600 * t} y2={288} stroke="rgba(120,220,200,0.14)" strokeWidth={1} />
        </g>
      ))}
      <Waveform
        x={56}
        y={138}
        w={568}
        h={132}
        amplitude={shown}
        cycles={cycles}
        shape={waveform}
        normalizeShape
        color={C.screenGlow}
        width={2.6}
      />
      {/* علامة المسافة الزمنية بين اهتزازين */}
      <g data-scope-gap={Math.round(gap)}>
        <path
          d={`M${56 + gap / 2} 296 V${306} M${56 + gap / 2} 301 H${56 + gap * 1.5} M${56 + gap * 1.5} 296 V306`}
          stroke="#8ceeff"
          strokeWidth={1.4}
          fill="none"
        />
        <Label at={[56 + gap, 314]} tex={String.raw`\Delta t`} color="#8ceeff" size={11} width={40} />
      </g>
      <ArabicLabel at={[340, 112]} text="منحنى الإشارة على الشاشة — المسافة Δt بين اهتزازين تقابل التواتر" size={11.5} color={C.ink2} />
    </Scene>
  );
}

function ScopeLab() {
  const [amplitude, setAmplitude] = useState(60);
  const [frequency, setFrequency] = useState(250);
  const [distance, setDistance] = useState(1);
  const [surfaceId, setSurfaceId] = useState<(typeof SURFACE_OPTIONS)[number]["id"]>("medium");
  const [waveformId, setWaveformId] = useState<(typeof WAVEFORM_OPTIONS)[number]["id"]>("pure");
  const [predictions, setPredictions] = useState<Record<string, string>>({});
  const [reviewed, setReviewed] = useState<Record<string, boolean>>({});

  const waveform: "sine" | "rich" = waveformId === "rich" ? "rich" : "sine";
  const { loudness, pitch, displayLevel } = scopeIndicators({ amplitude, frequency, distance, surface: surfaceId, waveform: waveformId });
  const audible = frequency >= HEARING_MIN_HZ && frequency <= HEARING_MAX_HZ;

  const effects = [
    { control: "قوّة الطرق (سعة الاهتزاز)", effect: "تتغيّر الشدّة وحدها (شكل المنحنى أعلى/أخفض)", fixed: "التواتر والطابع" },
    { control: "التواتر", effect: "يتغيّر الارتفاع (حِدّة الصوت/غلظه) وعدد الاهتزازات", fixed: "السعة والطابع" },
    { control: "بُعد المجهرة", effect: "تتغيّر الشدّة الواصلة وحدها", fixed: "التواتر والطابع" },
    { control: "سطح المنبع", effect: "تتغيّر الشدّة في تجربة الكتاب", fixed: "التواتر والطابع" },
    { control: "شكل اهتزاز المنبع", effect: "يتغيّر الطابع وشكل المنحنى", fixed: "السعة والتواتر" },
  ];

  return (
    <section className={styles.lab} data-sound-lab="scope">
      <div className={styles.labHead}>
        <h3 className={styles.labTitle}>مختبر الرنانة وراسم الاهتزاز</h3>
        <span className={styles.badge}>تجربة الكتاب — ص 143–146</span>
      </div>
      <p className={styles.labIntro}>
        تجربة الكتاب تستعمل علبة رنانات ومطرقة ومجهرة وراسم اهتزاز إلكتروني ومنبع تيار.
        غيّر متغيّرًا واحدًا في كل مرة، وتوقّع النتيجة قبل أن تنظر إلى الشاشة.
        المنحنى المعروض <strong>رسم تخطيطي</strong>، لا قياس حقيقي للإشارة. سعة المنبع يبيّنها
        منزلق الطرق، أما المنحنى ومؤشر الشدّة فيمثلان الإشارة الواصلة إلى المجهرة.
        المؤشرات تقارن بحالة البدء، وليست حدودًا علمية للقوي أو الحاد.
      </p>

      <div className={styles.grid}>
        <div className={styles.panel}>
          <h4 className={styles.panelTitle}>المتغيّرات التي تتحكّم بها</h4>

          <label className={styles.control}>
            <span className={styles.controlLabel}>قوّة الطرق (سعة الاهتزاز)</span>
            <input
              className={styles.range}
              type="range"
              min={0}
              max={100}
              step={1}
              value={amplitude}
              aria-label="سعة الاهتزاز"
              onChange={(e) => setAmplitude(Number(e.target.value))}
            />
            <span className={styles.controlValue} data-amplitude={amplitude}>{amplitude}%</span>
          </label>

          <label className={styles.control}>
            <span className={styles.controlLabel}>تواتر المنبع</span>
            <input
              className={styles.range}
              type="range"
              min={100}
              max={1000}
              step={5}
              value={frequency}
              aria-label="تواتر المنبع"
              onChange={(e) => setFrequency(Number(e.target.value))}
            />
            <span className={styles.controlValue} data-frequency={frequency}>
              <TeX>{`${frequency}\\,\\mathrm{Hz}`}</TeX>
            </span>
          </label>

          <label className={styles.control}>
            <span className={styles.controlLabel}>بُعد المجهرة عن المنبع</span>
            <input
              className={styles.range}
              type="range"
              min={0.5}
              max={10}
              step={0.5}
              value={distance}
              aria-label="بُعد المجهرة"
              onChange={(e) => setDistance(Number(e.target.value))}
            />
            <span className={styles.controlValue} data-distance={distance}>
              <TeX>{`${distance.toFixed(1)}\\,\\mathrm{m}`}</TeX>
            </span>
          </label>

          <label className={styles.control}>
            <span className={styles.controlLabel}>سطح المنبع الصوتي</span>
            <select className={styles.select} value={surfaceId} aria-label="سطح المنبع" onChange={(e) => setSurfaceId(e.target.value as typeof surfaceId)}>
              {SURFACE_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </label>

          <label className={styles.control}>
            <span className={styles.controlLabel}>شكل اهتزاز المنبع</span>
            <select className={styles.select} value={waveformId} aria-label="شكل اهتزاز المنبع" onChange={(e) => setWaveformId(e.target.value as typeof waveformId)}>
              {WAVEFORM_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </label>

          <div className={styles.buttons}>
            <button
              type="button"
              className={`${styles.button} ${styles.reset}`}
              data-reset-button
              onClick={() => {
                setAmplitude(60);
                setFrequency(250);
                setDistance(1);
                setSurfaceId("medium");
                setWaveformId("pure");
                setPredictions({});
                setReviewed({});
              }}
            >
              <RotateCcw size={14} style={{ verticalAlign: "middle", marginInlineEnd: 5 }} />
              إعادة الضبط
            </button>
          </div>

          <div className={styles.numeric}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>الشدّة الواصلة مقارنة بحالة البدء</span>
              <span className={styles.metricValue} data-loudness={loudness} data-display-level={displayLevel}>
                {loudness === "higher" ? "أكبر في المحاكاة" : loudness === "lower" ? "أقل في المحاكاة" : "كما في حالة البدء"}
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>الارتفاع مقارنة بحالة البدء</span>
              <span className={styles.metricValue} data-pitch={pitch}>
                {pitch === "higher" ? "أحدّ" : pitch === "lower" ? "أغلظ" : "كما في حالة البدء"}
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>ضمن المدى المسموع؟</span>
              <span className={styles.metricValue} data-audible={audible ? "true" : "false"}>
                {audible ? "نعم" : "لا"}
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>الطابع (شكل المنبع)</span>
              <span className={styles.metricValue} data-timbre={waveform}>
                {waveform === "sine" ? "بسيط" : "مركّب"}
              </span>
            </div>
          </div>

          <div className={styles.effects}>
            <div className={`${styles.effectsRow} ${styles.effectsHead}`}>
              <span className={styles.effectsCell}>ما تغيّرته</span>
              <span className={styles.effectsCell}>ما يتغيّر / ما يبقى ثابتًا</span>
            </div>
            {effects.map((row) => (
              <div key={row.control} className={styles.effectsRow}>
                <span className={styles.effectsCell}>{row.control}</span>
                <span className={styles.effectsCell}>{row.effect} · ثابت: {row.fixed}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <ScopeScene shown={displayLevel} frequency={frequency} waveform={waveform} />

          {LOUDNESS_QUESTIONS.map((q) => (
            <div key={q.id} style={{ marginTop: 16 }}>
              <Prediction
                label={q.label}
                options={q.options}
                value={predictions[q.id] ?? null}
                onChange={(id) => setPredictions((p) => ({ ...p, [q.id]: id }))}
                reviewed={!!reviewed[q.id]}
                correctId={q.correctId}
              />
              <div className={styles.buttons} style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className={`${styles.button} ${styles.run}`}
                  data-check={`${q.id}`}
                  disabled={!predictions[q.id]}
                  onClick={() => setReviewed((r) => ({ ...r, [q.id]: true }))}
                >
                  تحقّق من توقّعي
                </button>
              </div>
              {reviewed[q.id] && (
                <div className={`${styles.feedback} ${predictions[q.id] === q.correctId ? styles.feedbackGood : styles.feedbackWarn}`} data-feedback={q.id}>
                  {predictions[q.id] === q.correctId ? "إجابة صحيحة. " : "راجع توقّعك: "}
                  {q.explain}
                </div>
              )}
            </div>
          ))}

          <div className={styles.observations}>
            <h4>لاحظ واستنتج</h4>
            <p className={styles.observeText}>
              في كل تغيير واحد من المتغيّرات أعلاه، لا يتغيّر إلا ناتجه: السعة ← الشدّة، والتواتر ←
              الارتفاع، وشكل الاهتزاز ← الطابع. والمسافة تؤثّر في الشدّة الواصلة وحدها.
            </p>
          </div>

          <Assumptions
            items={[
              "المنحنى المعروض رسم تخطيطي لا صورة فوتوغرافية للإشارة، والقياسات النسبية للتوضيح فقط.",
              "موضع المنحنى ومؤشر الشدّة تمثيل توضيحي مقارن بحالة البدء، لا قيمة مقيسة ولا قانون حسابي؛ عند تغيير عدة متغيّرات معًا قد تتعاكس آثارها.",
              "السطوح فئات مرتّبة لتوضيح تجربة الكتاب فقط، ولا تمثّل معاملات أو نسبًا بين المساحات، ولا تعمّم النتيجة على كل المنابع.",
              "المقارنة في الارتفاع بحالة البدء فقط، وليست عتبة تفصل الحاد من الغليظ.",
              "تواتر المنبع لا يتغيّر بتقريب المجهرة أو تبعيدها، والمسافة لا تغيّر الطابع.",
              "الطابع هنا مبني على «شكل اهتزاز المنبع» كما في ص 146، دون تحليل مكوّنات التواتر.",
            ]}
          />
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   L2 — حدود السمع
   ═══════════════════════════════════════════════════════════════ */

const HEARING_PRESETS = [10, 20, 60, 250, 1000, 5000, 15000, 20000, 25000, 40000, 120000] as const;

function HearingLab() {
  const [index, setIndex] = useState(6);
  const [soundOn, setSoundOn] = useState(false);
  const frequency = HEARING_PRESETS[index];
  const band = bandOf(frequency);

  const [prediction, setPrediction] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const correctId = band === "audible" ? "human" : "not-human";

  const position = useMemo(() => {
    const min = Math.log10(1);
    const max = Math.log10(200000);
    const p = (Math.log10(frequency) - min) / (max - min);
    return Math.max(0, Math.min(1, p));
  }, [frequency]);

  return (
    <section className={styles.lab} data-sound-lab="hearing">
      <div className={styles.labHead}>
        <h3 className={styles.labTitle}>مختبر حدود السمع</h3>
        <span className={styles.badge}>شكل ص 146 — نطاقات تقريبية</span>
      </div>
      <p className={styles.labIntro}>
        حرّك المؤشّر على محور التواترات واقرأ التصنيف من موضعه على المخطّط: أهو أدنى من
        <TeX>{String.raw`20\,\mathrm{Hz}`}</TeX>، أم بين الحدّين، أم أعلى من <TeX>{String.raw`20000\,\mathrm{Hz}`}</TeX>؟
        ثم اختر الكائن الذي توقّع أن يسمع هذا التواتر.
      </p>
      <p className={styles.labIntro} style={{ color: "#8a5a00", fontWeight: 800 }}>
        تنبيه معتمد: قد لا يخرج صوت الجهاز من مكبّر الصوت أصلًا، أو قد يعجز سماعك عن تمييزه.
        لذلك <strong>لا يُستدلّ على «خارج المدى» من عدم السماع</strong>، بل من تصنيف التواتر على المخطّط.
      </p>

      <div className={styles.grid}>
        <div className={styles.panel}>
          <h4 className={styles.panelTitle}>اختر التواتر</h4>
          <label className={styles.control}>
            <span className={styles.controlLabel}>تواتر النغمة</span>
            <input
              className={styles.range}
              type="range"
              min={0}
              max={HEARING_PRESETS.length - 1}
              step={1}
              value={index}
              aria-label="تواتر النغمة"
              onChange={(e) => {
                setIndex(Number(e.target.value));
                setChecked(false);
                setPrediction(null);
              }}
            />
            <span className={styles.controlValue} data-hearing-frequency={frequency}>
              <TeX>{`${frequency}\\,\\mathrm{Hz}`}</TeX>
            </span>
          </label>

          <div className={styles.numeric}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>تصنيف التواتر</span>
              <span className={styles.metricValue} data-band={band}>{BAND_LABEL[band]}</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>داخل مدى الإنسان؟</span>
              <span className={styles.metricValue} data-in-range={band === "audible" ? "true" : "false"}>
                {band === "audible" ? "نعم" : "لا"}
              </span>
            </div>
          </div>

          <div className={styles.buttons}>
            <button
              type="button"
              className={`${styles.button} ${styles.reset}`}
              onClick={() => setSoundOn((s) => !s)}
              aria-pressed={soundOn}
              data-sound-toggle
            >
              {soundOn ? <VolumeX size={14} style={{ verticalAlign: "middle", marginInlineEnd: 5 }} /> : <Volume2 size={14} style={{ verticalAlign: "middle", marginInlineEnd: 5 }} />}
              {soundOn ? "إيقاف التجربة الصوتية" : "تجربة صوتية (اختيارية)"}
            </button>
          </div>
          <div className={styles.feedback} data-sound-note>
            التجربة الصوتية هنا <strong>عرض توضيحي فقط</strong>، وليست دليلًا: قد يعجز مكبّر الصوت أو
            أذنك عن تقديم النغمة. والحكم العلمي في هذا المختبر يقوم على المخطّط وحده.
          </div>

          <div style={{ marginTop: 16 }}>
            <Prediction
              label="من يسمع هذا التواتر؟"
              options={[
                { id: "human", text: "الإنسان (داخل مداه المسموع)" },
                { id: "not-human", text: "خارج مدى الإنسان؛ قد يسمعه كائن آخر بمخطط الشكل" },
              ]}
              value={prediction}
              onChange={setPrediction}
              reviewed={checked}
              correctId={correctId}
            />
            <div className={styles.buttons}>
              <button
                type="button"
                className={`${styles.button} ${styles.run}`}
                disabled={!prediction}
                data-check="hearing"
                onClick={() => setChecked(true)}
              >
                تحقّق
              </button>
            </div>
            {checked && (
              <div className={`${styles.feedback} ${prediction === correctId ? styles.feedbackGood : styles.feedbackWarn}`} data-feedback="hearing">
                {prediction === correctId ? "إجابة صحيحة. " : "راجع: "}
                {band === "audible"
                  ? `هذا التواتر داخل مدى الإنسان لأن بين 20 و20000 هرتز.`
                  : band === "infra"
                    ? "هذا التواتر أدنى من 20 هرتز، فهو من الأمواج تحت الصوتية وخارج مجال سمع الإنسان."
                    : "هذا التواتر أعلى من 20000 هرتز، فهو من الأمواج فوق الصوتية وخارج مجال سمع الإنسان."}
              </div>
            )}
          </div>
        </div>

        <div className={styles.panel}>
          <Scene
            title="موضع التواتر على مخطّط حدود السمع"
            desc="مخطّط بمحور لوغاريتمي من 1 إلى 200000 هرتز، وعليه شريط مدى الإنسان بين 20 و20000 هرتز."
            viewBox="0 0 680 240"
          >
            <rect x={10} y={10} width={660} height={220} rx={12} fill="#fff" stroke={C.panelEdge} strokeWidth={1.4} />
            <line x1={76} y1={196} x2={648} y2={196} stroke={C.rule} strokeWidth={2} />
            <line x1={76} y1={44} x2={76} y2={196} stroke={C.rule} strokeWidth={2} />
            <Label at={[46, 34]} tex={String.raw`(\mathrm{Hz})`} color={C.ink2} size={11} width={70} />
            {[1, 10, 100, 1000, 10000, 100000].map((f) => {
              const min = Math.log10(1);
              const max = Math.log10(200000);
              const x = 76 + ((Math.log10(f) - min) / (max - min)) * 572;
              return (
                <g key={f}>
                  <line x1={x} y1={44} x2={x} y2={196} stroke="rgba(93,112,134,0.2)" strokeWidth={1} />
                  <Label at={[x, 214]} tex={f >= 10000 ? `${f / 1000}k` : String(f)} color={C.ink2} size={10.5} width={44} />
                </g>
              );
            })}

            {/* شريط مدى الإنسان */}
            <rect
              x={76 + ((Math.log10(HEARING_MIN_HZ) - Math.log10(1)) / (Math.log10(200000) - Math.log10(1))) * 572}
              y={80}
              width={
                ((Math.log10(HEARING_MAX_HZ) - Math.log10(HEARING_MIN_HZ)) / (Math.log10(200000) - Math.log10(1))) * 572
              }
              height={56}
              rx={8}
              fill="rgba(31,95,156,0.35)"
              stroke={C.wave}
              strokeWidth={2}
            />
            <RichLabel at={[400, 108]} rich={rich("مدى الإنسان")} width={130} size={12.5} color="#123c60" />
            <Label at={[76 + 40, 70]} tex={String.raw`20\,\mathrm{Hz}`} color={C.source} size={10.5} width={70} />
            <Label at={[640, 70]} tex={String.raw`20000\,\mathrm{Hz}`} color={C.source} size={10.5} width={84} />

            {/* المؤشّر */}
            <g data-hearing-marker={frequency} transform={`translate(${76 + position * 572} 0)`}>
              <line x1={0} y1={42} x2={0} y2={198} stroke={C.gold} strokeWidth={2} strokeDasharray="6 4" />
              <circle cx={0} cy={42} r={5.5} fill={C.gold} />
              <Label at={[0, 26]} tex={`${frequency}\\,\\mathrm{Hz}`} color={C.gold} size={11} width={100} />
            </g>

            <ArabicLabel at={[96, 190]} text="تحت صوتية" size={11.5} color={C.violet} anchor="start" />
            <ArabicLabel at={[648, 190]} text="فوق صوتية" size={11.5} color={C.violet} anchor="end" />
            <ArabicLabel at={[356, 230]} text="محور لوغاريتمي — النطاقات تقريبية كما في الشكل" size={11} color={C.violet} />
          </Scene>

          <Assumptions
            items={[
              "المحور لوغاريتمي، وأطراف أشرطة الكائنات تُقرأ تقديريًا من شكل ص 146 ولا تُحفظ أرقامها.",
              "المحفوظ هو حدّا مدى الإنسان فقط: 20 هرتز و20000 هرتز.",
              "التجربة الصوتية عرض توضيحي ولا تصلح دليلًا علميًا؛ الحكم من التصنيف على المخطّط.",
              "«فوق صوتية» تعني تواترًا أعلى من المدى المسموع، لا صوتًا أقوى.",
            ]}
          />
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   L3 — الصدى
   ═══════════════════════════════════════════════════════════════ */

const MEDIA = [
  { id: "air", label: "الهواء", speed: SPEED_AIR },
  { id: "water", label: "الماء (القيمة المعطاة في ص 148)", speed: SPEED_WATER_GIVEN },
] as const;

const ECHO_PREDICTIONS = [
  { id: "distinct", text: "أسمع صدى منفصلًا عن الصوت الأصلي." },
  { id: "merged", text: "أسمع الصوت مرة واحدة، فيندمج الصدى مع الأصل." },
] as const;

function EchoLab() {
  const [distance, setDistance] = useState(40);
  const [mediumId, setMediumId] = useState<(typeof MEDIA)[number]["id"]>("air");
  const [prediction, setPrediction] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const medium = MEDIA.find((m) => m.id === mediumId)!;
  const time = echoTimeS(distance, medium.speed);
  const distinct = echoIsDistinct(time);
  const correctId = distinct ? "distinct" : "merged";
  const oneWay = time / 2;

  return (
    <section className={styles.lab} data-sound-lab="echo">
      <div className={styles.labHead}>
        <h3 className={styles.labTitle}>مختبر الصدى</h3>
        <span className={styles.badge}>تجربة الكتاب — ص 147–149</span>
      </div>
      <p className={styles.labIntro}>
        اختر بُعد الحاجز والوسط، وتوقّع: هل تسمع صدى منفصلًا أم يندمج مع الصوت الأصلي؟
        ثم تحقّق من الزمن المحسوب. العلاقة المستعملة هي علاقة الكتاب: <TeX>{String.raw`d=v\times\dfrac{t}{2}`}</TeX>.
      </p>

      <div className={styles.grid}>
        <div className={styles.panel}>
          <h4 className={styles.panelTitle}>المتغيّران</h4>
          <label className={styles.control}>
            <span className={styles.controlLabel}>بُعد الحاجز عن المنبع</span>
            <input
              className={styles.range}
              type="range"
              min={5}
              max={120}
              step={1}
              value={distance}
              aria-label="بُعد الحاجز"
              onChange={(e) => {
                setDistance(Number(e.target.value));
                setChecked(false);
                setPrediction(null);
              }}
            />
            <span className={styles.controlValue} data-echo-distance={distance}>
              <TeX>{`${distance}\\,\\mathrm{m}`}</TeX>
            </span>
          </label>

          <label className={styles.control}>
            <span className={styles.controlLabel}>الوسط</span>
            <select
              className={styles.select}
              value={mediumId}
              aria-label="وسط انتشار الصوت"
              onChange={(e) => {
                setMediumId(e.target.value as typeof mediumId);
                setChecked(false);
                setPrediction(null);
              }}
            >
              {MEDIA.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </label>

          <div className={styles.numeric}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>سرعة الصوت في الوسط</span>
              <span className={styles.metricValue} data-echo-speed={medium.speed}>
                <TeX>{`${medium.speed}\\,\\mathrm{m\\,s^{-1}}`}</TeX>
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>الزمن ذهابًا وإيابًا</span>
              <span className={styles.metricValue} data-echo-time={time.toFixed(3)}>
                <TeX>{`${time.toFixed(3)}\\,\\mathrm{s}`}</TeX>
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>الزمن إلى الحاجز</span>
              <span className={styles.metricValue} data-echo-oneway={oneWay.toFixed(3)}>
                <TeX>{`${oneWay.toFixed(3)}\\,\\mathrm{s}`}</TeX>
              </span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>حالة الصدى</span>
              <span className={styles.metricValue} data-echo-distinct={distinct ? "true" : "false"}>
                {distinct ? "منفصل" : "مندمج"}
              </span>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <Prediction
              label="ماذا تسمع؟"
              options={ECHO_PREDICTIONS}
              value={prediction}
              onChange={setPrediction}
              reviewed={checked}
              correctId={correctId}
            />
            <div className={styles.buttons}>
              <button type="button" className={`${styles.button} ${styles.run}`} disabled={!prediction} data-check="echo" onClick={() => setChecked(true)}>
                تحقّق
              </button>
            </div>
            {checked && (
              <div className={`${styles.feedback} ${prediction === correctId ? styles.feedbackGood : styles.feedbackWarn}`} data-feedback="echo">
                {prediction === correctId ? "إجابة صحيحة. " : "راجع: "}
                {distinct
                  ? `زمن الرحلة ${time.toFixed(2)} ثانية لا يقلّ عن 0.1 ثانية، فيصل الصدى بعد انقضاء زمن بقاء الإحساس بالصوت الأصلي، فتسمعه منفصلًا.`
                  : `زمن الرحلة ${time.toFixed(2)} ثانية أقل من 0.1 ثانية، فلا تستطيع الأذن تمييز الصدى عن الصوت الأصلي (لاحظ الشرط في ص 147).`}
                {" "}
                في الهواء تكون العتبة 17 مترًا لأن <TeX>{String.raw`340\times\dfrac{0.1}{2}=17`}</TeX>.
              </div>
            )}
          </div>

          <div className={styles.answerReveal} data-echo-formula>
            الزمن ذهابًا وإيابًا: <TeX>{String.raw`t=\dfrac{2d}{v}`}</TeX> — والمسافة من الزمن:{" "}
            <TeX>{String.raw`d=v\times\dfrac{t}{2}`}</TeX>.
          </div>
        </div>

        <div className={styles.panel}>
          <Scene
            title="رحلة الصوت ذهابًا وإيابًا"
            desc="منبع صوتي أمام حاجز عاكس: تنتقل الموجة إلى الحاجز وتعود، وزمن الرحلة يقاس كاملًا."
            viewBox="0 0 680 300"
          >
            <rect x={10} y={10} width={660} height={280} rx={12} fill="#fff" stroke={C.panelEdge} strokeWidth={1.4} />
            <circle cx={64} cy={120} r={12} fill={C.source} />
            <ArabicLabel at={[64, 152]} text="المنبع" size={12} color={C.ink2} />
            <Reflector x={560} y={48} w={36} h={144} />
            <ArabicLabel at={[578, 212]} text="حاجز" size={12} color={C.ink2} />
            <Ear at={[150, 104]} scale={0.8} />
            <WaveFronts cx={64} cy={120} radii={[40, 80, 120, 160, 200, 240, 280, 320, 360, 400, 440]} direction="right" color="rgba(31,95,156,0.28)" width={1.1} />
            <WaveFronts cx={560} cy={120} radii={[40, 90, 140, 190, 240, 290, 340]} direction="left" color="rgba(15,107,82,0.28)" width={1.1} />
            <Vector from={[130, 60]} to={[240, 60]} color={C.wave} width={2.6} />
            <Vector from={[430, 250]} to={[320, 250]} color={C.green} width={2.6} />
            <ArabicLabel at={[185, 48]} text="ذهاب" size={11.5} color={C.wave} />
            <ArabicLabel at={[375, 268]} text="عودة (الصدى)" size={11.5} color={C.green} />
            <line x1={64} y1={180} x2={560} y2={180} stroke={C.rule} strokeWidth={1.4} strokeDasharray="6 4" />
            <Label at={[312, 196]} tex={`d=${distance}\\,\\mathrm{m}`} color={C.ink} size={12} width={110} />
            <Label at={[620, 120]} tex={`t=${time.toFixed(2)}\\,\\mathrm{s}`} color={C.gold} size={12} width={110} />
            <RichLabel at={[340, 236]} rich={rich(distinct ? "الصدى منفصل" : "الصدى مندمج")} width={160} size={12.5} color={distinct ? C.green : C.source} />
          </Scene>

          <div className={styles.observations}>
            <h4>التفسير</h4>
            <p className={styles.observeText}>
              يقيس الزمن t الرحلة كاملة (ذهابًا وإيابًا)، ولذلك نقسم على 2 لنحصل على البُعد. وفي الهواء
              تكون العتبة 17 مترًا، لأن الإحساس بالصوت يستمر في الأذن 0.1 ثانية.
            </p>
          </div>

          <Assumptions
            items={[
              "الموجة المرسومة تخطيطية، والزمن المحسوب من العلاقة الهندسية للكتاب.",
              "قيمة 1400 m/s هي القيمة المعطاة في مسألة القارب ص 148، وليست ثابتًا عامًّا لكل المياه.",
              "سرعة الصوت في الهواء تُستعمل 340 m/s كما في أمثلة الكتاب.",
              "المختبر لا يعرض أثر الانعكاسات المتعددة ولا تداخل الأمواج (خارج نطاق الدرس).",
            ]}
          />
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   الواجهة الجامعة
   ═══════════════════════════════════════════════════════════════ */

export function SoundLabs() {
  const [tab, setTab] = useState<TabId>("scope");
  return (
    <div className={styles.labs}>
      <div className={styles.tabs} role="tablist" aria-label="مختبرات درس الأمواج الصوتية">
        {LAB_TABS.map((t, i) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`${styles.tab} ${tab === t.id ? styles.tabActive : ""}`}
            onClick={() => setTab(t.id)}
          >
            <span className={styles.tabIndex}>مختبر {["١", "٢", "٣"][i]} · {t.page}</span>
            {t.title}
          </button>
        ))}
      </div>
      <div className={styles.labHead} style={{ marginBottom: 10 }}>
        <span className={styles.badge}>
          <FlaskConical size={13} /> مختبر تفاعلي
        </span>
        <span className={styles.live}><span className={styles.dot} /> يعمل في متصفحك فقط</span>
      </div>
      {tab === "scope" && <ScopeLab />}
      {tab === "hearing" && <HearingLab />}
      {tab === "echo" && <EchoLab />}
    </div>
  );
}

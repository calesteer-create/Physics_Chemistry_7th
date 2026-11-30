"use client";

/**
 * مختبران تفاعليان لدرس «الذرّة» (الوحدة الرابعة، ص 123–130).
 *
 * L1 مختبر التقطيع وفكرة الذرّة · L2 مختبر بناء الذرّة (ذرّات متعادلة فقط).
 *
 * قيود الدرس المطبَّقة داخل هذا الملف:
 * - لا نظائر: لا مقارنة بين ذرّتين لهما Z نفسه، ولا سؤال عن تغيير النيوترونات
 *   مع تثبيت البروتونات.
 * - لا أيونات ولا شحنات صافية: عدد الإلكترونات مُشتق دائمًا = عدد البروتونات،
 *   ولا يُعرض أي حالة غير متعادلة ولا أي مصطلح شحنة صافية.
 * - لا قيم مترية مضافة: النسبة الوحيدة في L1 هي 1/100000 من ص 124.
 *
 * كل مختبر: توقّع قبل التشغيل → تغيير متغيّرات → تشغيل/إيقاف/إعادة ضبط →
 * ملاحظة ومقارنة → استنتاج → تغذية راجعة.
 */
import { useMemo, useState, type ReactNode } from "react";
import { Activity, FlaskConical, Play, RotateCcw, Square } from "lucide-react";
import { TeX } from "@/components/math/TeX";
import { RichText } from "@/components/content/RichText";
import type { Rich } from "@/content/types";
import {
  ArabicLabel,
  C,
  Carrier,
  ElectronGlyph,
  NucleonGlyph,
  NucleusCluster,
  Orbit,
  PlusBadge,
  RichLabel,
  Vector,
} from "@/components/figures/atom-drawing";
import {
  BOOK_ELEMENTS,
  LAB_LIMITS,
  elementByZ,
  massNumber,
  neutronCount,
  symbolTeX,
} from "@/lib/atom-model";
import { rich } from "@/lib/atom-rich";
import { ltrIsolate } from "@/lib/bidi";
import styles from "./AtomLabs.module.css";

/** علاقات الصفحتين 126–127 بالعرف المعتمد: اسم الكمية العربي داخل `\text{}`. */
const LAW_TEX = {
  z: String.raw`Z=\text{عدد البروتونات}`,
  a: String.raw`A=Z+\text{عدد النيوترونات}`,
  n: String.raw`\text{عدد النيوترونات}=A-Z`,
} as const;

const LAB_TABS = [
  { id: "cutting", title: "التقطيع وفكرة الذرّة", page: "ص 123–124" },
  { id: "build", title: "بناء الذرّة المتعادلة", page: "ص 125–129" },
] as const;

type TabId = (typeof LAB_TABS)[number]["id"];

function LabBackdrop({ w, h }: { w: number; h: number }) {
  return <rect x={3} y={3} width={w - 6} height={h - 6} rx={16} fill="#f7fafc" stroke={C.panelEdge} strokeWidth={1.5} />;
}

function SceneTitle({ w, text, sub, subRich, size = 18 }: { w: number; text: string; sub?: string; subRich?: Rich; size?: number }) {
  const subSize = Math.max(11.5, size - 5);
  return (
    <g>
      <ArabicLabel at={[w / 2, 30]} text={text} size={size} color={C.ink} weight={900} />
      {sub && <ArabicLabel at={[w / 2, 53]} text={sub} size={subSize} color={C.ink2} weight={700} />}
      {subRich && <RichLabel at={[w / 2, 53]} rich={subRich} width={w - 40} size={subSize} color={C.ink2} weight={700} />}
    </g>
  );
}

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

/* ═══════════════════════════════════════════════════════════════
   L1 — مختبر التقطيع وفكرة الذرّة
   ═══════════════════════════════════════════════════════════════ */

/**
 * خيارات التوقّع في مختبر التقطيع.
 *
 * قاعدة علمية مثبَّتة: التقطيع الحقيقي يفصل قطعاً من المادة، ولا يصل إلى الذرّات
 * ولا «يتوقّف عندها»؛ وفكرة الذرّة مفهوم نصل إليه بالسؤال والتجربة الفكرية
 * وتعريف الصفحة 124. لذلك الإجابة الصحيحة هي الخيار `idea` وحدها، والخيار
 * `reaches` خطأ صريح يُعرض للتشخيص لا للتصديق.
 */
const CUTTING_ANSWER_ID = "idea" as const;

const CUTTING_CHOICES = [
  {
    id: "idea",
    label:
      "التقطيع الحقيقي يفصل قطعاً من المادة، أما فكرة الذرّة فهي مفهوم نصل إليه بالسؤال والتجربة الفكرية، لا بالتقطيع الفعلي.",
  },
  {
    id: "reaches",
    label: "السكين تصل إلى الذرّات ويتوقّف التقطيع عندها؛ لأن الذرّة أصغر جزء في المادة.",
  },
  {
    id: "nothing",
    label: "بعد خطوات قليلة لا يبقى شيء في اليد، ولا توجد قطع أصغر من ذلك.",
  },
] as const;

const CUTTING_FEEDBACK: Record<string, string> = {
  idea: "إجابة دقيقة: التقطيع الحقيقي يفصل قطعاً من المادة فقط، ولا يصل إلى الذرّات. أما الذرّة فهي مفهوم علمي نصل إليه بالسؤال والتجربة الفكرية وتعريف الصفحة 124، لا بالأداة. واصل التقطيع وشاهد عدد القطع، ثم افتح لوحة «فكرة الذرّة».",
  reaches:
    "هذه هي الصياغة التي ينبغي الحذر منها: السكين لا تصل إلى الذرّات ولا تتوقّف عندها؛ فهي تفصل قطعاً من المادة، وتبقى أصغر قطعة ملموسة أكبر من الذرّة بكثير. وفكرة الذرّة مفهوم نصل إليه بالسؤال والتجربة الفكرية (ص 124).",
  nothing:
    "غير دقيق: القطع تبقى موجودة وإن صغرت، لكنها لا تصل إلى الذرّات. التقطيع الحقيقي يفصل قطعاً من المادة، وفكرة الذرّة مفهوم نصل إليه بالسؤال والتجربة الفكرية (ص 124).",
};

function WedgeShape({ cx, cy, r, rotate }: { cx: number; cy: number; r: number; rotate: number }) {
  return (
    <path
      transform={`rotate(${rotate} ${cx} ${cy})`}
      d={`M${cx} ${cy} L${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx} ${cy - r} Z`}
      fill={C.apple}
      stroke={C.protonDark}
      strokeWidth={1.1}
      strokeLinejoin="round"
    />
  );
}

function AppleGrid({ cx, cy, count, r }: { cx: number; cy: number; count: number; r: number }) {
  if (count === 1) {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={C.apple} stroke={C.protonDark} strokeWidth={1.6} />
        <path d={`M${cx} ${cy - r} q2 -8 8 -11`} fill="none" stroke={C.woodEdge} strokeWidth={2.1} strokeLinecap="round" />
        <ellipse cx={cx + 10} cy={cy - r - 8} rx={6.5} ry={3.8} fill="#6f9a4a" transform={`rotate(-24 ${cx + 10} ${cy - r - 8})`} />
      </g>
    );
  }
  if (count === 2) {
    return (
      <g>
        <WedgeShape cx={cx - 5} cy={cy + 6} r={r * 0.92} rotate={40} />
        <WedgeShape cx={cx + 5} cy={cy + 6} r={r * 0.92} rotate={-40} />
      </g>
    );
  }
  const cols = count <= 4 ? 2 : 4;
  const rows = Math.ceil(count / cols);
  const cell = r * 0.86;
  const startX = cx - ((cols - 1) * cell) / 2;
  const startY = cy - ((rows - 1) * cell) / 2;
  const wedgeR = count <= 4 ? r * 0.6 : r * 0.38;
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return (
          <WedgeShape
            key={i}
            cx={startX + col * cell}
            cy={startY + row * cell + wedgeR * 0.4}
            r={wedgeR}
            rotate={i % 2 === 0 ? 0 : 90}
          />
        );
      })}
    </g>
  );
}

function CuttingLab() {
  const [prediction, setPrediction] = useState<string | null>(null);
  const [cuts, setCuts] = useState(0);
  const [running, setRunning] = useState(false);
  const [showIdea, setShowIdea] = useState(false);

  const pieces = 2 ** cuts;
  const locked = prediction === null;

  function cut() {
    if (locked) return;
    setCuts((value) => Math.min(value + 1, 12));
    setRunning(true);
  }

  function stop() {
    setRunning(false);
  }

  function reset() {
    setCuts(0);
    setRunning(false);
    setShowIdea(false);
  }

  return (
    <div className={styles.lab} data-atom-lab="cutting">
      <div className={styles.labHead}>
        <h3 className={styles.labTitle}>مختبر التقطيع وفكرة الذرّة</h3>
        <span className={styles.badge}>
          <FlaskConical size={13} />
          مختبر تفاعلي
        </span>
      </div>
      <p className={styles.labIntro}>
        تجربة الكتاب في الصفحة 123 تبدأ بسؤال: إلى متى يمكن الاستمرار في تقطيع التفاحة؟ توقّع أولًا، ثم
        اقطع وشاهد عدد القطع، وبعدها افتح لوحة «فكرة الذرّة» لتربط التجربة بتعريف الذرّة في الصفحة 124.
      </p>

      <div className={styles.grid}>
        <div className={styles.panel}>
          <h4 className={styles.panelTitle}>١) توقّع قبل التشغيل</h4>
          <div className={styles.predict} data-prediction-group="cutting">
            {CUTTING_CHOICES.map((option) => {
              const selected = prediction === option.id;
              const correct = option.id === CUTTING_ANSWER_ID;
              const className = [
                styles.choice,
                selected ? (correct ? styles.choiceCorrect : styles.choiceWrong) : "",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={option.id}
                  type="button"
                  className={className}
                  aria-pressed={selected}
                  data-cut-choice={option.id}
                  data-cut-correct={correct ? "true" : "false"}
                  disabled={prediction !== null}
                  onClick={() => setPrediction(option.id)}
                >
                  {option.label}
                  {selected && <span aria-hidden="true">{correct ? " ✓" : " ✗"}</span>}
                </button>
              );
            })}
          </div>
          {prediction !== null && (
            <div
              className={`${styles.feedback} ${prediction === CUTTING_ANSWER_ID ? "" : styles.feedbackWarn}`}
              data-cut-feedback={prediction === CUTTING_ANSWER_ID ? "correct" : "wrong"}
            >
              {CUTTING_FEEDBACK[prediction] ?? ""}
            </div>
          )}

          <h4 className={styles.panelTitle} style={{ marginTop: 16 }}>
            ٢) اقطع وغيّر عدد القطع
          </h4>
          <div className={styles.control}>
            <label className={styles.controlLabel} htmlFor="atom-cuts">
              عدد مرات التقطيع
            </label>
            <input
              id="atom-cuts"
              className={styles.range}
              type="range"
              min={0}
              max={10}
              step={1}
              value={cuts}
              disabled={locked}
              onChange={(event) => {
                setCuts(Number(event.target.value));
                setRunning(false);
              }}
            />
            <span className={styles.controlValue}>{`${cuts} → ${pieces} قطعة`}</span>
          </div>

          <div className={styles.buttons}>
            <button type="button" className={`${styles.button} ${styles.run}`} onClick={cut} disabled={locked || cuts >= 10} data-cut-button="true">
              <Play size={15} aria-hidden="true" /> اقطع مرة أخرى
            </button>
            <button type="button" className={`${styles.button} ${styles.stop}`} onClick={stop} disabled={!running}>
              <Square size={15} aria-hidden="true" /> إيقاف
            </button>
            <button type="button" className={`${styles.button} ${styles.reset}`} onClick={reset} data-reset-button="true">
              <RotateCcw size={15} aria-hidden="true" /> إعادة ضبط
            </button>
          </div>

          <div className={styles.buttons}>
            <button
              type="button"
              className={`${styles.button} ${styles.reset}`}
              aria-pressed={showIdea}
              data-idea-toggle="true"
              onClick={() => setShowIdea((value) => !value)}
              disabled={locked}
            >
              <Activity size={15} aria-hidden="true" /> {showIdea ? "إخفاء لوحة فكرة الذرّة" : "افتح لوحة فكرة الذرّة"}
            </button>
          </div>

          <div className={styles.numeric}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>عدد القطع</span>
              <span className={styles.metricValue} data-cut-pieces={pieces}>{pieces}</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>حجم القطعة نسبيًا</span>
              <span className={styles.metricValue}>{pieces === 1 ? "١" : `١/${pieces}`}</span>
            </div>
          </div>
        </div>

        <div className={styles.panel}>
          <Scene
            title={showIdea ? "لوحة فكرة الذرّة (ص 124)" : "لوحة التقطيع (ص 123)"}
            desc={
              showIdea
                ? "لوحة توضّح الفرق بين التقطيع الحقيقي الذي يفصل قطعًا من المادة، وفكرة الذرّة أصغر جزء يحمل خصائص العنصر النقي، مع نسبة نصف قطر النواة إلى نصف قطر الذرّة."
                : "صحن فيه قطع تفاح نتجت عن التقطيع، وعدد القطع يتضاعف مع كل مرة تقطيع."
            }
            viewBox="0 0 520 400"
          >
            <LabBackdrop w={520} h={400} />
            {!showIdea ? (
              <g>
                <SceneTitle w={520} text="ماذا يحدث مع كل تقطيع؟" sub="التقطيع نفسه يتكرّر، وعدد القطع يتضاعف" size={16} />
                <rect x={72} y={76} width={376} height={196} rx={16} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.4} />
                <AppleGrid cx={260} cy={166} count={pieces >= 16 ? 16 : pieces} r={pieces >= 16 ? 66 : pieces >= 8 ? 74 : 84} />
                {pieces > 16 && (
                  <ArabicLabel at={[432, 254]} text="وما زال التقطيع مستمرًّا…" size={12.5} anchor="end" color={C.gold} weight={800} />
                )}
                <ArabicLabel
                  at={[448, 296]}
                  text={`عدد القطع الآن: ${pieces}`}
                  size={14}
                  anchor="end"
                  color={C.blue}
                  weight={900}
                />
                <ArabicLabel
                  at={[448, 322]}
                  text="مهما كرّرنا التقطيع، تبقى القطع قطعًا من المادة."
                  size={12.5}
                  anchor="end"
                  color={C.ink2}
                  weight={750}
                />
                <ArabicLabel
                  at={[448, 348]}
                  text="السؤال: إلى متى يمكن الاستمرار؟"
                  size={13.5}
                  anchor="end"
                  color={C.gold}
                  weight={900}
                />
                <rect x={72} y={364} width={376} height={26} rx={8} fill={locked ? "#fdf6e6" : "#eef4fa"} stroke={locked ? C.gold : C.blue} strokeWidth={1.3} />
                <ArabicLabel
                  at={[448, 382]}
                  text={locked ? "اختر توقّعك أولًا لتشغيل التقطيع." : "تحقّق من توقّعك، ثم افتح لوحة فكرة الذرّة."}
                  size={11.5}
                  anchor="end"
                  color={locked ? C.gold : C.blue}
                  weight={800}
                />
              </g>
            ) : (
              <g>
                <SceneTitle w={520} text="التقطيع الحقيقي وفكرة الذرّة" sub="مقارنة توضيحية من الصفحتين 123 و124" size={15.5} />
                <rect x={20} y={72} width={232} height={132} rx={14} fill="#ffffff" stroke={C.rule} strokeWidth={1.5} />
                <ArabicLabel at={[236, 96]} text="ما تفعله الأداة" size={13.5} anchor="end" color={C.ink} weight={900} />
                <AppleGrid cx={80} cy={140} count={4} r={44} />
                <ArabicLabel at={[236, 176]} text="تفصل قطعًا من المادة،" size={11.5} anchor="end" color={C.ink2} weight={700} />
                <ArabicLabel at={[236, 194]} text="ولا تفصل ذرّاتها." size={11.5} anchor="end" color={C.ink2} weight={700} />
                <rect x={266} y={72} width={234} height={132} rx={14} fill="#ffffff" stroke={C.blue} strokeWidth={1.5} />
                <ArabicLabel at={[484, 96]} text="فكرة الذرّة (ص 124)" size={13.5} anchor="end" color={C.blue} weight={900} />
                <Orbit at={[368, 140]} r={44} />
                <NucleusCluster at={[368, 140]} protons={3} neutrons={4} radius={16} seed={4} />
                <ElectronGlyph at={[368, 96]} r={5.2} />
                <ElectronGlyph at={[368, 184]} r={5.2} />
                <ElectronGlyph at={[324, 140]} r={5.2} />
                <ArabicLabel at={[484, 176]} text="أصغر جزء من المادة" size={11.5} anchor="end" color={C.ink2} weight={700} />
                <ArabicLabel at={[484, 194]} text="يحمل خصائص العنصر النقي." size={11.5} anchor="end" color={C.ink2} weight={700} />
                <rect x={20} y={216} width={480} height={92} rx={14} fill="#ffffff" stroke={C.gold} strokeWidth={1.5} />
                <ArabicLabel at={[484, 240]} text="نسبة أبعاد النواة إلى الذرّة من الصفحة 124" size={12.5} anchor="end" color={C.gold} weight={900} />
                <ArabicLabel at={[484, 264]} text="نصف قطر النواة يساوي ١/١٠٠٠٠٠ من نصف قطر الذرّة." size={12} anchor="end" color={C.ink2} weight={700} />
                <ArabicLabel at={[484, 288]} text="فإذا كانت النواة بحجم رأس الدبوس كانت الذرّة بحجم الغرفة." size={12} anchor="end" color={C.ink2} weight={700} />
                <ArabicLabel
                  at={[500, 332]}
                  text="هذه اللوحة توضيح من المنصة: التقطيع فكرة، والذرّة تعريف علمي."
                  size={12}
                  anchor="end"
                  color={C.violet}
                  weight={800}
                />
                <ArabicLabel at={[500, 356]} text="ولا تُستخدم هنا أي قيمة مترية إضافية." size={11.5} anchor="end" color={C.ink2} weight={700} />
                <ArabicLabel at={[500, 382]} text="الكتاب: صفحتا 123 و124." size={11.5} anchor="end" color={C.ink2} weight={700} />
              </g>
            )}
          </Scene>
        </div>
      </div>

      <div className={styles.observations}>
        <h4>ماذا نلاحظ؟ وماذا نستنتج؟</h4>
        <p className={styles.observeText}>
          {cuts === 0
            ? "لم تبدأ التقطيع بعد. جرّب مرة واحدة، راقب عدد القطع، ثم اقطع مرة أخرى وقارن."
            : `بعد ${cuts} مرة تقطيع صار عندنا ${pieces} قطعة. كلما زاد التقطيع صغرت القطعة، لكن القطعة تبقى قطعة من مادة التفاح، ولا تتحول إلى ذرّة واحدة.`}
        </p>
        <p className={styles.observeText}>
          تبقى التجربة مدخلًا إلى فكرة الذرّة كما في الصفحة 124: الذرّة أصغر جزء من المادة يحمل خصائص العنصر
          النقي، أما التقطيع الحقيقي بالأداة فلا يفصل ذرّات المادة، بل يفصل قطعًا منها.
        </p>
      </div>

      <div className={styles.lawBox}>
        الاستنتاج: تجربة التقطيع تفتح السؤال ولا تُثبت الوصول إلى الذرّة. الدليل على وجود الذرّة ومكوّناتها هو
        تعريف الصفحة 124 ورسمها لمكوّنات الذرّة.
      </div>

      <Assumptions
        items={[
          "التقطيع هنا تجربة فكرية تعليمية: عدد القطع يتضاعف رياضيًا مع كل خطوة.",
          "التقطيع الحقيقي بالأداة لا يفصل ذرّات المادة، ولا يصل إلى مستوى الذرّات.",
          "النسبة الوحيدة المستخدمة هي 1/100000 من الصفحة 124، ولا تُضاف أي قيمة مترية أخرى.",
          "كل ما هنا يخصّ التقطيع وفكرة الذرّة فقط، ولا يدخل في مكوّنات الذرّة أو أعدادها.",
        ]}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   L2 — مختبر بناء الذرّة (ذرّات متعادلة فقط)
   ═══════════════════════════════════════════════════════════════ */

const BUILD_CHOICES = [
  { id: "equal", label: "عدد الإلكترونات يساوي عدد البروتونات." },
  { id: "free", label: "يمكنني اختيار عدد الإلكترونات بحرّية كما أختار البروتونات." },
  { id: "neutrons", label: "عدد الإلكترونات يساوي عدد النيوترونات." },
] as const;

const PRESETS = [
  { id: "H", protons: 1, neutrons: 0 },
  { id: "Li", protons: 3, neutrons: 4 },
  { id: "C", protons: 6, neutrons: 6 },
  { id: "N", protons: 7, neutrons: 7 },
  { id: "Na", protons: 11, neutrons: 12 },
  { id: "Al", protons: 13, neutrons: 14 },
  { id: "S", protons: 16, neutrons: 16 },
  { id: "Cl", protons: 17, neutrons: 20 },
  { id: "K", protons: 19, neutrons: 20 },
  { id: "Fe", protons: 26, neutrons: 30 },
] as const;

function BuildLab() {
  const [prediction, setPrediction] = useState<string | null>(null);
  const [protons, setProtons] = useState(6);
  const [neutrons, setNeutrons] = useState(6);
  const [challenge, setChallenge] = useState<string | null>(null);

  const electrons = protons; // مُشتق دائمًا — لا يمكن فصله
  const a = massNumber(protons, neutrons);
  const n = neutronCount(a, protons);
  const element = elementByZ(protons);
  const name = element?.name ?? "خارج عناصر الدرس";
  const symbol = element?.symbol ?? "X";
  const locked = prediction === null;

  const challenges = useMemo(
    () => [
      { id: "li", label: "ابنِ ذرّة الليثيوم المتعادلة (٣ بروتونات و٤ نيوترونات)." },
      { id: "cl", label: "ابنِ ذرّة الكلور المتعادلة (١٧ بروتونًا و٢٠ نيوترونًا)." },
      { id: "n", label: "ابنِ ذرّة النيتروجين المتعادلة (٧ بروتونات و٧ نيوترونات)." },
    ],
    [],
  );

  function applyPreset(id: string) {
    const preset = PRESETS.find((item) => item.id === id);
    if (!preset) return;
    setProtons(preset.protons);
    setNeutrons(preset.neutrons);
  }

  const shapeRadius = a <= 4 ? 20 : a <= 14 ? 25 : a <= 30 ? 31 : 36;

  return (
    <div className={styles.lab} data-atom-lab="build">
      <div className={styles.labHead}>
        <h3 className={styles.labTitle}>مختبر بناء الذرّة المتعادلة</h3>
        <span className={styles.badge}>
          <FlaskConical size={13} />
          مختبر تفاعلي
        </span>
      </div>
      <p className={styles.labIntro}>
        اختر عدد البروتونات وعدد النيوترونات، وشاهد العدد الذري Z والعدد الكلي A وعدد النيوترونات والرمز. عدد
        الإلكترونات يُحسب تلقائيًا ويساوي عدد البروتونات، لأن كل ذرّة في هذا الدرس متعادلة كما في الصفحة 124.
      </p>

      <div className={styles.grid}>
        <div className={styles.panel}>
          <h4 className={styles.panelTitle}>١) توقّع قبل التشغيل</h4>
          <div className={styles.predict} data-prediction-group="build">
            {BUILD_CHOICES.map((option) => {
              const selected = prediction === option.id;
              const correct = option.id === "equal";
              const className = [styles.choice, selected ? (correct ? styles.choiceCorrect : styles.choiceWrong) : ""]
                .filter(Boolean)
                .join(" ");
              return (
                <button
                  key={option.id}
                  type="button"
                  className={className}
                  aria-pressed={selected}
                  disabled={prediction !== null}
                  onClick={() => setPrediction(option.id)}
                >
                  {option.label}
                  {selected && <span aria-hidden="true">{correct ? " ✓" : " ✗"}</span>}
                </button>
              );
            })}
          </div>
          {prediction !== null && (
            <div className={`${styles.feedback} ${prediction === "equal" ? "" : styles.feedbackWarn}`}>
              {prediction === "equal"
                ? "صحيح: في الذرّة المتعادلة عدد الإلكترونات يساوي عدد البروتونات، ولذلك لا نختار عدد الإلكترونات هنا، بل يُحسب تلقائيًا."
                : "في الذرّة المتعادلة عدد الإلكترونات يساوي عدد البروتونات (ص 124). لذلك يبقى عدد الإلكترونات مرتبطًا بعدد البروتونات في هذا المختبر ولا يمكن اختياره وحده."}
            </div>
          )}

          <h4 className={styles.panelTitle} style={{ marginTop: 16 }}>
            ٢) غيّر عدد البروتونات والنيوترونات
          </h4>

          <div className={styles.control}>
            <label className={styles.controlLabel} htmlFor="atom-protons">
              عدد البروتونات
            </label>
            <input
              id="atom-protons"
              className={styles.range}
              type="range"
              min={LAB_LIMITS.minProtons}
              max={LAB_LIMITS.maxProtons}
              step={1}
              value={protons}
              disabled={locked}
              onChange={(event) => {
                setProtons(Number(event.target.value));
                setChallenge(null);
              }}
            />
            <span className={styles.controlValue}>{protons}</span>
          </div>

          <div className={styles.control}>
            <label className={styles.controlLabel} htmlFor="atom-neutrons">
              عدد النيوترونات
            </label>
            <input
              id="atom-neutrons"
              className={styles.range}
              type="range"
              min={0}
              max={LAB_LIMITS.maxNeutrons}
              step={1}
              value={neutrons}
              disabled={locked}
              onChange={(event) => {
                setNeutrons(Number(event.target.value));
                setChallenge(null);
              }}
            />
            <span className={styles.controlValue}>{neutrons}</span>
          </div>

          <div className={styles.control}>
            <label className={styles.controlLabel} htmlFor="atom-preset">
              ذرّات الكتاب
            </label>
            <select
              id="atom-preset"
              className={styles.select}
              value={element?.symbol ?? ""}
              disabled={locked}
              onChange={(event) => applyPreset(event.target.value)}
            >
              <option value="">اختر ذرّة…</option>
              {BOOK_ELEMENTS.map((item) => (
                <option key={item.symbol} value={item.symbol}>
                  {`${item.name} — ${ltrIsolate(`Z = ${item.z}`)} و ${ltrIsolate(`A = ${item.a}`)} (ص ${item.page})`}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.autoRow}>
            <span>عدد الإلكترونات (تلقائي — الذرّة متعادلة)</span>
            <span className={styles.autoValue}>{electrons}</span>
          </div>

          <div className={styles.buttons}>
            <button type="button" className={`${styles.button} ${styles.reset}`} onClick={() => applyPreset("C")} disabled={locked}>
              <RotateCcw size={15} aria-hidden="true" /> إعادة ضبط (الكربون)
            </button>
          </div>

          <div className={styles.challenge}>
            <span className={styles.challengeHead}>تحدّيات قصيرة</span>
            <ul className={styles.challengeList}>
              {challenges.map((item) => (
                <li key={item.id}>{item.label}</li>
              ))}
            </ul>
            {challenge && <div className={styles.feedback}><RichText rich={rich(challenge)} /></div>}
            <button
              type="button"
              className={`${styles.button} ${styles.run}`}
              disabled={locked}
              onClick={() => {
                const matches = challenges.find((item) =>
                  item.id === "li"
                    ? protons === 3 && neutrons === 4
                    : item.id === "cl"
                      ? protons === 17 && neutrons === 20
                      : protons === 7 && neutrons === 7,
                );
                setChallenge(
                  matches
                    ? `أحسنت: نَفّذت تحدي «${matches.label}». العدد الكلي $A = ${massNumber(protons, neutrons)}$، وعدد النيوترونات ${neutronCount(massNumber(protons, neutrons), protons)}.`
                    : "لم يتحقّق أي تحدٍّ بعد. اختر ذرّة من التحديات واضبط عدد البروتونات والنيوترونات كما هو مطلوب.",
                );
              }}
            >
              <Activity size={15} aria-hidden="true" /> تحقّق من التحدي
            </button>
          </div>
        </div>

        <div className={styles.panel}>
          <Scene
            title="الذرّة المتعادلة التي بنيتها"
            desc={`ذرّة ${name} بعدد بروتونات ${protons} ونيوترونات ${neutrons}، وإلكترونات تسبح حول النواة بعدد يساوي عدد البروتونات.`}
            viewBox="0 0 520 400"
          >
            <LabBackdrop w={520} h={400} />
            <SceneTitle w={520} text={name} subRich={rich(`العدد الذري $Z = ${protons}$ — العدد الكلي $A = ${a}$`)} size={18} />
            <Orbit at={[260, 196]} r={126} />
            <Orbit at={[260, 196]} r={88} dash />
            <NucleusCluster at={[260, 196]} protons={protons} neutrons={neutrons} radius={shapeRadius} seed={protons + neutrons} />
            <PlusBadge at={[260, 196]} size={15} />
            {Array.from({ length: Math.min(electrons, 5) }, (_, i) => {
              const angle = -Math.PI / 2 + (i * Math.PI * 2) / Math.min(electrons, 5);
              return <ElectronGlyph key={`e1-${i}`} at={[260 + Math.cos(angle) * 88, 196 + Math.sin(angle) * 88]} r={5.2} />;
            })}
            {Array.from({ length: Math.min(Math.max(electrons - 5, 0), 8) }, (_, i) => {
              const angle = -Math.PI / 2 + 0.4 + (i * Math.PI * 2) / Math.min(Math.max(electrons - 5, 0), 8);
              return <ElectronGlyph key={`e2-${i}`} at={[260 + Math.cos(angle) * 126, 196 + Math.sin(angle) * 126]} r={5.2} />;
            })}
            {/* التسميات داخل حدود اللوحة (كانت تُقصّ عند الحافة اليمنى). */}
            <Carrier from={[404, 120]} to={[296, 178]} />
            <ArabicLabel at={[508, 112]} text="نواة" size={13} anchor="end" color={C.protonDark} weight={900} />
            <ArabicLabel at={[508, 130]} text="بروتونات + نيوترونات" size={10.5} anchor="end" color={C.ink2} weight={700} />
            <Carrier from={[396, 288]} to={[360, 238]} />
            <ArabicLabel at={[508, 286]} text="إلكترونات" size={13} anchor="end" color={C.electronDark} weight={900} />
            <RichLabel at={[508, 306]} width={150} rich={rich(`عددها $${electrons} = \\text{عدد البروتونات}$`)} size={10.5} anchor="end" color={C.ink2} weight={700} />
            <rect x={20} y={332} width={480} height={54} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
            <ArabicLabel at={[488, 354]} text="الرمز:" size={12} anchor="end" color={C.ink2} weight={800} />
            <g transform="translate(330 332)">
              <foreignObject x={0} y={0} width={140} height={54} style={{ overflow: "visible" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", direction: "ltr", unicodeBidi: "isolate", fontSize: "22px", color: C.ink }}>
                  <TeX>{symbolTeX(symbol, a, protons)}</TeX>
                </div>
              </foreignObject>
            </g>
          </Scene>

          <div className={styles.numeric}>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>العدد الذري Z</span>
              <span className={styles.metricValue} data-atom-z={protons}>{protons}</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>عدد البروتونات</span>
              <span className={styles.metricValue}>{protons}</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>عدد النيوترونات</span>
              <span className={styles.metricValue}>{n}</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>عدد الإلكترونات (تلقائي)</span>
              <span className={styles.metricValue} data-atom-electrons={electrons}>{electrons}</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricLabel}>العدد الكلي A</span>
              <span className={styles.metricValue} data-atom-a={a}>{a}</span>
            </div>
          </div>

          <div className={styles.symbolBox}>
            <span className={styles.symbolLabel}>الرمز بالعدد الذري والعدد الكلي</span>
            <TeX>{symbolTeX(symbol, a, protons)}</TeX>
          </div>
        </div>
      </div>

      <div className={styles.observations}>
        <h4>ماذا نلاحظ؟ وماذا نستنتج؟</h4>
        <p className={styles.observeText}>
          <RichText
            rich={rich(
              `عدد البروتونات هو العدد الذري Z، وهو الذي يحدّد هوية العنصر: عندك الآن $Z = ${protons}$ أي ${name}. العدد الكلي A يساوي مجموع البروتونات والنيوترونات، أي $${protons} + ${neutrons} = ${a}$، ومنه $\\text{عدد النيوترونات} = A - Z = ${a} - ${protons} = ${n}$.`,
            )}
          />
        </p>
        <p className={styles.observeText}>
          عدد الإلكترونات في الشاشة يساوي عدد البروتونات دائمًا، لأن الذرّة في هذا الدرس متعادلة كهربائياً كما
          في الصفحة 124. ولا تدخل الإلكترونات في حساب العدد الكلي A، لأن A مجموع البروتونات والنيوترونات في النواة.
        </p>
      </div>

      <div className={styles.lawBox}>
        <RichText
          rich={rich(
            `العلاقتان المستخدمتان في المختبر من الصفحات 126–127: $${LAW_TEX.z}$ و $${LAW_TEX.a}$ ومنه $${LAW_TEX.n}$.`,
          )}
        />
      </div>

      <Assumptions
        items={[
          "كل ذرّة في هذا المختبر متعادلة: عدد الإلكترونات = عدد البروتونات، ولا يمكن اختيار عدد الإلكترونات وحده.",
          "لا تُعرض في هذا المختبر أي حالة غير متعادلة، ولا شحنات صافية.",
          "الذرّات المتاحة هي ذرّات صفحات الدرس فقط (ص 125 وص 127 وص 129 وص 130).",
          "توزيع الإلكترونات على المدارات رسم تخطيطي كما في رسم الصفحة 125، ولا يُطلب حفظه في هذا الدرس.",
          "لا نظائر هنا: المختبر لا يقارن ذرّتين لهما العدد الذري نفسه، والعدد الكلي في كل ذرّة هو عدد الكتاب.",
        ]}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   الغلاف
   ═══════════════════════════════════════════════════════════════ */

export function AtomLabs() {
  const [tab, setTab] = useState<TabId>("cutting");
  return (
    <div className={styles.labs}>
      <div className={styles.tabs} role="tablist" aria-label="مختبرات درس الذرّة">
        {LAB_TABS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`${styles.tab} ${tab === item.id ? styles.tabActive : ""}`}
            onClick={() => setTab(item.id)}
          >
            <span className={styles.tabIndex}>
              المختبر {index + 1} · {item.page}
            </span>
            {item.title}
          </button>
        ))}
      </div>
      {tab === "cutting" ? <CuttingLab /> : <BuildLab />}
    </div>
  );
}

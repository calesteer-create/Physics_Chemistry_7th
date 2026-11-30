"use client";

/**
 * الرسوم الأصلية لدرس «الذرّة» (الوحدة الرابعة — الدرس الأول، ص 123–130).
 *
 * ثماني مجموعات، لكل مجموعة نسختان: لوحة واسعة ولوحة هاتف تحملان المعلومات
 * والتسميات نفسها بترتيب مختلف. كل صيغة رياضية تمرّ عبر `Label` (KaTeX معزول
 * LTR)، وكل تسمية عربية عبر `ArabicLabel` باتجاه RTL مستقل.
 *
 * قيود الدرس المطبَّقة هنا: لا نظائر، ولا أيونات، ولا شحنات صافية، ولا قيم
 * مترية مضافة؛ والنسبة الوحيدة المذكورة هي `1/100000` كما وردت في ص 124.
 *
 * كل تسمية فيها علاقة يلامس مؤثّرُها رمزًا أو عددًا («Z = 6»، «Z = عدد
 * البروتونات») تُعرض عبر `RichLabel`: علاقة KaTeX معزولة LTR داخل جملة عربية،
 * لا نص SVG خام يقلبه BiDi إلى «6 = Z». و`{N}` (عدد النيوترونات) بين قوسين حتى
 * لا يحوّله منسّق الوحدات إلى وحدة النيوتن المنتصبة.
 */
import type { ReactNode } from "react";
import type { Rich } from "@/content/types";
import { rich } from "@/lib/atom-rich";
import {
  ArabicLabel,
  Backdrop,
  C,
  Carrier,
  Dual,
  ElectronGlyph,
  Label,
  NucleonGlyph,
  NucleusCluster,
  Orbit,
  ParticleLegend,
  PlusBadge,
  RichLabel,
  Title,
  Vector,
} from "./atom-drawing";

const T = {
  a: String.raw`A`,
  z: String.raw`Z`,
  one: String.raw`1`,
  zero: String.raw`0`,
  ratio: String.raw`\dfrac{1}{100000}`,
  rNucleus: String.raw`r_{\mathrm{nucleus}}`,
  rAtom: String.raw`r_{\mathrm{atom}}`,
  ratioLaw: String.raw`r_{\mathrm{nucleus}}=\dfrac{1}{100000}\,r_{\mathrm{atom}}`,
  approx: String.raw`\approx`,
  carbonSymbol: String.raw`{}^{12}_{6}\mathrm{C}`,
  genericSymbol: String.raw`{}^{A}_{Z}\mathrm{X}`,
  aEquals: String.raw`A=Z+{N}`,
  nEquals: String.raw`{N}=A-Z`,
  zEquals: String.raw`Z=`,
  aIs: String.raw`A=`,
  zWords: String.raw`Z = \text{عدد البروتونات}`,
  aWords: String.raw`A = \text{البروتونات} + \text{النيوترونات}`,
  ratioWords: String.raw`\text{نصف قطر النواة} = 1/100000 \text{من نصف قطر الذرّة}`,
} as const;

/** نسبة الصفحة 124 بالكلمات: علاقة واحدة LTR (طرفها الأيسر اسم عربي). */
const RATIO_IN_WORDS: Rich = rich(`$${T.ratioWords}$`);

function AtomPanel({ w, h }: { w: number; h: number }) {
  return <Backdrop w={w} h={h} />;
}

/* ═══════════════ ١) تقطيع التفاحة — ص 123 ═══════════════ */

function Wedge({ cx, cy, r, rotate, sweep = 1 }: { cx: number; cy: number; r: number; rotate: number; sweep?: 1 | 0 }) {
  return (
    <path
      transform={`rotate(${rotate} ${cx} ${cy})`}
      d={`M${cx} ${cy} L${cx - r} ${cy} A${r} ${r} 0 0 ${sweep} ${cx} ${cy - r} Z`}
      fill={C.apple}
      stroke={C.protonDark}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  );
}

function AppleWhole({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={C.apple} stroke={C.protonDark} strokeWidth={1.6} />
      <path d={`M${cx} ${cy - r} q2 -9 9 -12`} fill="none" stroke={C.woodEdge} strokeWidth={2.2} strokeLinecap="round" />
      <ellipse cx={cx + 11} cy={cy - r - 9} rx={7} ry={4} fill="#6f9a4a" transform={`rotate(-24 ${cx + 11} ${cy - r - 9})`} />
      <ellipse cx={cx - r * 0.34} cy={cy - r * 0.28} rx={r * 0.2} ry={r * 0.3} fill="#ffffff" opacity={0.22} />
    </g>
  );
}

function ApplePieces({ cx, cy, count, r }: { cx: number; cy: number; count: number; r: number }) {
  if (count === 1) return <AppleWhole cx={cx} cy={cy} r={r} />;
  if (count === 2) {
    return (
      <g>
        <path
          d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx - r + r * 0.02} ${cy - r} L${cx - 2} ${cy} Z`}
          fill={C.apple}
          stroke={C.protonDark}
          strokeWidth={1.3}
        />
        <path
          d={`M${cx + r} ${cy} A${r} ${r} 0 0 0 ${cx + 2} ${cy - r} L${cx + 2} ${cy} Z`}
          fill={C.apple}
          stroke={C.protonDark}
          strokeWidth={1.3}
        />
        <path d={`M${cx - r} ${cy} L${cx - 2} ${cy}`} stroke={C.appleLight} strokeWidth={2.4} strokeLinecap="round" />
        <path d={`M${cx + 2} ${cy} L${cx + r} ${cy}`} stroke={C.appleLight} strokeWidth={2.4} strokeLinecap="round" />
      </g>
    );
  }
  const cols = count === 4 ? 2 : 4;
  const rows = count / cols;
  const cell = r * 1.02;
  const startX = cx - ((cols - 1) * cell) / 2;
  const startY = cy - ((rows - 1) * cell) / 2;
  const wedgeR = r * (count === 4 ? 0.86 : 0.62);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        return (
          <g key={i}>
            <Wedge
              cx={startX + col * cell}
              cy={startY + row * cell + wedgeR * 0.5}
              r={wedgeR}
              rotate={i % 2 === 0 ? 0 : 90}
            />
          </g>
        );
      })}
    </g>
  );
}

export function AtomCuttingFigure() {
  const stages = [
    { count: 1, label: "تفاحة واحدة" },
    { count: 2, label: "قطعتان" },
    { count: 4, label: "٤ قطع" },
    { count: 8, label: "٨ قطع" },
  ];
  const wideCenters = [648, 472, 300, 126];
  return (
    <Dual
      title="تقطيع التفاحة — صفحة 123"
      desc="أربع مراحل لتقطيع التفاحة: تفاحة واحدة ثم قطعتان ثم أربع ثم ثماني قطع، مع سؤال إلى متى يمكن الاستمرار، وتوضيح من المنصة يفصل التقطيع الحقيقي عن فكرة الذرّة."
      wideBox="0 0 760 430"
      narrowBox="0 0 340 520"
      wideMax="48rem"
      narrowMax="21rem"
      wide={
        <g>
          <AtomPanel w={760} h={430} />
          <Title w={760} text="أجرّب وأستنتج: تقطيع التفاحة (ص 123)" size={20} />
          {stages.map((stage, i) => (
            <g key={stage.count}>
              <rect
                x={wideCenters[i] - 74}
                y={86}
                width={148}
                height={148}
                rx={14}
                fill="#ffffff"
                stroke={C.panelEdge}
                strokeWidth={1.4}
              />
              <ArabicLabel at={[wideCenters[i], 104]} text={`الخطوة ${["١", "٢", "٣", "٤"][i]}`} size={12} color={C.blue} weight={900} />
              <ApplePieces cx={wideCenters[i]} cy={170} count={stage.count} r={stage.count === 1 ? 33 : stage.count === 2 ? 30 : 34} />
              <ArabicLabel at={[wideCenters[i], 222]} text={stage.label} size={13.5} color={C.ink} weight={800} />
              {i < stages.length - 1 && (
                <Vector from={[wideCenters[i] - 78, 168]} to={[wideCenters[i + 1] + 78, 168]} color={C.rule} width={3} />
              )}
            </g>
          ))}
          <ArabicLabel at={[740, 264]} text="أقطع القطعة إلى قطعتين مرة أخرى، وأكرّر…" size={13.5} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[740, 290]} text="السؤال: إلى متى يمكن الاستمرار في عملية التقطيع هذه؟" size={14.5} anchor="end" color={C.gold} weight={900} />
          <rect x={28} y={308} width={704} height={104} rx={12} fill="#ffffff" stroke={C.violet} strokeWidth={1.6} strokeDasharray="7 5" />
          <ArabicLabel at={[716, 332]} text="توضيح من المنصة" size={13.5} anchor="end" color={C.violet} weight={900} />
          <ArabicLabel at={[716, 358]} text="التجربة مدخل إلى فكرة الذرّة، وليست إثباتاً بأن التقطيع الفعلي يصل إلى الذرّات:" size={13} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[716, 382]} text="التقطيع الحقيقي بالأداة يفصل قطعاً من المادة، ولا يفصل ذرّاتها." size={13} anchor="end" color={C.ink2} weight={700} />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={340} h={520} />
          <Title w={340} text="تقطيع التفاحة (ص 123)" size={17} />
          {[0, 1, 2, 3].map((i) => {
            const stage = stages[i];
            const y = 108 + i * 76;
            return (
              <g key={stage.count}>
                <rect x={14} y={y - 32} width={312} height={64} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
                <ApplePieces cx={288} cy={y} count={stage.count} r={stage.count === 1 ? 20 : stage.count === 2 ? 19 : 21} />
                <ArabicLabel at={[268, y + 4]} text={`${stage.label} — الخطوة ${["١", "٢", "٣", "٤"][i]}`} size={12.5} anchor="end" color={C.ink} weight={800} />
              </g>
            );
          })}
          <ArabicLabel at={[326, 424]} text="السؤال: إلى متى يمكن الاستمرار؟" size={13} anchor="end" color={C.gold} weight={900} />
          <rect x={14} y={436} width={312} height={72} rx={12} fill="#ffffff" stroke={C.violet} strokeWidth={1.5} strokeDasharray="6 4" />
          <ArabicLabel at={[314, 456]} text="توضيح من المنصة" size={12} anchor="end" color={C.violet} weight={900} />
          <ArabicLabel at={[314, 476]} text="التقطيع الحقيقي يفصل قطعاً من المادة،" size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[314, 496]} text="ولا يفصل ذرّاتها؛ فالتجربة مدخل إلى فكرة الذرّة." size={11.5} anchor="end" color={C.ink2} weight={700} />
        </g>
      }
    />
  );
}

/* ═══════════════ ٢) مكوّنات الذرّة — ص 124 ═══════════════ */

export function AtomModelFigure() {
  return (
    <Dual
      title="مكوّنات الذرّة — صفحة 124"
      desc="رسم ذرّة فيه نواة موجبة تحتوي بروتونات حمراء ونيوترونات صفراء، وإلكترونات زرقاء تسبح حولها، مع أسهم تسمية لكل جسيم."
      wideBox="0 0 760 470"
      narrowBox="0 0 320 540"
      wideMax="48rem"
      narrowMax="20rem"
      wide={
        <g>
          <AtomPanel w={760} h={470} />
          <Title w={760} text="مكوّنات الذرّة (ص 124)" size={20} />
          <Orbit at={[380, 250]} r={152} />
          <Orbit at={[380, 250]} r={100} />
          <NucleusCluster at={[380, 250]} protons={4} neutrons={3} radius={44} seed={2} />
          <PlusBadge at={[380, 250]} size={16} />
          {/* إلكترونات: ٣ على المدار الداخلي و٤ على الخارجي */}
          {[
            [380, 150],
            [380, 350],
            [280, 250],
          ].map(([x, y], i) => (
            <ElectronGlyph key={`in-${i}`} at={[x, y]} r={6.2} />
          ))}
          {[
            [228, 250],
            [532, 250],
            [380, 98],
            [380, 402],
          ].map(([x, y], i) => (
            <ElectronGlyph key={`out-${i}`} at={[x, y]} r={6.2} />
          ))}
          {/* تسميات مع خطوط إسناد */}
          <Carrier from={[620, 112]} to={[404, 232]} />
          <ArabicLabel at={[626, 108]} text="نيوترون" size={15} anchor="start" color={C.neutronDark} weight={900} />
          <Carrier from={[620, 404]} to={[402, 270]} />
          <ArabicLabel at={[626, 400]} text="بروتون" size={15} anchor="start" color={C.protonDark} weight={900} />
          <Carrier from={[150, 250]} to={[222, 250]} />
          <ArabicLabel at={[146, 246]} text="إلكترون" size={15} anchor="end" color={C.electronDark} weight={900} />
          <ArabicLabel at={[150, 270]} text="شحنته سالبة" size={12} anchor="end" color={C.ink2} weight={700} />
          {/* شحنة النواة */}
          <Carrier from={[640, 250]} to={[432, 250]} />
          <ArabicLabel at={[646, 240]} text="شحنة النواة" size={14} anchor="start" color={C.protonDark} weight={900} />
          <ArabicLabel at={[646, 260]} text="موجبة" size={14} anchor="start" color={C.protonDark} weight={900} />
          <ArabicLabel at={[380, 448]} text="النواة: بروتونات موجبة + نيوترونات معتدلة، والإلكترونات تسبح حولها" size={12.5} color={C.ink2} weight={750} />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={320} h={540} />
          <Title w={320} text="مكوّنات الذرّة (ص 124)" size={16} />
          <Orbit at={[160, 200]} r={116} />
          <Orbit at={[160, 200]} r={76} />
          <NucleusCluster at={[160, 200]} protons={4} neutrons={3} radius={34} seed={2} />
          <PlusBadge at={[160, 200]} size={14} />
          {[
            [160, 124],
            [160, 276],
            [84, 200],
          ].map(([x, y], i) => (
            <ElectronGlyph key={`ni-${i}`} at={[x, y]} r={5.4} />
          ))}
          {[
            [44, 200],
            [276, 200],
            [160, 84],
            [160, 316],
          ].map(([x, y], i) => (
            <ElectronGlyph key={`no-${i}`} at={[x, y]} r={5.4} />
          ))}
          <Carrier from={[290, 120]} to={[176, 186]} />
          <ArabicLabel at={[290, 116]} text="نيوترون" size={12} anchor="end" color={C.neutronDark} weight={900} />
          <ArabicLabel at={[160, 352]} text="شحنة النواة موجبة" size={12.5} color={C.protonDark} weight={900} />
          <rect x={14} y={372} width={292} height={152} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
          <ParticleLegend x={44} y={398} scale={0.92} gap={100} />
          <ArabicLabel at={[292, 434]} text="البروتون: شحنة موجبة، في النواة، كتلته كبيرة" size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[292, 458]} text="النيوترون: معتدل الشحنة، في النواة" size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[292, 482]} text="الإلكترون: شحنة سالبة، يسبح حول النواة" size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[292, 508]} text="كتلة النيوترون ≈ كتلة البروتون" size={11.5} anchor="end" color={C.gold} weight={800} />
        </g>
      }
    />
  );
}

/* ═══════════════ ٣) ذرّات الهيدروجين والليثيوم والكربون — ص 125 ═══════════════ */

interface ElementSpec {
  name: string;
  protons: number;
  neutrons: number | null;
  electrons: number;
  orbit: [number, number];
  seed: number;
}

const ELEMENTS_125: readonly ElementSpec[] = [
  { name: "الهيدروجين", protons: 1, neutrons: null, electrons: 1, orbit: [52, 52], seed: 1 },
  { name: "الليثيوم", protons: 3, neutrons: 4, electrons: 3, orbit: [62, 40], seed: 4 },
  { name: "الكربون", protons: 6, neutrons: 6, electrons: 6, orbit: [66, 32], seed: 6 },
];

function ElementAtom({
  cx,
  cy,
  spec,
  scale = 1,
}: {
  cx: number;
  cy: number;
  spec: ElementSpec;
  scale?: number;
}) {
  const [outerR, innerR] = spec.orbit;
  const rOuter = outerR * scale;
  const rInner = innerR * scale;
  const nucleusR = (spec.protons <= 1 ? 9 : spec.protons <= 3 ? 13 : 17) * scale;
  // إلكترونات: التوزيع كما في رسم ص 125 (الليثيوم ٢ داخلي + ١ خارجي،
  // الكربون ٢ داخلي + ٤ خارجي، الهيدروجين ١ على المدار الوحيد).
  const inner = spec.electrons >= 5 ? 2 : spec.electrons >= 3 ? 2 : 1;
  const outer = Math.max(0, spec.electrons - inner);
  const innerAngles = Array.from({ length: inner }, (_, i) => -Math.PI / 2 + (i * Math.PI * 2) / Math.max(inner, 1));
  const outerAngles = Array.from(
    { length: outer },
    (_, i) => -Math.PI / 2 + 0.6 + (i * Math.PI * 2) / Math.max(outer, 1),
  );
  return (
    <g>
      <Orbit at={[cx, cy]} r={rOuter} dash />
      {spec.electrons > 2 && <Orbit at={[cx, cy]} r={rInner} dash />}
      {spec.electrons <= 2 && (
        <circle cx={cx} cy={cy} r={rInner} fill="none" stroke={C.rule} strokeWidth={1.6} opacity={0.85} />
      )}
      {spec.neutrons != null && (
        <NucleusCluster
          at={[cx, cy]}
          protons={spec.protons}
          neutrons={spec.neutrons}
          radius={nucleusR}
          seed={spec.seed}
        />
      )}
      {spec.neutrons == null && <NucleonGlyph at={[cx, cy]} kind="proton" r={nucleusR} />}
      {innerAngles.map((angle, i) => (
        <ElectronGlyph
          key={`i-${i}`}
          at={[cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner]}
          r={5 * scale}
        />
      ))}
      {outerAngles.map((angle, i) => (
        <ElectronGlyph
          key={`o-${i}`}
          at={[cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter]}
          r={5 * scale}
        />
      ))}
    </g>
  );
}

function CountChip({
  x,
  y,
  tex,
  word,
  scale = 1,
  mutedNote,
}: {
  x: number;
  y: number;
  tex: string;
  word: string;
  scale?: number;
  mutedNote?: string;
}) {
  return (
    <g>
      <Label at={[x, y - 7 * scale]} tex={tex} size={15 * scale} width={54 * scale} height={12 * scale} />
      <ArabicLabel at={[x, y + 15 * scale]} text={word} size={11.5 * scale} color={C.ink2} weight={700} />
      {mutedNote && <ArabicLabel at={[x, y + 29 * scale]} text={mutedNote} size={10 * scale} color={C.gold} weight={700} />}
    </g>
  );
}

export function AtomThreeElementsFigure() {
  return (
    <Dual
      title="ذرّات الهيدروجين والليثيوم والكربون — صفحة 125"
      desc="ذرّات العناصر الثلاثة كما في رسم الكتاب: الهيدروجين ببروتون واحد وإلكترون واحد، الليثيوم بثلاثة بروتونات وأربعة نيوترونات وثلاثة إلكترونات، الكربون بستة من كل نوع، مع أعداد الجسيمات تحت كل ذرّة."
      wideBox="0 0 760 470"
      narrowBox="0 0 330 620"
      wideMax="48rem"
      narrowMax="20.5rem"
      wide={
        <g>
          <AtomPanel w={760} h={470} />
          <Title w={760} text="ذرّات العناصر الثلاثة (ص 125)" size={19} />
          {ELEMENTS_125.map((spec, i) => {
            const cx = [640, 380, 132][i];
            return (
              <g key={spec.name}>
                <rect x={cx - 110} y={78} width={220} height={310} rx={16} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
                <ArabicLabel at={[cx, 102]} text={spec.name} size={17} color={C.red} weight={900} />
                <ElementAtom cx={cx} cy={190} spec={spec} scale={1} />
                <CountChip x={cx - 68} y={300} tex={String(spec.protons)} word="بروتونات" />
                <CountChip
                  x={cx}
                  y={300}
                  tex={spec.neutrons == null ? "—" : String(spec.neutrons)}
                  word="نيوترونات"
                  mutedNote={spec.neutrons == null ? "لا يظهر" : undefined}
                />
                <CountChip x={cx + 68} y={300} tex={String(spec.electrons)} word="إلكترونات" />
              </g>
            );
          })}
          <ArabicLabel
            at={[740, 416]}
            text="الهيدروجين في رسم ص 125: نواة فيها بروتون واحد، ولا يظهر فيها نيوترون."
            size={12.5}
            anchor="end"
            color={C.ink2}
            weight={750}
          />
          <ArabicLabel
            at={[740, 442]}
            text="الذرّات جميعها من الجسيمات نفسها، وتختلف بأعداد هذه الجسيمات."
            size={12.5}
            anchor="end"
            color={C.gold}
            weight={900}
          />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={330} h={620} />
          <Title w={330} text="ذرّات ص 125" size={16} />
          {ELEMENTS_125.map((spec, i) => {
            const top = 82 + i * 172;
            return (
              <g key={spec.name}>
                <rect x={12} y={top} width={306} height={158} rx={14} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
                <ArabicLabel at={[302, top + 22]} text={spec.name} size={14.5} anchor="end" color={C.red} weight={900} />
                <ElementAtom cx={92} cy={top + 84} spec={spec} scale={0.72} />
                <CountChip x={276} y={top + 58} tex={String(spec.protons)} word="بروتونات" scale={0.92} />
                <CountChip
                  x={276}
                  y={top + 100}
                  tex={spec.neutrons == null ? "—" : String(spec.neutrons)}
                  word="نيوترونات"
                  scale={0.92}
                  mutedNote={spec.neutrons == null ? "لا يظهر" : undefined}
                />
                <CountChip x={276} y={top + 142} tex={String(spec.electrons)} word="إلكترونات" scale={0.92} />
              </g>
            );
          })}
          <ArabicLabel at={[318, 610]} text="الهيدروجين: بروتون واحد، ولا يظهر فيه نيوترون." size={11} anchor="end" color={C.ink2} weight={750} />
        </g>
      }
    />
  );
}

/* ═══════════════ ٤) التمثيل الرمزي — ص 127–128 ═══════════════ */

export function AtomSymbolNotationFigure() {
  return (
    <Dual
      title="التمثيل الرمزي للذرّة — صفحتا 127 و128"
      desc="الرمز العام للذرّة: العدد الكلي A أعلى رمز العنصر، والعدد الذري Z أسفله، مع مثال ذرّة الكربون."
      wideBox="0 0 760 400"
      narrowBox="0 0 320 470"
      wideMax="46rem"
      narrowMax="20rem"
      wide={
        <g>
          <AtomPanel w={760} h={400} />
          <Title w={760} text="التمثيل الرمزي للذرّة (ص 127–128)" size={19} />
          <rect x={300} y={96} width={160} height={168} rx={16} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.4} />
          <Label at={[380, 166]} tex={T.genericSymbol} size={40} width={150} height={92} />
          <Carrier from={[248, 118]} to={[336, 138]} />
          <ArabicLabel at={[242, 110]} text="العدد الكلي" size={14} anchor="end" color={C.gold} weight={900} />
          <ArabicLabel at={[242, 130]} text="A — أعلى الرمز" size={12} anchor="end" color={C.ink2} weight={700} />
          <Carrier from={[248, 250]} to={[336, 226]} />
          <ArabicLabel at={[242, 244]} text="العدد الذري" size={14} anchor="end" color={C.blue} weight={900} />
          <ArabicLabel at={[242, 264]} text="Z — أسفل الرمز" size={12} anchor="end" color={C.ink2} weight={700} />
          <Carrier from={[512, 186]} to={[444, 186]} />
          <ArabicLabel at={[520, 180]} text="رمز العنصر X" size={14} anchor="start" color={C.ink} weight={900} />
          <ArabicLabel at={[520, 200]} text="مثل C أو Fe" size={12} anchor="start" color={C.ink2} weight={700} />
          <rect x={300} y={276} width={160} height={96} rx={16} fill="#f7fafc" stroke={C.green} strokeWidth={1.5} />
          <Label at={[380, 322]} tex={T.carbonSymbol} size={34} width={140} height={70} />
          <ArabicLabel at={[276, 372]} text="مثال: العدد الذري ٦، والعدد الكلي ١٢" size={12.5} anchor="end" color={C.green} weight={800} />
          <ArabicLabel at={[740, 372]} text="A أعلى رمز العنصر، و Z أسفله." size={12.5} anchor="end" color={C.ink2} weight={750} />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={320} h={470} />
          <Title w={320} text="التمثيل الرمزي (ص 127–128)" size={15.5} />
          <rect x={100} y={78} width={120} height={128} rx={14} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
          <Label at={[160, 136]} tex={T.genericSymbol} size={32} width={120} height={76} />
          <Carrier from={[236, 96]} to={[206, 110]} />
          <ArabicLabel at={[300, 92]} text="A: العدد الكلي" size={12} anchor="end" color={C.gold} weight={900} />
          <Carrier from={[236, 178]} to={[206, 168]} />
          <ArabicLabel at={[300, 184]} text="Z: العدد الذري" size={12} anchor="end" color={C.blue} weight={900} />
          <ArabicLabel at={[300, 214]} text="X: رمز العنصر" size={12} anchor="end" color={C.ink} weight={900} />
          <rect x={100} y={226} width={120} height={82} rx={14} fill="#f7fafc" stroke={C.green} strokeWidth={1.4} />
          <Label at={[160, 262]} tex={T.carbonSymbol} size={27} width={110} height={60} />
          {/* تحت صندوق الرمز مباشرة (لا فوق حافته) حتى لا تلامس العلاقةُ الرمزَ. */}
          <RichLabel at={[310, 325]} width={296} rich={rich("مثال: الكربون $Z = 6$ و $A = 12$")} size={11.5} anchor="end" color={C.green} weight={800} />
          <ArabicLabel at={[310, 344]} text="A يُكتب أعلى رمز العنصر" size={11.5} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[310, 366]} text="Z يُكتب أسفل رمز العنصر" size={11.5} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[310, 404]} text="العدد الذري وحده يحدّد هوية العنصر" size={11.5} anchor="end" color={C.gold} weight={900} />
        </g>
      }
    />
  );
}

/* ═══════════════ ٥) أبعاد النواة والذرّة — ص 124 ═══════════════ */

export function AtomScaleFigure() {
  return (
    <Dual
      title="أبعاد النواة والذرّة — صفحة 124"
      desc="نصف قطر النواة يساوي واحدًا من مئة ألف من نصف قطر الذرّة، فإذا كان حجم النواة بحجم رأس الدبوس كان حجم الذرّة بحجم الغرفة العادية."
      wideBox="0 0 760 420"
      narrowBox="0 0 320 520"
      wideMax="46rem"
      narrowMax="20rem"
      wide={
        <g>
          <AtomPanel w={760} h={420} />
          <Title w={760} text="أبعاد النواة والذرّة (ص 124)" size={19} />
          <circle cx={196} cy={200} r={108} fill="none" stroke={C.rule} strokeWidth={2.2} />
          <circle cx={196} cy={200} r={108} fill={C.electron} opacity={0.05} />
          <circle cx={196} cy={200} r={9} fill={C.proton} stroke={C.protonDark} strokeWidth={1.4} />
          <Vector from={[196, 200]} to={[304, 200]} color={C.blue} width={3} />
          <Label at={[250, 184]} tex={T.rAtom} size={14} width={86} />
          <Vector from={[196, 200]} to={[196, 191]} color={C.red} width={3} />
          <ArabicLabel at={[196, 132]} text="النواة" size={12.5} color={C.protonDark} weight={900} />
          <Carrier from={[196, 138]} to={[196, 188]} />
          <rect x={352} y={104} width={384} height={92} rx={14} fill="#ffffff" stroke={C.gold} strokeWidth={1.6} />
          <Label at={[544, 146]} tex={T.ratioLaw} size={21} width={340} height={54} />
          <RichLabel at={[722, 186]} width={348} rich={RATIO_IN_WORDS} size={12.5} anchor="end" color={C.gold} weight={800} />
          <rect x={352} y={214} width={384} height={150} rx={14} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.4} />
          <circle cx={414} cy={272} r={13} fill={C.proton} stroke={C.protonDark} strokeWidth={1.4} />
          <ArabicLabel at={[438, 266]} text="رأس الدبوس" size={13} anchor="start" color={C.ink} weight={800} />
          <ArabicLabel at={[438, 286]} text="= حجم النواة" size={11.5} anchor="start" color={C.ink2} weight={700} />
          <Vector from={[502, 276]} to={[560, 276]} color={C.rule} width={3} />
          <ArabicLabel at={[531, 302]} text="مقارنة" size={11} color={C.ink2} weight={700} />
          <rect x={578} y={236} width={132} height={80} rx={8} fill="#eef4fa" stroke={C.rule} strokeWidth={1.8} />
          <path d={`M640 236 L640 316`} stroke={C.rule} strokeWidth={1.2} opacity={0.5} />
          <ArabicLabel at={[644, 270]} text="الغرفة" size={13} color={C.ink} weight={800} />
          <ArabicLabel at={[644, 290]} text="= حجم الذرّة" size={11.5} color={C.ink2} weight={700} />
          <ArabicLabel at={[722, 348]} text="تقريباً كما في الكتاب" size={11} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[740, 396]} text="النسبة الوحيدة المستخدمة في الدرس هي ١/١٠٠٠٠٠ من صفحة 124." size={12} anchor="end" color={C.ink2} weight={750} />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={320} h={520} />
          <Title w={320} text="أبعاد النواة والذرّة (ص 124)" size={15.5} />
          <circle cx={160} cy={148} r={78} fill={C.electron} opacity={0.05} />
          <circle cx={160} cy={148} r={78} fill="none" stroke={C.rule} strokeWidth={2} />
          <circle cx={160} cy={148} r={7} fill={C.proton} stroke={C.protonDark} strokeWidth={1.3} />
          <Vector from={[160, 148]} to={[238, 148]} color={C.blue} width={2.6} />
          <Label at={[204, 134]} tex={T.rAtom} size={12} width={72} />
          <ArabicLabel at={[160, 84]} text="النواة" size={11.5} color={C.protonDark} weight={900} />
          <Carrier from={[160, 88]} to={[160, 140]} />
          <rect x={12} y={236} width={296} height={70} rx={12} fill="#ffffff" stroke={C.gold} strokeWidth={1.5} />
          <Label at={[160, 264]} tex={T.ratioLaw} size={17} width={280} height={44} />
          <RichLabel at={[296, 298]} width={280} rich={RATIO_IN_WORDS} size={10.5} anchor="end" color={C.gold} weight={800} />
          <rect x={12} y={318} width={296} height={96} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
          <circle cx={48} cy={352} r={10} fill={C.proton} stroke={C.protonDark} strokeWidth={1.3} />
          <ArabicLabel at={[68, 348]} text="رأس الدبوس = حجم النواة" size={11} anchor="start" color={C.ink} weight={800} />
          <rect x={48} y={368} width={72} height={36} rx={6} fill="#eef4fa" stroke={C.rule} strokeWidth={1.6} />
          <ArabicLabel at={[132, 392]} text="الغرفة = حجم الذرّة" size={11} anchor="start" color={C.ink} weight={800} />
          <ArabicLabel at={[296, 440]} text="تقريباً كما في الكتاب." size={10.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[296, 472]} text="لا تُستخدم في الدرس أي قيمة مترية أخرى." size={10.5} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[296, 498]} text="النسبة الوحيدة: ١/١٠٠٠٠٠ (ص 124)" size={10.5} anchor="end" color={C.gold} weight={800} />
        </g>
      }
    />
  );
}

/* ═══════════════ ٦) كتلة الذرّة — ص 124 و127 ═══════════════ */

export function AtomMassFigure() {
  /** صفّ جسيم في النسخة العريضة: رمز + كتلة نسبية + تسمية واحدة إلى يسار الشريط. */
  const row = (y: number, word: string, color: string, barWidth: number, note: string, glyph: ReactNode) => (
    <g>
      {glyph}
      <ArabicLabel at={[350, y + 5]} text={word} size={14} anchor="end" color={color} weight={900} />
      <rect x={362} y={y - 9} width={barWidth} height={18} rx={5} fill={color} opacity={0.85} />
      <ArabicLabel at={[372 + barWidth, y + 5]} text={note} size={12} anchor="start" color={C.ink2} weight={700} />
    </g>
  );
  return (
    <Dual
      title="كتلة الذرّة — صفحتا 124 و127"
      desc="مقارنة الكتل: كتلة البروتون وكتلة النيوترون متقاربتان، وكتلة الإلكترون أصغر منهما بحدود 1860 مرة، لذلك تتمثّل كتلة الذرّة بكتلة النواة."
      wideBox="0 0 760 400"
      narrowBox="0 0 320 480"
      wideMax="46rem"
      narrowMax="20rem"
      wide={
        <g>
          <AtomPanel w={760} h={400} />
          <Title w={760} text="كتلة الذرّة (ص 124 و127)" size={19} />
          {row(112, "بروتون", C.proton, 236, "كتلة كبيرة نسبياً", <NucleonGlyph at={[296, 112]} kind="proton" r={8} />)}
          {row(160, "نيوترون", C.neutronDark, 232, "كتلته ≈ كتلة البروتون", <NucleonGlyph at={[296, 160]} kind="neutron" r={8} />)}
          {/* الإلكترون: الشريط رمزي فقط (الكتلة أصغر من أن تُقاس بالأشرطة نفسها)،
              والمعلومة مكتوبة مرة واحدة في تسمية واحدة بجانبه. */}
          <ElectronGlyph at={[296, 208]} r={5.6} />
          <ArabicLabel at={[350, 213]} text="إلكترون" size={14} anchor="end" color={C.electronDark} weight={900} />
          <rect x={362} y={205} width={3} height={6} rx={1} fill={C.electronDark} />
          <ArabicLabel at={[378, 213]} text="أصغر بحدود 1860 مرة من كتلة البروتون والنيوترون" size={12} anchor="start" color={C.ink2} weight={750} />
          <rect x={148} y={270} width={588} height={62} rx={12} fill="#ffffff" stroke={C.green} strokeWidth={1.5} />
          <ArabicLabel at={[722, 294]} text="تُهمَل كتلة الإلكترونات لصغرها، وتتمثّل كتلة الذرّة بكتلة النواة." size={13} anchor="end" color={C.green} weight={900} />
          <ArabicLabel at={[722, 318]} text="كتلة الذرّة تتحدّد بعدد البروتونات وعدد النيوترونات (ص 127)." size={12} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[722, 366]} text="أطوال الأشرطة نسبية للتوضيح فقط، وليست قياسات." size={11} anchor="end" color={C.ink2} weight={650} />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={320} h={480} />
          <Title w={320} text="كتلة الذرّة (ص 124 و127)" size={15.5} />
          <NucleonGlyph at={[42, 96]} kind="proton" r={7} />
          <ArabicLabel at={[60, 101]} text="بروتون — كتلة كبيرة" size={11.5} anchor="start" color={C.proton} weight={900} />
          <NucleonGlyph at={[42, 130]} kind="neutron" r={7} />
          <ArabicLabel at={[60, 135]} text="نيوترون — كتلته ≈ كتلة البروتون" size={11.5} anchor="start" color={C.neutronDark} weight={900} />
          <ElectronGlyph at={[42, 164]} r={5} />
          <ArabicLabel at={[60, 169]} text="إلكترون — أصغر بحدود 1860 مرة" size={11.5} anchor="start" color={C.electronDark} weight={900} />
          <rect x={12} y={192} width={296} height={72} rx={12} fill="#ffffff" stroke={C.green} strokeWidth={1.4} />
          <ArabicLabel at={[296, 216]} text="تُهمَل كتلة الإلكترونات لصغرها،" size={11.5} anchor="end" color={C.green} weight={900} />
          <ArabicLabel at={[296, 238]} text="وتتمثّل كتلة الذرّة بكتلة النواة." size={11.5} anchor="end" color={C.green} weight={900} />
          <ArabicLabel at={[296, 254]} text="كتلة الذرّة = مجموع البروتونات والنيوترونات." size={10.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[296, 296]} text="الكتلة تتحدّد بعدد البروتونات والنيوترونات (ص 127):" size={11} anchor="end" color={C.ink2} weight={750} />
          <Label at={[160, 330]} tex={T.aIs + String.raw`Z+{N}`} size={18} width={220} />
          <ArabicLabel at={[296, 372]} text="أطوال الأشرطة نسبية للتوضيح فقط، وليست قياسات." size={10.5} anchor="end" color={C.ink2} weight={650} />
        </g>
      }
    />
  );
}

/* ═══════════════ ٧) نشاط تصميم النماذج — ص 128 ═══════════════ */

export function AtomModelActivityFigure() {
  return (
    <Dual
      title="نشاط: أصمّم نماذج لعدد من الذرّات — صفحة 128"
      desc="نشاط صفي بمواد بسيطة: نواة من عجين أو خرز بلونين للبروتون والنيوترون، وإلكترونات على حلقة حول النواة، مع بيان عدد كل جسيم. النماذج كلها لذرّات متعادلة: عدد الإلكترونات يساوي عدد البروتونات."
      wideBox="0 0 760 400"
      narrowBox="0 0 320 500"
      wideMax="46rem"
      narrowMax="20rem"
      wide={
        <g>
          <AtomPanel w={760} h={400} />
          <Title w={760} text="نشاط: أصمّم نماذج لعدد من الذرّات (ص 128)" size={18} />
          <rect x={452} y={88} width={284} height={70} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
          <ArabicLabel at={[722, 112]} text="المواد: عجين ملوّن أو خرز بلونين، وحلقة سلكية." size={11.5} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[722, 138]} text="لون للبروتونات، ولون آخر للنيوترونات." size={11.5} anchor="end" color={C.ink2} weight={750} />
          <rect x={452} y={170} width={284} height={180} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
          <ArabicLabel at={[722, 194]} text="خطوات النشاط" size={13} anchor="end" color={C.blue} weight={900} />
          <ArabicLabel at={[722, 220]} text="١) أختار ذرّة من الذرّات المدروسة." size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[722, 244]} text="٢) أضع في النواة عدد البروتونات وعدد النيوترونات." size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[722, 268]} text="٣) أضع الإلكترونات على الحلقة حول النواة." size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[722, 292]} text="٤) أبيّن عدد كل نوع من الجسيمات." size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[722, 316]} text="٥) أتحقّق: عدد الإلكترونات = عدد البروتونات." size={11.5} anchor="end" color={C.ink2} weight={700} />
          <ArabicLabel at={[722, 340]} text="٦) أكتب العدد الذري والعدد الكلي للذرّة." size={11.5} anchor="end" color={C.ink2} weight={700} />
          {/* النموذج */}
          <circle cx={210} cy={224} r={94} fill="none" stroke={C.rule} strokeWidth={2.4} />
          <NucleusCluster at={[210, 224]} protons={3} neutrons={4} radius={30} seed={4} />
          {[0, 1, 2].map((i) => {
            const angle = -Math.PI / 2 + (i * Math.PI * 2) / 3;
            return <ElectronGlyph key={i} at={[210 + Math.cos(angle) * 94, 224 + Math.sin(angle) * 94]} r={6.2} />;
          })}
          <Carrier from={[318, 150]} to={[232, 208]} />
          <ArabicLabel at={[322, 146]} text="نواة: بروتونات + نيوترونات" size={11.5} anchor="start" color={C.protonDark} weight={800} />
          <Carrier from={[318, 300]} to={[276, 288]} />
          <ArabicLabel at={[322, 304]} text="إلكترونات على الحلقة" size={11.5} anchor="start" color={C.electronDark} weight={800} />
          <ArabicLabel at={[210, 348]} text="مثال: نموذج ذرّة الليثيوم — ٣ بروتونات و٤ نيوترونات و٣ إلكترونات" size={12} color={C.ink} weight={800} />
          <ArabicLabel at={[740, 380]} text="توضيح من المنصة: كل نموذج هنا لذرّة متعادلة، وعدد الإلكترونات يساوي عدد البروتونات." size={11.5} anchor="end" color={C.violet} weight={800} />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={320} h={500} />
          <Title w={320} text="نشاط تصميم النماذج (ص 128)" size={15.5} />
          <circle cx={160} cy={148} r={76} fill="none" stroke={C.rule} strokeWidth={2.2} />
          <NucleusCluster at={[160, 148]} protons={3} neutrons={4} radius={26} seed={4} />
          {[0, 1, 2].map((i) => {
            const angle = -Math.PI / 2 + (i * Math.PI * 2) / 3;
            return <ElectronGlyph key={i} at={[160 + Math.cos(angle) * 76, 148 + Math.sin(angle) * 76]} r={5.4} />;
          })}
          <ArabicLabel at={[160, 244]} text="نموذج ذرّة الليثيوم: ٣ بروتونات، ٤ نيوترونات، ٣ إلكترونات" size={10.5} color={C.ink} weight={800} />
          <rect x={12} y={262} width={296} height={186} rx={12} fill="#ffffff" stroke={C.panelEdge} strokeWidth={1.3} />
          <ArabicLabel at={[296, 284]} text="خطوات النشاط" size={12} anchor="end" color={C.blue} weight={900} />
          {[
            "١) أختار ذرّة من الذرّات المدروسة.",
            "٢) أضع في النواة عدد البروتونات والنيوترونات.",
            "٣) أضع الإلكترونات على الحلقة حول النواة.",
            "٤) أبيّن عدد كل نوع من الجسيمات.",
            "٥) أتحقّق: عدد الإلكترونات = عدد البروتونات.",
            "٦) أكتب الرمز A و Z للذرّة.",
          ].map((line, i) => (
            <ArabicLabel key={i} at={[296, 310 + i * 22]} text={line} size={10.5} anchor="end" color={C.ink2} weight={700} />
          ))}
          <ArabicLabel at={[296, 474]} text="نموذج لذرّة متعادلة فقط." size={10.5} anchor="end" color={C.violet} weight={800} />
        </g>
      }
    />
  );
}

/* ═══════════════ ٨) خريطة مفاهيم الدرس ═══════════════ */

function MapBox({
  x,
  y,
  w,
  h,
  text,
  rich: richText,
  color = C.ink,
  fill = "#ffffff",
  size = 13,
  weight = 800,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  /** تسمية فيها علاقة: KaTeX معزول LTR داخل الصندوق نفسه. */
  rich?: Rich;
  color?: string;
  fill?: string;
  size?: number;
  weight?: number;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={11} fill={fill} stroke={color} strokeWidth={1.6} />
      {richText ? (
        <RichLabel at={[x + w / 2, y + h / 2 + size * 0.34]} width={w - 12} rich={richText} size={size} color={color} weight={weight} />
      ) : (
        <ArabicLabel at={[x + w / 2, y + h / 2 + size * 0.36]} text={text ?? ""} size={size} color={color} weight={weight} />
      )}
    </g>
  );
}

const MAP_Z: Rich = rich(`العدد الذري $${T.zWords}$`);
const MAP_A: Rich = rich(`العدد الكلي $${T.aWords}$`);

export function AtomConceptMapFigure() {
  return (
    <Dual
      title="خريطة مفاهيم الدرس — الذرّة"
      desc="خريطة تلخّص الدرس: الذرّة تتكوّن من نواة فيها بروتونات ونيوترونات، ومن إلكترونات حولها، والعدد الذري Z هو عدد البروتونات ويحدّد هوية العنصر، والعدد الكلي A هو مجموع البروتونات والنيوترونات، والرمز يكتب A أعلى وZ أسفل."
      wideBox="0 0 760 470"
      narrowBox="0 0 330 640"
      wideMax="48rem"
      narrowMax="20.5rem"
      wide={
        <g>
          <AtomPanel w={760} h={470} />
          <Title w={760} text="خريطة مفاهيم الدرس" size={19} />
          <MapBox x={310} y={80} w={140} h={48} text="الذرّة" color={C.blue} fill="#eef4fa" size={17} />
          <MapBox x={498} y={162} w={128} h={44} text="النواة" color={C.protonDark} fill="#fdf1f2" />
          <MapBox x={134} y={162} w={128} h={44} text="الإلكترونات" color={C.electronDark} fill="#eff5fb" />
          <Line from={[380, 128]} to={[380, 146]} />
          <Line from={[380, 146]} to={[562, 146]} />
          <Line from={[562, 146]} to={[562, 162]} />
          <Line from={[380, 146]} to={[198, 146]} />
          <Line from={[198, 146]} to={[198, 162]} />
          <MapBox x={600} y={232} w={116} h={42} text="بروتونات" color={C.proton} size={12.5} />
          <MapBox x={468} y={232} w={116} h={42} text="نيوترونات" color={C.neutronDark} size={12.5} />
          <Line from={[562, 206]} to={[562, 220]} />
          <Line from={[562, 220]} to={[658, 220]} />
          <Line from={[658, 220]} to={[658, 232]} />
          <Line from={[562, 220]} to={[526, 220]} />
          <Line from={[526, 220]} to={[526, 232]} />
          <MapBox x={134} y={232} w={128} h={42} text="شحنتها سالبة" color={C.electronDark} size={12} />
          <Line from={[198, 206]} to={[198, 232]} />
          <MapBox x={470} y={306} w={224} h={54} rich={MAP_Z} color={C.blue} size={12} />
          <Line from={[658, 274]} to={[658, 292]} />
          <Line from={[658, 292]} to={[582, 292]} />
          <Line from={[582, 292]} to={[582, 306]} />
          <MapBox x={470} y={378} w={224} h={48} text="Z وحده يحدّد هوية العنصر" color={C.gold} size={12} />
          <Line from={[582, 360]} to={[582, 378]} />
          <MapBox x={134} y={306} w={296} h={54} rich={MAP_A} color={C.green} size={12} />
          <Line from={[526, 274]} to={[452, 274]} />
          <Line from={[452, 274]} to={[452, 306]} />
          <MapBox x={134} y={378} w={296} h={48} text="الرمز: A أعلى الرمز و Z أسفله" color={C.violet} size={12} />
          <Line from={[282, 360]} to={[282, 378]} />
          <ArabicLabel at={[740, 448]} text="لا نظائر ولا أيونات في هذا الدرس." size={11.5} anchor="end" color={C.ink2} weight={750} />
        </g>
      }
      narrow={
        <g>
          <AtomPanel w={330} h={640} />
          <Title w={330} text="خريطة مفاهيم الدرس" size={15.5} />
          <MapBox x={95} y={72} w={140} h={44} text="الذرّة" color={C.blue} fill="#eef4fa" size={15} />
          <Line from={[165, 116]} to={[165, 132]} />
          <Line from={[165, 132]} to={[268, 132]} />
          <Line from={[165, 132]} to={[62, 132]} />
          <MapBox x={206} y={144} w={124} h={40} text="النواة" color={C.protonDark} size={12.5} />
          <MapBox x={12} y={144} w={104} h={40} text="إلكترونات" color={C.electronDark} size={11.5} />
          <Line from={[268, 184]} to={[268, 200]} />
          <Line from={[268, 200]} to={[206, 200]} />
          <Line from={[268, 200]} to={[306, 200]} />
          <MapBox x={148} y={212} w={116} h={38} text="بروتونات" color={C.proton} size={11.5} />
          <MapBox x={246} y={212} w={72} h={38} text="نيوترونات" color={C.neutronDark} size={10.5} />
          <Line from={[268, 250]} to={[268, 268]} />
          <MapBox x={96} y={268} w={222} h={44} rich={MAP_Z} color={C.blue} size={11} />
          <Line from={[196, 312]} to={[196, 330]} />
          <MapBox x={96} y={330} w={222} h={40} text="Z وحده يحدّد هوية العنصر" color={C.gold} size={11} />
          <MapBox x={96} y={386} w={222} h={44} rich={MAP_A} color={C.green} size={10.5} />
          <Line from={[196, 430]} to={[196, 448]} />
          <MapBox x={96} y={448} w={222} h={40} text="الرمز: A أعلى و Z أسفل" color={C.violet} size={11} />
          <ArabicLabel at={[318, 516]} text="الذرّة متعادلة: عدد الإلكترونات = عدد البروتونات." size={10} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[318, 540]} text="كتلة الذرّة تتمثّل بكتلة النواة." size={10} anchor="end" color={C.ink2} weight={750} />
          <ArabicLabel at={[318, 564]} text="لا نظائر ولا أيونات في هذا الدرس." size={10} anchor="end" color={C.ink2} weight={750} />
        </g>
      }
    />
  );
}

function Line({ from, to }: { from: [number, number]; to: [number, number] }) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke={C.rule}
      strokeWidth={1.7}
      strokeLinecap="round"
    />
  );
}

/* ═══════════════ سجل الرسوم ═══════════════ */

export const ATOM_FIGURES = {
  "atom-cutting": AtomCuttingFigure,
  "atom-model": AtomModelFigure,
  "atom-three-elements": AtomThreeElementsFigure,
  "atom-symbol-notation": AtomSymbolNotationFigure,
  "atom-scale": AtomScaleFigure,
  "atom-mass": AtomMassFigure,
  "atom-model-activity": AtomModelActivityFigure,
  "atom-concept-map": AtomConceptMapFigure,
} as const;

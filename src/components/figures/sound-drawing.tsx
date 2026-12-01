"use client";

/**
 * نظام الرسم الموحّد لدرس «الأمواج الصوتية» (الوحدة الرابعة، ص 141–152).
 *
 * نفس مبادئ الأنظمة المعتمدة قبله: تسميات رياضية KaTeX معزولة LTR داخل صفحة
 * RTL، تسميات عربية باتجاه مستقل، خطوط إسناد منقّطة، ومقياس لوني واحد بتباين
 * كافٍ على خلفية اللوحة #f7fafc:
 * - الأزرق: الموجة الصوتية والمنحنى على الشاشة،
 * - الأحمر: المنبع الصوتي والجسم المهتزّ،
 * - الذهبي الداكن: الاسم العربي للخاصية (شدّة/ارتفاع/طابع/صدى)،
 * - الأخضر: النتيجة الصحيحة أو الحالة المميّزة،
 * - البنفسجي: حدود النموذج التوضيحية (السعة المرسومة تقريبية).
 *
 * قاعدتان لا تُخالفان هنا:
 * ١) كل رسم للموجة هو «رسم تخطيطي»: لا يُدّعى أنه صورة فوتوغرافية للإشارة،
 *    ولا تُقيَّم منه قيمة فيزيائية مطلقة.
 * ٢) لا تُرسم علاقة رياضية نصًّا خامًّا داخل SVG: كل علاقة تمرّ عبر `RichLabel`.
 */
import type { ReactNode } from "react";
import type { Rich } from "@/content/types";
import { renderTeXToHtml } from "@/components/math/TeX";
import { RichText } from "@/components/content/RichText";
import styles from "./sound.module.css";

export type Pt = [number, number];

export const C = {
  ink: "#1a2438",
  ink2: "#3d4a5f",
  rule: "#5d7086",
  guide: "#8b9bab",
  panel: "#f7fafc",
  panelEdge: "#d6dde5",
  wave: "#1f5f9c",
  waveSoft: "#7ba7cd",
  source: "#a8304a",
  sourceDark: "#7d2136",
  gold: "#8a5a00",
  green: "#0f6b52",
  violet: "#5b4781",
  metal: "#c8d4de",
  metalEdge: "#4d6577",
  wood: "#e3cda4",
  woodEdge: "#7c5f36",
  screen: "#0f2c3a",
  screenGlow: "#38e0c0",
  ear: "#a07a4a",
  water: "#cfe4f2",
  waterEdge: "#7ea9c6",
  stone: "#d8d2c4",
  stoneEdge: "#8b8574",
  foam: "#efe6cf",
} as const;

/* ─────────────── اللوحات ─────────────── */

export function Plate({
  title,
  desc,
  viewBox,
  maxWidth = "48rem",
  variant = "wide",
  children,
}: {
  title: string;
  desc: string;
  viewBox: string;
  maxWidth?: string;
  variant?: "wide" | "narrow";
  children: ReactNode;
}) {
  return (
    <div
      className={`${styles.holder} ${variant === "wide" ? styles.onlyWide : styles.onlyNarrow}`}
      style={{ maxWidth }}
    >
      <svg
        className={styles.plate}
        viewBox={viewBox}
        role="img"
        aria-label={title}
        preserveAspectRatio="xMidYMid meet"
      >
        <title>{title}</title>
        <desc>{desc}</desc>
        {children}
      </svg>
    </div>
  );
}

/** لوحتان (واسعة + هاتف) بالمعلومات نفسها وترتيب مختلف. */
export function Dual({
  title,
  desc,
  wideBox,
  narrowBox,
  wide,
  narrow,
  wideMax = "48rem",
  narrowMax = "23rem",
}: {
  title: string;
  desc: string;
  wideBox: string;
  narrowBox: string;
  wide: ReactNode;
  narrow: ReactNode;
  wideMax?: string;
  narrowMax?: string;
}) {
  return (
    <>
      <Plate title={title} desc={desc} viewBox={wideBox} maxWidth={wideMax} variant="wide">
        {wide}
      </Plate>
      <Plate title={title} desc={desc} viewBox={narrowBox} maxWidth={narrowMax} variant="narrow">
        {narrow}
      </Plate>
    </>
  );
}

export function Backdrop({ w, h }: { w: number; h: number }) {
  return (
    <rect x={4} y={4} width={w - 8} height={h - 8} rx={18} fill={C.panel} stroke={C.panelEdge} strokeWidth={1.6} />
  );
}

export function Title({ w, text, sub, size = 21 }: { w: number; text: string; sub?: string; size?: number }) {
  return (
    <g>
      <ArabicLabel at={[w / 2, 32]} text={text} size={size} weight={900} />
      {sub && <ArabicLabel at={[w / 2, 56]} text={sub} size={Math.max(12.5, size - 6)} color={C.ink2} weight={700} />}
    </g>
  );
}

/* ─────────────── التسميات ─────────────── */

/** تسمية رياضية KaTeX معزولة LTR. */
export function Label({
  at: [cx, cy],
  tex,
  color = C.ink,
  size = 16,
  width = 120,
  height,
}: {
  at: Pt;
  tex: string;
  color?: string;
  size?: number;
  width?: number;
  height?: number;
}) {
  const h = height ?? Math.round(size * 1.75);
  return (
    <foreignObject x={cx - width / 2} y={cy - h / 2} width={width} height={h} style={{ overflow: "visible" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          color,
          fontSize: `${size}px`,
          direction: "ltr",
          unicodeBidi: "isolate",
          lineHeight: 1,
        }}
        dangerouslySetInnerHTML={{ __html: renderTeXToHtml(tex, false) }}
      />
    </foreignObject>
  );
}

/**
 * تسمية عربية داخل اللوحة (اتجاه RTL مستقل).
 * تنبيه معتمد من الدروس السابقة: عند `direction="rtl"` يعكس المحرّك دلالة
 * `text-anchor`، فنعكسها هنا بأنفسنا فيبقى `end` = «النصّ ينتهي عند x».
 */
export function ArabicLabel({
  at: [x, y],
  text,
  size = 15,
  color = C.ink,
  anchor = "middle",
  weight = 700,
}: {
  at: Pt;
  text: string;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
}) {
  const svgAnchor = anchor === "start" ? "end" : anchor === "end" ? "start" : "middle";
  return (
    <text x={x} y={y} textAnchor={svgAnchor} direction="rtl" fill={color} fontSize={size} fontWeight={weight}>
      {text}
    </text>
  );
}

/** تسمية مختلطة (عربية + علاقة رياضية) داخل اللوحة عبر `RichText`. */
export function RichLabel({
  at: [x, y],
  rich,
  width,
  size = 14,
  color = C.ink,
  anchor = "middle",
  weight = 700,
}: {
  at: Pt;
  rich: Rich;
  width: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
}) {
  const h = Math.round(size * 1.6);
  const left = anchor === "end" ? x - width : anchor === "start" ? x : x - width / 2;
  const top = y - size * 0.34 - h / 2;
  return (
    <foreignObject x={left} y={top} width={width} height={h} style={{ overflow: "visible" }} data-rich-label={anchor}>
      <div
        dir="rtl"
        style={{
          direction: "rtl",
          unicodeBidi: "isolate",
          display: "flex",
          alignItems: "center",
          justifyContent: anchor === "end" ? "flex-start" : anchor === "start" ? "flex-end" : "center",
          width: "100%",
          height: "100%",
          color,
          fontSize: `${size}px`,
          fontWeight: weight,
          lineHeight: 1.25,
          whiteSpace: "nowrap",
        }}
      >
        <span>
          <RichText rich={rich} />
        </span>
      </div>
    </foreignObject>
  );
}

/* ─────────────── عناصر مساعدة ─────────────── */

/** سهم قياسي برأس متناسب مع سمك الساق في أي اتجاه. */
export function Vector({ from, to, color, width = 3.4 }: { from: Pt; to: Pt; color: string; width?: number }) {
  const [x, y] = from;
  const dx = to[0] - x;
  const dy = to[1] - y;
  const length = Math.hypot(dx, dy);
  if (length < 1.5) return null;
  const headLen = Math.min(3.4 * width, length * 0.7);
  const headHalf = Math.min(1.6 * width, headLen * 0.6);
  const neck = length - headLen;
  const half = width / 2;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const f = (n: number) => Number(n.toFixed(2));
  const d = `M0 ${f(-half)} H${f(neck)} V${f(-headHalf)} L${f(length)} 0 L${f(neck)} ${f(headHalf)} V${f(half)} H0 Z`;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(angle)})`}>
      <path d={d} fill={color} />
    </g>
  );
}

/** سهم مزدوج (اتجاه الاهتزاز إلى الجانبين). */
export function BiVector({ at: [x, y], dx, color, width = 3 }: { at: Pt; dx: number; color: string; width?: number }) {
  return (
    <g>
      <Vector from={[x - dx, y]} to={[x + dx, y]} color={color} width={width} />
      <Vector from={[x + dx, y]} to={[x - dx, y]} color={color} width={width} />
    </g>
  );
}

/** خط إسناد منقّط من تسمية إلى عنصر. */
export function Carrier({ from, to, color = C.guide, width = 1.5 }: { from: Pt; to: Pt; color?: string; width?: number }) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      stroke={color}
      strokeWidth={width}
      strokeDasharray="5 5"
      strokeLinecap="round"
    />
  );
}

/**
 * منحنى موجة تخطيطي داخل صندوق: `amplitude` نسبة إلى نصف الارتفاع (0…1)،
 * و`cycles` عدد الدورات في العرض المعروض.
 *
 * `shape="sine"` منحنى نقي، و`shape="rich"` منحنى مركّب (تغطية موجة صغيرة على
 * الأساس) لتمثيل شكل اهتزاز مختلف في الطابع — رسم تخطيطي معلَن لا قياس.
 */
// عامل بصري لتثبيت ذروة الإشارة المركّبة عند مقارنة الطابع فقط.
const RICH_PEAK = Math.max(...Array.from({ length: 4096 }, (_, i) => {
  const phase = i * Math.PI * 2 / 4096;
  return Math.abs(Math.sin(phase) + 0.38 * Math.sin(phase * 3 + 0.7));
}));

export function Waveform({
  x,
  y,
  w,
  h,
  amplitude,
  cycles,
  color = C.wave,
  width = 2.4,
  shape = "sine",
  dashedAxis = true,
  normalizeShape = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  amplitude: number;
  cycles: number;
  color?: string;
  width?: number;
  shape?: "sine" | "rich";
  dashedAxis?: boolean;
  normalizeShape?: boolean;
}) {
  const amp = (h / 2) * Math.max(0, Math.min(1, amplitude));
  const steps = 240;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const phase = t * cycles * Math.PI * 2;
    let value = amp * Math.sin(phase);
    if (shape === "rich") {
      value += amp * 0.38 * Math.sin(phase * 3 + 0.7);
      if (normalizeShape) value /= RICH_PEAK;
    }
    points.push(`${(x + t * w).toFixed(2)},${(y + h / 2 - value).toFixed(2)}`);
  }
  const box = (h / 2).toFixed(1);
  return (
    <g>
      {dashedAxis && (
        <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={C.guide} strokeWidth={1.1} strokeDasharray="5 4" />
      )}
      <polyline points={points.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
      <title>{`منحنى تخطيطي: سعة ${Math.round(amplitude * 100)}% من ${box} · ${cycles} دورة في المدى المعروض`}</title>
    </g>
  );
}

/** علامة سعة رأسية بسهمين من المحور إلى القمّة. */
export function AmplitudeMark({
  x,
  yTop,
  yAxis,
  color = C.violet,
  tex = String.raw`\text{سعة}`,
}: {
  x: number;
  yTop: number;
  yAxis: number;
  color?: string;
  tex?: string;
}) {
  return (
    <g>
      <line x1={x} y1={yTop} x2={x} y2={yAxis} stroke={color} strokeWidth={1.4} strokeDasharray="4 3" />
      <path d={`M${x - 3.4} ${yTop + 5} L${x} ${yTop} L${x + 3.4} ${yTop + 5}`} fill="none" stroke={color} strokeWidth={1.4} />
      <path d={`M${x - 3.4} ${yAxis - 5} L${x} ${yAxis} L${x + 3.4} ${yAxis - 5}`} fill="none" stroke={color} strokeWidth={1.4} />
      <Label at={[x + 30, (yTop + yAxis) / 2]} tex={tex} color={color} size={12.5} width={64} />
    </g>
  );
}

/** قوس يمثّل فترة اهتزاز واحدة بين قمتين متتاليتين. */
export function PeriodMark({ x1, x2, y, color = C.green }: { x1: number; x2: number; y: number; color?: string }) {
  const mid = (x1 + x2) / 2;
  return (
    <g>
      <path d={`M${x1} ${y - 4} V${y + 4} M${x1} ${y} H${x2} M${x2} ${y - 4} V${y + 4}`} stroke={color} strokeWidth={1.5} fill="none" />
      <Label at={[mid, y - 15]} tex={String.raw`T`} color={color} size={13} width={26} />
    </g>
  );
}

/** رنانة بسيطة: مقبض + فرعان، مع إمكان إظهار اتجاه الاهتزاز. */
export function TuningFork({
  at: [x, y],
  scale = 1,
  showVibration = false,
  color = C.metalEdge,
  fill = C.metal,
}: {
  at: Pt;
  scale?: number;
  showVibration?: boolean;
  color?: string;
  fill?: string;
}) {
  const s = (n: number) => n * scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* المقبض */}
      <rect x={-7} y={34} width={14} height={54} rx={5} fill={fill} stroke={color} strokeWidth={1.8} />
      {/* القاعدة */}
      <path d="M-34 32 Q-34 20 -18 20 H18 Q34 20 34 32 Z" fill={fill} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      {/* الفرعان */}
      <path d="M-20 22 V-42 Q-20 -52 -12 -52 H-8 Q0 -52 0 -42 V20" fill={fill} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M20 22 V-42 Q20 -52 12 -52 H8 Q0 -52 0 -42 V20" fill={fill} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      {showVibration && (
        <>
          <BiVector at={[s(-27), -30]} dx={s(7)} color={C.source} width={2.2} />
          <BiVector at={[s(27), -30]} dx={s(7)} color={C.source} width={2.2} />
        </>
      )}
    </g>
  );
}

/** شاشة راسم الاهتزاز الإلكتروني حول منحنى. */
export function ScopeScreen({
  x,
  y,
  w,
  h,
  children,
  label,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  children?: ReactNode;
  label?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={C.screen} stroke={C.metalEdge} strokeWidth={3} />
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={`h${t}`} x1={x} y1={y + h * t} x2={x + w} y2={y + h * t} stroke="rgba(120,220,200,0.16)" strokeWidth={1} />
      ))}
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={`v${t}`} x1={x + w * t} y1={y} x2={x + w * t} y2={y + h} stroke="rgba(120,220,200,0.16)" strokeWidth={1} />
      ))}
      {children}
      {label && <ArabicLabel at={[x + w / 2, y + h + 20]} text={label} size={13.5} color={C.ink2} />}
    </g>
  );
}

/** مكبّر/مجهرة (ميكروفون) مبسّطة. */
export function Microphone({ at: [x, y], scale = 1 }: { at: Pt; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-9} y={-26} width={18} height={30} rx={9} fill={C.metal} stroke={C.metalEdge} strokeWidth={1.6} />
      {[-18, -12, -6, 0].map((dy) => (
        <line key={dy} x1={-6} y1={dy} x2={6} y2={dy} stroke={C.metalEdge} strokeWidth={0.9} opacity={0.7} />
      ))}
      <path d="M-12 4 Q0 18 12 4" fill="none" stroke={C.metalEdge} strokeWidth={1.8} />
      <line x1={0} y1={12} x2={0} y2={26} stroke={C.metalEdge} strokeWidth={2} />
      <line x1={-8} y1={26} x2={8} y2={26} stroke={C.metalEdge} strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

/** أذن مبسّطة للإشارة إلى السامع. */
export function Ear({ at: [x, y], scale = 1 }: { at: Pt; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M6 -22 C-12 -24 -22 -8 -18 8 C-15 20 -4 26 2 22 C7 19 4 12 0 10 C-5 8 -3 2 -1 -2 C2 -8 -2 -14 6 -14 C12 -14 12 -20 6 -22 Z"
        fill="#f4e3cd"
        stroke={C.ear}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </g>
  );
}

/** كتلة صخرية/حاجز عاكس. */
export function Reflector({
  x,
  y,
  w,
  h,
  porous = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  porous?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={porous ? C.foam : C.stone} stroke={porous ? C.gold : C.stoneEdge} strokeWidth={1.8} />
      {porous
        ? Array.from({ length: 5 }).map((_, i) => (
            <circle key={i} cx={x + w * 0.25 + (i % 3) * (w * 0.22)} cy={y + h * 0.3 + Math.floor(i / 3) * (h * 0.36)} r={2.6} fill={C.gold} opacity={0.55} />
          ))
        : Array.from({ length: 4 }).map((_, i) => (
            <line key={i} x1={x + 6} y1={y + 12 + i * ((h - 18) / 4)} x2={x + w - 6} y2={y + 6 + i * ((h - 18) / 4)} stroke={C.stoneEdge} strokeWidth={0.9} opacity={0.45} />
          ))}
    </g>
  );
}

/** قوس جبهات موجية نصف دائرية من منبع إلى جهة. */
export function WaveFronts({
  cx,
  cy,
  radii,
  direction = "both",
  color = C.waveSoft,
  width = 1.5,
}: {
  cx: number;
  cy: number;
  radii: number[];
  direction?: "left" | "right" | "both";
  color?: string;
  width?: number;
}) {
  return (
    <g stroke={color} strokeWidth={width} fill="none">
      {radii.map((r) => {
        if (direction === "both") return <circle key={r} cx={cx} cy={cy} r={r} />;
        const sweep = direction === "right" ? 1 : 0;
        return <path key={r} d={`M${cx} ${cy - r} A${r} ${r} 0 0 ${sweep} ${cx} ${cy + r}`} />;
      })}
    </g>
  );
}

/** شريط «رسم تخطيطي» أعلى اللوحة — إعلان صريح لطبيعة الرسم. */
export function SchematicBadge({ w }: { w: number }) {
  return (
    <g>
      <rect x={w - 158} y={12} width={146} height={24} rx={12} fill="rgba(91,71,129,0.1)" stroke={C.violet} strokeWidth={1} />
      <ArabicLabel at={[w - 85, 29]} text="رسم تخطيطي — ليس قياسًا" size={12} color={C.violet} weight={800} />
    </g>
  );
}

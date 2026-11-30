"use client";

/**
 * نظام الرسم الموحّد لدرس «الذرّة» (الوحدة الرابعة، ص 123–130).
 *
 * نفس مبادئ أنظمة الدرس الثاني والثالث المعتمدة: تسميات رياضية KaTeX معزولة
 * LTR داخل صفحة RTL، تسميات عربية باتجاه مستقل، مقياس لوني واحد بتباين كافٍ
 * على خلفية اللوحة #f7fafc:
 * - الأحمر: البروتون وشحنة النواة الموجبة،
 * - الأصفر (ذهبي داكن في النص): النيوترون،
 * - الأزرق: الإلكترون وذراع القياس،
 * - الأخضر: النتيجة الصحيحة،
 * - البنفسجي: حدود الدرس التوضيحية.
 */
import type { ReactNode } from "react";
import type { Rich } from "@/content/types";
import { renderTeXToHtml } from "@/components/math/TeX";
import { RichText } from "@/components/content/RichText";
import styles from "./atom.module.css";

export type Pt = [number, number];

export const C = {
  ink: "#1a2438",
  ink2: "#3d4a5f",
  rule: "#5d7086",
  guide: "#8b9bab",
  panel: "#f7fafc",
  panelEdge: "#d6dde5",
  proton: "#b03a4a",
  protonDark: "#7d2531",
  neutron: "#c99a2e",
  neutronDark: "#8a6712",
  electron: "#2767a8",
  electronDark: "#1b4a7a",
  nucleus: "#e9d7b8",
  nucleusEdge: "#a97e2f",
  red: "#a8304a",
  blue: "#23608f",
  gold: "#8a5a00",
  green: "#0f6b52",
  violet: "#5b4781",
  apple: "#d1523f",
  appleLight: "#f0d9c8",
  wood: "#e3cda4",
  woodEdge: "#7c5f36",
  paper: "#ffffff",
} as const;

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

export function Backdrop({ w, h, fill = C.panel }: { w: number; h: number; fill?: string }) {
  return (
    <rect
      x={4}
      y={4}
      width={w - 8}
      height={h - 8}
      rx={18}
      fill={fill}
      stroke={C.panelEdge}
      strokeWidth={1.6}
    />
  );
}

export function Title({ w, text, sub, size = 21 }: { w: number; text: string; sub?: string; size?: number }) {
  return (
    <g>
      <ArabicLabel at={[w / 2, 32]} text={text} size={size} weight={900} />
      {sub && (
        <ArabicLabel at={[w / 2, 56]} text={sub} size={Math.max(12.5, size - 6)} color={C.ink2} weight={700} />
      )}
    </g>
  );
}

/** تسمية رياضية KaTeX معزولة LTR. */
export function Label({
  at: [cx, cy],
  tex,
  color = C.ink,
  size = 17,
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
 *
 * تنبيه معتمد: عند `direction="rtl"` يعكس محرّك العرض دلالة `text-anchor`
 * (يصبح `start` هو حدّ اليمين و`end` هو حدّ اليسار)، فكانت التسميات المكتوبة
 * بـ`end` تهرب خارج الإطار. لذلك نُبقي `rtl` (للترتيب البِيديوي الصحيح
 * للنصّ العربي المختلط بالأرقام) ونعكس `text-anchor` بأنفسنا، فيبقى `end`
 * في الشيفرة = «النصّ ينتهي عند x» أي يمتدّ يسارًا، و`start` = يمتدّ يمينًا.
 */
export function ArabicLabel({
  at: [x, y],
  text,
  size = 16,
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

/**
 * تسمية مختلطة داخل اللوحة: جملة عربية فيها علاقة رياضية (مثل «Z = 6» أو
 * «Z = عدد البروتونات»). نص SVG الخام لا يعزل العلاقة، فيقلبها BiDi إلى
 * «6 = Z»؛ لذلك تُعرض هنا HTML داخل `foreignObject` عبر `RichText`: الرموز
 * والمؤثّرات KaTeX، والعلاقة وحدة LTR معزولة، والنص العربي حوله RTL.
 *
 * `anchor` بالدلالة نفسها في `ArabicLabel`: `end` = تنتهي التسمية عند x
 * (تمتد يسارًا)، و`start` = تبدأ عند x (تمتد يمينًا)، و`middle` = متمركزة.
 * `width` عرض الصندوق المحجوز للتسمية داخل اللوحة.
 */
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
  const h = Math.round(size * 1.5);
  const left = anchor === "end" ? x - width : anchor === "start" ? x : x - width / 2;
  // خط الأساس في `ArabicLabel` عند y: مركز السطر المرئي أعلى منه بنحو ثلث em.
  const top = y - size * 0.34 - h / 2;
  return (
    <foreignObject x={left} y={top} width={width} height={h} style={{ overflow: "visible" }} data-rich-label={anchor}>
      {/* الاتجاه مصرَّح به في النمط المضمَّن عمدًا: قاعدة اللوحة
          `.plate foreignObject > div { direction: ltr }` (لصناديق الرموز) تتغلّب
          على سمة `dir` وحدها، فتصير الجملة العربية فقرةً LTR تبعثر ترتيب
          كلماتها حول الصيغ. الجملة RTL معزولة، والصيغ داخلها LTR معزولة. */}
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
          lineHeight: 1.2,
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

/** سهم قياسي برأس متناسب مع سمك الساق في أي اتجاه. */
export function Vector({ from, to, color, width = 4 }: { from: Pt; to: Pt; color: string; width?: number }) {
  const [x, y] = from;
  const dx = to[0] - x;
  const dy = to[1] - y;
  const length = Math.hypot(dx, dy);
  if (length < 1.5) return null;
  const headLen = Math.min(3.5 * width, length * 0.7);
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

/** بروتون/نيوترون: كرة بلون داكن حدّها أغمق، ثابتة الأبعاد. */
export function NucleonGlyph({
  at: [cx, cy],
  kind,
  r = 7.5,
  opacity = 1,
}: {
  at: Pt;
  kind: "proton" | "neutron";
  r?: number;
  opacity?: number;
}) {
  const fill = kind === "proton" ? C.proton : C.neutron;
  const edge = kind === "proton" ? C.protonDark : C.neutronDark;
  return <circle cx={cx} cy={cy} r={r} fill={fill} stroke={edge} strokeWidth={1.3} opacity={opacity} />;
}

/** إلكترون: كرة زرقاء بعلامة سالب واضحة. */
export function ElectronGlyph({ at: [cx, cy], r = 6, opacity = 1 }: { at: Pt; r?: number; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <circle cx={cx} cy={cy} r={r} fill={C.electron} stroke={C.electronDark} strokeWidth={1.2} />
      <line
        x1={cx - r * 0.46}
        y1={cy}
        x2={cx + r * 0.46}
        y2={cy}
        stroke="#ffffff"
        strokeWidth={Math.max(1.2, r * 0.24)}
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * مفتاح الجسيمات الثلاثة (يُثبَّت أسفل كل رسم فيه جسيمات):
 * البروتون أحمر، النيوترون أصفر، الإلكترون أزرق بعلامة سالب.
 */
export function ParticleLegend({ x, y, scale = 1, gap = 104 }: { x: number; y: number; scale?: number; gap?: number }) {
  const r = 6.5 * scale;
  return (
    <g>
      <NucleonGlyph at={[x, y]} kind="proton" r={r} />
      <ArabicLabel at={[x + 11 * scale, y + 4.5 * scale]} text="بروتون" size={12.5 * scale} anchor="start" color={C.ink2} />
      <NucleonGlyph at={[x + gap * scale, y]} kind="neutron" r={r} />
      <ArabicLabel
        at={[x + (gap + 11) * scale, y + 4.5 * scale]}
        text="نيوترون"
        size={12.5 * scale}
        anchor="start"
        color={C.ink2}
      />
      <ElectronGlyph at={[x + gap * 2 * scale, y]} r={r} />
      <ArabicLabel
        at={[x + (gap * 2 + 11) * scale, y + 4.5 * scale]}
        text="إلكترون"
        size={12.5 * scale}
        anchor="start"
        color={C.ink2}
      />
    </g>
  );
}

/**
 * نواة مركّبة: شبكة كثيفة من البروتونات والنيوترونات داخل دائرة رقيقة.
 * `seed` يحافظ على التركيب نفسه في كل تصيير (بلا عشوائية وقت التشغيل).
 */
export function NucleusCluster({
  at: [cx, cy],
  protons,
  neutrons,
  radius,
  seed = 1,
}: {
  at: Pt;
  protons: number;
  neutrons: number;
  radius: number;
  seed?: number;
}) {
  const total = Math.max(1, protons + neutrons);
  const kinds: Array<"proton" | "neutron"> = [];
  // ترتيب متناوب مضطرب بشكل ثابت: يبدأ بما يحدّده seed ليختلف بين الذرّات.
  for (let i = 0; i < total; i++) {
    const isProton = (i * 2 + seed) % 3 !== 0 ? i % 2 === 0 : i % 2 === 1;
    kinds.push(isProton ? "proton" : "neutron");
  }
  const rGlyph = Math.max(2.4, Math.min(radius / 2.4, radius / Math.sqrt(total) * 0.72));
  const glyphs: Array<{ x: number; y: number; kind: "proton" | "neutron" }> = [];
  for (let i = 0; i < total; i++) {
    const ring = i < 1 ? 0 : i < 7 ? 1 : 2;
    const ringRadius = ring === 0 ? 0 : ring === 1 ? radius * 0.52 : radius * 0.86;
    const countInRing = ring === 0 ? 1 : ring === 1 ? 6 : Math.max(1, total - 7);
    const indexInRing = ring === 0 ? 0 : ring === 1 ? i - 1 : i - 7;
    const angle = (indexInRing / countInRing) * Math.PI * 2 + seed * 0.7 + ring * 0.4;
    glyphs.push({
      x: cx + Math.cos(angle) * ringRadius,
      y: cy + Math.sin(angle) * ringRadius,
      kind: kinds[i] ?? "proton",
    });
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={radius} fill={C.nucleus} stroke={C.nucleusEdge} strokeWidth={1.8} />
      {glyphs.map((glyph, i) => (
        <NucleonGlyph key={i} at={[glyph.x, glyph.y]} kind={glyph.kind} r={rGlyph} opacity={0.96} />
      ))}
    </g>
  );
}

/** مدار إلكتروني دائري رقيق. */
export function Orbit({ at: [cx, cy], r, dash = false }: { at: Pt; r: number; dash?: boolean }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={C.rule}
      strokeWidth={1.6}
      strokeDasharray={dash ? "6 5" : undefined}
      opacity={0.85}
    />
  );
}

/** «+” داخل مربع صغير: شحنة النواة الموجبة. */
export function PlusBadge({ at: [cx, cy], size = 15 }: { at: Pt; size?: number }) {
  const h = size / 2;
  return (
    <g>
      <rect x={cx - h} y={cy - h} width={size} height={size} rx={4} fill="#ffffff" stroke={C.protonDark} strokeWidth={1.4} />
      <line x1={cx - h * 0.58} y1={cy} x2={cx + h * 0.58} y2={cy} stroke={C.protonDark} strokeWidth={1.7} strokeLinecap="round" />
      <line x1={cx} y1={cy - h * 0.58} x2={cx} y2={cy + h * 0.58} stroke={C.protonDark} strokeWidth={1.7} strokeLinecap="round" />
    </g>
  );
}

/** صندوق ملاحظة داخل اللوحة (إطار متقطّع + على شكل شارة). */
export function NoteBox({
  x,
  y,
  w,
  h,
  title,
  lines,
  color = C.violet,
  fontSize = 13,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines: readonly string[];
  color?: string;
  fontSize?: number;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#ffffff" stroke={color} strokeWidth={1.6} strokeDasharray="7 5" />
      <ArabicLabel at={[x + w - 14, y + 24]} text={title} size={fontSize + 1} anchor="end" color={color} weight={900} />
      {lines.map((line, i) => (
        <ArabicLabel
          key={i}
          at={[x + w - 14, y + 24 + (i + 1) * (fontSize + 8)]}
          text={line}
          size={fontSize}
          anchor="end"
          color={C.ink2}
          weight={650}
        />
      ))}
    </g>
  );
}

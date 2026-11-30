import type { ReactNode } from "react";
import { soundNotebookText } from "@/content/lessons/unit4/sound-waves-notebook";
import { TeX } from "@/components/math/TeX";
import { MathRelation } from "@/components/math/MathRelation";
import { groupRelations, splitDollarMath } from "@/lib/math-relation";
import styles from "./AtomNotebook.module.css";

/**
 * «دفتر الطالب» المعتمد — الدرس الثالث من الوحدة الرابعة: الأمواج الصوتية
 * (ص 141–152).
 *
 * المصدر الوحيد هو `soundNotebookText` (نسخة حرفية بايت-ببايت من الملف المقفل
 * `docs/review/sound-waves/approved/notebook.txt`، بصمة
 * `065e5f93d357b12f43a667f6cfd1ae5333fb2cf165fb55129e3af3a8762aa8c4`).
 *
 * هذا المكوّن لا يلخّص ولا يعيد الصياغة ولا يضيف معلومة: كل سطر من المصدر
 * يُعرض مرةً واحدةً كما هو، مع عزل صيغ `$…$` في KaTeX باتجاه LTR مستقل، وجمع
 * العلاقات التي يلامس مؤثّرُها صيغةً في وحدة LTR واحدة (`MathRelation`) كمّا في
 * درس الذرّة. الترقيم والبُنى البصرية تحسينات عرض فقط داخل الورقة نفسها.
 */
const SECTION =
  /^(?:أولاً|ثانياً|ثالثاً|رابعاً|خامساً|سادساً|سابعاً|ثامناً|تاسعاً|عاشراً|حادي عشر|ثاني عشر|ثالث عشر|رابع عشر|خامس عشر|سادس عشر):/u;
const ORDINAL = /^([١٢٣٤٥٦٧٨٩٠]+)\.\s*/u;
const LETTERED = /^([أبجدهوزح]|المسألة الأولى|المسألة الثانية|المعطيات|المطلوب|الحل|طريقة ثانية|توضيح من المنصة|إثراء لا يُحفظ|إثراء):/u;

function LineContent({ text }: { text: string }): ReactNode {
  return groupRelations(splitDollarMath(text)).map((node, i) => {
    if ("relation" in node) {
      return (
        <span key={i} className={styles.relation}>
          <MathRelation parts={node.relation} />
        </span>
      );
    }
    if ("math" in node) {
      return (
        <span key={i} className={styles.mathScroll}>
          <TeX>{node.math}</TeX>
        </span>
      );
    }
    return <span key={i}>{node.text}</span>;
  });
}

function NumberedLine({ text }: { text: string }): ReactNode {
  const match = ORDINAL.exec(text);
  if (!match) return <LineContent text={text} />;
  return (
    <>
      <span className={styles.ordinal} aria-hidden="true">{match[1]}.</span>
      <span className={styles.listText}><LineContent text={text.slice(match[0].length)} /></span>
    </>
  );
}

function isSpecialLine(text: string): "law" | "note" | null {
  if (text.startsWith("المعطيات:") || text.startsWith("المطلوب:") || text.startsWith("الحل:") || text.startsWith("طريقة ثانية:")) return "law";
  if (text.startsWith("توضيح من المنصة") || text.startsWith("إثراء")) return "note";
  return null;
}

function TextLine({ text }: { text: string }): ReactNode {
  const special = isSpecialLine(text);
  const numbered = ORDINAL.test(text);
  const className = [
    styles.line,
    numbered ? styles.numbered : "",
    special === "law" ? styles.lawLine : "",
    special === "note" ? styles.noteLine : "",
  ].filter(Boolean).join(" ");

  if (numbered) return <div className={className}><NumberedLine text={text} /></div>;

  // سطور تبدأ بحرف أو بعنوان فرعي داخل المثال المحلول: تُبرز بلا تغيير نصّ.
  if (LETTERED.test(text)) {
    return <p className={`${className} ${styles.plainLabel}`}><LineContent text={text} /></p>;
  }
  if (text.endsWith(":") && !text.includes("$")) {
    return <p className={`${className} ${styles.plainLabel}`}><LineContent text={text} /></p>;
  }
  return <p className={className}><LineContent text={text} /></p>;
}

function Block({ text }: { text: string }): ReactNode {
  const lines = text.split("\n").filter((line) => line.trim().length > 0);
  if (lines[0] && SECTION.test(lines[0])) {
    return (
      <>
        <h3 className={styles.sectionHeading}><LineContent text={lines[0]} /></h3>
        {lines.slice(1).map((line, i) => <TextLine key={i} text={line} />)}
      </>
    );
  }
  return <>{lines.map((line, i) => <TextLine key={i} text={line} />)}</>;
}

export function SoundNotebook() {
  const parts = soundNotebookText.split(/\n\s*\n/u).filter(Boolean);
  const cover = (parts.shift() ?? "").split("\n").filter(Boolean);
  const sections: string[][] = [];
  for (const part of parts) {
    const first = part.split("\n").find(Boolean) ?? "";
    if (SECTION.test(first) || sections.length === 0) sections.push([part]);
    else sections[sections.length - 1].push(part);
  }

  return (
    <article
      data-approved-notebook="sound-waves"
      data-notebook-sha256="065e5f93d357b12f43a667f6cfd1ae5333fb2cf165fb55129e3af3a8762aa8c4"
      className={`${styles.scope} ${styles.paper}`}
      lang="ar"
      dir="rtl"
    >
      <header className={styles.cover}>
        <h2 className={styles.title}><LineContent text={cover[0] ?? ""} /></h2>
        <p className={styles.unitLine}><LineContent text={cover[1] ?? ""} /></p>
        <p className={styles.source}><LineContent text={cover[2] ?? ""} /></p>
      </header>
      {sections.map((blocks, i) => (
        <section className={styles.section} key={i} aria-label={`قسم ${i + 1} من دفتر الطالب`}>
          {blocks.map((block, j) => <Block key={j} text={block} />)}
        </section>
      ))}
    </article>
  );
}

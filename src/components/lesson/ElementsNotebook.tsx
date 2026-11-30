import { elementsAndCompoundsNotebookText } from "@/content/lessons/unit4/elements-and-compounds-notebook";
import { TeX } from "@/components/math/TeX";
import styles from "./AtomNotebook.module.css";
import ownStyles from "./ElementsNotebook.module.css";

const chemical = /(?<![A-Za-z])(?:[A-Z][a-z]?[₀₁₂₃₄₅₆₇₈₉]*)+(?![A-Za-z])/g;
const subscript = "₀₁₂₃₄₅₆₇₈₉";
function chemicalTex(value: string) {
  return (value.match(/[A-Z][a-z]?[₀₁₂₃₄₅₆₇₈₉]*/g) ?? []).map(part => {
    const symbol = part.match(/^[A-Za-z]+/)?.[0] ?? "";
    const digits = [...part.slice(symbol.length)].map(c => subscript.indexOf(c)).join("");
    return `\\mathrm{${symbol}}${digits ? `_{${digits}}` : ""}`;
  }).join("");
}
function Text({ value }: { value: string }) {
  // زخرفة Markdown ليست جزءاً من النص المرئي؛ لا تغيّر صياغة الكلمات.
  const plain = value.replace(/\*\*/g, "");
  const parts = plain.split(chemical);
  const matches = [...plain.matchAll(chemical)].map(m => m[0]);
  return <>{parts.map((part, i) => <span key={i}>{part}{matches[i] && <TeX>{chemicalTex(matches[i])}</TeX>}</span>)}</>;
}
export function ElementsNotebook() {
  const lines = elementsAndCompoundsNotebookText.split("\n");
  const elements: React.ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const row = lines[i].slice(1, -1).split("|").map(x => x.trim());
        if (!row.every(x => /^-+$/.test(x))) rows.push(row);
        i++;
      }
      i--;
      elements.push(<div className={styles.tableWrap} key={`table-${i}`}><div className={`${styles.table} ${ownStyles.table}`} role="table" aria-label="جدول من دفتر الطالب">{rows.flatMap((row,r) => row.map((cell,c) => <div key={`${r}-${c}`} role={r === 0 ? "columnheader" : "cell"} className={`${styles.cell} ${r === 0 ? styles.headCell : ""}`} data-label={r ? rows[0][c] : undefined}><Text value={cell}/></div>))}</div></div>);
    } else if (line.startsWith("### ")) elements.push(<h3 className={styles.sectionHeading} key={i}><Text value={line.slice(4)}/></h3>);
    else if (line.startsWith("## ")) elements.push(<h2 className={styles.title} key={i}><Text value={line.slice(3)}/></h2>);
    else elements.push(<p className={styles.line} key={i}><Text value={line.trimEnd()}/></p>);
  }
  return <article className={`${styles.scope} ${styles.paper} ${ownStyles.printPaper}`} dir="rtl" lang="ar" data-approved-notebook="elements-and-compounds" data-notebook-sha256="b62515f9475bb2443ebe929cd0372478dc85a83291d9ad8f0345d2d7b92fb16b">{elements}</article>;
}

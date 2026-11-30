import type { Rich } from "@/content/types";
import { AutoTex, Q, TeX } from "@/components/math/TeX";
import { MathRelation } from "@/components/math/MathRelation";

/**
 * يعرض مقطعًا نصيًا غنيًا: نص عربي RTL (يمرّ عبر AutoTex فيُعزل كل قيمة
 * أو وحدة أو رمز علمي إلى KaTeX دون قلب اتجاه الفقرة) مع معادلات KaTeX
 * وكميات LTR معزولة داخل السطر، ووحدات علاقة كاملة (`rel`) معزولة LTR.
 */
export function RichText({ rich }: { rich: Rich }) {
  return (
    <>
      {rich.map((seg, i) => {
        if ("tex" in seg) return <TeX key={i}>{seg.tex}</TeX>;
        if ("q" in seg) return <Q key={i} v={seg.q.v} u={seg.q.u} />;
        if ("rel" in seg) return <MathRelation key={i} parts={seg.rel} />;
        return <AutoTex key={i} text={seg.t} />;
      })}
    </>
  );
}

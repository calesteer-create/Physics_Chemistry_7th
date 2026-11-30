import type { CSSProperties } from "react";
import type { RelationPart } from "@/content/types";
import { hasArabic } from "@/lib/math-relation";
import { TeX } from "./TeX";

/**
 * اسم الكمية العربي صندوق RTL معزول: يلتفّ داخله على الشاشات الضيقة كما
 * يلتفّ أي نص عربي، فلا تنقسم الجملة العربية على أسطر علاقة LTR.
 */
const PHRASE_STYLE: CSSProperties = { display: "inline-block", maxWidth: "100%", textAlign: "start" };

/**
 * العزل صريح (لا اعتمادًا على ربط المتصفح `[dir]` → `isolate` وحده): العلاقة
 * نطاق LTR مستقل لا يتسرّب ترتيبه إلى الجملة العربية ولا يتأثر بها.
 */
const RELATION_STYLE: CSSProperties = { direction: "ltr", unicodeBidi: "isolate" };

/** مؤثّر منقول حرفيًا من نص مقفل («=») بخط KaTeX نفسه. */
const OPERATOR_STYLE: CSSProperties = { fontFamily: 'KaTeX_Main, "Times New Roman", serif', paddingInline: "1px" };

/**
 * وحدة علاقة رياضية داخل نص عربي: حاوية `dir="ltr"` معزولة اتجاهيًا
 * (`unicode-bidi: isolate`)، فتبقى أطراف العلاقة ومؤثّراتها بالترتيب الرياضي
 * من اليسار إلى اليمين، ولا تعيد خوارزمية BiDi في الفقرة العربية ترتيبها.
 *
 * - صيغ الرموز والأعداد: KaTeX عبر `TeX` (عزل LTR خاص بكل صيغة).
 * - اسم كمية عربي: مقطع `dir="rtl"` معزول يُقرأ سليمًا.
 * - المسافات والمؤثّرات النصية (من مصدر مقفل): تُعرض بنصّها الأصلي حرفيًا.
 *
 * أسماء الأصناف `tex-relation*` خطافات ثابتة للاختبارات وأنماط السياق.
 */
export function MathRelation({ parts }: { parts: RelationPart[] }) {
  return (
    <span className="tex-relation" dir="ltr" data-math-relation="" style={RELATION_STYLE}>
      {parts.map((part, i) => {
        if ("tex" in part) return <TeX key={i}>{part.tex}</TeX>;
        if (hasArabic(part.t)) {
          return (
            <span key={i} className="tex-relation-phrase" dir="rtl" style={PHRASE_STYLE}>
              {part.t}
            </span>
          );
        }
        if (/^\s+$/u.test(part.t)) return part.t;
        return (
          <span key={i} className="tex-relation-op" style={OPERATOR_STYLE}>
            {part.t}
          </span>
        );
      })}
    </span>
  );
}

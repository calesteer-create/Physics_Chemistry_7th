import type { FigureRef, Rich } from "@/content/types";
import { splitRelationTex } from "@/lib/math-relation";

/**
 * محوّل نصّ عربي فيه صيغ `$…$` إلى `Rich` المعتمد في المنصّة.
 * النصّ العربي يبقى كما هو؛ الصيغ تُرسل إلى KaTeX عبر الطبقة المركزية
 * (`RichText` → `TeX`) داخل عزل LTR، فلا ينقلب ترتيب الرموز والوحدات.
 *
 * العلاقة التي تحمل اسم كمية عربيًا تُكتب بالعرف المعتمد في المشروع:
 * `$\text{عدد النيوترونات} = A - Z$`. هذه تتحوّل إلى وحدة علاقة واحدة (`rel`)
 * تُعرض LTR معزولة بترتيبها الرياضي، والاسم العربي داخلها مقطع RTL سليم
 * يلتفّ على الهاتف — فلا تظهر «A − Z = عدد النيوترونات» ولا «Z − N = A».
 */
export function rich(text: string): Rich {
  return text
    .split(/(\$[^$]+\$)/g)
    .filter(Boolean)
    .map((part) => {
      if (!(part.startsWith("$") && part.endsWith("$") && part.length > 2)) return { t: part };
      const tex = part.slice(1, -1);
      const relation = splitRelationTex(tex);
      return relation ? { rel: relation } : { tex };
    });
}

/** مرجع رسم معاد إنتاجه رقميًا، مع توثيق صفحة الكتاب الأصلية. */
export function atomFigure(
  id: string,
  src: string,
  alt: string,
  bookPage: number | undefined = undefined,
  notebook = false,
): FigureRef {
  return {
    id,
    kind: "svg",
    src,
    alt,
    bookPage,
    reproduction: "redrawn",
    notebook,
  };
}

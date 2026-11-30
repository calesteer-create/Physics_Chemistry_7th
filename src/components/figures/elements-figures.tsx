import { TeX, SvgTeX } from "@/components/math/TeX";
import { MATERIAL_MODELS, type MaterialModel, type AtomSymbol } from "@/lib/elements-and-compounds-model";

const colors: Record<AtomSymbol, string> = { He: "#c4b5fd", O: "#fb7185", H: "#67e8f9", C: "#64748b", N: "#fbbf24", Na: "#93c5fd", Cl: "#86efac", S: "#facc15" };
const names: Record<AtomSymbol, string> = { He: "هيليوم", O: "أكسجين", H: "هيدروجين", C: "كربون", N: "نتروجين", Na: "صوديوم", Cl: "كلور", S: "كبريت" };
type Dot = [AtomSymbol, number, number, number];
const dots: Record<string, Dot[]> = {
  helium: [["He", 100, 60, 22]],
  oxygen: [["O", 77, 60, 22], ["O", 123, 60, 22]],
  ozone: [["O", 60, 70, 21], ["O", 100, 48, 21], ["O", 140, 70, 21]],
  water: [["O", 100, 47, 23], ["H", 71, 82, 16], ["H", 129, 82, 16]],
  "carbon-dioxide": [["O", 52, 60, 21], ["C", 100, 60, 23], ["O", 148, 60, 21]],
  ammonia: [["N", 100, 46, 22], ["H", 62, 79, 15], ["H", 100, 89, 15], ["H", 138, 79, 15]],
  methane: [["C", 100, 60, 23], ["H", 100, 19, 14], ["H", 100, 101, 14], ["H", 57, 60, 14], ["H", 143, 60, 14]],
  "sulfur-dioxide": [["S", 100, 45, 23], ["O", 65, 79, 20], ["O", 135, 79, 20]],
  salt: Array.from({ length: 12 }, (_, i) => [(Math.floor(i / 4) + i % 4) % 2 ? "Cl" : "Na", 43 + (i % 4) * 38, 22 + Math.floor(i / 4) * 38, 16] as Dot),
};

/** نموذج تخطيطي وليس مقياساً لأحجام الذرّات أو أطوال الروابط. */
export function MaterialFigure({ model }: { model: MaterialModel }) {
  const atoms = dots[model.id] ?? [];
  const symbols = Object.keys(model.composition) as AtomSymbol[];
  return <figure className="rounded-2xl border border-[var(--color-line)] bg-[#f2f6fc] p-4 text-center" data-material-figure={model.id}>
    <figcaption className="font-bold text-[#1a2438]">{model.name} <TeX>{model.formula}</TeX></figcaption>
    <svg viewBox="0 0 200 120" role="img" aria-label={`نموذج تخطيطي: ${model.name}`} className="mx-auto mt-2 block h-auto w-full max-w-[240px]">
      {model.structure !== "ionic-lattice" && model.structure !== "atom" && atoms.slice(1).map(([,x2,y2], i) => {
        const [, x1, y1] = atoms[0];
        // في النماذج المتعددة الأطراف الذرة المركزية يحددها الترتيب أدناه.
        if (["water", "ammonia", "methane", "sulfur-dioxide"].includes(model.id)) return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#cbd5e1" strokeWidth="5" />;
        return <line key={i} x1={atoms[i][1]} y1={atoms[i][2]} x2={x2} y2={y2} stroke="#cbd5e1" strokeWidth="5" />;
      })}
      {atoms.map(([sym, x, y, r], i) => <g key={i} style={{direction:"ltr", unicodeBidi:"isolate"}}><circle cx={x} cy={y} r={r} fill={colors[sym]} stroke="#e2e8f0" strokeWidth="1.5"/><SvgTeX x={x-r} y={y-9} width={2*r} height={18} tex={`\\mathrm{${sym}}`} align="center" color={sym === "C" ? "#ffffff" : "#0f172a"} fontSize="11px"/></g>)}
    </svg>
    <p className="mt-2 text-sm leading-7 text-[var(--color-fog)]">{symbols.map((s,i) => <span key={s}>{i > 0 && "، "}{names[s]} (<TeX>{`\\mathrm{${s}}`}</TeX>)</span>)}</p>
    <p className="text-xs leading-6 text-[var(--color-mist)]">{model.structure === "ionic-lattice" ? "جزء تخطيطي من شبكة أيونية؛ لا يمثل جزيئاً منفرداً." : "نموذج تخطيطي؛ الألوان والأحجام ليست بمقياس حقيقي، والخطوط لا تبيّن نوع الرابطة."}</p>
  </figure>;
}
export function ElementMoleculeFigures() { return <div className="grid gap-4 sm:grid-cols-3">{MATERIAL_MODELS.filter(m => ["helium", "oxygen", "ozone"].includes(m.id)).map(m => <MaterialFigure key={m.id} model={m}/>)}</div>; }
export function CompoundFigures() { return <div className="grid gap-4 sm:grid-cols-3">{MATERIAL_MODELS.filter(m => ["water", "carbon-dioxide", "salt"].includes(m.id)).map(m => <MaterialFigure key={m.id} model={m}/>)}</div>; }
export function BookMoleculeFigures() { return <div className="grid gap-4 sm:grid-cols-3">{MATERIAL_MODELS.filter(m => ["ammonia", "sulfur-dioxide", "methane"].includes(m.id)).map(m => <MaterialFigure key={m.id} model={m}/>)}</div>; }

export function ElementSamplesFigure() {
  const samples = [{name:"النحاس",symbol:"Cu",color:"#f59e0b"},{name:"الكربون",symbol:"C",color:"#64748b"},{name:"الفضة",symbol:"Ag",color:"#cbd5e1"}];
  return <div className="grid gap-4 sm:grid-cols-3">{samples.map(s => <figure key={s.symbol} className="rounded-2xl border border-[var(--color-line)] p-4 text-center"><figcaption className="font-bold text-[#1a2438]">{s.name} <TeX>{`\\mathrm{${s.symbol}}`}</TeX></figcaption><svg viewBox="0 0 180 100" className="mx-auto w-full max-w-[220px]" role="img" aria-label={`تمثيل ذرّات ${s.name} المتشابهة`}>
    {Array.from({length:8},(_,i) => <circle key={i} cx={30+(i%4)*40} cy={30+Math.floor(i/4)*40} r="14" fill={s.color} stroke="#e2e8f0"/>)}</svg><p className="text-xs leading-6 text-[var(--color-mist)]">نوع واحد من الذرّات؛ الألوان والترتيب تخطيطيان.</p></figure>)}</div>;
}
export function ExperimentFigure() {
 return <div data-elements-figure="experiment" className="grid gap-4 sm:grid-cols-2">
   <figure className="rounded-2xl border border-[var(--color-line)] p-4 text-center"><figcaption className="font-bold text-[#1a2438]">تسخين السكر: قبل وبعد</figcaption><svg viewBox="0 0 240 110" role="img" aria-label="عينة سكر فاتحة قبل التسخين وعينة مسودة بعده" className="mx-auto w-full max-w-[280px]"><path d="M20 65 Q60 90 100 65 L94 84 Q60 99 26 84Z" fill="#dbeafe" stroke="#64748b" strokeWidth="1.5"/><path d="M31 61 Q60 33 89 61Z" fill="#f8fafc" stroke="#64748b" strokeWidth="1.5"/><path d="M140 65 Q180 90 220 65 L214 84 Q180 99 146 84Z" fill="#dbeafe" stroke="#64748b" strokeWidth="1.5"/><path d="M151 61 Q180 33 209 61Z" fill="#334155"/><path d="M110 55 H130 M123 49 L130 55 L123 61" stroke="#33568f" strokeWidth="3" fill="none"/></svg><p className="text-sm leading-7 text-[var(--color-mist)]">سكر قبل التسخين ← مادة مسودّة ونواتج أخرى بعد التسخين.</p></figure>
   <figure className="rounded-2xl border border-[var(--color-line)] p-4 text-center"><figcaption className="font-bold text-[#1a2438]">التحليل الكهربائي للماء</figcaption><svg viewBox="0 0 240 145" role="img" aria-label="رسم تخطيطي لجهاز تحليل الماء: الهيدروجين عند المهبط والأكسجين عند المصعد" className="mx-auto w-full max-w-[280px]">
    <path d="M42 65 H198 V115 H42Z" fill="#164e63" stroke="#a5f3fc" strokeWidth="2"/><path d="M62 22 Q62 13 72 13 H88 Q98 13 98 22 V93 H62Z M142 22 Q142 13 152 13 H168 Q178 13 178 22 V93 H142Z" fill="#cffafe" fillOpacity="0.18" stroke="#475569" strokeWidth="2"/><path d="M80 73 V124 H105 M160 73 V124 H135" fill="none" stroke="#475569" strokeWidth="4"/><rect x="105" y="114" width="30" height="20" fill="#fbbf24" rx="3"/><text x="112" y="129" fill="#172554" fontSize="12">−</text><text x="126" y="129" fill="#172554" fontSize="12">+</text><g style={{direction:"ltr", unicodeBidi:"isolate"}}><SvgTeX x={58} y={25} width={44} height={20} tex={String.raw`\mathrm{H}_{2}`} align="center" color="#172554"/><SvgTeX x={138} y={25} width={44} height={20} tex={String.raw`\mathrm{O}_{2}`} align="center" color="#172554"/></g></svg><p className="text-sm leading-7 text-[var(--color-mist)]">الهيدروجين عند المهبط السالب، والأكسجين عند المصعد الموجب؛ الرسم تخطيطي.</p></figure>
 </div>;
}
export function FormulaReadingFigure() {
 return <figure data-elements-figure="formula" className="rounded-2xl border border-[var(--color-line)] bg-[#f2f6fc] p-5 text-center"><figcaption className="font-bold text-[#1a2438]">قراءة الصيغة الجزيئية للماء</figcaption><div className="my-4 text-3xl"><TeX>{String.raw`\mathrm{H}_{2}\mathrm{O}`}</TeX></div><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-white p-3 leading-7 text-[var(--color-fog)]"><TeX>{String.raw`\mathrm{H}_{2}`}</TeX> — ذرّتا هيدروجين</div><div className="rounded-xl bg-white p-3 leading-7 text-[var(--color-fog)]"><TeX>{String.raw`\mathrm{O}`}</TeX> — ذرّة أكسجين واحدة؛ لا عدد سفلي بعد الرمز</div></div></figure>;
}
export function ConceptMapFigure() {
 return <figure data-elements-figure="concept-map" className="rounded-2xl border border-[var(--color-line)] bg-[#f2f6fc] p-5 text-center"><figcaption className="font-bold text-[#1a2438]">خريطة المفاهيم</figcaption><div className="mt-4 grid gap-3 text-[var(--color-fog)] sm:grid-cols-2"><div className="rounded-xl bg-white p-4 leading-8"><strong>العنصر</strong><br/>نوع واحد من الذرّات<br/>يمثّله رمز كيميائي</div><div className="rounded-xl bg-white p-4 leading-8"><strong>المركّب</strong><br/>عنصران أو أكثر متحدان كيميائياً<br/>تبيّن الصيغة تركيبه</div><div className="rounded-xl bg-white p-4 leading-8"><strong>الجزيء</strong><br/>ذرّتان أو أكثر مرتبطتان<br/>قد يكون لعنصر أو لمركّب</div><div className="rounded-xl bg-white p-4 leading-8"><strong>الشبكة الأيونية</strong><br/>ليست جزيئاً منفرداً<br/>تبيّن الصيغة أبسط نسبة</div></div></figure>;
}

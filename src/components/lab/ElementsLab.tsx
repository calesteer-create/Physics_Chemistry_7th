"use client";
import { useState } from "react";
import { MaterialFigure } from "@/components/figures/elements-figures";
import { MATERIAL_MODELS } from "@/lib/elements-and-compounds-model";
import { TeX } from "@/components/math/TeX";

export function ElementsLab() {
  const [selected, setSelected] = useState("oxygen");
  const [compare, setCompare] = useState("water");
  const [prediction, setPrediction] = useState("");
  const [revealed, setRevealed] = useState(false);
  const a = MATERIAL_MODELS.find(m => m.id === selected)!;
  const b = MATERIAL_MODELS.find(m => m.id === compare)!;
  return <div className="card p-5 sm:p-7" data-elements-lab>
    <h3 className="text-xl font-black text-white">مختبر استكشاف تركيب المادة</h3>
    <p className="mt-2 leading-8 text-[var(--color-mist)]">اختر مادة، وتوقع تصنيفها قبل كشف النموذج، ثم قارنها بمادة أخرى. هذه نماذج تمثيلية وليست محاكاة للتفاعل.</p>
    <label className="mt-4 block font-bold text-white">المادة الأولى
      <select className="mt-2 block w-full rounded-xl bg-white p-3 text-white" value={selected} onChange={e => { setSelected(e.target.value); setPrediction(""); setRevealed(false); }}>
        {MATERIAL_MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
    </label>
    <fieldset className="mt-4"><legend className="font-bold text-white">توقّع: هل هي عنصر أم مركّب؟</legend>
      <div className="mt-2 flex flex-wrap gap-4">{[["element", "عنصر"], ["compound", "مركّب"]].map(([value, label]) => <label className="text-[var(--color-fog)]" key={value}><input type="radio" name="prediction" value={value} checked={prediction === value} onChange={() => setPrediction(value)}/> {label}</label>)}</div>
    </fieldset>
    <button type="button" className="btn btn-phys mt-4" disabled={!prediction} onClick={() => setRevealed(true)}>اكشف النتيجة</button>
    {revealed && <div aria-live="polite" className="mt-4 space-y-4"><p className="leading-8 text-white">{prediction === a.category ? "توقّع صحيح! " : "راجع توقّعك. "}{a.explanation}</p>
      <label className="block font-bold text-white">قارن مع
        <select className="mt-2 block w-full rounded-xl bg-white p-3 text-white" value={compare} onChange={e => setCompare(e.target.value)}>{MATERIAL_MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">{[a,b].map((m,i) => <div key={i}><MaterialFigure model={m}/><p className="mt-2 text-center text-[var(--color-fog)]">{m.structure === "ionic-lattice" ? "أبسط نسبة" : "عدد الذرّات"}: {Object.entries(m.composition).map(([symbol, n]) => <span key={symbol} className="inline-block mx-2"><TeX>{`\\mathrm{${symbol}}: ${n}`}</TeX></span>)}</p></div>)}</div>
      <button type="button" className="btn mt-2" onClick={() => { setPrediction(""); setRevealed(false); }}>أعد التجربة</button>
    </div>}
  </div>;
}

"use client";
import { useState } from "react";
import { elementsQuestions } from "@/content/elements-quiz";
import { RichText } from "@/components/content/RichText";
const normalize = (value: string) => value.trim().replace(/[٠-٩]/g, x => String(x.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, x => String(x.charCodeAt(0) - 0x6f0));
export function ElementsQuizRunner() {
  const [answers,setAnswers] = useState<Record<string,string>>({});
  const [submitted,setSubmitted] = useState(false);
  const correct = (q: typeof elementsQuestions[number]) => q.kind === "fill" ? normalize(answers[q.id] ?? "") === q.numericAnswer : answers[q.id] === String(q.answer);
  const score = elementsQuestions.filter(correct).length;
  return <div className="space-y-5" dir="rtl">
    {elementsQuestions.map((q,i) => <fieldset key={q.id} className="card p-5"><legend className="px-2 font-black text-white">{i+1}. <RichText rich={q.prompt}/></legend>
      {q.kind === "fill" ? <label className="block text-[var(--color-fog)]">اكتب العدد: <input type="text" inputMode="numeric" className="mt-2 block w-full rounded-xl border border-[var(--color-line2)] bg-white p-3" value={answers[q.id] ?? ""} disabled={submitted} onChange={e => setAnswers({...answers,[q.id]:e.target.value})}/></label> : <div className="space-y-2">{q.options.map((option,j) => <label key={j} className="block rounded-xl border border-[var(--color-line)] p-3 text-[var(--color-fog)]"><input type="radio" name={q.id} checked={answers[q.id]===String(j)} disabled={submitted} onChange={() => setAnswers({...answers,[q.id]:String(j)})}/> <RichText rich={option}/></label>)}</div>}
      {submitted && <p className="mt-3 leading-8 text-white">{correct(q) ? "إجابة صحيحة. " : "إجابة غير صحيحة. "}<RichText rich={q.explain}/></p>}
    </fieldset>)}
    {!submitted ? <button className="btn btn-phys" disabled={elementsQuestions.some(q => !answers[q.id]?.trim())} onClick={() => setSubmitted(true)}>سلّم الاختبار</button> : <div aria-live="polite"><p className="mb-3 text-xl font-bold text-white">النتيجة: {score} من {elementsQuestions.length}</p><button className="btn btn-phys" onClick={() => {setAnswers({});setSubmitted(false);}}>أعد الاختبار</button></div>}
  </div>;
}

import test from "node:test";
import assert from "node:assert/strict";
import katex from "katex";
import { elementsAndCompoundsLesson as lesson } from "../../src/content/lessons/unit4/elements-and-compounds";
import { elementsQuestions } from "../../src/content/elements-quiz";
import { getLesson, units } from "../../src/content/registry";
import { MATERIAL_MODELS } from "../../src/lib/elements-and-compounds-model";
import { normalizeTex } from "../../src/lib/tex-format";

test("تكامل الدرس ومراحله والاختبار والنماذج", () => {
 assert.equal(getLesson(lesson.slug),lesson);
 assert.deepEqual(units.find(u=>u.slug==="unit-4")?.lessons.slice(0,2).map(l=>l.slug),["atom","elements-and-compounds"]);
 assert.deepEqual(lesson.stages.map(s=>s.id),["warmup","concept","explain","lab","check","apply","quiz","review"]);
 assert.equal(lesson.quizId,"quiz-elements-and-compounds-9");
 assert.equal(elementsQuestions.length,10);
 for(const q of elementsQuestions) { assert.ok(q.answer>=0 && q.answer<q.options.length); assert.ok(q.explain.length); if(q.kind === "fill") assert.ok(q.numericAnswer); }
 assert.equal(MATERIAL_MODELS.find(m=>m.id==="salt")?.structure,"ionic-lattice");
});

test("صيغ الدرس والاختبار تتحول إلى KaTeX صالح دون مؤثّر منفصل عن صيغته", () => {
 const blocks = lesson.stages.flatMap(s=>s.blocks);
 const data = JSON.stringify([blocks,elementsQuestions]);
 assert.ok(!data.includes("\\\\\\\\mathrm"),"صيغة بهروب زائد");
 const richTexts: {tex?:string;t?:string}[] = [];
 const walk=(x:unknown):void=>{ if(Array.isArray(x)) x.forEach(walk); else if(x && typeof x==='object') { const obj=x as Record<string,unknown>; if(typeof obj.tex==='string' || typeof obj.t==='string') richTexts.push(obj as {tex?:string;t?:string}); Object.values(obj).forEach(walk); } };
 walk([blocks,elementsQuestions]);
 const texes=richTexts.filter(x=>x.tex).map(x=>x.tex!); assert.ok(texes.length>25);
 for(const tex of texes) assert.doesNotThrow(()=>katex.renderToString(normalizeTex(tex),{throwOnError:true,strict:false}),tex);
 for(const part of richTexts.filter(x=>x.t)) assert.ok(!/\\(?:mathrm|frac|text)\b/.test(part.t!),part.t);
});

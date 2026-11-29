/**
 * تصيير مختبر التقطيع (SSR): التحقق من أن الخيار الصحيح وحده موسوم صحيحاً،
 * وأن نصّ الخيار الصحيح لا يوحي بأن الأداة تصل إلى الذرّات.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import "../render/css-stub";
import { AtomLabs } from "../../src/components/lab/AtomLabs";

const html = renderToStaticMarkup(h(AtomLabs));

test("خيارات التقطيع: ثلاثة، واحدة صحيحة، وهي «فكرة الذرّة»", () => {
  const choices = [...html.matchAll(/data-cut-choice="([^"]+)"[^>]*data-cut-correct="(true|false)"/g)];
  assert.equal(choices.length, 3, "خيارات التقطيع ليست ثلاثة");
  const correct = choices.filter((m) => m[2] === "true");
  assert.equal(correct.length, 1, "يجب أن تكون إجابة صحيحة واحدة فقط");
  assert.equal(correct[0][1], "idea", "الإجابة الصحيحة ليست خيار «فكرة الذرّة»");
  for (const other of choices.filter((m) => m[2] === "false")) {
    assert.notEqual(other[1], "idea");
  }
});

test("الخيار الصحيح ينصّ على أن التقطيع الحقيقي لا يصل إلى الذرّات", () => {
  const at = html.indexOf('data-cut-choice="idea"');
  const markup = html.slice(at, html.indexOf("</button>", at));
  assert.ok(markup.includes("التقطيع الحقيقي يفصل قطعاً من المادة"), "نصّ الخيار الصحيح لا يذكر فصل قطع المادة");
  assert.ok(markup.includes("لا بالتقطيع الفعلي"), "نصّ الخيار الصحيح لا ينفي الوصول بالتقطيع الفعلي");
  assert.ok(!markup.includes("تصل إلى الذرّات"), "نصّ الخيار الصحيح يوحي بوصول الأداة إلى الذرّات");
  assert.ok(!markup.includes("يتوقّف التقطيع عند"), "نصّ الخيار الصحيح يوحي بتوقّف التقطيع عند الذرّة");
});

test("لا يظهر أي خطأ صياغة رياضية في المختبر", () => {
  assert.ok(!html.includes("katex-error"));
});

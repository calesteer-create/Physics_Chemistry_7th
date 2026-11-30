import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { elementsAndCompoundsNotebookText } from "../../src/content/lessons/unit4/elements-and-compounds-notebook";

const base = new URL("../../docs/review/elements-and-compounds/approved/", import.meta.url);
const sha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
const oldSentence = "الأكسجين والأوزون عنصران في تصنيف المادة لأن كلاً منهما يتكوّن من نوع واحد من الذرّات، وإن اختلف عدد الذرّات في جزيئيهما.";
const newSentence = "الأكسجين والأوزون صورتان مختلفتان لعنصر الأكسجين؛ يتكوّن كلّ منهما من نوع واحد من الذرّات، لكن عدد الذرّات في جزيئيهما يختلف.";

test("دفتر العناصر والمركّبات مقفل والتصحيح الوحيد مصرح به", () => {
  const corrected = readFileSync(new URL("notebook.txt", base), "utf8");
  const before = readFileSync(new URL("notebook-before-correction.txt", base), "utf8");
  assert.equal(sha(corrected), "b62515f9475bb2443ebe929cd0372478dc85a83291d9ad8f0345d2d7b92fb16b");
  assert.ok(readFileSync(new URL("notebook.sha256", base), "utf8").startsWith(sha(corrected)));
  assert.equal(elementsAndCompoundsNotebookText, corrected);
  assert.equal(before.split(oldSentence).length, 2);
  assert.equal(corrected.split(newSentence).length, 2);
  assert.equal(before.replace(oldSentence, newSentence), corrected);
});

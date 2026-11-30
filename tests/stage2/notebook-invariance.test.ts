/** Baseline of the complete ordered notebook data and lesson title at b0557a3.
 * A change requires explicit approval; a newly published lesson must acquire its
 * own reviewed baseline without altering any of the existing ones.
 *
 * forces-on-one-support baseline updated under the approved display-only fix
 * (task: unified KaTeX rendering): the TS source of that lesson stored single
 * backslashes (`\,` `\vec` `\;` `\text`) which JS degraded into control
 * characters at runtime; the notebook data was repaired back to the exact
 * strings the approved display layer (`oneSupportTeX`) has always produced —
 * verified byte-identical: `oneSupportTeX(oldNotebook) === newNotebook`.
 * Text, order, structure and scientific meaning are unchanged; the other three
 * baselines remain untouched. The work-and-power notebook hash locks the exact
 * approved content and order, including the cat-example assumption. */
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { listLessons } from "../../src/content/registry";

const baseline: Record<string, string> = {
  "simple-machines": "22b525b055dbcb43383b83911e8aa43cdcb7d994b9c479ee053b83dc79f7c402",
  "platform-orientation": "ced181969a16d872527d69cc3b2c90f8cdd34a20c07694280c5e0b2188111530",
  "motion-and-rest": "3c6c15db863fcd452bfa693aea65cd8da8ba935ca496f04f3b2db2c2537608e4",
  "force-and-motion": "2e3afb768c31ac5a810cd8cd013928abd29244f929610c8701c34e42185dcc0f",
  "forces-on-one-support": "b0320f71ae611d10425dc0bf8fd7259849825d68582f7a6d57e4a2d942a44d08",
  "work-and-power": "ed55fc49a39afa36e9e0e0a0c2cad956798c4e108f5ba0c1e04e2afeb7eae970",
  "pressure": "768aa060284dac364475e3baccdb5110810db7c3fc4a0816cb505608726f7f3b",
  "pressure-in-liquids": "44edfe6994369bc62af1708543fb27b583fba2e897c5df267052d7da2d3b13fd",
  // الوحدة الرابعة، الدرس الأول «الذرّة» — خط أساس جديد من النص المعتمد المقفل
  // (بصمة الملف: 3139a1855f2ffe21f82d5f3ed13046ef2e54c412a2e56d85eb65e669bfc533b9)،
  // ولم تُمسّ خطوط الأساس الثمانية السابقة.
  "atom": "ba2082bb279fb86e4d56d747294d6223457af9c9dc0051112e37cd6d88ee39c2",
  "elements-and-compounds": "4ac14e03cd62f705cc6417fe725aa55b9b3944c20a63375bc0edfc0e85e0cbad",
  // الوحدة الرابعة، الدرس الثالث «الأمواج الصوتية» — خط أساس جديد من النص المعتمد
  // المقفل (بصمة الملف: 065e5f93d357b12f43a667f6cfd1ae5333fb2cf165fb55129e3af3a8762aa8c4)،
  // ولم تُمسّ خطوط الأساس العشرة السابقة.
  "sound-waves": "423302ed33e68778100497d47373921dcaec2e766a9f90857b3fd61e5c0f1453",
};

test("محتوى دفتر الطالب وبنيته وترتيبه مطابق لخط الأساس المعتمد", () => {
  const lessons = listLessons().filter((lesson) => lesson.status === "published");
  assert.deepEqual(lessons.map((lesson) => lesson.slug).sort(), Object.keys(baseline).sort(),
    "أضف خط أساس مُراجعاً لأي درس جديد دون تغيير خطوط الأساس السابقة");
  for (const lesson of lessons) {
    const data = JSON.stringify({ title: lesson.title, notebook: lesson.notebook });
    const hash = createHash("sha256").update(data, "utf8").digest("hex");
    assert.equal(hash, baseline[lesson.slug], lesson.slug);
  }
});

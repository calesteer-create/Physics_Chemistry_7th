import test from "node:test";
import assert from "node:assert/strict";
import { MATERIAL_MODELS } from "../../src/lib/elements-and-compounds-model";

test("نماذج المواد تبين التركيب والتصنيف الصحيحين", () => {
  const byId = Object.fromEntries(MATERIAL_MODELS.map(m => [m.id, m]));
  assert.equal(new Set(MATERIAL_MODELS.map(m => m.id)).size, MATERIAL_MODELS.length);
  assert.deepEqual(byId.oxygen.composition, { O: 2 });
  assert.deepEqual(byId.ozone.composition, { O: 3 });
  assert.deepEqual(byId.water.composition, { H: 2, O: 1 });
  assert.deepEqual(byId["carbon-dioxide"].composition, { C: 1, O: 2 });
  assert.deepEqual(byId.ammonia.composition, { N: 1, H: 3 });
  assert.deepEqual(byId.methane.composition, { C: 1, H: 4 });
  assert.deepEqual(byId.salt.composition, { Na: 1, Cl: 1 });
  assert.equal(byId.salt.structure, "ionic-lattice");
  assert.equal(byId.helium.structure, "atom");
  for (const model of MATERIAL_MODELS) {
    assert.equal(model.category, Object.keys(model.composition).length === 1 ? "element" : "compound");
    assert.ok(Object.values(model.composition).every(n => Number.isInteger(n) && n! > 0));
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { scopeIndicators, SCOPE_REFERENCE } from "../../src/lib/sound-model";

const base = scopeIndicators(SCOPE_REFERENCE);

test("بُعد المجهرة يغيّر الشدة الواصلة دون الارتفاع أو الطابع", () => {
  const distant = scopeIndicators({ ...SCOPE_REFERENCE, distance: 5 });
  assert.ok(distant.displayLevel < base.displayLevel);
  assert.equal(distant.loudness, "lower");
  assert.equal(distant.pitch, base.pitch);
  assert.equal(distant.timbre, base.timbre);
});

test("التواتر يغيّر الارتفاع المقارن لا الشدة أو الطابع، بلا عتبة حدة", () => {
  for (const frequency of [251, 399, 400, 401, 800]) {
    const state = scopeIndicators({ ...SCOPE_REFERENCE, frequency });
    assert.equal(state.pitch, "higher");
    assert.equal(state.displayLevel, base.displayLevel);
    assert.equal(state.loudness, base.loudness);
    assert.equal(state.timbre, base.timbre);
  }
  assert.equal(scopeIndicators({ ...SCOPE_REFERENCE, frequency: 249 }).pitch, "lower");
});

test("شكل الاهتزاز يغيّر الطابع فقط", () => {
  const changed = scopeIndicators({ ...SCOPE_REFERENCE, waveform: "rich" });
  assert.equal(changed.timbre, "rich");
  assert.equal(changed.pitch, base.pitch);
  assert.equal(changed.loudness, base.loudness);
  assert.equal(changed.displayLevel, base.displayLevel);
});

test("السعة وسطح تجربة الكتاب يؤثران في الرسم المقارن بلا عتبة مصطنعة", () => {
  assert.ok(scopeIndicators({ ...SCOPE_REFERENCE, amplitude: 49 }).displayLevel < scopeIndicators({ ...SCOPE_REFERENCE, amplitude: 50 }).displayLevel);
  assert.equal(scopeIndicators({ ...SCOPE_REFERENCE, amplitude: 0 }).displayLevel, 0);
  const small = scopeIndicators({ ...SCOPE_REFERENCE, surface: "small" });
  const large = scopeIndicators({ ...SCOPE_REFERENCE, surface: "large" });
  assert.ok(small.displayLevel < base.displayLevel && base.displayLevel < large.displayLevel);
  assert.equal(large.pitch, base.pitch);
  assert.equal(large.timbre, base.timbre);
});

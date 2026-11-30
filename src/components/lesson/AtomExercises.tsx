"use client";

/**
 * أنشطة الكتاب (ص 127 و129 و130) وتمارين المنصة الإضافية لدرس «الذرّة».
 *
 * - كل نشاط من الكتاب يحافظ على صياغته ومعطياته وقيمه، وله تلميح/حل بعد
 *   المحاولة، ولا يُكشف التصحيح قبل أن يجيب الطالب.
 * - التمارين الثمانية موسومة حرفياً «من المنصة وليست من الكتاب» ومتدرّجة.
 * - لا نظائر ولا أيونات ولا شحنات صافية في أي سؤال هنا.
 * - كل الأسئلة مستقلة عن أسئلة الاختبار الإلكتروني `quiz-atom-8`.
 */
import { useMemo, useState, type ReactNode } from "react";
import { BookOpen, CheckCircle2, FlaskConical, Lightbulb, RotateCcw, XCircle } from "lucide-react";
import { RichText } from "@/components/content/RichText";
import { TeX } from "@/components/math/TeX";
import type { Rich } from "@/content/types";
import { rich } from "@/lib/atom-rich";
import { TABLE_127, TABLE_129, symbolTeX } from "@/lib/atom-model";
import styles from "./AtomExercises.module.css";

const R = (s: string) => rich(s);

function Badge({ source, page, level }: { source: "book" | "platform"; page?: string; level?: string }) {
  return (
    <>
      <span className={`${styles.badge} ${source === "book" ? styles.badgeBook : styles.badgePlatform}`}>
        {source === "book" ? <BookOpen size={13} /> : <FlaskConical size={13} />}
        {source === "book" ? `من الكتاب${page ? ` — ${page}` : ""}` : "من المنصة وليست من الكتاب"}
      </span>
      {level && <span className={`${styles.badge} ${styles.level}`}>{level}</span>}
    </>
  );
}

/* ═══════════ ١) جدول الصفحة 127 — الهيدروجين والليثيوم والكربون ═══════════ */

const TABLE_127_COLUMNS = [
  { key: "protons", label: "عدد البروتونات" },
  { key: "massSum", label: "مجموع البروتونات والنيوترونات" },
  { key: "neutrons", label: "عدد النيوترونات" },
  { key: "electrons", label: "عدد الإلكترونات" },
] as const;

function normalizeArabicDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .trim();
}

export function AtomTable127Activity() {
  const empty = useMemo(
    () => TABLE_127.flatMap((row, r) => TABLE_127_COLUMNS.map((column) => `${r}-${column.key}`)),
    [],
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const correctFor = (rowIndex: number, key: (typeof TABLE_127_COLUMNS)[number]["key"]): number => {
    const row = TABLE_127[rowIndex];
    if (!row) return 0;
    return row[key];
  };

  const isRight = (id: string): boolean => {
    const [r, key] = id.split("-");
    const rowIndex = Number(r);
    const column = key as (typeof TABLE_127_COLUMNS)[number]["key"];
    return normalizeArabicDigits(values[id] ?? "") === String(correctFor(rowIndex, column));
  };
  const allAnswered = empty.every((id) => normalizeArabicDigits(values[id] ?? "") !== "");
  const correctCount = empty.filter((id) => isRight(id)).length;

  return (
    <div className={styles.card}>
      <div className={styles.sectionHead}>
        <Badge source="book" page="ص 127" />
      </div>
      <div className={styles.cardHead}>
        <span className={styles.num} aria-hidden="true">١</span>
        <h4 className={styles.cardTitle}>أملأ الجدول الآتي مستعيناً بالشكل السابق</h4>
      </div>
      <p className={styles.question}>
        أكمل خانات الجدول بالأعداد المناسبة لذرّات الهيدروجين والليثيوم والكربون كما في رسم الصفحة 125.
      </p>

      <div className={styles.tableScroll}>
        <table className={styles.fillTable}>
          <thead>
            <tr>
              <th scope="col">العنصر</th>
              {TABLE_127_COLUMNS.map((column) => (
                <th key={column.key} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TABLE_127.map((row, r) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                {TABLE_127_COLUMNS.map((column) => {
                  const id = `${r}-${column.key}`;
                  const state = !checked || normalizeArabicDigits(values[id] ?? "") === ""
                    ? ""
                    : isRight(id)
                      ? styles.cellInputOk
                      : styles.cellInputBad;
                  return (
                    <td key={column.key}>
                      <input
                        className={`${styles.cellInput} ${state}`}
                        inputMode="numeric"
                        dir="ltr"
                        aria-label={`${row.name} — ${column.label}`}
                        value={values[id] ?? ""}
                        onChange={(event) => {
                          setValues((previous) => ({ ...previous, [id]: event.target.value }));
                          setChecked(false);
                        }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={() => setChecked(true)}
          disabled={!allAnswered}
        >
          تحقّق من إجاباتي
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnGhost}`}
          onClick={() => {
            setValues({});
            setChecked(false);
          }}
        >
          <RotateCcw size={14} aria-hidden="true" /> مسح
        </button>
      </div>
      {!allAnswered && <p className={styles.status}>أكمل جميع الخانات ثم اضغط «تحقّق من إجاباتي».</p>}

      {checked && (
        <div className={`${styles.feedback} ${correctCount === empty.length ? "" : styles.feedbackWarn}`}>
          {correctCount === empty.length
            ? "أحسنت: الجدول صحيح بالكامل. لاحظ أن مجموع البروتونات والنيوترونات هو العدد الكلي A، عند الهيدروجين 1، والليثيوم 7، والكربون 12."
            : `أجبت إجابة صحيحة عن ${correctCount} من ${empty.length} خانة. الخانات الملوّنة بالأحمر تحتاج مراجعة: مجموع البروتونات والنيوترونات هو العدد الكلي A، وعدد الإلكترونات في الذرّة المتعادلة يساوي عدد البروتونات.`}
        </div>
      )}
      {checked && correctCount !== empty.length && (
        <div className={styles.solution}>
          <strong>الحل:</strong>
          <ol>
            {TABLE_127.map((row) => (
              <li key={row.name}>
                {`${row.name}: البروتونات ${row.protons}، مجموع البروتونات والنيوترونات ${row.massSum}، النيوترونات ${row.neutrons}، الإلكترونات ${row.electrons}.`}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

/* ═══════════ ٢) جدول الصفحة 129 — السؤال الأول ═══════════ */

const TABLE_129_COLUMNS = [
  { key: "z", label: "العدد الذري" },
  { key: "protons", label: "عدد البروتونات" },
  { key: "neutrons", label: "عدد النيوترونات" },
  { key: "electrons", label: "عدد الإلكترونات" },
  { key: "a", label: "العدد الكلي" },
] as const;

export function AtomTable129Question() {
  const cells = useMemo(
    () =>
      TABLE_129.flatMap((row, r) =>
        TABLE_129_COLUMNS.filter((column) => !(row.given as readonly string[]).includes(column.key)).map(
          (column) => `${r}-${column.key}`,
        ),
      ),
    [],
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const isRight = (id: string): boolean => {
    const [r, key] = id.split("-");
    const row = TABLE_129[Number(r)];
    if (!row) return false;
    const expected = row[key as (typeof TABLE_129_COLUMNS)[number]["key"]];
    return normalizeArabicDigits(values[id] ?? "") === String(expected);
  };
  const allAnswered = cells.every((id) => normalizeArabicDigits(values[id] ?? "") !== "");
  const right = cells.filter((id) => isRight(id)).length;

  return (
    <div className={styles.card}>
      <div className={styles.sectionHead}>
        <Badge source="book" page="ص 129 — السؤال الأول" />
      </div>
      <div className={styles.cardHead}>
        <span className={styles.num} aria-hidden="true">١</span>
        <h4 className={styles.cardTitle}>أكمل الجدول الآتي بالأعداد المناسبة</h4>
      </div>
      <p className={styles.question}>
        الخانات المعطاة في الكتاب ثابتة، وأكمل الخانات الفارغة. الرموز معروضة بصيغتها الكاملة: العدد الكلي أعلى
        رمز العنصر والعدد الذري أسفله.
      </p>

      <div className={styles.tableScroll}>
        <table className={styles.fillTable}>
          <thead>
            <tr>
              <th scope="col">ذرة العنصر</th>
              {TABLE_129_COLUMNS.map((column) => (
                <th key={column.key} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TABLE_129.map((row, r) => (
              <tr key={row.symbol}>
                <th scope="row">
                  <TeX>{symbolTeX(row.symbol, row.a, row.z)}</TeX>
                </th>
                {TABLE_129_COLUMNS.map((column) => {
                  const given = (row.given as readonly string[]).includes(column.key);
                  if (given) {
                    return (
                      <td key={column.key}>
                        <span className={styles.cellGiven}>{row[column.key]}</span>
                      </td>
                    );
                  }
                  const id = `${r}-${column.key}`;
                  const state = !checked
                    ? ""
                    : normalizeArabicDigits(values[id] ?? "") === ""
                      ? ""
                      : isRight(id)
                        ? styles.cellInputOk
                        : styles.cellInputBad;
                  return (
                    <td key={column.key}>
                      <input
                        className={`${styles.cellInput} ${state}`}
                        inputMode="numeric"
                        dir="ltr"
                        aria-label={`${row.symbol} — ${column.label}`}
                        value={values[id] ?? ""}
                        onChange={(event) => {
                          setValues((previous) => ({ ...previous, [id]: event.target.value }));
                          setChecked(false);
                        }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={() => setChecked(true)}
          disabled={!allAnswered}
        >
          تحقّق من إجاباتي
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnGhost}`}
          onClick={() => {
            setValues({});
            setChecked(false);
          }}
        >
          <RotateCcw size={14} aria-hidden="true" /> مسح
        </button>
      </div>
      {!allAnswered && <p className={styles.status}>أكمل الخانات الفارغة كلها ثم اضغط «تحقّق من إجاباتي».</p>}

      {checked && (
        <div className={`${styles.feedback} ${right === cells.length ? "" : styles.feedbackWarn}`}>
          {right === cells.length
            ? "أحسنت: الجدول صحيح بالكامل. لاحظ أن عدد الإلكترونات = العدد الذري في كل ذرّة متعادلة، وأن العدد الكلي = عدد البروتونات + عدد النيوترونات."
            : <RichText rich={R(`أجبت إجابة صحيحة عن ${right} من ${cells.length} خانة. راجع الخانات الحمراء: العدد الذري يُقرأ من أسفل الرمز، والعدد الكلي من أعلاه، $\\text{والنيوترونات} = A - Z$.`)} />}
        </div>
      )}
      {checked && right !== cells.length && (
        <div className={styles.solution}>
          <strong>الحل:</strong>
          <ol>
            {TABLE_129.map((row) => (
              <li key={row.symbol}>
                {`${row.symbol}: العدد الذري ${row.z}، البروتونات ${row.protons}، النيوترونات ${row.neutrons}، الإلكترونات ${row.electrons}، العدد الكلي ${row.a}.`}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

/* ═══════════ ٣) السؤال الثالث ص 130 — صواب وخطأ ═══════════ */

const TF_ITEMS = [
  {
    id: "tf-130-1",
    statement: "عدد الإلكترونات في الذرّة المتعادلة كهربائياً يساوي عدد النيوترونات.",
    answer: false,
    correction: "الصحيح أنه يساوي عدد البروتونات، وبذلك تتعادل الشحنة الموجبة للبروتونات مع الشحنة السالبة للإلكترونات.",
  },
  {
    id: "tf-130-2",
    statement: "تدور الإلكترونات حول النواة.",
    answer: true,
    correction: "صحيح: الإلكترونات تسبح في الفراغ الموجود حول النواة، والذي يشكّل معظم حجم الذرّة.",
  },
  {
    id: "tf-130-3",
    statement: "العدد الكلي يمثّل مجموع عدد البروتونات والإلكترونات في الذرّة.",
    answer: false,
    correction: "الصحيح أن العدد الكلي A مجموع عدد البروتونات وعدد النيوترونات في النواة، ولا تدخل الإلكترونات فيه.",
  },
  {
    id: "tf-130-4",
    statement: "العدد الذري يمثّل عدد الإلكترونات في الذرّة.",
    answer: true,
    correction:
      "صحيح في الذرّة المتعادلة: عدد الإلكترونات يساوي العدد الذري، والعدد الذري في تعريفه هو عدد البروتونات (ص 126).",
  },
] as const;

export function AtomTrueFalse130() {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const answeredAll = TF_ITEMS.every((item) => answers[item.id] !== undefined);
  const right = TF_ITEMS.filter((item) => answers[item.id] === item.answer).length;

  return (
    <div className={styles.card}>
      <div className={styles.sectionHead}>
        <Badge source="book" page="ص 130 — السؤال الثالث" />
      </div>
      <div className={styles.cardHead}>
        <span className={styles.num} aria-hidden="true">٣</span>
        <h4 className={styles.cardTitle}>ضع إشارة (✓) إلى جانب العبارة الصحيحة، وإشارة (✗) إلى جانب العبارة المغلّط فيها</h4>
      </div>
      <div className={styles.stack}>
        {TF_ITEMS.map((item, index) => {
          const chosen = answers[item.id];
          const settled = chosen !== undefined;
          const correct = settled && chosen === item.answer;
          return (
            <div key={item.id} className={styles.card} style={{ padding: "14px 16px" }}>
              <p className={styles.question}>
                {index + 1}. {item.statement}
              </p>
              <div className={styles.options} style={{ gridTemplateColumns: "1fr 1fr", display: "grid" }}>
                {[true, false].map((value) => {
                  const selected = chosen === value;
                  const state = !settled
                    ? ""
                    : value === item.answer
                      ? styles.optionCorrect
                      : selected
                        ? styles.optionWrong
                        : styles.optionDim;
                  return (
                    <button
                      key={String(value)}
                      type="button"
                      className={`${styles.option} ${state}`}
                      aria-pressed={selected}
                      disabled={settled}
                      onClick={() => setAnswers((previous) => ({ ...previous, [item.id]: value }))}
                    >
                      <span className={styles.letter}>{value ? "✓" : "✗"}</span>
                      {value ? "صحيح" : "خطأ"}
                    </button>
                  );
                })}
              </div>
              {settled && (
                <div className={`${styles.feedback} ${correct ? "" : styles.feedbackWarn}`}>
                  <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {correct ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                    {correct ? "إجابة صحيحة" : "إجابة غير صحيحة"}
                  </strong>
                  {" — "}
                  {item.correction}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnGhost}`}
          onClick={() => setAnswers({})}
        >
          <RotateCcw size={14} aria-hidden="true" /> إعادة المحاولة
        </button>
      </div>
      <p className={styles.status}>
        {answeredAll ? `أجبت عن العبارات الأربع، وعدد الإجابات الصحيحة ${right}.` : "أجب عن العبارة الأربع كل واحدة على حدة؛ يظهر التصحيح فور اختيارك."}
      </p>
    </div>
  );
}

/* ═══════════ ٤) السؤال الثاني ص 130 — أكمل ═══════════ */

const FILL_130 = [
  {
    id: "f-130-1",
    prompt: "تحتوي نواة الذرّة على نوعين من الجسيمات هما",
    middle: "و",
    accepted: ["البروتونات", "بروتونات", "البروتون والنيوترون", "البروتونات والنيوترونات"],
    secondAccepted: ["النيوترونات", "نيوترونات"],
    solution: "البروتونات والنيوترونات.",
  },
  {
    id: "f-130-2",
    prompt: "الإلكترونات تحمل شحنة كهربائية",
    accepted: ["سالبة", "سالب"],
    solution: "سالبة.",
  },
] as const;

function AtomFill130First() {
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [checked, setChecked] = useState(false);
  const item = FILL_130[0];
  const okFirst = (item.accepted as readonly string[]).includes(first.trim());
  const okSecond = (item.secondAccepted as readonly string[]).includes(second.trim());

  return (
    <div className={styles.card} style={{ border: "none", padding: 0 }}>
      <p className={styles.fillLine}>
        ١. {item.prompt}{" "}
        <input
          className={`${styles.fillInput} ${checked ? (okFirst ? styles.fillInputOk : styles.fillInputBad) : ""}`}
          value={first}
          aria-label="الفراغ الأول في السؤال الثاني"
          onChange={(event) => {
            setFirst(event.target.value);
            setChecked(false);
          }}
        />{" "}
        و{" "}
        <input
          className={`${styles.fillInput} ${checked ? (okSecond ? styles.fillInputOk : styles.fillInputBad) : ""}`}
          value={second}
          aria-label="الفراغ الثاني في السؤال الثاني"
          onChange={(event) => {
            setSecond(event.target.value);
            setChecked(false);
          }}
        />
        .
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={() => setChecked(true)}
          disabled={first.trim() === "" || second.trim() === ""}
        >
          تحقّق
        </button>
      </div>
      {checked && (
        <div className={`${styles.feedback} ${okFirst && okSecond ? "" : styles.feedbackWarn}`}>
          {okFirst && okSecond
            ? "صحيح: نواة الذرّة تحوي نوعين من الجسيمات هما البروتونات والنيوترونات (ص 124)."
            : `الصحيح: البروتونات والنيوترونات. أمّا ما كتبته فلم يطابق المطلوب؛ النواة تحوي نوعين فقط من الجسيمات، والإلكترونات ليست داخل النواة.`}
        </div>
      )}
    </div>
  );
}

function AtomFill130Second() {
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(false);
  const item = FILL_130[1];
  const ok = (item.accepted as readonly string[]).includes(value.trim());

  return (
    <div className={styles.card} style={{ border: "none", padding: 0 }}>
      <p className={styles.fillLine}>
        ٢. {item.prompt}{" "}
        <input
          className={`${styles.fillInput} ${checked ? (ok ? styles.fillInputOk : styles.fillInputBad) : ""}`}
          value={value}
          aria-label="فراغ السؤال الثاني — شحنة الإلكترونات"
          onChange={(event) => {
            setValue(event.target.value);
            setChecked(false);
          }}
        />
        .
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={() => setChecked(true)}
          disabled={value.trim() === ""}
        >
          تحقّق
        </button>
      </div>
      {checked && (
        <div className={`${styles.feedback} ${ok ? "" : styles.feedbackWarn}`}>
          {ok
            ? "صحيح: الإلكترونات تحمل شحنة كهربائية سالبة، وهي مساوية لشحنة البروتون مقداراً."
            : "الصحيح أن شحنة الإلكترونات سالبة، وشحنة البروتونات موجبة، والنيوترونات معتدلة الشحنة."}
        </div>
      )}
    </div>
  );
}

export function AtomFill130Question() {
  const [iron, setIron] = useState({ electrons: "", protons: "", neutrons: "" });
  const [checked, setChecked] = useState(false);
  const expected = { electrons: "26", protons: "26", neutrons: "30" };
  const ok = {
    electrons: normalizeArabicDigits(iron.electrons) === expected.electrons,
    protons: normalizeArabicDigits(iron.protons) === expected.protons,
    neutrons: normalizeArabicDigits(iron.neutrons) === expected.neutrons,
  };
  const allOk = ok.electrons && ok.protons && ok.neutrons;
  const allFilled = Object.values(iron).every((value) => normalizeArabicDigits(value) !== "");

  return (
    <div className={styles.card}>
      <div className={styles.sectionHead}>
        <Badge source="book" page="ص 130 — السؤال الثاني" />
      </div>
      <div className={styles.cardHead}>
        <span className={styles.num} aria-hidden="true">٢</span>
        <h4 className={styles.cardTitle}>أكمل الفراغات في العبارات الآتية بالكلمات والمناسبة والأعداد</h4>
      </div>

      <div className={styles.stack}>
        <AtomFill130First />
        <AtomFill130Second />
        <div className={styles.card} style={{ border: "none", padding: 0 }}>
          <p className={styles.fillLine}>
            ٣. يرمز لذرّة عنصر الحديد <TeX>{symbolTeX("Fe", 56, 26)}</TeX>، فإنّ عدد إلكتروناتها{" "}
            <input
              className={`${styles.fillInput} ${checked ? (ok.electrons ? styles.fillInputOk : styles.fillInputBad) : ""}`}
              value={iron.electrons}
              inputMode="numeric"
              dir="ltr"
              aria-label="عدد إلكترونات الحديد"
              onChange={(event) => {
                setIron((previous) => ({ ...previous, electrons: event.target.value }));
                setChecked(false);
              }}
            />{" "}
            وعدد بروتوناتها{" "}
            <input
              className={`${styles.fillInput} ${checked ? (ok.protons ? styles.fillInputOk : styles.fillInputBad) : ""}`}
              value={iron.protons}
              inputMode="numeric"
              dir="ltr"
              aria-label="عدد بروتونات الحديد"
              onChange={(event) => {
                setIron((previous) => ({ ...previous, protons: event.target.value }));
                setChecked(false);
              }}
            />{" "}
            وعدد نيوتروناتها{" "}
            <input
              className={`${styles.fillInput} ${checked ? (ok.neutrons ? styles.fillInputOk : styles.fillInputBad) : ""}`}
              value={iron.neutrons}
              inputMode="numeric"
              dir="ltr"
              aria-label="عدد نيوترونات الحديد"
              onChange={(event) => {
                setIron((previous) => ({ ...previous, neutrons: event.target.value }));
                setChecked(false);
              }}
            />
            .
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={() => setChecked(true)}
              disabled={!allFilled}
            >
              تحقّق من الفراغات الثلاثة
            </button>
          </div>
          {checked && (
            <div className={`${styles.feedback} ${allOk ? "" : styles.feedbackWarn}`}>
              <RichText
                rich={R(
                  allOk
                    ? "صحيح بالكامل: $\\text{عدد الإلكترونات} = \\text{العدد الذري} = 26$، $\\text{وعدد البروتونات} = 26$، $\\text{وعدد النيوترونات} = 56 - 26 = 30$."
                    : "راجع: العدد الذري 26 هو عدد البروتونات، وفي الذرّة المتعادلة يساوي عدد الإلكترونات، أما عدد النيوترونات فيُحسب بالطرح من العدد الكلي: $56 - 26 = 30$.",
                )}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════ ٥) أختبر نفسي ص 126 — الأعداد الذرية من الشكل ═══════════ */

export function AtomSelfTest126() {
  const items = [
    { id: "126-h", label: "الهيدروجين", answer: "1", hint: "عدد البروتونات في رسم الصفحة 125 هو 1." },
    { id: "126-li", label: "الليثيوم", answer: "3", hint: "عدد البروتونات في رسم الصفحة 125 هو 3." },
    { id: "126-c", label: "الكربون", answer: "6", hint: "عدد البروتونات في رسم الصفحة 125 هو 6." },
  ] as const;
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const allFilled = items.every((item) => normalizeArabicDigits(values[item.id] ?? "") !== "");
  const allOk = items.every((item) => normalizeArabicDigits(values[item.id] ?? "") === item.answer);

  return (
    <div className={styles.card}>
      <div className={styles.sectionHead}>
        <Badge source="book" page="ص 126 — أختبر نفسي" />
      </div>
      <p className={styles.question}>ما الأعداد الذرية للعناصر الممثّلة في الشكل السابق (رسم الصفحة 125)؟</p>
      <div className={styles.stack} style={{ marginTop: 12 }}>
        {items.map((item) => {
          const value = values[item.id] ?? "";
          const state = !checked
            ? ""
            : normalizeArabicDigits(value) === ""
              ? ""
              : normalizeArabicDigits(value) === item.answer
                ? styles.fillInputOk
                : styles.fillInputBad;
          return (
            <p key={item.id} className={styles.fillLine} style={{ margin: 0 }}>
              {item.label}:{" "}
              <input
                className={`${styles.fillInput} ${state}`}
                inputMode="numeric"
                dir="ltr"
                aria-label={`العدد الذري للـ${item.label}`}
                value={value}
                onChange={(event) => {
                  setValues((previous) => ({ ...previous, [item.id]: event.target.value }));
                  setChecked(false);
                }}
              />
            </p>
          );
        })}
      </div>
      <div className={styles.actions}>
        <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => setChecked(true)} disabled={!allFilled}>
          تحقّق
        </button>
      </div>
      {checked && (
        <div className={`${styles.feedback} ${allOk ? "" : styles.feedbackWarn}`}>
          {allOk
            ? "أحسنت: الهيدروجين 1، والليثيوم 3، والكربون 6 — وهي أعداد البروتونات نفسها في رسم الصفحة 125."
            : "تذكّر: العدد الذري هو عدد البروتونات، والقيم من رسم الصفحة 125 هي 1 و3 و6 على الترتيب."}
        </div>
      )}
    </div>
  );
}

export function AtomBookQuestions() {
  return (
    <div className={styles.wrap} data-atom-book="true">
      <div className={styles.section}>
        <div className={styles.sectionHead}>
          <h3 className={styles.sectionTitle}>أنشطة وأسئلة الكتاب التفاعلية</h3>
          <Badge source="book" page="ص 126–130" />
        </div>
        <div className={styles.stack}>
          <AtomSelfTest126 />
          <AtomTable127Activity />
          <AtomTable129Question />
          <AtomFill130Question />
          <AtomTrueFalse130 />
        </div>
      </div>
    </div>
  );
}

/* ═══════════ ٦) تمارين المنصة الإضافية (٨) ═══════════ */

interface PlatformExercise {
  id: string;
  title: string;
  level: "أساسي" | "متوسط" | "متقدم";
  question: ReactNode;
  hint?: ReactNode;
  solution: ReactNode;
  kind:
    | { type: "mcq"; options: string[]; correct: number }
    | { type: "number"; answer: number }
    | { type: "text"; accepted: string[] };
}

const EXERCISES: PlatformExercise[] = [
  {
    id: "ex-1",
    title: "من رسم الصفحة 125 إلى العدد الذري",
    level: "أساسي",
    kind: { type: "number", answer: 3 },
    question: <RichText rich={R("في رسم الصفحة 125، كم عدد البروتونات في ذرّة الليثيوم؟")} />,
    hint: <RichText rich={R("اقرأ عدد البروتونات المكتوب تحت ذرّة الليثيوم في الرسم.")} />,
    solution: <RichText rich={R("عدد بروتونات الليثيوم 3، لذلك عدده الذري 3.")} />,
  },
  {
    id: "ex-2",
    title: "ما الذي يحدّد هوية العنصر؟",
    level: "أساسي",
    kind: {
      type: "mcq",
      options: ["عدد النيوترونات", "عدد البروتونات", "عدد الإلكترونات", "مجموع البروتونات والنيوترونات"],
      correct: 1,
    },
    question: <RichText rich={R("أيّ عدد يحدّد هوية العنصر؟")} />,
    hint: <RichText rich={R("ارجع إلى ملاحظة الصفحة 125 والتعريف في الصفحة 126.")} />,
    solution: <RichText rich={R("العدد الذري، أي عدد البروتونات، هو وحده ما يحدّد هوية العنصر.")} />,
  },
  {
    id: "ex-3",
    title: "صنّف الجسيمات الثلاثة",
    level: "أساسي",
    kind: { type: "mcq", options: ["داخل النواة وشحنته موجبة", "داخل النواة وشحنته معتدلة", "حول النواة وشحنته سالبة", "داخل النواة وشحنته سالبة"], correct: 0 },
    question: <RichText rich={R("البروتون: أين موضعه وما شحنته؟")} />,
    hint: <RichText rich={R("راجع قائمة «أستنتج» في الصفحة 124.")} />,
    solution: <RichText rich={R("البروتون جسيم داخل النواة، وشحنته موجبة، وكتلته كبيرة نسبياً.")} />,
  },
  {
    id: "ex-4",
    title: "من الرمز إلى الأعداد",
    level: "متوسط",
    kind: { type: "number", answer: 14 },
    question: (
      <>
        <RichText rich={R("في الرمز")} /> <TeX>{symbolTeX("Al", 27, 13)}</TeX>{" "}
        <RichText rich={R("ما عدد النيوترونات؟")} />
      </>
    ),
    hint: <RichText rich={R("$\\text{عدد النيوترونات} = A - Z$، و A أعلى الرمز و Z أسفله.")} />,
    solution: <RichText rich={R("$A = 27$ و $Z = 13$، إذن $\\text{عدد النيوترونات} = 27 - 13 = 14$.")} />,
  },
  {
    id: "ex-5",
    title: "من الأعداد إلى الرمز",
    level: "متوسط",
    kind: { type: "number", answer: 32 },
    question: <RichText rich={R("ذرّة متعادلة فيها 16 إلكتروناً و16 نيوتروناً. ما عددها الكلي A؟")} />,
    hint: <RichText rich={R("في الذرّة المتعادلة يكون عدد البروتونات مساوياً لعدد الإلكترونات.")} />,
    solution: <RichText rich={R("$\\text{عدد البروتونات} = 16$، والعدد الكلي $A = 16 + 16 = 32$، والرمز ${}^{32}_{16}\\mathrm{S}$.")} />,
  },
  {
    id: "ex-6",
    title: "أعداد رسم الصفحة 125",
    level: "متوسط",
    kind: { type: "mcq", options: ["الهيدروجين", "الليثيوم", "الكربون"], correct: 2 },
    question: <RichText rich={R("أيّ ذرّات الصفحة 125 لها أكبر عدد كلي A؟")} />,
    hint: <RichText rich={R("احسب A لكل ذرّة من مجموع البروتونات والنيوترونات.")} />,
    solution: <RichText rich={R("الهيدروجين $A = 1$، والليثيوم $A = 7$، والكربون $A = 12$، إذن الكربون هو الأكبر.")} />,
  },
  {
    id: "ex-7",
    title: "جدول مصغّر أكمل أرقامه",
    level: "متقدم",
    kind: { type: "number", answer: 39 },
    question: <RichText rich={R("ذرّة عددها الذري 19 وعدد نيوتروناتها 20. ما عددها الكلي A؟")} />,
    hint: <RichText rich={R("$A = Z + \\text{عدد النيوترونات}$.")} />,
    solution: <RichText rich={R("$A = 19 + 20 = 39$، والرمز ${}^{39}_{19}\\mathrm{K}$.")} />,
  },
  {
    id: "ex-8",
    title: "لماذا لا تُضاف الإلكترونات؟",
    level: "متقدم",
    kind: {
      type: "mcq",
      options: [
        "لأن الإلكترونات داخل النواة فلا تُحسب",
        "لأن العدد الكلي مجموع البروتونات والنيوترونات في النواة فقط",
        "لأن كتلة الإلكترون أكبر من كتلة البروتون",
        "لأن الإلكترونات تساوي النيوترونات دائمًا",
      ],
      correct: 1,
    },
    question: <RichText rich={R("ذرّة متعادلة فيها 17 بروتوناً و20 نيوتروناً. لماذا لا نضيف الإلكترونات إلى العدد الكلي؟")} />,
    hint: <RichText rich={R("راجع تعريف العدد الكلي في الصفحة 127.")} />,
    solution: (
      <RichText
        rich={R(
          "العدد الكلي A مجموع عدد البروتونات وعدد النيوترونات في النواة، والإلكترونات تسبح حول النواة ولا تدخل في هذا المجموع. وكتلتها أصغر بحدود 1860 مرة، لذلك تُهمل في كتلة الذرّة.",
        )}
      />
    ),
  },
];

function ExerciseCard({ exercise, index }: { exercise: PlatformExercise; index: number }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [number, setNumber] = useState("");
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const answered =
    exercise.kind.type === "mcq"
      ? choice !== null
      : exercise.kind.type === "number"
        ? number.trim() !== ""
        : text.trim() !== "";

  const correct = (() => {
    if (!checked) return false;
    if (exercise.kind.type === "mcq") return choice === exercise.kind.correct;
    if (exercise.kind.type === "number") return normalizeArabicDigits(number) === String(exercise.kind.answer);
    return exercise.kind.accepted.some((accepted) => accepted === text.trim());
  })();

  return (
    <div className={styles.card}>
      <div className={styles.sectionHead}>
        <Badge source="platform" level={exercise.level} />
      </div>
      <div className={styles.cardHead}>
        <span className={styles.num} aria-hidden="true">{index + 1}</span>
        <h4 className={styles.cardTitle}>{exercise.title}</h4>
      </div>
      <div className={styles.question}>{exercise.question}</div>

      {exercise.kind.type === "mcq" && (
        <div className={styles.options}>
          {(exercise.kind as Extract<typeof exercise.kind, { type: "mcq" }>).options.map((option, i) => {
            const correctIndex = (exercise.kind as Extract<typeof exercise.kind, { type: "mcq" }>).correct;
            const selected = choice === i;
            const state = !checked
              ? ""
              : i === correctIndex
                ? styles.optionCorrect
                : selected
                  ? styles.optionWrong
                  : styles.optionDim;
            return (
              <button
                key={option}
                type="button"
                className={`${styles.option} ${state}`}
                aria-pressed={selected}
                disabled={checked}
                onClick={() => setChoice(i)}
              >
                <span className={styles.letter}>{["أ", "ب", "ج", "د"][i]}</span>
                {option}
              </button>
            );
          })}
        </div>
      )}

      {exercise.kind.type === "number" && (
        <div className={styles.numberRow}>
          <input
            className={`${styles.fillInput} ${checked ? (correct ? styles.fillInputOk : styles.fillInputBad) : ""}`}
            inputMode="numeric"
            dir="ltr"
            value={number}
            aria-label={`إجابة التمرين ${index + 1}`}
            placeholder="اكتب العدد"
            onChange={(event) => {
              setNumber(event.target.value);
              setChecked(false);
            }}
          />
        </div>
      )}

      {exercise.kind.type === "text" && (
        <div className={styles.numberRow}>
          <input
            className={`${styles.fillInput} ${checked ? (correct ? styles.fillInputOk : styles.fillInputBad) : ""}`}
            value={text}
            aria-label={`إجابة التمرين ${index + 1}`}
            placeholder="اكتب إجابتك"
            onChange={(event) => {
              setText(event.target.value);
              setChecked(false);
            }}
          />
        </div>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btnPrimary}`}
          onClick={() => {
            setChecked(true);
            setShowSolution(true);
          }}
          disabled={!answered}
        >
          تحقّق من إجابتي
        </button>
        {exercise.hint && (
          <button type="button" className={`${styles.btn} ${styles.btnHint}`} onClick={() => setShowHint((value) => !value)}>
            <Lightbulb size={14} aria-hidden="true" /> {showHint ? "إخفاء التلميح" : "تلميح"}
          </button>
        )}
        <button
          type="button"
          className={`${styles.btn} ${styles.btnGhost}`}
          onClick={() => {
            setChoice(null);
            setNumber("");
            setText("");
            setChecked(false);
            setShowSolution(false);
          }}
        >
          <RotateCcw size={14} aria-hidden="true" /> إعادة
        </button>
      </div>

      {showHint && exercise.hint && <div className={styles.hint}>{exercise.hint}</div>}

      {checked && (
        <div className={`${styles.feedback} ${correct ? "" : styles.feedbackWarn}`}>
          <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {correct ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
            {correct ? "إجابة صحيحة" : "إجابة غير مكتملة"}
          </strong>
        </div>
      )}
      {showSolution && <div className={styles.solution}>{exercise.solution}</div>}
    </div>
  );
}

export function AtomExtraExercises() {
  return (
    <div className={styles.wrap} data-atom-extra="true" data-extra-count="8">
      <div className={styles.section}>
        <div className={styles.sectionHead}>
          <h3 className={styles.sectionTitle}>تمارين المنصة الإضافية</h3>
          <Badge source="platform" />
        </div>
        <p className={styles.platformNotice}>من المنصة وليست من الكتاب — ثمانية تمارين متدرّجة من السهل إلى المتقدم.</p>
        <div className={styles.stack}>
          {EXERCISES.map((exercise, index) => (
            <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

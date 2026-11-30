"use client";
export function ElementsPrintButton() {
  return <button type="button" className="btn btn-ghost mb-4" onClick={() => window.print()}>طباعة دفتر الطالب أو حفظه PDF</button>;
}

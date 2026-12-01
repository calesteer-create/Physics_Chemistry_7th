"use client";
/**
 * زرّ طباعة دفتر الطالب المعتمد لدرس «الأمواج الصوتية».
 * لا يغيّر نصًّا ولا يحفظ شيئًا: يستدعي حوار الطباعة في المتصفح فقط،
 * ويمكن من خلاله حفظ الدفتر PDF كما هو معتمد.
 */
export function SoundPrintButton() {
  return (
    <button type="button" className="btn btn-ghost mb-4" data-sound-print onClick={() => window.print()}>
      طباعة دفتر الطالب أو حفظه PDF
    </button>
  );
}

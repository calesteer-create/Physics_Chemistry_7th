import Link from "next/link";
import { ElementsQuizRunner } from "@/components/quiz/ElementsQuizRunner";
export const metadata = {title:"اختبار العناصر والمركّبات"};
export default function Page() { return <main className="container-x py-14"><Link href="/lessons/elements-and-compounds" className="text-cyan-300">العودة إلى الدرس</Link><h1 className="my-6 text-3xl font-black text-white">اختبار الدرس الثاني — العناصر والمركّبات</h1><p className="mb-8 text-[var(--color-mist)]">عشرة أسئلة؛ اختر إجابة لكل سؤال ثم سلّم الاختبار لعرض النتيجة والتفسير.</p><ElementsQuizRunner/></main>; }

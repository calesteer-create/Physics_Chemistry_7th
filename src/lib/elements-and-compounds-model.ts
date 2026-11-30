/** بيانات نموذجية ثابتة، لا تمثّل محاكاة لتكوين الروابط أو لتفاعلات كيميائية. */
export type AtomSymbol = "He" | "O" | "H" | "C" | "N" | "Na" | "Cl" | "S";
export interface MaterialModel {
  id: string;
  name: string;
  formula: string;
  category: "element" | "compound";
  structure: "atom" | "molecule" | "ionic-lattice";
  /** عدد الذرّات في الجزيء أو أبسط نسبة في الشبكة الأيونية. */
  composition: Partial<Record<AtomSymbol, number>>;
  explanation: string;
}
export const MATERIAL_MODELS: readonly MaterialModel[] = [
  { id: "helium", name: "الهيليوم", formula: "\\mathrm{He}", category: "element", structure: "atom", composition: { He: 1 }, explanation: "ذرّة منفردة من نوع واحد؛ الهيليوم عنصر." },
  { id: "oxygen", name: "الأكسجين", formula: "\\mathrm{O}_{2}", category: "element", structure: "molecule", composition: { O: 2 }, explanation: "ذرّتان من النوع نفسه؛ الأكسجين عنصر." },
  { id: "ozone", name: "الأوزون", formula: "\\mathrm{O}_{3}", category: "element", structure: "molecule", composition: { O: 3 }, explanation: "ثلاث ذرّات أكسجين؛ الأوزون صورة لعنصر الأكسجين." },
  { id: "water", name: "الماء", formula: "\\mathrm{H}_{2}\\mathrm{O}", category: "compound", structure: "molecule", composition: { H: 2, O: 1 }, explanation: "نوعان مختلفان من الذرّات متحدان؛ الماء مركّب." },
  { id: "carbon-dioxide", name: "ثنائي أكسيد الكربون", formula: "\\mathrm{CO}_{2}", category: "compound", structure: "molecule", composition: { C: 1, O: 2 }, explanation: "كربون وأكسجين متحدان؛ ثنائي أكسيد الكربون مركّب." },
  { id: "ammonia", name: "النشادر", formula: "\\mathrm{NH}_{3}", category: "compound", structure: "molecule", composition: { N: 1, H: 3 }, explanation: "نتروجين وهيدروجين متحدان؛ النشادر مركّب." },
  { id: "methane", name: "الميتان", formula: "\\mathrm{CH}_{4}", category: "compound", structure: "molecule", composition: { C: 1, H: 4 }, explanation: "كربون وهيدروجين متحدان؛ الميتان مركّب." },
  { id: "sulfur-dioxide", name: "ثنائي أكسيد الكبريت", formula: "\\mathrm{SO}_{2}", category: "compound", structure: "molecule", composition: { S: 1, O: 2 }, explanation: "كبريت وأكسجين متحدان؛ ثنائي أكسيد الكبريت مركّب." },
  { id: "salt", name: "كلوريد الصوديوم", formula: "\\mathrm{NaCl}", category: "compound", structure: "ionic-lattice", composition: { Na: 1, Cl: 1 }, explanation: "شبكة أيونية بنسبة واحد إلى واحد، وليست جزيئات منفردة." },
];

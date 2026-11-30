/** فحص التصدير الحقيقي لدرس العناصر والمركّبات على الحاسوب والهاتف. */
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { extname, join, dirname, normalize } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";

const require = createRequire(import.meta.url);
const ROOT = join(dirname(new URL(import.meta.url).pathname), "../..");
const OUT = join(ROOT, "out");
const BASE = "/Physics_Chemistry_7th";

const AL_LIB = "/tmp/al2023/lib";
const SHOTS = process.env.ELEMENTS_SCREENSHOTS_DIR;


const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".ico": "image/x-icon",
};

function ensureBrowserLibs() {
  if (!existsSync(join(AL_LIB, "libnss3.so"))) {
    const tarBr = join(ROOT, "node_modules/@sparticuz/chromium/bin/al2023.tar.br");
    const tar = join(tmpdir(), "al2023-atom-export.tar");
    execFileSync("bash", ["-c", `node -e 'const{createBrotliDecompress}=require("node:zlib"),fs=require("fs");fs.createReadStream(process.argv[1]).pipe(createBrotliDecompress()).pipe(fs.createWriteStream(process.argv[2])).on("finish",()=>process.exit(0))' "${tarBr}" "${tar}"`], { stdio: "inherit" });
    mkdirSync("/tmp/al2023", { recursive: true });
    execFileSync("tar", ["-xf", tar, "-C", "/tmp/al2023"]);
  }
  process.env.LD_LIBRARY_PATH = [AL_LIB, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":");
}

async function serveOut(): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    let rel = decodeURIComponent(pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = normalize(join(OUT, rel));
    if (!file.startsWith(OUT) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as AddressInfo).port;
  return {
    url: `http://127.0.0.1:${port}${BASE}`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

test("العناصر والمركّبات: تصدير، تنقل، مختبر، اختبار ودفتر على ثلاثة عروض", { timeout: 480_000 }, async () => {
  ensureBrowserLibs();
  const { url, close } = await serveOut();
  const mod = require("@sparticuz/chromium");
  const cm = mod.default ?? mod;
  const { chromium } = require("playwright-core") as typeof import("playwright-core");
  try {
    for (const width of [1440,390,320]) {
      const browser = await chromium.launch({executablePath: await cm.executablePath(), args: cm.args, headless:true});
      try {
      const page = await browser.newPage({viewport:{width,height:900}});
      await page.addInitScript({content:"globalThis.__name = (fn) => fn;"});
      const errors:string[]=[]; page.on("pageerror", e => errors.push(e.message));
      await page.goto(`${url}/units/unit-4/`,{waitUntil:"networkidle"});
      assert.equal(await page.locator('a[href$="/lessons/elements-and-compounds/"]').count(),1);
      await page.goto(`${url}/lessons/atom/`,{waitUntil:"networkidle"});
      assert.ok(await page.getByRole('link',{name:'الدرس التالي: العناصر والمركّبات'}).count());
      await page.goto(`${url}/lessons/elements-and-compounds/`,{waitUntil:"networkidle"});
      assert.ok(await page.getByRole('link',{name:'الدرس السابق: الذرّة'}).count());
      assert.ok(await page.getByRole('link',{name:'العودة إلى الوحدة الرابعة'}).count());
      const capture = async (selector: string, name: string) => {
        if (!SHOTS) return;
        mkdirSync(SHOTS, { recursive: true });
        await page.locator(selector).first().screenshot({path:join(SHOTS, `${name}-${width}.png`)});
      };
      const auditContrast = async (selector: string) => {
        const failures = await page.locator(selector).evaluateAll(roots => {
          const parse=(s:string)=>{const n=s.match(/[\d.]+/g)?.map(Number) ?? [];return n.length>=3 ? [n[0],n[1],n[2],n[3] ?? 1] : [0,0,0,0];};
          const luminance=(v:number[])=>v.slice(0,3).map(x=>x/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[0.2126,0.7152,0.0722][i],0);
          const ratio=(a:number[], b:number[])=>{const x=luminance(a), y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
          const failures:string[]=[];
          for(const root of roots) {
            for(const el of root.querySelectorAll<HTMLElement>('figcaption,p,strong,div')) {
              if(el.closest('svg') || !Array.from(el.childNodes).some(n=>n.nodeType===Node.TEXT_NODE && n.textContent?.trim())) continue;
              const fg=parse(getComputedStyle(el).color);
              let ancestor:Element|null=el, bg=[255,255,255,1];
              while(ancestor) { const c=parse(getComputedStyle(ancestor).backgroundColor); if(c[3]>=0.99) {bg=c;break;} ancestor=ancestor.parentElement; }
              const value=ratio(fg,bg); if(value<4.5) failures.push(`${el.textContent?.trim().slice(0,40)}: ${value.toFixed(2)}`);
              const rect=el.getBoundingClientRect(), outer=root.getBoundingClientRect();
              if(rect.left<outer.left-1||rect.right>outer.right+1||el.scrollWidth>el.clientWidth+1) failures.push(`نص خارج الرسم: ${el.textContent?.slice(0,40)}`);
            }
            for(const group of root.querySelectorAll('svg g')) {
              const circle=group.querySelector('circle'), label=group.querySelector('foreignObject div');
              if(!circle||!label) continue;
              const value=ratio(parse(getComputedStyle(label).color),parse(getComputedStyle(circle).fill));
              if(value<4.5) failures.push(`رمز الذرّة ${label.textContent}: ${value.toFixed(2)}`);
            }
          }
          return failures;
        });
        assert.deepEqual(failures, [], `${width} contrast or label overflow: ${selector}`);
      };
      const titles=["التهيئة والاستكشاف","اكتشف المفهوم","الشرح التفصيلي","المختبر التفاعلي","افهم وتحقق","طبّق ما تعلمته","اختبر نفسك","مراجعة الدرس","دفتر الطالب"];
      for (let i=0;i<titles.length;i++) {
        if (width >= 1024) await page.locator('nav[aria-label="مراحل الدرس"] button').nth(i).click();
        else await page.locator("div.mt-4.flex.flex-wrap.gap-2 button").nth(i).click();
        await page.waitForTimeout(100);
        assert.ok(await page.getByRole("heading",{name:titles[i],exact:true}).count());
        const problems = await page.evaluate(() => {
          const text = document.body.innerText;
          const formulas=Array.from(document.querySelectorAll<HTMLElement>('.tex-inline'));
          const badMath=formulas.filter(e=>{const s=getComputedStyle(e);const r=e.getBoundingClientRect();return s.direction!=='ltr'||s.unicodeBidi!=='isolate'||r.left < -1||r.right > innerWidth+1;}).map(e=>e.innerText);
          return {overflow:document.documentElement.scrollWidth > innerWidth + 1, raw: /\\(?:mathrm|frac|text|times)\b/.test(text), katex: document.querySelectorAll('.katex-error').length, badMath};
        });
        assert.equal(problems.overflow,false,`${width} ${titles[i]} page overflow`);
        assert.equal(problems.raw,false,`${width} ${titles[i]} raw TeX`);
        assert.equal(problems.katex,0,`${width} ${titles[i]} KaTeX errors`);
        assert.deepEqual(problems.badMath,[],`${width} ${titles[i]} formula direction or clipping`);
        if(i===1) {
          await auditContrast('[data-elements-figure="experiment"] figure');
          const gasLabels = await page.locator('[data-elements-figure="experiment"] foreignObject').evaluateAll(nodes=>nodes.map(node=>{
            const letter=node.querySelector('.mathrm')?.getBoundingClientRect();
            const sub=node.querySelector('.msupsub .mord')?.getBoundingClientRect();
            const inner=node.querySelector('div');
            return !!letter && !!sub && !!inner && getComputedStyle(inner).direction==='ltr' && letter.left<sub.left && sub.top>letter.top;
          }));
          assert.deepEqual(gasLabels,[true,true],`${width}: اتجاه رمزي غازي التجربة`);
          await capture('[data-elements-figure="experiment"]', 'experiment');
        }
        if(i===2) {
          assert.equal(await page.locator('[data-material-figure]').count(),9);
          const geometry=await page.locator('[data-material-figure] svg').evaluateAll(svgs=>svgs.flatMap(svg=>{
            const box=(svg as SVGSVGElement).viewBox.baseVal;
            return Array.from(svg.querySelectorAll('circle,foreignObject')).flatMap(node=>{
              const r=(node as SVGGraphicsElement).getBBox();
              return r.x < box.x-0.1 || r.y < box.y-0.1 || r.x+r.width > box.x+box.width+0.1 || r.y+r.height > box.y+box.height+0.1 ? [svg.parentElement?.textContent ?? 'شكل'] : [];
            });
          }));
          assert.deepEqual(geometry,[],`${width}: قص داخل الرسم`);
          const water=page.locator('[data-material-figure="water"] figcaption .tex-inline').first();
          const visual=await water.evaluate(el=>{
            const atoms=Array.from(el.querySelectorAll('.mathrm'));
            const sub=el.querySelector('.msupsub .mord');
            const h=atoms.find(x=>x.textContent==='H')?.getBoundingClientRect();
            const o=atoms.find(x=>x.textContent==='O')?.getBoundingClientRect();
            const n=sub?.getBoundingClientRect();
            const css=getComputedStyle(el);
            return {ltr:css.direction==='ltr' && css.unicodeBidi==='isolate',ordered:!!(h&&o&&n&&h.left<n.left&&n.left<o.left&&n.top>h.top)};
          });
          assert.ok(visual.ltr && visual.ordered, `${width}: ترتيب H₂O البصري وعزل اتجاهه`);
          await auditContrast('[data-material-figure], [data-elements-figure="formula"]');
          await capture('[data-material-figure="carbon-dioxide"]', 'material');
          await capture('[data-elements-figure="formula"]', 'formula');
          await page.screenshot({path:`/tmp/elements-explain-${width}.png`,fullPage:true});
        }
        if(i===3) {
          const lab=page.locator('[data-elements-lab]');
          await lab.locator('input[value="compound"]').check();
          await lab.getByRole('button',{name:'اكشف النتيجة'}).click();
          assert.ok((await lab.innerText()).includes('راجع توقّعك'));
          await lab.locator('select').nth(0).selectOption('salt');
          await lab.locator('input[value="compound"]').check();
          await lab.getByRole('button',{name:'اكشف النتيجة'}).click();
          assert.ok((await lab.innerText()).includes('شبكة أيونية'));
          await lab.locator('select').nth(1).selectOption('ozone');
          assert.equal(await lab.locator('[data-material-figure="ozone"]').count(),1);
          await page.screenshot({path:`/tmp/elements-lab-${width}.png`,fullPage:true});
        }
        if(i===7) {
          await auditContrast('[data-elements-figure="concept-map"]');
          await capture('[data-elements-figure="concept-map"]', 'concept-map');
        }
        if(i===8) {
          const notebook=page.locator('[data-approved-notebook="elements-and-compounds"]');
          assert.equal(await notebook.getAttribute('data-notebook-sha256'),'b62515f9475bb2443ebe929cd0372478dc85a83291d9ad8f0345d2d7b92fb16b');
          assert.equal(await notebook.locator('h3').count(),14);
          assert.ok((await notebook.innerText()).includes('الأكسجين والأوزون صورتان مختلفتان'));
          await page.screenshot({path:`/tmp/elements-notebook-${width}.png`,fullPage:true});
          await page.emulateMedia({media:'print'}); assert.ok((await notebook.innerText()).includes('رابع عشر:')); const pdf = await page.pdf({format:'A4', printBackground:true, path:`/tmp/elements-print-${width}.pdf`}); assert.ok(pdf.length > 10000); await page.emulateMedia({media:'screen'});
        }
      }
      await page.goto(`${url}/quizzes/`,{waitUntil:'networkidle'});
      assert.ok(await page.locator('a[href$="/quizzes/quiz-elements-and-compounds-9/"]').count());
      await page.goto(`${url}/quizzes/quiz-elements-and-compounds-9/`,{waitUntil:'networkidle'});
      assert.equal(await page.locator('fieldset').count(),10);
      assert.equal(await page.getByText('إجابة صحيحة.',{exact:false}).count(),0);
      for(let i=0;i<10;i++) { const input=page.locator('fieldset').nth(i).locator('input').first(); if(await input.getAttribute('type') === 'text') await input.fill('2'); else await input.check(); }
      await page.getByRole('button',{name:'سلّم الاختبار'}).click();
      assert.ok(await page.getByText('إجابة غير صحيحة.',{exact:false}).count());
      await page.getByRole('button',{name:'أعد الاختبار'}).click();
      const answers=[0,1,'٢','٦',1,1,0,1,'٣',1];
      for(let i=0;i<10;i++) { const field=page.locator('fieldset').nth(i); const value=answers[i]; if(typeof value==='string') await field.locator('input[type=text]').fill(value); else await field.locator('input[type=radio]').nth(value).check(); }
      await page.getByRole('button',{name:'سلّم الاختبار'}).click();
      assert.ok(await page.getByText('النتيجة: 10 من 10',{exact:false}).count());
      assert.deepEqual(errors,[]);
      } finally { await browser.close(); }
    }
  } finally { await close(); }
});

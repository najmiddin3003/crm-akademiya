// Shartnoma andozasi HTML'ini ko'rsatish uchun umumiy yordamchilar (101-qism, 13.12.2026; ilgari
// ./ContractTemplatesV2.tsx ichida edi). Ishlatadi: O'quv bo'limi → Shartnoma («Ko'rish» oynasi) va
// o'quvchi kartasidagi «Shartnoma ko'rinishi» (../students/profile/ContractPreviewDialogV2.tsx).

export const CONTRACT_TPL_TOKEN_RE = /\{\{\s*([\w.]+)\s*\}\}/g;
export const CONTRACT_TPL_TOKEN_CLS = "rounded-v2-sm bg-v2-brand-bg px-1 py-px font-medium text-v2-brand-text";
/** Qiymati yo'q token (o'quvchi kartasida to'ldirilmagan maydon). */
export const CONTRACT_TPL_MISSING_CLS = "rounded-v2-sm bg-v2-warning-bg px-1 py-px font-medium text-v2-warning";
/** Chop etilgan shartnomada to'ldirilmagan maydon o'rni — qo'lda yoziladi (839 javobi, 132-qism). */
export const CONTRACT_PRINT_BLANK = "______________";
/** Andoza matni — hujjat ko'rinishi (sarlavhalar, ro'yxatlar, jadval). */
export const CONTRACT_PROSE_CLS =
  "overflow-x-auto break-words rounded-v2-md border border-v2-border bg-v2-surface p-4 text-v2-body sm:p-5 leading-6 text-v2-text shadow-v2-sm [&_a]:text-v2-brand-text [&_a]:underline [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-v2-border-strong [&_blockquote]:pl-3 [&_h1]:mb-3 [&_h1]:text-[20px] [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-[17px] [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:font-semibold [&_hr]:my-3 [&_hr]:border-v2-border [&_img]:max-w-full [&_li]:mb-1 [&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_table]:mb-2 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-v2-border [&_td]:p-1.5 [&_th]:border [&_th]:border-v2-border [&_th]:bg-v2-surface-2 [&_th]:p-1.5 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5";

/**
 * Ko'rish oynasi uchun HTML: xavfli teglar (script, iframe, forma …), `on*` hodisa atributlari va
 * javascript:/data: havolalar olib tashlanadi; matn rangi va foni ham (qorong'i temada o'qilsin);
 * {{token}} — maydon nomi bilan belgilangan yorliq. Faqat brauzerda (DOMParser — skriptlar ishlamaydi,
 * rasmlar yuklanmaydi).
 *
 * `fill` berilsa (o'quvchi kartasidagi «Shartnoma ko'rinishi», 101-qism) — token o'rniga QIYMAT matn
 * tugun sifatida qo'yiladi (HTML sifatida o'qilmaydi, ekranlash shart emas); qiymati bo'sh token —
 * ogohlantiruvchi rangdagi yorliq (nima to'ldirilmaganini ko'rsatadi).
 */
export function contractTplPreviewHtml(
  html: string,
  labels: Record<string, string>,
  fill?: Record<string, string>,
  /** Chop etish (839 javobi, 132-qism): bo'sh maydon — yorliq emas, qo'lda yozish uchun chiziq. */
  opts?: { print?: boolean },
): string {
  if (typeof window === "undefined" || !html) return "";
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild as HTMLElement | null;
  if (!root) return "";
  root.querySelectorAll("script,style,iframe,frame,frameset,object,embed,link,meta,base,form,input,button,textarea,select,svg,math,template").forEach((el) => el.remove());
  root.querySelectorAll<HTMLElement>("*").forEach((el) => {
    for (const a of Array.from(el.attributes)) {
      const name = a.name.toLowerCase();
      const value = a.value.replace(/\s+/g, "").toLowerCase();
      const badUrl =
        ((name === "href" || name === "action" || name === "formaction" || name === "xlink:href") && /^(javascript|vbscript|data):/.test(value)) ||
        (name === "src" && /^(javascript|vbscript):/.test(value)) ||
        (name === "src" && value.startsWith("data:") && !value.startsWith("data:image/"));
      if (name.startsWith("on") || name === "srcdoc" || name === "color" || name === "bgcolor" || badUrl) el.removeAttribute(a.name);
    }
    if (el.style) {
      el.style.removeProperty("color");
      el.style.removeProperty("background");
      el.style.removeProperty("background-color");
    }
    if (el.tagName === "A") {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  });
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const node of texts) {
    const s = node.data;
    const matches = Array.from(s.matchAll(CONTRACT_TPL_TOKEN_RE));
    if (!matches.length) continue;
    const frag = doc.createDocumentFragment();
    let last = 0;
    for (const m of matches) {
      const at = m.index ?? 0;
      frag.append(s.slice(last, at));
      const value = fill?.[m[1]]?.trim();
      if (value || opts?.print) {
        frag.append(value || CONTRACT_PRINT_BLANK);
        last = at + m[0].length;
        continue;
      }
      const chip = doc.createElement("span");
      chip.className = fill ? CONTRACT_TPL_MISSING_CLS : CONTRACT_TPL_TOKEN_CLS;
      chip.title = `{{${m[1]}}}`;
      chip.textContent = labels[m[1]] ?? m[1];
      frag.append(chip);
      last = at + m[0].length;
    }
    frag.append(s.slice(last));
    node.replaceWith(frag);
  }
  return root.innerHTML;
}

const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Chop etiladigan shartnoma hujjati (839 javobi, 132-qism): A4, oq varaq, qora matn, faqat andoza matni (sarlavha,
 * sana yoki markaz nomi qo'shilmaydi — andozaning o'zida bor). `body` — `contractTplPreviewHtml(…, { print: true })`
 * natijasi (xavfsiz). `title` — PDF faylining nomi bo'ladi. Chop etish — ../reports/reportExport.ts → printHtml.
 */
export function contractPrintDoc(body: string, title: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escHtml(title)}</title><style>
    @page{size:A4;margin:18mm 16mm}
    *{box-sizing:border-box}
    body{margin:0;color:#000;background:#fff;font-family:"Times New Roman",Times,serif;font-size:12pt;line-height:1.45;overflow-wrap:break-word}
    h1{font-size:16pt;margin:0 0 10pt}h2{font-size:14pt;margin:0 0 8pt}h3{font-size:12pt;margin:0 0 6pt}
    p{margin:0 0 6pt}ul,ol{margin:0 0 6pt;padding-left:18pt}li{margin:0 0 3pt}
    table{width:100%;border-collapse:collapse;margin:0 0 6pt;page-break-inside:auto}tr{page-break-inside:avoid}
    th,td{border:1px solid #000;padding:3pt 5pt;vertical-align:top;text-align:left}
    blockquote{margin:0 0 6pt;padding-left:8pt;border-left:2px solid #000}
    hr{border:0;border-top:1px solid #000;margin:8pt 0}
    img{max-width:100%}a{color:inherit;text-decoration:none}
  </style></head><body>${body}</body></html>`;
}

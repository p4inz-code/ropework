// Opens the live website the way a visitor does: every page in the sitemap, everything those pages point to on the site, and the
// download files. The weekly check runs it, so a page or a download that breaks without a push is noticed.   node check-live.mjs
const HOME = "https://p4inz-code.github.io/ropework/";
const get = async (url, method = "GET") => {
  for (let go = 1; ; go++) {
    try {
      const r = await fetch(url, { method, signal: AbortSignal.timeout(15000) });
      if (r.status < 500 || go === 3) return r;
    } catch (e) {
      if (go === 3) return { ok: false, status: e.name, text: async () => "" };
    }
    await new Promise((r) => setTimeout(r, 1000 * go));
  }
};
const each = async (list, n, run) => {
  const left = [...list];
  await Promise.all(Array.from({ length: n }, async () => { while (left.length) await run(left.shift()); }));
};

const wrong = [];
const pages = [...(await (await get(HOME + "sitemap.xml")).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (pages.length < 10) wrong.push(`the sitemap lists ${pages.length} pages`);
const parts = new Set();
const files = new Set();
await each(pages, 8, async (page) => {
  const r = await get(page);
  if (!r.ok) return wrong.push(`${r.status}  ${page}`);
  for (const [, link] of (await r.text()).matchAll(/(?:href|src|content)="([^"#]+)/g)) {
    if (!/^(https?:|\/|\.)/.test(link)) continue;
    const url = new URL(link, page).href;
    if (url.startsWith(HOME)) parts.add(url);
    else if (url.includes("/ropework/releases/download/")) files.add(url);
  }
});
for (const page of pages) parts.delete(page);
await each([...parts, ...files], 8, async (url) => {
  const r = await get(url, "HEAD");
  if (!r.ok) wrong.push(`${r.status}  ${url}`);
});
if (!files.size) wrong.push("no download file is linked from the site");
if (wrong.length) {
  console.log(wrong.join("\n"));
  process.exit(1);
}
console.log(`ok: ${pages.length} pages, ${parts.size} files and links, ${files.size} downloads answer`);

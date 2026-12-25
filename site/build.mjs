// Builds the Ropework website into dist/: plain static HTML and CSS, no framework in the page, nothing loaded from another address.
//   node build.mjs            (reads site.json, data/*.json, data/*.md, src/*)
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");
const site = JSON.parse(read("site.json"));
const base = (process.env.SITE_BASE || "").replace(/\/$/, ""); // "/ropework" when the site lives under a project path (GitHub Pages project site)
const rebase = (text) => (base ? text.replace(/(href|src|action)="\//g, `$1="${base}/`).replace(/url\("\//g, `url("${base}/`) : text);
const icons = JSON.parse(read("src/icons.json"));
const FIRST_PUBLIC = [0, 27, 0]; // the website tracks releases from release candidate 1 on; earlier history is not shown
const vnum = (v) => v.split(".").map(Number);
const newer = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return true; };
const releases = JSON.parse(read("data/releases.json")).filter((r) => newer(vnum(r.version), FIRST_PUBLIC));
const downloads = JSON.parse(read("data/downloads.json"));
const known = JSON.parse(read("data/known-issues.json"));
const status = JSON.parse(read("data/status.json"));
const next = status.next; // the version being tested now, if there is one
if (next && newer(vnum(releases[0].version), vnum(next.version))) throw new Error(`data/status.json still calls ${next.version} the next version, but ${releases[0].version} is out. Move its items into features and remove "next".`);
const dist = join(root, process.env.SITE_OUT ?? "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ico = (name, extra = "") => (icons[name] ?? "").replace("<svg", `<svg class="ico ${extra}"`);
const date = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const mb = (bytes) => (bytes / 1048576 >= 10 ? Math.round(bytes / 1048576) : Math.round((bytes / 1048576) * 10) / 10) + " MB";

// ---------------------------------------------------------------- a small Markdown reader (headings, lists, code, bold, links)
function md(src) {
  const inline = (t) =>
    esc(t)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  const out = [];
  let list = null;
  let code = null;
  const close = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const line of src.split(/\r?\n/)) {
    if (line.startsWith("```")) {
      if (code === null) {
        close();
        code = [];
      } else {
        out.push(`<pre class="code" tabindex="0"><code>${esc(code.join("\n"))}</code></pre>`);
        code = null;
      }
      continue;
    }
    if (code !== null) {
      code.push(line);
      continue;
    }
    let m;
    if ((m = /^(#{1,3})\s+(.*)$/.exec(line))) {
      close();
      // the page has its own h1; headings in the text start at h2
      const level = Math.min(m[1].length + 1, 4);
      out.push(`<h${level}>${inline(m[2])}</h${level}>`);
    } else if ((m = /^\s*[-*]\s+(.*)$/.exec(line))) {
      if (list !== "ul") {
        close();
        out.push("<ul>");
        list = "ul";
      }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if ((m = /^\s*\d+\.\s+(.*)$/.exec(line))) {
      if (list !== "ol") {
        close();
        out.push("<ol>");
        list = "ol";
      }
      out.push(`<li>${inline(m[1])}</li>`);
    } else if (line.trim() === "") close();
    else {
      close();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  close();
  return out.join("\n");
}

// ---------------------------------------------------------------- page shell
const NAV = [
  ["Features", "/features/"],
  ["Pricing", "/pricing/"],
  ["Migrate", "/migrate/"],
  ["Screens", "/screens/"],
  ["Guide", "/guide/"],
  ["Docs", "/docs/"],
  ["Releases", "/releases/"],
];
const FOOT = {
  Product: [["Features", "/features/"], ["Screens", "/screens/"], ["Pricing", "/pricing/"], ["Download", "/download/"], ["Releases", "/releases/"], ["Known issues", "/known-issues/"], ["Roadmap", "/roadmap.html"]],
  Learn: [["Guide and FAQ", "/guide/"], ["Docs", "/docs/"], ["Support", "/support/"], ["Migrate from P4V", "/migrate/"], ["Privacy and security", "/privacy/"]],
  Company: [["Contact", "/contact/"], ["Get the beta", "/request/"], ["Beta terms", "/terms/"], ["Third-party notices", "/notices/"], ["More from P4inz", "/labs/"]],
};

function shell({ path, title, description, body, hero, ld }) {
  const here = (href) => (path === href || (href !== "/" && path.startsWith(href)) ? ' aria-current="page"' : "");
  const nav = NAV.map(([t, h]) => `<a href="${h}"${here(h)}>${t}</a>`).join("");
  const foot = Object.entries(FOOT)
    .map(([h, links]) => `<div><h4>${h}</h4><ul>${links.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join("")}</ul></div>`)
    .join("");
  const full = path === "/" ? site.name : `${title} · ${site.name}`;
  const csp = `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; frame-src 'none'; media-src 'none'; worker-src 'none'; manifest-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="no-referrer">
<meta name="description" content="${esc(description ?? site.tagline)}">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description ?? site.tagline)}">
<meta property="og:image" content="${site.origin}/brand/social-preview.png">
<meta property="og:image:alt" content="Ropework, a calm version control client for studios, with a picture of the app">
<meta name="twitter:card" content="summary_large_image">
<title>${esc(full)}</title>
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="text/plain" href="/llms.txt" title="Summary for AI agents">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">${ld ? `\n<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ""}
<link rel="stylesheet" href="/tokens.css">
<link rel="stylesheet" href="/site.css">
<script src="/theme.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="site-head"><div class="wrap">
<a class="brand" href="/" aria-label="${esc(site.name)} home"><img class="logo-light" src="/brand/ropework-lockup-light.svg" alt="" width="177" height="36"><img class="logo-dark" src="/brand/ropework-lockup-dark.svg" alt="" width="177" height="36"></a>
<nav class="nav" aria-label="Main">${nav}</nav>
<a class="btn primary small head-cta" href="/download/">Download the beta</a>
<div class="menu"><button type="button" class="menu-btn" data-toggle="menu-panel" aria-expanded="false" aria-controls="menu-panel">${ico("Menu")} Menu</button><div class="menu-panel" id="menu-panel" hidden>${NAV.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}<a href="/download/">Download the beta</a><a href="/request/">Get the beta</a></div></div>
</div></header>
<main id="main">
${hero ?? `<section class="page-title"><div class="wrap"><h1>${esc(title)}</h1>${description ? `<p>${esc(description)}</p>` : ""}</div></section>`}
${body}
</main>
<footer class="site-foot"><div class="wrap">
<div class="foot-grid">
<div><a class="brand" href="/" aria-label="${esc(site.name)} home"><img class="logo-light" src="/brand/ropework-lockup-light.svg" alt="" width="148" height="30"><img class="logo-dark" src="/brand/ropework-lockup-dark.svg" alt="" width="148" height="30"></a><p class="brand-line">${esc(site.footerLine)}</p></div>
${foot}
</div>
<div class="foot-base"><span>${esc(site.legalLine)}</span><span class="theme" role="group" aria-label="Theme"><button type="button" data-theme-set="system" aria-pressed="true">System</button><button type="button" data-theme-set="light" aria-pressed="false">Light</button><button type="button" data-theme-set="dark" aria-pressed="false">Dark</button></span><span>© ${site.year} ${esc(site.owner)}</span></div>
</div></footer>
<script src="/site.js" defer></script>
</body>
</html>`;
}

const pages = [];
const page = (path, o) => pages.push({ path, ...o });

// ---------------------------------------------------------------- shared parts
// a picture of the app: the light and the dark one, the theme shows the right one
const shot = (id, alt) => ["light", "dark"].map((c) => `<img class="shot-${c}" src="/screens/${id}-${c}.webp" alt="${esc(alt)}" width="1280" height="800" loading="lazy" decoding="async">`).join("");
// ruled rows: icon, name, words
const ledger = (rows) => `<ul class="ledger">${rows.map((r) => `<li>${ico(r.icon)}<h3>${esc(r.name)}</h3><div><p>${esc(r.summary)}</p>${r.extra ?? ""}</div></li>`).join("")}</ul>`;
// a heading with its note on the left, the rows on the right
const side = (title, note, body, id = "") => `<div class="wrap side"${id ? ` id="${id}"` : ""}><div class="side-head"><h2>${esc(title)}</h2>${note}</div><div>${body}</div></div>`;

// ---------------------------------------------------------------- Home (W01)
const SHOWN = `The pictures show ${next ? next.name.toLowerCase() : "the beta"} with the files of a made-up studio.${next ? ` The ${releases[0].version} download looks a little different.` : ""}`;
const VIEW = [
  ["01-artist-grid", "Artist layout", "The Artist layout: files as cards, each saying in words what state it is in."],
  ["12-get-latest", "Get latest", "The Get latest dialog, listing new and updated files and any conflict before anything changes."],
  ["22-revision-graph", "Revision graph", "The revision graph, with branches and merges drawn as shapes."],
  ["23-3d-view", "3D view", "The read-only 3D view: a rope made fast on a cleat, with its statistics on the right."],
];
const HOME_LD = {"@context": "https://schema.org", "@graph": [{"@type": "SoftwareApplication", "@id": "https://p4inz-code.github.io/ropework/#app", "name": "Ropework", "description": "A version control client for studios. Artists first, experts in the same window. Connects to Perforce P4 servers (Helix Core). Free beta for Windows 11.", "applicationCategory": "DeveloperApplication", "operatingSystem": "Windows 11", "url": "https://p4inz-code.github.io/ropework/", "downloadUrl": "https://github.com/p4inz-code/ropework/releases", "softwareHelp": {"@type": "WebPage", "url": "https://p4inz-code.github.io/ropework/support/"}, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD", "description": "The beta is free."}, "publisher": {"@id": "https://p4inz-code.github.io/ropework/#org"}}, {"@type": "Organization", "@id": "https://p4inz-code.github.io/ropework/#org", "name": "P4inz Interactive Labs", "url": "https://github.com/p4inz-code", "founder": {"@type": "Person", "name": "Atharva Patil", "url": "https://github.com/p4inz-code"}, "sameAs": ["https://github.com/p4inz-code", "https://p4inz-code.github.io/kanvaz/", "https://p4inz-code.github.io/outlinedesk/", "https://p4inz-code.github.io/nexus-desktop/"]}]};
page("/", {
  ld: HOME_LD,
  title: "Home",
  description: `${site.tagline}. Connects to Perforce P4 servers (Helix Core). Free beta for Windows 11.`,
  hero: `<section class="hero"><div class="wrap">
<div class="hero-say"><h1>Version control that stays calm when the files are huge</h1>
<div class="hero-side"><p class="lead">Ropework is a version control client made for Unreal artists and tech artists. It shows what will happen before it happens, keeps a copy of your files so you can undo, and talks only to the server you choose.</p>
<div class="cta-row"><a class="btn primary" href="/download/">Download the free beta</a><a class="btn" href="/features/">See what it does</a></div>
<p class="facts">Windows 11 now, Ubuntu 24.04 next. Connects to your Perforce P4 server (Helix Core).</p></div></div>
<div class="viewer" data-viewer>
<div class="viewer-tabs" role="tablist" aria-label="Screens of Ropework" hidden>${VIEW.map(([id, name], n) => `<button type="button" role="tab" id="vt-${id}" aria-controls="vp-${id}" aria-selected="${n === 0}"${n ? ' tabindex="-1"' : ""}>${esc(name)}</button>`).join("")}</div>
<div class="viewer-stage">${VIEW.map(([id, name, alt], n) => `<div class="viewer-panel${n === 0 ? " on" : ""}" role="tabpanel" id="vp-${id}" aria-label="${esc(name)}">${shot(id, alt)}</div>`).join("")}</div>
<p class="viewer-note">${SHOWN} <a href="/screens/">All screens</a></p>
</div>
</div></section>`,
  body: `<section class="band">${side("How it behaves", "", ledger([
    { icon: "LayoutGrid", name: "Artists first", summary: "Big thumbnails, the lock in plain words, and two buttons: Get latest and Submit. Experts switch to the Full layout in the same window." },
    { icon: "Eye", name: "It shows before it does", summary: "Every Get latest, revert and unshelve lists what it will touch first." },
    { icon: "Undo2", name: "Undo for 14 days", summary: "Before anything that could lose work, it saves a copy. Undo is in the message that follows." },
    { icon: "ShieldCheck", name: "It talks to your server only", summary: "Your files and server details go to the Perforce server you choose and nowhere else. The app sends no telemetry and never checks for updates by itself." },
  ]))}</section>
${next ? `<section class="band tint edge">${side(`${next.name} is being tested`, `<p>It is not out yet. The <a href="/download/">download</a> is ${esc(releases[0].version)} until it is ready.</p><p><a class="btn" href="/features/#next">All of ${esc(next.name.toLowerCase())}</a></p>`, `<figure class="sfig">${shot("24-labels", "Labels: a list of labels, and the files and versions in the one that is chosen.")}<figcaption>Labels, one of the new screens. ${esc(next.name)} also adds jobs, a fuller command log and work without the server.</figcaption></figure>`)}</section>` : ""}
<section class="band edge">${side("Made for big assets", `<p><a class="btn" href="/features/">All features</a></p>`, ledger([
    { icon: "Box", name: "3D models in the window", summary: "glTF, FBX, OBJ, STL, PLY and USD open in a sandboxed viewer, with textures, animation and measuring. Low, Mid and High quality fit it to your computer." },
    { icon: "Shuffle", name: "Compare two versions", summary: "Lay an older version of a model over a newer one with the changes in heat colours, or slide a divider between them." },
    { icon: "ExternalLink", name: "Open in your other programs", summary: "Blender, Maya, Photoshop, Substance Painter and more, found on your computer. A read-only copy opens, so nothing saved there can change your file." },
  ]))}</section>
<section class="band tint edge">${side("Try it", "", `<p class="big">The beta is free and open, and it needs no key.</p><div class="cta-row"><a class="btn primary" href="/download/">Download the free beta</a><a class="btn" href="/pricing/">Prices after the beta</a></div><p class="muted after">Questions and bugs go to <a href="https://github.com/p4inz-code/ropework/issues" rel="noopener">the issue tracker</a>.</p>`)}</section>`,
});

// ---------------------------------------------------------------- Features (W02)
if (status.asOf !== releases[0].version) throw new Error(`data/status.json says "${status.asOf}" but the newest release is ${releases[0].version}. Check every item against the release notes, then set asOf.`);
const today = status.features.filter((f) => f.state !== "planned");
const inNext = new Set((next?.items ?? []).map((x) => x.id).filter(Boolean));
const coming = status.features.filter((f) => f.state === "planned" && !inNext.has(f.id));
page("/features/", {
  title: "What Ropework does",
  description: next ? `What you can download today, what ${next.name.toLowerCase()} adds, and what comes later.` : "What the beta does today, and what comes later.",
  body: `<section class="band">${side("In the beta today", `<p>Version ${esc(status.asOf)}, the one you can <a href="/download/">download</a>.</p>`, ledger(today.map((f) => ({ ...f, extra: f.left ? `<p class="left"><strong>Still to come:</strong> ${esc(f.left)}</p>` : "" }))))}</section>
${next ? `<section class="band tint edge">${side(`New in ${next.name.toLowerCase()}`, `<p>Built, and being tested now. It is not out yet.</p>`, ledger(next.items), "next")}</section>` : ""}
<section class="band edge">${side("Later", `<p>Not in the beta yet. Every feature will be in every plan.</p>`, ledger(coming.map((f) => ({ ...f, extra: f.when ? `<p class="left">${esc(f.when)}</p>` : "" }))) + `<p class="muted after">This list comes from one status file that is checked at every release (current to version ${esc(status.asOf)}). <a href="/releases/">Releases</a> has what each beta added.</p>`)}</section>`,
});

// ---------------------------------------------------------------- Pricing (W03)
const plans = [
  ["Free", "€0", "up to 7 seats · registration needed", "Every feature, the Review workspace too once it ships. Register once to get your key. Community support."],
  ["8 to 25 seats", "€29", "a month, flat per studio", "Every feature. Email support within two working days."],
  ["26 to 100 seats", "€59", "a month, flat per studio", "Every feature. Priority email support and onboarding help."],
  ["Over 100 seats", "€99", "a month, flat per studio", "Every feature. Priority support and a named contact."],
];
page("/pricing/", {
  title: "One flat price per studio",
  description: "Every plan has every feature, including previews, and the Review workspace once it ships (planned after the beta). Plans differ only by seats and support.",
  body: `<section class="band"><div class="wrap">
<div class="notice info" style="margin:0 0 28px 0">${ico("Info")}<p><strong>The beta is free.</strong> These prices apply after the beta, when paid plans open. Nothing can be bought on this site yet.</p></div>
<ul class="plans">${plans.map(([n, p, s, d]) => `<li><h2>${n}</h2><div class="price"><b>${p}</b><span>${s}</span></div><p>${d}</p></li>`).join("")}</ul>
<p class="after"><a class="btn" href="/contact/">Ask about a plan</a></p>
<div class="notice good">${ico("CircleCheck")}<p><strong>Founding Studio promise.</strong> Studios that join in the first year keep their price for 36 months, while subscribed.</p></div>
</div></section>
<section class="band tint edge"><div class="wrap"><h2 class="section">Questions</h2><div class="faq">
<div><h3>Is it per seat?</h3><p>No. One flat price per studio, by the number of people using it.</p></div>
<div><h3>What does the beta cost?</h3><p>Nothing, and it needs no key.</p></div>
<div><h3>What is the Founding Studio promise?</h3><p>Studios that join in the first year keep their price for 36 months.</p></div>
<div><h3>What if the licence check cannot reach you?</h3><p>After a grace period (14 days on paid plans, 10 on the free plan) the app becomes read-only. Nothing is deleted or hidden; one successful check restores everything. Beta keys never go read-only.</p></div>
<div><h3>What about closed networks?</h3><p>Every paid plan can use an offline licence file at no extra charge. Ask us; it is valid for 90 days and then renewed.</p></div>
</div></div></section>`,
});

// ---------------------------------------------------------------- Migrate (W04)
page("/migrate/", {
  title: "Migrate from P4V",
  description: "Switch at your own pace. Nothing on your server changes.",
  body: `<section class="band"><div class="wrap split">
<ol class="steps">
<li><h3>Install next to P4V</h3><p>Same server, same workspaces, nothing to convert. Use both side by side while you switch.</p></li>
<li><h3>Sign in to your server</h3><p>The first start finds the free <code>p4</code> command-line client, asks for your server and user, and lets you pick how it looks. Your workspaces are under Spaces.</p></li>
<li><h3>Learn the few differences</h3><p>Files show their state in words, a button that cannot run says why, and Get latest shows what it will change first. The <a href="/guide/#everyday-work">guide</a> walks through it.</p></li>
<li><h3>Roll out to the studio</h3><p>Each person installs it on their own, and the beta needs no key. A studio profile can already lock settings with a reason, fix the starting layout and set description rules. Sharing one profile from the depot is still to come.</p></li>
</ol>
<div><h2 class="section" style="font-size:22px">What carries over</h2>
<table class="table"><thead><tr><th scope="col">From P4V</th><th scope="col">In Ropework</th></tr></thead><tbody>
<tr><td>Server, workspaces and files</td><td>Used as they are: nothing is converted or moved</td></tr>
<tr><td>Connections and favourites</td><td>Entered once (importing them is planned)</td></tr>
<tr><td>Custom tools, bookmarks, shortcuts</td><td>Not imported yet; planned for a later release</td></tr>
<tr><td>Passwords</td><td>Never stored: you sign in again, and the server's ticket is kept in the file <code>p4</code> uses</td></tr>
</tbody></table></div>
</div></section>`,
});

// ---------------------------------------------------------------- Download manager (W05)
const winRel = downloads.releases;
const fileRow = (r, f) => {
  const url = f.url || (downloads.baseUrl ? downloads.baseUrl + encodeURIComponent(f.name) : "");
  return `<div class="file"><div><div class="fname">${esc(f.name)}</div><div class="meta">${mb(f.size)} · ${esc(f.label)}</div><div class="sum"><span>SHA-256 ${esc(f.sha256)}</span><button class="copy" type="button" data-copy="${esc(f.sha256)}" aria-label="Copy the checksum of ${esc(f.name)}">${ico("Copy")} Copy</button></div></div>
${url ? `<a class="btn primary" href="${esc(url)}" rel="noopener">${ico("Download")} Download</a>` : `<span class="btn primary" aria-disabled="true">${ico("Download")} Link not attached yet</span>`}</div>`;
};
const latest = winRel[0];
const meta = (r) => `Version ${esc(r.version)} · <span class="pill ${esc(r.channel)}">${esc(r.channel)}</span> · ${date(r.date)}`;
page("/download/", {
  title: "Download the beta",
  description: "The beta is free and open. Download an installer and start; every file has a checksum you can check.",
  body: `<section class="band"><div class="wrap">
${next ? `<div class="notice info top">${ico("Info")}<p><strong>${esc(next.name)} is being tested.</strong> This page has ${esc(latest.version)} until it is ready. <a href="/features/#next">What it adds</a></p></div>` : ""}
<div class="dl-tabs" role="tablist" aria-label="Platform">
<button type="button" role="tab" id="tab-win" aria-selected="true" aria-controls="panel-win" data-tab="win">${ico("Monitor")} Windows 11</button>
<button type="button" role="tab" id="tab-linux" aria-selected="false" aria-controls="panel-linux" data-tab="linux" tabindex="-1">${ico("Server")} Ubuntu 24.04</button>
</div>
<div id="panel-win" role="tabpanel" aria-labelledby="tab-win" data-panel="win">
${
  latest
    ? `<div class="dl-head"><h2>Latest</h2><span class="muted">${meta(latest)}</span> <a class="tap" href="/releases/#v${esc(latest.version)}">What's new</a></div>
<div class="files">${latest.files.map((f) => fileRow(latest, f)).join("")}</div>`
    : `<p>No release is listed yet.</p>`
}
<div class="notice info">${ico("Info")}<p>You also need the free <code>p4</code> command-line client from Perforce. The first start can point you to it.</p></div>
<div class="notice warn">${ico("TriangleAlert")}<p>The installers are not code-signed yet, so Windows may say "Windows protected your PC". Choose <strong>More info</strong>, then <strong>Run anyway</strong>, after you have checked the file as shown below.</p></div>
<h2 class="section" style="margin-top:36px;font-size:20px">Check your download</h2>
<p>In PowerShell, in the folder you saved it to:</p>
<pre class="code" tabindex="0"><code>Get-FileHash "${esc(latest?.files[0].name ?? "file")}" -Algorithm SHA256</code></pre>
<p>The result must match the SHA-256 shown above.</p>
<h2 class="section" style="margin-top:36px;font-size:20px">After installing</h2>
<p>The app works without a key during the beta. Questions and bugs go to <a href="https://github.com/p4inz-code/ropework/issues" rel="noopener">the issue tracker</a>.</p>
${
  winRel.length > 1
    ? `<h2 class="section" style="margin-top:36px;font-size:20px">Older releases</h2><div class="older">${winRel
        .slice(1)
        .map((r, i) => `<div class="older-item"><button type="button" class="older-btn" data-toggle="older-${i}" aria-expanded="false" aria-controls="older-${i}"><span class="mono">${esc(r.version)}</span> <span class="pill ${esc(r.channel)}">${esc(r.channel)}</span> <span class="muted">${date(r.date)}</span></button><div class="files" id="older-${i}" style="margin-top:14px" hidden>${r.files.map((f) => fileRow(r, f)).join("")}</div></div>`)
        .join("")}</div>`
    : ""
}
</div>
<div id="panel-linux" role="tabpanel" aria-labelledby="tab-linux" data-panel="linux" hidden>
<div class="notice info" style="margin-top:0">${ico("Info")}<p><strong>No Ubuntu build in this release.</strong> An Ubuntu 24.04 package (AppImage and .deb) is planned for a later release. It will appear here with its checksum.</p></div>
</div>
</div></section>`,
});

// ---------------------------------------------------------------- Get the beta (W06)
page("/request/", {
  title: "Get the beta",
  description: "The beta is free and open: download it, install it, and tell us what you find.",
  hero: `<section class="band" style="background:var(--color-surface);border-bottom:1px solid var(--color-border)"><div class="wrap split" style="align-items:start">
<div><h1 style="font-size:clamp(30px,4vw,38px);font-weight:700">Get the beta</h1><p class="muted" style="font-size:18px;margin-top:14px;max-width:44ch">The beta is free and open. Download it, install it, and tell us what you find. No key is needed during the beta.</p>
<p style="margin-top:22px"><a class="btn primary" href="/download/">${ico("Download")} Go to the download</a></p>
<ul class="contact-list"><li>${ico("ShieldCheck")}<span>What the app sends and what it does not: <a href="/privacy/">Privacy and security</a></span></li><li>${ico("FileText")}<span>The rules of the beta: <a href="/terms/">Beta terms</a></span></li></ul></div>
<div class="form-card"><h2 style="font-size:20px;margin:0 0 12px">Three steps</h2><ol class="steps"><li><strong>Download</strong> the installer or the portable zip, and check the checksum shown next to it.</li><li><strong>Install the free <code>p4</code> client</strong> from Perforce if you do not have it; the first start points you to it.</li><li><strong>Tell us</strong> what broke or confused you: in the app, Help, Send feedback builds a text you can paste into <a href="https://github.com/p4inz-code/ropework/issues" rel="noopener">an issue</a>.</li></ol></div></div></section>`,
  body: ``,
});

// ---------------------------------------------------------------- Privacy and security (W07)
page("/privacy/", {
  title: "Privacy and security",
  description: "Your files and server details go only to the Perforce server you choose.",
  body: `<section class="band"><div class="wrap">
<div class="lists">
<div class="card"><h3>What leaves your computer</h3>
<p>What you do in the app goes to the Perforce server you choose, as with any Perforce client: your user name, your password when you sign in, the files you submit or shelve, descriptions and commands. If that server is outside your network, so is this information.</p>
<p>Nothing else is sent anywhere. There is no telemetry, no automatic update check and no licence call.${next ? ` ${esc(next.name)} adds a Check for updates button. When you press it, the app asks this website for the newest version number and sends nothing about you.` : ""}</p>
<p>This website has no forms, cookies, analytics, outside scripts or outside fonts. It keeps one thing in your browser's storage, your choice of light, dark or system theme. GitHub hosts the site, the downloads and the issue tracker, so GitHub sees those requests, and what you write in an issue is public.</p>
<p>If licence checks go live later, they will send the licence id, the app version, a one-way device hash and a seat count, every few days. We will say so here first.</p></div>
<div class="card"><h3>What stays on your computer</h3>
<p>Your server list, workspace list, theme and other settings.</p>
<p>The saved copy of folder lists, the safety copies of your files, a record of actions such as submit and delete, and the command log. Passwords and tickets are never written to them.</p>
<p>The text from Send feedback, until you decide to paste it somewhere. It has no file names, server addresses or passwords.</p>
<p>The full text is the <a href="https://github.com/p4inz-code/ropework/blob/main/PRIVACY.md" rel="noopener">privacy notice</a>.</p></div>
</div>
<div class="prose" style="margin-top:36px"><h2>Security</h2>
<ul>
<li>Passwords are never stored. Each is used once to sign in and then wiped from the app's memory. The server's login ticket is kept in the file the free <code>p4</code> client uses.</li>
<li>3D models and documents open in a separate, sandboxed viewer that cannot reach the app, your files or the network. Security problems we know about in the current download are on the <a href="/known-issues/">known issues</a> page.</li>
<li>Other programs are started only from a fixed list, with a read-only copy of the file and a time limit.</li>
<li>Every download has a SHA-256 checksum on the <a href="/download/">download page</a>. The installers have no Windows code signature yet, so Windows asks before it runs them.</li>
<li>Safety copies of files, kept 14 days, are encrypted with a key held by your operating system.</li>
</ul></div>
</div></section>`,
});

// ---------------------------------------------------------------- Docs (W08, W09)
page("/docs/", {
  title: "Docs",
  description: "How to use Ropework, what to test, and what is still missing.",
  body: `<section class="band"><div class="wrap"><ul class="doc-list">
<li><a href="/guide/">Guide and FAQ<span>Install, a tour, everyday work, what testers should try, and the questions people ask.</span></a></li>
<li><a href="/migrate/">Migrate from P4V<span>Four steps, and what carries over.</span></a></li>
<li><a href="/privacy/">Privacy and security<span>What leaves your computer and what never does.</span></a></li>
<li><a href="/known-issues/">Known issues<span>What is not working yet and when it is planned.</span></a></li>
</ul></div></section>`,
});
const legal = (f) => readFileSync(join(root, "..", f), "utf8").replace(/\r\n/g, "\n").replace(/\]\(https:\/\/p4inz-code\.github\.io\/ropework\//g, "](/");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const GUIDE_SRC = readFileSync(join(root, "..", "guides", "GUIDE.md"), "utf8")
  .replace(/\]\(\.\.\/([A-Z]+\.md)\)/g, "](https://github.com/p4inz-code/ropework/blob/main/$1)")
  .replace(/\]\(([a-z-]+\.md)\)/g, "](https://github.com/p4inz-code/ropework/blob/main/guides/$1)")
  .replace(/\]\(https:\/\/p4inz-code\.github\.io\/ropework\//g, "](/");
function guideParts() {
  const lines = GUIDE_SRC.replace(/^# .*\n/, "").split(/\r?\n/);
  const parts = [];
  let cur = null;
  for (const l of lines) {
    const m = /^## (.*)$/.exec(l);
    if (m) {
      cur = { title: m[1], id: slug(m[1]), lines: [] };
      parts.push(cur);
    } else if (cur) cur.lines.push(l);
  }
  return parts;
}
function faqHtml(lines) {
  const items = [];
  let cur = null;
  for (const l of lines) {
    const m = /^### (.*)$/.exec(l);
    if (m) {
      cur = { q: m[1], a: [] };
      items.push(cur);
    } else if (cur) cur.a.push(l);
  }
  const rendered = items
    .map((i) => {
      const id = "q-" + slug(i.q);
      return `<div class="qa" id="${id}"><h3><button class="qa-q" type="button" aria-expanded="true" aria-controls="${id}-a">${esc(i.q)}</button></h3><div class="qa-a" id="${id}-a" role="region" aria-labelledby="${id}">${md(i.a.join("\n"))}</div></div>`;
    })
    .join("");
  return `<div class="qa-tools"><input class="qa-search" type="text" inputmode="search" autocomplete="off" aria-label="Search the questions" placeholder="Search the questions"></div><div class="qa-list">${rendered}</div><p class="qa-none" hidden>No question matches. <a href="/support/">Ask us</a>.</p>`;
}
const parts = guideParts();
const intro = parts.shift();
page("/guide/", {
  title: "Guide and FAQ",
  description: "Everything from installing Ropework to the questions people ask most. Read it once, or jump to the part you need.",
  body: `<section class="band"><div class="wrap guide">
<nav class="toc" aria-label="On this page"><strong>On this page</strong><ol>${parts.map((p) => `<li><a href="#${p.id}">${esc(p.title)}</a></li>`).join("")}</ol></nav>
<div class="guide-body">${[intro, ...parts].map((p, n) => `<section id="${p.id}"><h2>${esc(p.title)}</h2>${p.title.startsWith("Questions") ? faqHtml(p.lines) : `<div class="prose">${md(p.lines.join("\n"))}</div>`}</section>`).join("")}</div>
</div></section>`,
});
page("/docs/tester-guide/", {
  title: "Guide for testers",
  description: "The tester guide is now part of the main guide.",
  body: `<section class="band"><div class="wrap"><div class="prose"><p>The guide for testers lives inside the main guide now, next to the questions people ask. Go to <a href="/guide/#for-testers">For testers</a>.</p></div></div></section>`,
});

// ---------------------------------------------------------------- Releases (W10)
const kind = { new: "New", fixed: "Fixed", known: "Known issue" };
page("/releases/", {
  title: "Releases",
  description: "Numbered beta releases. Each one lists what is new, what was fixed and what is still known.",
  body: `<section class="band"><div class="wrap rel">${next ? `<article id="next"><h2>${esc(next.version)}</h2><span class="pill edge">being tested</span><p class="soon-line">Not out yet, so there is no download and no date. <a href="/features/#next">See what it adds</a>.</p></article>` : ""}${releases
    .map(
      (r) => `<article id="v${esc(r.version)}"><h2>${esc(r.version)}</h2><span class="pill ${esc(r.channel)}">${esc(r.channel)}</span><time datetime="${esc(r.date)}">${date(r.date)}</time><ul>${r.items.map((i) => `<li><b>${kind[i.kind] ?? i.kind}:</b> ${esc(i.text)}</li>`).join("")}</ul></article>`,
    )
    .join("")}</div></section>`,
});

// ---------------------------------------------------------------- Known issues (W11)
page("/known-issues/", {
  title: "Known issues",
  description: `What does not work yet, and what is planned. Current to version ${status.asOf}.`,
  body: `<section class="band"><div class="wrap"><table class="table"><thead><tr><th scope="col">Issue</th><th scope="col">Status</th><th scope="col">Planned</th></tr></thead><tbody>${[...known.issues, ...status.features.filter((f) => f.state === "planned").map((f) => ({ text: `${f.name}: not in the beta yet. ${f.summary}`, status: "Planned", planned: f.when ?? "Not scheduled" })), ...status.features.filter((f) => f.state === "partial").map((f) => ({ text: `${f.name}: partly built. Still to come: ${f.left}`, status: "Partial", planned: f.when ?? "A later release" }))]
    .map((i) => `<tr><td>${esc(i.text)}</td><td><span class="status-pill">${esc(i.status)}</span></td><td>${esc(i.planned)}</td></tr>`)
    .join("")}</tbody></table></div></section>`,
});

// ---------------------------------------------------------------- Contact (W12)
page("/contact/", {
  title: "Contact",
  description: "Questions, bugs and ideas: the issue tracker is the place, and the app builds the text for you.",
  hero: `<section class="band" style="background:var(--color-surface);border-bottom:1px solid var(--color-border)"><div class="wrap split" style="align-items:start">
<div><h1 style="font-size:clamp(30px,4vw,38px);font-weight:700">Contact</h1><p class="muted" style="font-size:18px;margin-top:14px;max-width:44ch">Questions, bugs and ideas. The issue tracker is where we read and answer them.</p>
<ul class="contact-list"><li>${ico("MessageSquare")}<span>Ask or report: <a href="https://github.com/p4inz-code/ropework/issues" rel="noopener">the issue tracker</a></span></li><li>${ico("Download")}<span>Get the beta: <a href="/download/">Download</a></span></li><li>${ico("FileText")}<span>From the app: <strong>Help, Send feedback</strong> builds a text with the version and what you were doing, with no file names, server addresses or passwords.</span></li></ul></div>
<div class="form-card"><h2 style="font-size:20px;margin:0 0 12px">Before you write</h2><ul class="plain"><li>Read the <a href="/known-issues/">known issues</a>: yours may be listed with a way around it.</li><li>Say which version you run (Help, About) and which Perforce server version you use.</li><li>Do not paste passwords or private file names.</li></ul></div></div></section>`,
  body: ``,
});

// ---------------------------------------------------------------- Beta terms
page("/terms/", {
  title: "Beta terms",
  description: "The rules for using the beta.",
  body: `<section class="band"><div class="wrap"><div class="notice warn" style="margin:0 0 28px">${ico("TriangleAlert")}<p><strong>Draft for the beta.</strong> Reviewed terms will replace these before paid plans open.</p></div><div class="prose">${md(legal("TERMS.md").replace(/^# .*\n/, "").replace(/^This is a draft .*\n/m, ""))}</div></div></section>`,
});


// ---------------------------------------------------------------- Screens
const SHOTS = [
  ["01-artist-grid", "Artist layout", "Files as cards. Each card says in words what state the file is in, and the two buttons an artist needs sit in the toolbar."],
  ["03-full-list", "Full layout", "The folder tree, a file list and a panel for the selected file. One switch moves between Artist and Full."],
  ["12-get-latest", "Get latest", "A preview shows the new and updated files, their size, and any file that will need a resolve, before anything changes."],
  ["05-pending", "Pending", "Your open work, grouped into changes. A change that cannot be submitted says what stands in the way."],
  ["04-streams", "Streams", "Each stream type is explained in a line. Double-click a stream to switch to it."],
  ["06-submitted", "History", "The newest submitted changes first, with a filter. Choose a change to see what it did."],
  ["24-labels", "Labels", "The labels on your server, and the files and versions in the one you choose.", true],
  ["25-jobs", "Jobs", "Bugs and tasks with your studio's own fields, linked to the changes that fix them.", true],
  ["21-timelapse", "Time-lapse", "Who changed each line of a file, and when, with a slider to step through its revisions."],
  ["22-revision-graph", "Revision graph", "Branches and merges drawn as a graph, with a list view and a legend. Every node has its own shape."],
  ["23-3d-view", "3D view", "A read-only workspace. The model fills the window and the statistics sit on the right. Turn it with the left mouse button."],
  ["26-command-log", "Command log", "Every command sent to the server, how it ended and how long it took. Passwords and tickets are never written to it.", true],
  ["17-doctor", "Doctor", "Checks that the app can work on this computer, the saved data you can clear, and a support bundle you can copy."],
  ["09-offline", "Offline", "When the server is out of reach, a calm band says so and the folders you looked at stay readable from the saved copy."],
  ["08-welcome-first-run", "First start", "One page says what Ropework is for. Four short steps follow.", true],
  ["08-workspace-step", "Choose a workspace", "Pick the folder on your computer that the files go to, make a new one, or look around without one.", true],
  ["02-get-started", "Get started", "The list ticks each step when you have really done it, from the first folder to the first submit.", true],
];
page("/screens/", {
  title: "Screens",
  description: "Real screens of Ropework in light and dark.",
  body: `<section class="band"><div class="wrap">
<p class="muted" style="max-width:62ch;font-size:18px">These are pictures of the app itself, in the theme you chose for this site. ${SHOWN}</p>
<div class="sgrid">${SHOTS.map(([id, name, text, fresh]) => `<figure class="sfig">${shot(id, `${name}: ${text}`)}<figcaption><strong>${esc(name)}</strong>${fresh && next ? ` <span class="pill edge">new in ${esc(next.name.toLowerCase())}</span>` : ""}<span class="words">${esc(text)}</span></figcaption></figure>`).join("")}</div>
<p style="margin-top:32px"><a class="btn primary" href="/download/">${ico("Download")} Download the beta</a></p>
</div></section>`,
});

// ---------------------------------------------------------------- Support
page("/support/", {
  title: "Support",
  description: "How to ask for help, what to include, and answers to the questions that come up most.",
  body: `<section class="band"><div class="wrap prose">
<p>Support during the beta is best effort. No reply time is promised. A support email address will be added later; for now the issue tracker is the place to ask.</p>
<h2>Ask or report a problem</h2>
<p><a href="https://github.com/p4inz-code/ropework/issues/new/choose" rel="noopener">Open an issue</a> and pick the template that fits: something broke, something was confusing, or an idea. Please do not post passwords, server addresses or private file names.</p>
<h2>What to include</h2>
<p>The Ropework version (Help, About), the version of your Perforce server, what you did and what you expected. In the app, Help, Send feedback builds a short text with the version and the commands that ran recently. It has no file names, server addresses or passwords, and you can read it before you copy it.</p>
<h2>Questions that come up</h2>
<h3>Windows says it protected my PC.</h3>
<p>The installers are not code-signed yet. Check the checksum on the <a href="/download/">download page</a>, then choose More info and Run anyway.</p>
<h3>Ropework cannot find p4.</h3>
<p>Ropework uses the free p4 command-line client from Perforce and does not bundle it. The first start tells you where it looked and lets you type the path.${next ? ` ${esc(next.name)} connects by itself and does not need p4.` : ""}</p>
<h3>Do I need a licence key?</h3>
<p>No. The beta is free and never blocks anything. A key is only recorded on your computer.</p>
<h3>I reverted something by mistake.</h3>
<p>Ropework saves a copy before a revert, a delete, a resolve or a forced get latest, and keeps it for 14 days. Use File, Safety copies, or the Undo in the notification.</p>
<h3>The server is not reachable.</h3>
<p>A band at the top says so. You can still read the folders you opened before, from the saved copy, and Ropework retries by itself.</p>
<h2>Security problems</h2>
<p>Please do not open a public issue. Use <a href="https://github.com/p4inz-code/ropework/security/advisories/new" rel="noopener">private reporting</a> on GitHub instead. See also <a href="/privacy/">Privacy and security</a>.</p>
<h2>Before you write</h2>
<p>Look at the <a href="/known-issues/">known issues</a>. Yours may already be listed with a way around it.</p>
</div></section>`,
});

// ---------------------------------------------------------------- Third-party notices
page("/notices/", {
  title: "Third-party notices",
  description: "The open-source software and fonts Ropework uses, and their licences.",
  body: `<section class="band"><div class="wrap prose">
<p>Ropework is built on open-source software. The main parts are listed here. From beta 1.0.0, the licence text of every part is in the app, under Help, About.</p>
<table class="table"><thead><tr><th scope="col">Part</th><th scope="col">Used for</th><th scope="col">Licence</th></tr></thead><tbody>
<tr><td>Electron</td><td>The desktop shell</td><td>MIT</td></tr>
<tr><td>React</td><td>The interface</td><td>MIT</td></tr>
<tr><td>Radix UI</td><td>Accessible behaviour of dialogs and menus</td><td>MIT</td></tr>
<tr><td>Lucide</td><td>Verb icons</td><td>ISC</td></tr>
<tr><td>three.js</td><td>The 3D view</td><td>MIT</td></tr>
<tr><td>PDF.js</td><td>The PDF view</td><td>Apache 2.0</td></tr>
<tr><td>fflate</td><td>Reading Office files</td><td>MIT</td></tr>
<tr><td>Atkinson Hyperlegible Next</td><td>Text on this website, and in the app from beta 1.0.0</td><td>SIL Open Font Licence 1.1</td></tr>
<tr><td>Familjen Grotesk</td><td>Headings on this website, and in the app from beta 1.0.0</td><td>SIL Open Font Licence 1.1</td></tr>
<tr><td>Atkinson Hyperlegible Mono</td><td>Code on this website</td><td>SIL Open Font Licence 1.1</td></tr>
<tr><td>Inter and JetBrains Mono</td><td>Inside the Ropework app</td><td>SIL Open Font Licence 1.1</td></tr>
<tr><td>Rust crates (tokio, serde, rusqlite and others)</td><td>The core that talks to Perforce</td><td>MIT or Apache 2.0, checked on every build</td></tr>
</tbody></table>
<p>Perforce and Helix Core are trademarks of Perforce Software. Ropework is an independent product and is not affiliated with Perforce Software. Ropework uses the free p4 command-line client, which you install yourself.</p>
</div></section>`,
});

// ---------------------------------------------------------------- More from P4inz Interactive Labs
const LABS = [{"name": "Kanvaz", "url": "https://p4inz-code.github.io/kanvaz/", "text": "A free, open-source, offline infinite-canvas reference board for VFX and 3D artists"}, {"name": "Kanvaz Mini", "url": "https://p4inz-code.github.io/kanvaz/guide/kanvaz-mini.html", "text": "A small always-on-top reference window, the quick version of Kanvaz"}, {"name": "OutlineDesk", "url": "https://p4inz-code.github.io/outlinedesk/", "text": "An offline production planner for animation, VFX and game studios"}, {"name": "Nexus Desktop", "url": "https://p4inz-code.github.io/nexus-desktop/", "text": "An encrypted desktop vault for Windows that works offline and has no telemetry"}, {"name": "Crossport", "url": "https://github.com/p4inz-code/Crossport", "text": "A free, offline Windows file-transfer utility that shows its plan before anything moves"}, {"name": "MINK", "url": "https://github.com/p4inz-code/mink", "text": "A programming language focused on clarity, performance and safety"}, {"name": "Pursue OS", "url": "https://github.com/p4inz-code/pursue-os", "text": "A privacy-first workspace for OSINT and digital investigations"}, {"name": "3D Ref Skills", "url": "https://github.com/p4inz-code/3d-ref-skills", "text": "An AI skill pack for 3D pre-production reference work, free and MIT licensed"}, {"name": "Reference Engineering", "url": "https://github.com/p4inz-code/reference-engineering", "text": "A reference engineering library from app development to VFX"}, {"name": "repo-map", "url": "https://github.com/p4inz-code/repo-map", "text": "Generates architecture overviews of a code repository as Markdown or JSON"}, {"name": "Project Ascent", "url": "https://github.com/p4inz-code/project-ascent", "text": "An offline 2D precision platformer"}, {"name": "Portfolio", "url": "https://github.com/p4inz-code/portfolio", "text": "The personal portfolio of Atharva Patil"}];
page("/labs/", {
  title: "More from P4inz",
  description: "Other software by P4inz Interactive Labs, with links.",
  body: `<section class="band"><div class="wrap prose">
<p>Ropework is one of several tools made by P4inz Interactive Labs, an independent studio run by Atharva Patil. The others are listed here. A machine-readable version is at <a href="/ecosystem.json">/ecosystem.json</a>.</p>
<ul class="labs">${LABS.map((x) => `<li><a href="${esc(x.url)}" rel="noopener"><strong>${esc(x.name)}</strong></a>${x.text ? `. ${esc(x.text)}` : ""}</li>`).join("")}</ul>
<p>The code and releases of all public projects are on <a href="https://github.com/p4inz-code" rel="noopener">GitHub</a>.</p>
</div></section>`,
});

// ---------------------------------------------------------------- Roadmap (from data/status.json, like every other claim)
page("/roadmap.html", {
  title: "Roadmap",
  description: "What is out, what is being tested, and what comes after it. There are no dates: a release ships when it is ready.",
  body: `<section class="band">${side("Out now", `<p>Version ${esc(status.asOf)}, free to <a href="/download/">download</a>.</p>`, `<ul class="names">${today.map((f) => `<li>${esc(f.name)}${f.state === "partial" ? " (in part)" : ""}</li>`).join("")}</ul><p class="muted after"><a href="/features/">What each one does</a></p>`)}</section>
${next ? `<section class="band tint edge">${side("Being tested", `<p>${esc(next.name)}. Built, not out yet.</p>`, `<ul class="names">${next.items.map((f) => `<li>${esc(f.name)}</li>`).join("")}</ul><p class="muted after"><a href="/features/#next">What each one does</a></p>`)}</section>` : ""}
<section class="band edge">${side("Later", `<p>Planned, not built or not ready yet.</p>`, ledger(coming.map((f) => ({ ...f, extra: f.when ? `<p class="left">${esc(f.when)}</p>` : "" }))))}</section>`,
});

// ---------------------------------------------------------------- 404
page("/404.html", { title: "Page not found", description: "That page is not here.", body: `<section class="band"><div class="wrap"><p><a class="btn primary" href="/">Go to the home page</a></p></div></section>` });


// The page policy allows no inline styles, so every style="..." in the markup becomes a generated class (with !important, as an inline style would win).
const styleClasses = new Map();
const unstyle = (html) =>
  html.replace(/<([a-zA-Z][a-zA-Z0-9]*)((?:\s[^>]*?)?)\sstyle="([^"]*)"([^>]*)>/g, (m, tag, pre, st, post) => {
    const key = st.trim().replace(/;$/, "");
    if (!styleClasses.has(key)) styleClasses.set(key, "st" + (styleClasses.size + 1));
    const cls = styleClasses.get(key);
    const attrs = pre + post;
    return /\sclass="/.test(attrs) ? `<${tag}${attrs.replace(/\sclass="([^"]*)"/, ` class="$1 ${cls}"`)}>` : `<${tag}${attrs} class="${cls}">`;
  });

// ---------------------------------------------------------------- write
for (const p of pages) {
  const html = rebase(unstyle(shell(p))).replace(/rel="noopener"/g, 'rel="noopener noreferrer"');
  const file = p.path.endsWith(".html") ? join(dist, p.path) : join(dist, p.path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
for (const f of ["tokens.css", "site.css", "site.js", "theme.js"]) writeFileSync(join(dist, f), rebase(readFileSync(join(root, "src", f), "utf8")));
writeFileSync(join(dist, "site.css"), readFileSync(join(dist, "site.css"), "utf8") + "\n/* generated from inline styles */\n" + [...styleClasses].map(([k, c]) => `.${c} { ${k.split(";").map((d) => d.trim()).filter(Boolean).join(" !important; ")} !important; }`).join("\n") + "\n");
cpSync(join(root, "src", "fonts"), join(dist, "fonts"), { recursive: true });
cpSync(join(root, "src", "brand"), join(dist, "brand"), { recursive: true });
cpSync(join(root, "src", "screens"), join(dist, "screens"), { recursive: true });
// the signed update description the app's "Check for updates" reads (present only after a signed release)
if (existsSync(join(root, "src", "update"))) cpSync(join(root, "src", "update"), join(dist, "update"), { recursive: true });
const ORIGIN = "https://p4inz-code.github.io/ropework";
const indexed = pages.filter((p) => !p.path.endsWith(".html"));
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((p) => `<url><loc>${ORIGIN}${p.path}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(dist, "llms.txt"), `# Ropework

> Ropework is an independent version control client for studios. It connects to Perforce P4 servers (formerly Helix Core). Artists get a simple layout, experts get a full one, in the same window. It is free during the beta and runs on Windows 11. Ubuntu 24.04 is planned. The source code is private; downloads, guides and release notes are public.

## Use it
- [Download the beta](${ORIGIN}/download/): installer and portable zip with SHA-256 checksums
- [Features](${ORIGIN}/features/)
- [Screens](${ORIGIN}/screens/): real screens in light and dark
- [Migrate from P4V](${ORIGIN}/migrate/)
- [Pricing](${ORIGIN}/pricing/): the beta is free; plans are priced by seat count after it

## Help and trust
- [Support](${ORIGIN}/support/)
- [Known issues](${ORIGIN}/known-issues/)
- [Privacy and security](${ORIGIN}/privacy/): no telemetry; what leaves the computer and what never does
- [Beta terms](${ORIGIN}/terms/)
- [Third-party notices](${ORIGIN}/notices/)

## What changed
- [Releases](${ORIGIN}/releases/)
- [Changelog on GitHub](https://github.com/p4inz-code/ropework/blob/main/CHANGELOG.md)
- [Roadmap](${ORIGIN}/roadmap.html): what is out, what is being tested, what comes later

## Source of truth
- [Repository with releases, guides and issues](https://github.com/p4inz-code/ropework)
- [More from P4inz Interactive Labs](${ORIGIN}/labs/), also as [JSON](${ORIGIN}/ecosystem.json)

Ropework is an independent product and is not affiliated with Perforce Software.
`);
writeFileSync(join(dist, "ecosystem.json"), JSON.stringify({ publisher: "P4inz Interactive Labs", author: "Atharva Patil", github: "https://github.com/p4inz-code", product: { name: "Ropework", url: ORIGIN + "/", downloads: "https://github.com/p4inz-code/ropework/releases" }, projects: LABS }, null, 2) + "\n");
writeFileSync(join(dist, ".nojekyll"), "");
console.log(`built ${pages.length} pages into dist/`);

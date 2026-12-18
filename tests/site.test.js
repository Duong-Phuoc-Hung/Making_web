"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..");
const publicRoot = path.join(projectRoot, "public");
const srcRoot = path.join(projectRoot, "src");
const distRoot = path.join(projectRoot, "dist");

const staticHtmlFiles = [
  "privacy.html",
  "demos/interior.html",
  "demos/store.html",
  "demos/wellness.html",
  "demos/cafe.html",
  "demos/saas.html",
  "demos/restaurant.html",
  "demos/luxury.html",
  "demos/resort.html",
  "demos/studio-dark.html"
];

function readFile(root, fileName) {
  return fs.readFileSync(path.join(root, fileName), "utf8");
}

test("root Vite entry and all static public pages use Vietnamese and have unique titles", () => {
  const titles = [];
  const rootHtml = readFile(projectRoot, "index.html");
  assert.match(rootHtml, /<html lang="vi">/, "root index.html should declare Vietnamese");
  const rootTitle = rootHtml.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(rootTitle, "root index.html should include a title");
  titles.push(rootTitle);

  for (const fileName of staticHtmlFiles) {
    const html = readFile(publicRoot, fileName);
    assert.match(html, /<html lang="vi">/, `${fileName} should declare Vietnamese`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title, `${fileName} should include a title`);
    titles.push(title);
  }
  assert.equal(new Set(titles).size, titles.length, "page titles should be unique");
});

test("React + TypeScript app preserves direct contact, zero forms, and all required sections & prices", () => {
  const appTsx = readFile(srcRoot, "App.tsx");
  const dataTs = readFile(srcRoot, "data/studioData.ts");
  const heroTsx = readFile(srcRoot, "components/Hero.tsx");
  const studioTsx = readFile(srcRoot, "components/LiveConceptStudio.tsx");
  const wizardTsx = readFile(srcRoot, "components/ProjectBriefWizard.tsx");

  const combined = [appTsx, dataTs, heroTsx, studioTsx, wizardTsx].join("\n");

  assert.doesNotMatch(combined, /<form\b|<textarea\b|type="submit"|data-netlify/i, "no data-submission forms allowed");
  assert.doesNotMatch(combined, /dangerouslySetInnerHTML|innerHTML|insertAdjacentHTML|eval\s*\(/, "no unsafe DOM injection");

  for (const id of ["mau-thiet-ke", "dich-vu", "bang-gia", "tro-ly-du-an", "quy-trinh", "cau-hoi", "brief"]) {
    assert.match(combined, new RegExp(`id="${id}"`), `missing section #${id}`);
  }

  for (const price of ["5,9", "9,9", "18,9", "40 triệu"]) {
    assert.ok(combined.includes(price), `missing displayed price ${price}`);
  }

  assert.match(dataTs, /phoneDisplay:\s*"0818 756 569"/);
  assert.match(dataTs, /zaloUrl:\s*"https:\/\/zalo\.me\/0818756569"/);

  for (const demoFile of [
    "interior.html",
    "store.html",
    "wellness.html",
    "cafe.html",
    "saas.html",
    "restaurant.html",
    "luxury.html",
    "resort.html",
    "studio-dark.html"
  ]) {
    assert.ok(dataTs.includes(`/demos/${demoFile}`), `studioData.ts should include /demos/${demoFile}`);
    assert.ok(fs.existsSync(path.join(publicRoot, "demos", demoFile)), `public/demos/${demoFile} must exist`);
  }

  for (const [, imgPath] of dataTs.matchAll(/image:\s*"(\/images\/[^"]+\.jpg)"/g)) {
    const fullImg = path.join(publicRoot, imgPath.slice(1));
    assert.ok(fs.existsSync(fullImg), `missing concept image ${imgPath}`);
    const bytes = fs.readFileSync(fullImg);
    assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], `${imgPath} must be a valid JPEG`);
  }
});

test("self-hosted Vietnamese woff2 fonts exist, load native weights cleanly, and avoid typography regressions in studio.css", () => {
  const studioCss = readFile(srcRoot, "styles/studio.css");
  assert.match(studioCss, /@font-face\s*\{[^}]*font-family:\s*"Plus Jakarta Sans"/s);
  assert.match(studioCss, /@font-face\s*\{[^}]*font-family:\s*"Inter"/s);
  assert.match(studioCss, /@font-face\s*\{[^}]*font-family:\s*"Be Vietnam Pro"[^}]*font-weight:\s*700/s);
  assert.match(studioCss, /@font-face\s*\{[^}]*font-family:\s*"Newsreader"[^}]*font-weight:\s*500/s);
  assert.match(studioCss, /@font-face\s*\{[^}]*font-family:\s*"Newsreader"[^}]*font-weight:\s*700/s);
  assert.match(studioCss, /be-vietnam-pro-700-vietnamese\.woff2/);
  assert.match(studioCss, /be-vietnam-pro-700-latin\.woff2/);
  assert.match(studioCss, /newsreader-500-vietnamese\.woff2/);
  assert.match(studioCss, /newsreader-700-vietnamese\.woff2/);
  assert.match(studioCss, /prefers-reduced-motion:\s*reduce/);

  const fontFaceBlocks = [...studioCss.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);
  assert.ok(fontFaceBlocks.length > 0, "studio.css should declare @font-face rules");
  const seenFontFaces = new Set();
  for (const block of fontFaceBlocks) {
    const family = block.match(/font-family:\s*"([^"]+)"/)?.[1] ?? "";
    const style = block.match(/font-style:\s*([^;]+)/)?.[1]?.trim() ?? "";
    const weight = block.match(/font-weight:\s*([^;]+)/)?.[1]?.trim() ?? "";
    const src = block.match(/src:\s*([^;]+)/)?.[1]?.trim() ?? "";
    const key = `${family}|${style}|${weight}|${src}`;
    assert.ok(!seenFontFaces.has(key), `duplicate @font-face declaration found for ${key}`);
    seenFontFaces.add(key);

    if (family === "Be Vietnam Pro") {
      assert.notEqual(weight, "800", "Be Vietnam Pro must not declare weight 800");
    }
    if (family === "IBM Plex Mono") {
      assert.doesNotMatch(weight, /^(700|800)$/, "IBM Plex Mono must not declare weights 700 or 800");
    }
  }

  const fontUrls = [...studioCss.matchAll(/url\("\/(fonts\/[^"]+\.woff2)"\)/g)];
  assert.ok(fontUrls.length >= 14, "should reference all self-hosted woff2 font files");
  for (const [, fontRel] of fontUrls) {
    const fontPath = path.join(publicRoot, fontRel);
    assert.ok(fs.existsSync(fontPath), `missing self-hosted font ${fontRel}`);
    assert.equal(fs.readFileSync(fontPath).subarray(0, 4).toString("ascii"), "wOF2", `${fontRel} must be valid WOFF2`);
  }

  for (const legacyHex of ["#d94e28", "#f4f1ea", "#0e0e10", "#9e9ea8", "#a4a4b0", "#86efac"]) {
    assert.ok(!studioCss.toLowerCase().includes(legacyHex), `studio.css must not contain legacy/cool-gray/neon hex ${legacyHex}`);
  }
  assert.doesNotMatch(studioCss, /\bGeorgia\b/i, "studio.css must not reference Georgia (breaks Vietnamese diacritics)");

  const cssWithoutFontFaces = studioCss.replace(/@font-face\s*\{[^}]*\}/g, "");
  assert.doesNotMatch(cssWithoutFontFaces, /font-weight:\s*800\b/, "studio.css rules must not use synthetic font-weight: 800 on Be Vietnam Pro");

  for (const [, body] of cssWithoutFontFaces.matchAll(/(?:^|\})([^{}]*\{[^}]*\})/g)) {
    if (
      /font-family:\s*var\(--font-mono\)/.test(body) ||
      /\.(?:nav-num|specialized-idx|process-big-num|rail-idx|faq-num)\b/.test(body)
    ) {
      assert.doesNotMatch(body, /font-weight:\s*(?:700|800)\b/, `IBM Plex Mono rule must not use weight 700/800: ${body}`);
    }
  }
});

test("unified studio theme tokens are enforced across BrandLogo, favicon, index.html, manifest, and privacy page", () => {
  const brandLogoTsx = readFile(srcRoot, "components/BrandLogo.tsx");
  const faviconSvg = readFile(publicRoot, "favicon.svg");
  const rootHtml = readFile(projectRoot, "index.html");
  const manifestRaw = readFile(publicRoot, "site.webmanifest");
  const manifest = JSON.parse(manifestRaw);
  const privacyHtml = readFile(publicRoot, "privacy.html");
  const publicStyles = readFile(publicRoot, "styles.css");

  for (const [label, content] of [
    ["BrandLogo.tsx", brandLogoTsx],
    ["public/favicon.svg", faviconSvg],
    ["index.html", rootHtml],
    ["public/site.webmanifest", manifestRaw],
    ["public/privacy.html", privacyHtml],
    ["public/styles.css", publicStyles]
  ]) {
    for (const driftHex of ["#d94e28", "#f4f1ea", "#0e0e10", "#000000", "#dfc18b"]) {
      assert.ok(!content.toLowerCase().includes(driftHex), `${label} must not contain legacy color ${driftHex}`);
    }
  }

  assert.match(brandLogoTsx, /#fafaf8/i);
  assert.match(brandLogoTsx, /#111211/i);
  assert.match(brandLogoTsx, /#e2a58b/i);
  assert.match(brandLogoTsx, /#8a3b22/i);

  assert.match(faviconSvg, /#111211/i);
  assert.match(faviconSvg, /#fafaf8/i);
  assert.match(faviconSvg, /#e2a58b/i);

  assert.match(rootHtml, /<meta name="theme-color" content="#fafaf8">/i);
  assert.equal(manifest.background_color.toLowerCase(), "#fafaf8");
  assert.equal(manifest.theme_color.toLowerCase(), "#fafaf8");

  assert.match(privacyHtml, /<meta name="theme-color" content="#fafaf8">/i);
  assert.match(privacyHtml, /#111211/i);
  assert.match(privacyHtml, /#fafaf8/i);
  assert.match(privacyHtml, /#e2a58b/i);

  assert.match(publicStyles, /--alabaster:\s*#fafaf8/i);
  assert.match(publicStyles, /--obsidian:\s*#111211/i);
  assert.match(publicStyles, /--accent:\s*#8a3b22/i);
});

test("LiveConceptStudio to ProjectBriefWizard R3 synchronization contract is complete and consistent", () => {
  const dataTs = readFile(srcRoot, "data/studioData.ts");
  const appTsx = readFile(srcRoot, "App.tsx");
  const studioTsx = readFile(srcRoot, "components/LiveConceptStudio.tsx");
  const wizardTsx = readFile(srcRoot, "components/ProjectBriefWizard.tsx");

  assert.match(dataTs, /export interface ConceptPreset\b/);
  assert.match(studioTsx, /\bonApplyConcept\??:/);
  assert.match(studioTsx, /\bConceptPreset\b/);
  assert.match(appTsx, /onApplyConcept=\{handleApplyConcept\}/);
  assert.match(appTsx, /appliedConceptPreset=\{appliedConceptPreset\}/);
  assert.match(wizardTsx, /\bappliedConceptPreset\??:\s*ConceptPreset\s*\|\s*null/);
  assert.match(wizardTsx, /setIndustry\(appliedConceptPreset\.industry\)/);
  assert.match(wizardTsx, /setStyleId\(appliedConceptPreset\.styleId\)/);

  const industriesBlock = dataTs.match(/export const WIZARD_INDUSTRIES = \[([\s\S]*?)\] as const;/)?.[1];
  assert.ok(industriesBlock, "studioData.ts should export WIZARD_INDUSTRIES");
  const wizardIndustries = new Set([...industriesBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));

  const conceptsBlock = dataTs.match(/export const CONCEPTS:\s*readonly ConceptItem\[\]\s*=\s*\[([\s\S]*?)\];/)?.[1];
  assert.ok(conceptsBlock, "studioData.ts should export CONCEPTS");

  const styleIds = new Set([...dataTs.matchAll(/id:\s*"(dark-pro|light-swiss|warm-luxury|bold-contrast|brand-guide)"/g)].map((m) => m[1]));
  const conceptIndustries = [...conceptsBlock.matchAll(/wizardIndustry:\s*"([^"]+)"/g)].map((m) => m[1]);
  const conceptStyles = [...conceptsBlock.matchAll(/styleId:\s*"([^"]+)"/g)].map((m) => m[1]);
  const conceptTiers = [...conceptsBlock.matchAll(/recommendedTierId:\s*"([^"]+)"/g)].map((m) => m[1]);

  assert.equal(conceptIndustries.length, 9, "all 9 CONCEPTS must define wizardIndustry");
  assert.equal(conceptStyles.length, 9, "all 9 CONCEPTS must define styleId");
  assert.equal(conceptTiers.length, 9, "all 9 CONCEPTS must define recommendedTierId");

  for (const ind of conceptIndustries) {
    assert.ok(wizardIndustries.has(ind), `WIZARD_INDUSTRIES must include CONCEPTS wizardIndustry "${ind}"`);
  }
  for (const st of conceptStyles) {
    assert.ok(styleIds.has(st), `WIZARD_STYLES must include CONCEPTS styleId "${st}"`);
  }
  for (const tier of conceptTiers) {
    assert.ok(["landing", "business", "commerce"].includes(tier), `unexpected recommendedTierId "${tier}"`);
  }
});

test("phone copying utility validates input and reports clipboard capability", async () => {
  const { copyPhoneNumber } = await import("../public/contact-utils.mjs?copy-test=1");
  let copiedValue = "";
  let invalidClipboardCalled = false;
  const clipboard = {
    async writeText(value) {
      copiedValue = value;
    }
  };
  const invalidClipboard = {
    async writeText() {
      invalidClipboardCalled = true;
    }
  };

  assert.equal(await copyPhoneNumber("0818756569", clipboard), "copied");
  assert.equal(copiedValue, "0818756569");
  assert.equal(await copyPhoneNumber("+84912345678", clipboard), "copied");
  assert.equal(await copyPhoneNumber("not-a-phone", invalidClipboard), "invalid");
  assert.equal(invalidClipboardCalled, false, "invalid input must never reach the Clipboard API");
  assert.equal(await copyPhoneNumber("0818756569", null), "unavailable");
  assert.equal(await copyPhoneNumber("0818756569", { writeText: async () => { throw new Error("denied"); } }), "failed");
});

test("privacy page describes the current no-form, static-site behavior", () => {
  const privacy = readFile(publicRoot, "privacy.html");
  assert.match(privacy, /trang tĩnh/);
  assert.match(privacy, /Không có biểu mẫu/);
  assert.match(privacy, /Nhật ký máy chủ/);
  assert.doesNotMatch(privacy, /Netlify Forms|form hiện chưa kết nối/i);
});

test("Vercel and Netlify publish dist/, retain security headers, and allow same-origin previews only", () => {
  const netlify = fs.readFileSync(path.join(projectRoot, "netlify.toml"), "utf8");
  const vercel = fs.readFileSync(path.join(projectRoot, "vercel.json"), "utf8");
  assert.match(netlify, /publish\s*=\s*"dist"/);
  assert.match(vercel, /"outputDirectory":\s*"dist"/);

  for (const [name, config] of [["Netlify", netlify], ["Vercel", vercel]]) {
    assert.match(config, /X-Content-Type-Options[^\n]*nosniff/);
    assert.match(config, /X-Frame-Options[^\n]*SAMEORIGIN/);
    assert.match(config, /frame-ancestors 'self'/);
    assert.doesNotMatch(config, /frame-ancestors 'none'/, `${name} must allow same-origin iframe previews`);
    assert.doesNotMatch(config, /frame-ancestors[^;]*https?:\/\//, `${name} must not allow third-party embedding origins`);
  }
});

test("Vite production build output exists in dist/ when built", () => {
  if (!fs.existsSync(distRoot)) return;
  const distIndex = readFile(distRoot, "index.html");
  assert.match(distIndex, /<div id="root"><\/div>/);
  assert.match(distIndex, /\/assets\//);
  assert.ok(fs.existsSync(path.join(distRoot, "demos", "interior.html")));
  assert.ok(fs.existsSync(path.join(distRoot, "privacy.html")));
});

test("remaining helper scripts in public/ pass node --check", () => {
  for (const relativePath of ["site-config.mjs", "contact-utils.mjs"]) {
    const scriptPath = path.join(publicRoot, relativePath);
    const result = spawnSync(process.execPath, ["--check", scriptPath], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr || `${relativePath} should pass node --check`);
  }
});

test("technical SEO, OpenGraph, JSON-LD, sitemap.xml, robots.txt and webmanifest are valid and factual", () => {
  const rootHtml = readFile(projectRoot, "index.html");
  assert.match(rootHtml, /<link rel="canonical" href="https:\/\/mo-web-studio-five\.vercel\.app\/">/);
  assert.match(rootHtml, /<meta property="og:image" content="https:\/\/mo-web-studio-five\.vercel\.app\/images\/[^"]+\.jpg">/);
  assert.match(rootHtml, /<meta name="twitter:card" content="summary_large_image">/);
  assert.match(rootHtml, /<link rel="manifest" href="\/site\.webmanifest">/);
  assert.match(rootHtml, /<noscript>/);

  const ldMatch = rootHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, "index.html should contain JSON-LD structured data");
  const ldJson = JSON.parse(ldMatch[1]);
  assert.equal(ldJson["@context"], "https://schema.org");
  assert.ok(Array.isArray(ldJson["@graph"]) && ldJson["@graph"].length >= 3);
  const types = ldJson["@graph"].map((node) => node["@type"]);
  assert.ok(types.includes("ProfessionalService"));
  assert.ok(types.includes("WebSite"));
  assert.ok(types.includes("FAQPage"));
  assert.doesNotMatch(ldMatch[1], /AggregateRating/i, "must not fabricate fake AggregateRating schema");

  const robots = readFile(publicRoot, "robots.txt");
  assert.match(robots, /Sitemap:\s*https:\/\/mo-web-studio-five\.vercel\.app\/sitemap\.xml/);

  const sitemap = readFile(publicRoot, "sitemap.xml");
  assert.match(sitemap, /<loc>https:\/\/mo-web-studio-five\.vercel\.app\/<\/loc>/);
  assert.match(sitemap, /<loc>https:\/\/mo-web-studio-five\.vercel\.app\/demos\/resort\.html<\/loc>/);

  const manifest = JSON.parse(readFile(publicRoot, "site.webmanifest"));
  assert.equal(manifest.lang, "vi");
  assert.equal(manifest.start_url, "/");

  const llmsTxt = readFile(publicRoot, "llms.txt");
  assert.match(llmsTxt, /^# Mở Web Studio/m);
  assert.match(llmsTxt, /0818 756 569/);

  const appTsx = readFile(srcRoot, "App.tsx");
  const matrixTsx = readFile(srcRoot, "components/ComparisonMatrix.tsx");
  assert.doesNotMatch(appTsx, /<article[^>]+role="listitem"/, "must not override article role with listitem");
  assert.match(
    appTsx,
    /<ul className="specialized-table"[^>]*>[\s\S]*?<li key=\{service.index\} className="specialized-row">/,
    "specialized services must retain native list/list-item semantics"
  );
  assert.match(matrixTsx, /<span role="img" className=\{`cmp-check-pill/, "aria-label on span requires explicit non-generic role");
});

test("named generic divs use ARIA roles that permit accessible names", () => {
  const componentFiles = [
    "App.tsx",
    "components/ComparisonMatrix.tsx",
    "components/Hero.tsx",
    "components/LiveConceptStudio.tsx",
    "components/Navbar.tsx",
    "components/ProjectBriefWizard.tsx"
  ];
  const roleWithName = /\brole\s*=\s*"(?:dialog|group|region|tablist)"/;

  for (const fileName of componentFiles) {
    const source = readFile(srcRoot, fileName);
    for (const [openingTag] of source.matchAll(/<div\b[^>]*>/gs)) {
      if (/\baria-label\s*=/.test(openingTag)) {
        assert.match(
          openingTag,
          roleWithName,
          `${fileName} has aria-label on a generic div without a role that supports naming: ${openingTag}`
        );
      }
    }
  }
});

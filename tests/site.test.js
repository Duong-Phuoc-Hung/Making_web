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

test("self-hosted Vietnamese woff2 fonts exist and are referenced in studio.css", () => {
  const studioCss = readFile(srcRoot, "styles/studio.css");
  assert.match(studioCss, /@font-face\s*\{\s*font-family:\s*"Plus Jakarta Sans"/);
  assert.match(studioCss, /@font-face\s*\{\s*font-family:\s*"Inter"/);
  assert.match(studioCss, /prefers-reduced-motion:\s*reduce/);

  const fontUrls = [...studioCss.matchAll(/url\("\/(fonts\/[^"]+\.woff2)"\)/g)];
  assert.ok(fontUrls.length >= 14, "should reference all 14 self-hosted woff2 font files");
  for (const [, fontRel] of fontUrls) {
    const fontPath = path.join(publicRoot, fontRel);
    assert.ok(fs.existsSync(fontPath), `missing self-hosted font ${fontRel}`);
    assert.equal(fs.readFileSync(fontPath).subarray(0, 4).toString("ascii"), "wOF2", `${fontRel} must be valid WOFF2`);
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

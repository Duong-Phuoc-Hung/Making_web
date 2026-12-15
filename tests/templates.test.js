"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const publicRoot = path.resolve(__dirname, "..", "public");
const templates = [
  { file: "interior.html", title: "FORME Studio", sections: ["projects", "approach", "process"] },
  { file: "store.html", title: "LÁ & HẠT", sections: ["collection", "story", "values"] },
  { file: "wellness.html", title: "An Yên Studio", sections: ["about", "services", "space"] },
  { file: "cafe.html", title: "NÂU ROASTERY", sections: ["menu", "roast", "space"] },
  { file: "saas.html", title: "KHOÁI FLOW", sections: ["features", "workflow", "plans"] },
  { file: "restaurant.html", title: "BẾP MÙA", sections: ["tasting", "kitchen", "experience"] },
  { file: "luxury.html", title: "ATELIER VÕ", sections: ["lookbook", "craft", "atelier"] },
  { file: "resort.html", title: "SÓNG Retreat", sections: ["villas", "experience", "sanctuary"] },
  { file: "studio-dark.html", title: "VECTRA Lab", sections: ["architecture", "specs", "deploy"] }
];

test("each design sample is a full multi-section static website concept without a top warning banner", () => {
  for (const template of templates) {
    const html = fs.readFileSync(path.join(publicRoot, "demos", template.file), "utf8");
    assert.match(html, /<main\b/, `${template.file} should have main content`);
    assert.match(html, /<p class="concept-disclosure">/i, `${template.file} should disclose concept status in the hero`);
    assert.doesNotMatch(html, /class="sample-banner"/, `${template.file} should not render the removed top warning banner`);
    assert.match(html, /concept website/i, `${template.file} should keep transparent concept disclosure in footer`);
    assert.match(html, new RegExp(template.title, "i"), `${template.file} should expose its concept brand`);
    for (const id of template.sections) assert.match(html, new RegExp(`\\bid="${id}"`), `${template.file} should include #${id}`);
    assert.match(html, /href="\.\.\/index\.html#brief"/, `${template.file} should link back to studio contact`);
    assert.match(html, /templates\.css/);
  }
  const sampleCss = fs.readFileSync(path.join(publicRoot, "demos", "templates.css"), "utf8");
  assert.doesNotMatch(sampleCss, /\.sample-banner\s*\{/);
  assert.match(sampleCss, /\.concept-disclosure\s*\{/);
  assert.doesNotMatch(fs.readFileSync(path.join(publicRoot, "demos", "saas.html"), "utf8"), /Phổ biến/);
  assert.match(fs.readFileSync(path.join(publicRoot, "demos", "cafe.html"), "utf8"), /class="menu-board"/);
  assert.match(fs.readFileSync(path.join(publicRoot, "demos", "saas.html"), "utf8"), /class="bento-grid"/);
  assert.match(fs.readFileSync(path.join(publicRoot, "demos", "restaurant.html"), "utf8"), /class="tasting-sheet"/);
});

test("samples contain no transaction, booking, lead form or JavaScript workflow", () => {
  for (const template of templates) {
    const html = fs.readFileSync(path.join(publicRoot, "demos", template.file), "utf8");
    assert.doesNotMatch(html, /<form\b|type="submit"|add to cart|checkout|đặt lịch thật|action="/i);
    assert.doesNotMatch(html, /<script\b/i, `${template.file} should be static and need no workflow script`);
    assert.doesNotMatch(html, /\bonclick\s*=/i);
  }
});

test("photo containers use stable responsive sizing so local images fill their design areas", () => {
  const sampleCss = fs.readFileSync(path.join(publicRoot, "demos", "templates.css"), "utf8");
  const studioCss = fs.readFileSync(path.resolve(publicRoot, "..", "src", "styles", "studio.css"), "utf8");

  assert.match(sampleCss, /figure,blockquote\s*\{\s*margin:0\s*\}/s);
  assert.doesNotMatch(sampleCss, /font-family\s*:\s*Georgia/i, "Georgia breaks Vietnamese stacked diacritics on Windows");
  assert.match(sampleCss, /\.sample-gallery\s*\{[^}]*repeat\(3,minmax\(0,1fr\)\)/s);
  assert.match(sampleCss, /\.gallery-card\s*\{[^}]*\bheight:\s*280px/s);
  assert.match(sampleCss, /\.story-visual\s*\{[^}]*\bheight:\s*330px/s);
  assert.match(sampleCss, /\.sample-hero-media img\s*\{[^}]*\bheight:\s*auto/s);
  assert.match(sampleCss, /\.gallery-card img\s*\{[^}]*\bobject-fit:\s*cover/s);
  assert.match(studioCss, /\.concept-card-media img\s*\{[^}]*\bposition:\s*absolute/s);
  assert.match(studioCss, /\.concept-card-media img\s*\{[^}]*\binset:\s*0/s);
});

test("wellness quote stays within its container at tablet widths", () => {
  const sampleCss = fs.readFileSync(path.join(publicRoot, "demos", "templates.css"), "utf8");

  assert.match(sampleCss, /\.wellness-quote\s*\{[^}]*\bmax-width:\s*100%/s);
  assert.match(sampleCss, /\.wellness-quote\s*\{[^}]*\bmin-width:\s*0/s);
  assert.match(sampleCss, /\.wellness-quote p\s*\{[^}]*\boverflow-wrap:\s*anywhere/s);
});

test("sample pages use real local JPEG photos with accessible descriptions", () => {
  const pages = templates.map((template) => `demos/${template.file}`);
  for (const page of pages) {
    const html = fs.readFileSync(path.join(publicRoot, page), "utf8");
    const imageTags = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
    assert.ok(imageTags.length > 0, `${page} should include real photo content`);
    for (const tag of imageTags) {
      const src = tag.match(/\bsrc="([^"]+)"/)?.[1];
      assert.match(src ?? "", /\.jpe?g$/i, `${page} photos should be locally hosted JPEG files, not illustrations`);
      assert.match(tag, /\balt="[^"]+"/, `${page} photos need meaningful alt text`);
      const photoPath = path.resolve(publicRoot, path.dirname(page), src);
      assert.ok(photoPath.startsWith(`${publicRoot}${path.sep}`), `${page} photo path must stay inside public/`);
      assert.ok(fs.existsSync(photoPath), `${page} has a missing photo ${src}`);
      const bytes = fs.readFileSync(photoPath);
      assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], `${src} must be a JPEG photo file`);
    }
  }

  const credits = fs.readFileSync(path.join(publicRoot, "IMAGE-CREDITS.md"), "utf8");
  assert.match(credits, /Pexels License/);
  assert.match(credits, /stock photos/i);
});

test("sample page content makes synthetic brands and product claims clear", () => {
  const store = fs.readFileSync(path.join(publicRoot, "demos", "store.html"), "utf8");
  const wellness = fs.readFileSync(path.join(publicRoot, "demos", "wellness.html"), "utf8");
  assert.match(store, /giá minh họa/i);
  assert.match(store, /không có chức năng mua hàng/i);
  assert.match(wellness, /không cung cấp dịch vụ/i);
  assert.match(wellness, /giá.*minh họa/i);
});

test("all 9 demo pages include canonical, OpenGraph preview, Twitter card, and skip-link accessibility", () => {
  for (const template of templates) {
    const html = fs.readFileSync(path.join(publicRoot, "demos", template.file), "utf8");
    assert.match(html, new RegExp(`<link rel="canonical" href="https://mo-web-studio-five\\.vercel\\.app/demos/${template.file}">`));
    assert.match(html, /<meta property="og:title" content="[^"]+">/);
    assert.match(html, /<meta property="og:image" content="https:\/\/mo-web-studio-five\.vercel\.app\/images\/[^"]+\.jpg">/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
    assert.match(html, /<a class="skip-link" href="#main">/);
    assert.match(html, /<main id="main">/);
  }
});

"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const publicRoot = path.resolve(__dirname, "..", "public");
const demoRoot = path.join(publicRoot, "demos");

const templates = [
  { slug: "interior", file: "interior.html", title: "FORME Studio", sections: ["projects", "approach", "process"] },
  { slug: "store", file: "store.html", title: "LÁ & HẠT", sections: ["collection", "story", "values"] },
  { slug: "wellness", file: "wellness.html", title: "AN YÊN Studio", sections: ["about", "services", "space"] },
  { slug: "cafe", file: "cafe.html", title: "NÂU ROASTERY", sections: ["menu", "roast", "space"] },
  { slug: "saas", file: "saas.html", title: "KHOÁI FLOW", sections: ["features", "workflow", "plans"] },
  { slug: "restaurant", file: "restaurant.html", title: "BẾP MÙA", sections: ["tasting", "kitchen", "experience"] },
  { slug: "luxury", file: "luxury.html", title: "ATELIER VÕ", sections: ["lookbook", "craft", "atelier"] },
  { slug: "resort", file: "resort.html", title: "SÓNG Retreat", sections: ["villas", "experience", "sanctuary"] },
  { slug: "studio-dark", file: "studio-dark.html", title: "VECTRA Lab", sections: ["architecture", "specs", "deploy"] }
];

test("legacy shared templates.css is retired and each of the 9 demos links its own CSS and deferred JS", () => {
  assert.equal(
    fs.existsSync(path.join(demoRoot, "templates.css")),
    false,
    "public/demos/templates.css must be deleted after decoupling all 9 demos"
  );

  const titles = [];
  for (const template of templates) {
    const htmlPath = path.join(demoRoot, template.file);
    const cssPath = path.join(demoRoot, "css", `${template.slug}.css`);
    const jsPath = path.join(demoRoot, "js", `${template.slug}.js`);

    assert.ok(fs.existsSync(htmlPath), `missing demo HTML ${template.file}`);
    assert.ok(fs.existsSync(cssPath), `missing bespoke stylesheet css/${template.slug}.css`);
    assert.ok(fs.existsSync(jsPath), `missing bespoke script js/${template.slug}.js`);

    const html = fs.readFileSync(htmlPath, "utf8");
    assert.match(html, /<html lang="vi">/, `${template.file} should declare Vietnamese`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title, `${template.file} should include a unique title`);
    titles.push(title);

    assert.doesNotMatch(html, /templates\.css/i, `${template.file} must not reference retired templates.css`);
    assert.match(
      html,
      new RegExp(`<link\\b[^>]*href="\\./css/${template.slug}\\.css"`, "i"),
      `${template.file} must link ./css/${template.slug}.css`
    );

    const scriptMatches = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    assert.ok(scriptMatches.length >= 1, `${template.file} should include its external ./js/${template.slug}.js script`);
    let hasExpectedExternalScript = false;
    for (const [fullTag, attrs, body] of scriptMatches) {
      assert.match(attrs, /\bsrc="[^"]+"/i, `${template.file} must not contain inline <script> without src: ${fullTag}`);
      assert.equal(body.trim(), "", `${template.file} external <script> tag must have an empty body`);
      if (new RegExp(`\\bsrc="\\./js/${template.slug}\\.js"`).test(attrs)) {
        assert.match(attrs, /\bdefer\b/i, `${template.file} script ./js/${template.slug}.js must use defer`);
        hasExpectedExternalScript = true;
      }
    }
    assert.ok(hasExpectedExternalScript, `${template.file} must load ./js/${template.slug}.js with defer`);

    assert.match(html, /<main\b/, `${template.file} should have main content`);
    assert.match(html, /<p class="concept-disclosure">/i, `${template.file} should disclose concept status in the hero`);
    assert.doesNotMatch(html, /class="sample-banner"/, `${template.file} should not render the removed top warning banner`);
    assert.match(html, /concept website/i, `${template.file} should keep transparent concept disclosure in footer`);
    assert.match(html.replace(/&amp;/g, "&"), new RegExp(template.title, "i"), `${template.file} should expose its concept brand`);
    for (const id of template.sections) {
      assert.match(html, new RegExp(`\\bid="${id}"`), `${template.file} should include #${id}`);
    }
    assert.match(html, /href="\.\.\/index\.html#brief"/, `${template.file} should link back to studio contact`);
    assert.match(html, /href="\.\.\/index\.html#mau-thiet-ke"/, `${template.file} should link back to concept gallery`);
  }

  assert.equal(new Set(titles).size, titles.length, "all 9 demo page titles should be unique");
  assert.doesNotMatch(fs.readFileSync(path.join(demoRoot, "saas.html"), "utf8"), /Phổ biến/);
});

test("demos satisfy strict CSP, zero-form, zero-inline-style/handler, and safe DOM script contracts", () => {
  for (const template of templates) {
    const html = fs.readFileSync(path.join(demoRoot, template.file), "utf8");
    assert.doesNotMatch(
      html,
      /<form\b|<textarea\b|type="submit"|add to cart|checkout|đặt lịch thật|action="/i,
      `${template.file} must contain no transaction/booking/lead forms`
    );
    assert.doesNotMatch(html, /\sstyle\s*=/i, `${template.file} must have zero inline style="..." attributes (CSP style-src 'self')`);
    assert.doesNotMatch(html, /\bonclick\s*=/i, `${template.file} must have zero inline onclick handlers`);
    assert.doesNotMatch(html, /\bon[a-z]+\s*=/i, `${template.file} must have zero inline DOM event handlers`);

    const jsPath = path.join(demoRoot, "js", `${template.slug}.js`);
    const js = fs.readFileSync(jsPath, "utf8");
    assert.doesNotMatch(
      js,
      /innerHTML|insertAdjacentHTML|eval\s*\(|setAttribute\s*\(\s*["']style["']/i,
      `js/${template.slug}.js must not use innerHTML, insertAdjacentHTML, eval(), or setAttribute("style", ...)`
    );

    const checkResult = spawnSync(process.execPath, ["--check", jsPath], { encoding: "utf8" });
    assert.equal(
      checkResult.status,
      0,
      checkResult.stderr || `js/${template.slug}.js should pass node --check`
    );
  }
});

test("photo containers use stable responsive sizing so local images fill their design areas", () => {
  const studioCss = fs.readFileSync(path.resolve(publicRoot, "..", "src", "styles", "studio.css"), "utf8");
  assert.match(studioCss, /\.concept-card-media img\s*\{[^}]*\bposition:\s*absolute/s);
  assert.match(studioCss, /\.concept-card-media img\s*\{[^}]*\binset:\s*0/s);

  for (const template of templates) {
    const css = fs.readFileSync(path.join(demoRoot, "css", `${template.slug}.css`), "utf8");
    assert.doesNotMatch(css, /\bGeorgia\b/i, `css/${template.slug}.css must not use Georgia`);
    assert.match(css, /\bobject-fit\s*:\s*cover/i, `css/${template.slug}.css should preserve object-fit: cover for media framing`);
  }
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
  const store = fs.readFileSync(path.join(demoRoot, "store.html"), "utf8");
  const wellness = fs.readFileSync(path.join(demoRoot, "wellness.html"), "utf8");
  assert.match(store, /giá minh họa/i);
  assert.match(store, /không có chức năng mua hàng/i);
  assert.match(wellness, /không cung cấp dịch vụ/i);
  assert.match(wellness, /giá.*minh họa/i);
});

test("all 9 demo pages include canonical, OpenGraph preview, Twitter card, and skip-link accessibility", () => {
  for (const template of templates) {
    const html = fs.readFileSync(path.join(demoRoot, template.file), "utf8");
    assert.match(html, new RegExp(`<link rel="canonical" href="https://mo-web-studio-five\\.vercel\\.app/demos/${template.file}">`));
    assert.match(html, /<meta property="og:title" content="[^"]+">/);
    assert.match(html, /<meta property="og:image" content="https:\/\/mo-web-studio-five\.vercel\.app\/images\/[^"]+\.jpg">/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
    assert.match(html, /<a class="skip-link" href="#main">/);
    assert.match(html, /<main id="main">/);
  }
});

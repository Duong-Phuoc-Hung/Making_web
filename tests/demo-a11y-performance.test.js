"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const publicRoot = path.resolve(__dirname, "..", "public");
const demoRoot = path.join(publicRoot, "demos");
const demoPages = [
  "interior.html",
  "store.html",
  "wellness.html",
  "cafe.html",
  "saas.html",
  "restaurant.html",
  "luxury.html",
  "resort.html",
  "studio-dark.html"
];

function getCssRule(css, selector) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`, "i"));
  assert.ok(match, `Missing CSS rule for ${selector}`);
  return match[1];
}

function getCssColor(css, selector, property) {
  const declarationPattern = new RegExp(`${property}\\s*:\\s*(#[\\da-f]{6})`, "i");
  const localMatch = getCssRule(css, selector).match(declarationPattern);
  if (localMatch) return localMatch[1];
  if (selector !== ":root") {
    const inheritedMatch = getCssRule(css, ":root").match(declarationPattern);
    if (inheritedMatch) return inheritedMatch[1];
  }
  return null;
}

function getCssBackground(css, selector) {
  const match = getCssRule(css, selector).match(/\bbackground\s*:\s*(#[\da-f]{6})/i);
  if (match) return match[1];
  const paper = getCssColor(css, selector, "--paper");
  assert.ok(paper, `Missing paper background color for ${selector}`);
  return paper;
}

function relativeLuminance(hex) {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linearChannels = channels.map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));
  return linearChannels.reduce(
    (total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index],
    0
  );
}

function contrastRatio(first, second) {
  const [lighter, darker] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

test("demo text color tokens meet WCAG AA on paper, card, and dark strip surfaces", () => {
  const css = fs.readFileSync(path.join(demoRoot, "templates.css"), "utf8");
  const rootMuted = getCssColor(css, ":root", "--muted");
  const themes = [
    { selector: ".theme-interior", usesRootMuted: true },
    { selector: ".theme-shop", usesRootMuted: true },
    { selector: ".theme-wellness", usesRootMuted: true },
    { selector: ".theme-luxury", usesRootMuted: false }
  ];

  for (const theme of themes) {
    const paper = getCssBackground(css, theme.selector);
    const card = getCssColor(css, theme.selector, "--white");
    const deep = getCssColor(css, theme.selector, "--deep");
    const accent = getCssColor(css, theme.selector, "--accent");
    const accentOnDark = getCssColor(css, theme.selector, "--accent-on-dark");
    const muted = theme.usesRootMuted ? rootMuted : getCssColor(css, theme.selector, "--muted");

    assert.ok(card, `${theme.selector} must define or inherit the card background token`);
    assert.ok(deep, `${theme.selector} must define the dark strip background token`);
    assert.ok(accent, `${theme.selector} must define its accent token`);
    assert.ok(accentOnDark, `${theme.selector} must define its accessible dark-surface accent token`);
    assert.ok(muted, `${theme.selector} must define or inherit its muted text token`);

    for (const background of [paper, card]) {
      assert.ok(
        contrastRatio(accent, background) >= 4.5,
        `${theme.selector} accent ${accent} has insufficient contrast on ${background}`
      );
      assert.ok(
        contrastRatio(muted, background) >= 4.5,
        `${theme.selector} muted text ${muted} has insufficient contrast on ${background}`
      );
    }
    assert.ok(
      contrastRatio(accentOnDark, deep) >= 4.5,
      `${theme.selector} dark-surface accent ${accentOnDark} has insufficient contrast on ${deep}`
    );
  }

  assert.match(
    css,
    /\.sample-strip\s+\.sample-kicker\s*\{[^}]*color\s*:\s*var\(--accent-on-dark,\s*#f8f7f0\)/s,
    "sample strip kickers must use a separate light accent token on dark backgrounds"
  );
});

test("all demo photos prefer smaller local WebP sources with JPEG fallbacks and reserved dimensions", () => {
  for (const page of demoPages) {
    const html = fs.readFileSync(path.join(demoRoot, page), "utf8");
    const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
    const pictureBlocks = [...html.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/gi)].map((match) => match[1]);

    assert.ok(imageTags.length > 0, `${page} should include photographic content`);
    assert.equal(pictureBlocks.length, imageTags.length, `${page} must wrap every image in exactly one picture element`);

    for (const imageTag of imageTags) {
      const jpegSource = imageTag.match(/\bsrc="([^"]+)"/)?.[1];
      assert.match(jpegSource ?? "", /\.jpe?g$/i, `${page} must preserve a JPEG fallback`);
      assert.match(imageTag, /\balt="[^"]+"/, `${page} photos need meaningful alternative text`);
      assert.match(imageTag, /\bwidth="\d+"/, `${page} photos need intrinsic width to reserve layout space`);
      assert.match(imageTag, /\bheight="\d+"/, `${page} photos need intrinsic height to reserve layout space`);

      const matchingPictures = pictureBlocks.filter((picture) => picture.includes(imageTag));
      assert.equal(matchingPictures.length, 1, `${page} image must be inside exactly one picture element`);
      const sourceTag = matchingPictures[0].match(/<source\b[^>]*>/i)?.[0] ?? "";
      assert.match(sourceTag, /\btype="image\/webp"/, `${page} should prefer WebP when supported`);
      const webpSource = sourceTag.match(/\bsrcset="([^"]+)"/)?.[1];
      assert.match(webpSource ?? "", /\.webp$/i, `${page} WebP candidate should use a local .webp asset`);

      const jpegPath = path.resolve(demoRoot, jpegSource);
      const webpPath = path.resolve(demoRoot, webpSource);
      assert.ok(jpegPath.startsWith(`${publicRoot}${path.sep}`), `${page} JPEG path must stay within public/`);
      assert.ok(webpPath.startsWith(`${publicRoot}${path.sep}`), `${page} WebP path must stay within public/`);
      assert.ok(fs.existsSync(jpegPath), `${page} is missing its JPEG fallback ${jpegSource}`);
      assert.ok(fs.existsSync(webpPath), `${page} is missing its WebP source ${webpSource}`);

      const jpegBytes = fs.readFileSync(jpegPath);
      const webpBytes = fs.readFileSync(webpPath);
      assert.deepEqual([...jpegBytes.subarray(0, 3)], [0xff, 0xd8, 0xff], `${jpegSource} must be a valid JPEG`);
      assert.equal(webpBytes.subarray(0, 4).toString("ascii"), "RIFF", `${webpSource} must be a valid WebP container`);
      assert.equal(webpBytes.subarray(8, 12).toString("ascii"), "WEBP", `${webpSource} must be a valid WebP image`);
      assert.ok(webpBytes.length < jpegBytes.length, `${webpSource} should transfer fewer bytes than its JPEG fallback`);
    }
  }
});

test("demo themes separate typography per subject and self-host all referenced woff2 fonts", () => {
  const css = fs.readFileSync(path.join(demoRoot, "templates.css"), "utf8");
  const fontUrls = [...css.matchAll(/url\("\.\.\/(fonts\/[^"]+\.woff2)"\)/g)];
  assert.ok(fontUrls.length >= 60, `expected self-hosted woff2 fonts in templates.css, got ${fontUrls.length}`);
  for (const [, rel] of fontUrls) {
    const fontPath = path.join(publicRoot, rel);
    assert.ok(fs.existsSync(fontPath), `missing self-hosted font ${rel}`);
    assert.equal(fs.readFileSync(fontPath).subarray(0, 4).toString("ascii"), "wOF2", `${rel} must be valid WOFF2`);
  }

  assert.match(getCssRule(css, ".theme-luxury"), /"Playfair Display"/);
  assert.match(getCssRule(css, ".theme-restaurant"), /"Newsreader"/);
  assert.match(getCssRule(css, ".theme-resort"), /"Cormorant Garamond"/);
  assert.match(getCssRule(css, ".theme-interior"), /"Fraunces"/);
  assert.match(getCssRule(css, ".theme-wellness"), /"Fraunces"/);
  assert.match(getCssRule(css, ".theme-cafe"), /"Bricolage Grotesque"/);
  assert.match(getCssRule(css, ".theme-shop"), /"Fraunces"/);
  assert.match(getCssRule(css, ".theme-saas"), /"Archivo"/);
  assert.match(getCssRule(css, ".theme-prodark"), /"Bricolage Grotesque"/);

  for (const page of demoPages) {
    const html = fs.readFileSync(path.join(demoRoot, page), "utf8");
    const hasRichModule = html.includes("demo-ledger") || html.includes("demo-timeline");
    assert.ok(hasRichModule, `${page} must include rich editorial ledger or timeline depth`);
  }

  assert.match(getCssRule(css, ".theme-luxury"), /--radius:\s*0px/);
  assert.match(getCssRule(css, ".theme-prodark"), /--radius:\s*2px/);
  assert.doesNotMatch(css, /border-radius:\s*999px/i, "demos should avoid uniform plastic 999px pill radii");
});

test("mobile drawer synchronously unlocks body scroll before scrolling to #brief", () => {
  const navbarTsx = fs.readFileSync(path.resolve(__dirname, "..", "src", "components", "Navbar.tsx"), "utf8");
  const studioCss = fs.readFileSync(path.resolve(__dirname, "..", "src", "styles", "studio.css"), "utf8");
  assert.match(navbarTsx, /handleMobileNavClick/);
  assert.match(navbarTsx, /document\.body\.classList\.remove\("menu-open"\)/);
  assert.match(navbarTsx, /requestAnimationFrame/);
  assert.match(studioCss, /\.mobile-drawer\s*\{[^}]*position:\s*fixed/s);
  assert.match(studioCss, /\.app-root\s*\{[^}]*overflow-x:\s*clip/s);
});

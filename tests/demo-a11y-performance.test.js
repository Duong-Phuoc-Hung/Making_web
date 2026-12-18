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

function getRootDeclaration(css, property) {
  const rootBody = getCssRule(css, ":root");
  const escapedProp = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = rootBody.match(new RegExp(`(?:^|;|\\s)${escapedProp}\\s*:\\s*([^;]+)`, "i"));
  return match ? match[1].trim() : null;
}

function getRootHexColor(css, property, fileLabel) {
  const value = getRootDeclaration(css, property);
  assert.ok(value, `${fileLabel} :root must define ${property}`);
  const hexMatch = value.match(/^#[\da-f]{6}$/i);
  assert.ok(hexMatch, `${fileLabel} :root ${property} must be a 6-digit hex color, got "${value}"`);
  return hexMatch[0];
}

function primaryFontFamily(fontStack, fileLabel, property) {
  assert.ok(fontStack, `${fileLabel} :root must define ${property}`);
  return fontStack.split(",")[0].trim().replace(/^["']|["']$/g, "");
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

test("all 9 bespoke demo CSS files meet WCAG AA contrast across paper, surface, and deep tokens", () => {
  for (const page of demoPages) {
    const slug = page.replace(/\.html$/, "");
    const cssFile = `css/${slug}.css`;
    const css = fs.readFileSync(path.join(demoRoot, cssFile), "utf8");

    const paper = getRootHexColor(css, "--paper", cssFile);
    const surface = getRootHexColor(css, "--surface", cssFile);
    const ink = getRootHexColor(css, "--ink", cssFile);
    const muted = getRootHexColor(css, "--muted", cssFile);
    const accent = getRootHexColor(css, "--accent", cssFile);
    const deep = getRootHexColor(css, "--deep", cssFile);
    const accentOnDark = getRootHexColor(css, "--accent-on-dark", cssFile);

    for (const background of [paper, surface]) {
      assert.ok(
        contrastRatio(ink, background) >= 4.5,
        `${cssFile} --ink (${ink}) has insufficient contrast on ${background}`
      );
      assert.ok(
        contrastRatio(muted, background) >= 4.5,
        `${cssFile} --muted (${muted}) has insufficient contrast on ${background}`
      );
      assert.ok(
        contrastRatio(accent, background) >= 4.5,
        `${cssFile} --accent (${accent}) has insufficient contrast on ${background}`
      );
    }

    assert.ok(
      contrastRatio(accentOnDark, deep) >= 4.5,
      `${cssFile} --accent-on-dark (${accentOnDark}) has insufficient contrast on --deep (${deep})`
    );
  }
});

test("all demo photos prefer smaller local WebP sources with JPEG fallbacks and reserved dimensions", () => {
  for (const page of demoPages) {
    const html = fs.readFileSync(path.join(demoRoot, page), "utf8");
    const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
    const pictureBlocks = [...html.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/gi)].map((match) => match[1]);

    assert.ok(imageTags.length > 0, `${page} should include photographic content`);
    assert.equal(pictureBlocks.length, imageTags.length, `${page} must wrap every image in exactly one picture element`);

    for (const pictureContent of pictureBlocks) {
      const imgsInPicture = [...pictureContent.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
      assert.equal(imgsInPicture.length, 1, `${page} each picture element must contain exactly one img`);
      const imageTag = imgsInPicture[0];

      const jpegSource = imageTag.match(/\bsrc="([^"]+)"/)?.[1];
      assert.match(jpegSource ?? "", /\.jpe?g$/i, `${page} must preserve a JPEG fallback`);
      assert.match(imageTag, /\balt="[^"]+"/, `${page} photos need meaningful alternative text`);
      assert.match(imageTag, /\bwidth="\d+"/, `${page} photos need intrinsic width to reserve layout space`);
      assert.match(imageTag, /\bheight="\d+"/, `${page} photos need intrinsic height to reserve layout space`);

      const sourcesInPicture = [...pictureContent.matchAll(/<source\b[^>]*>/gi)].map((match) => match[0]);
      assert.equal(sourcesInPicture.length, 1, `${page} each picture element must contain one WebP source`);
      const sourceTag = sourcesInPicture[0];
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

test("all 9 demo CSS files self-host valid woff2 fonts, enforce unique display/body pairings, avoid Georgia, and support reduced motion", () => {
  const fontPairings = [];

  for (const page of demoPages) {
    const slug = page.replace(/\.html$/, "");
    const cssFile = `css/${slug}.css`;
    const css = fs.readFileSync(path.join(demoRoot, cssFile), "utf8");

    const displayFont = primaryFontFamily(getRootDeclaration(css, "--font-display"), cssFile, "--font-display");
    const bodyFont = primaryFontFamily(getRootDeclaration(css, "--font-body"), cssFile, "--font-body");
    const monoFont = primaryFontFamily(getRootDeclaration(css, "--font-mono"), cssFile, "--font-mono");
    assert.ok(monoFont, `${cssFile} :root must define --font-mono`);
    fontPairings.push(`${displayFont} / ${bodyFont}`);

    const fontUrls = [...css.matchAll(/url\(["']?\.\.\/\.\.\/(fonts\/[^"')]+\.woff2)["']?\)/g)];
    assert.ok(fontUrls.length >= 6, `${cssFile} should self-host its @font-face woff2 assets, got ${fontUrls.length}`);
    for (const [, rel] of fontUrls) {
      const fontPath = path.join(publicRoot, rel);
      assert.ok(fs.existsSync(fontPath), `${cssFile} references missing self-hosted font ${rel}`);
      assert.equal(fs.readFileSync(fontPath).subarray(0, 4).toString("ascii"), "wOF2", `${rel} must be valid WOFF2`);
    }

    assert.doesNotMatch(css, /\bGeorgia\b/i, `${cssFile} must not reference Georgia (breaks Vietnamese diacritics on Windows)`);
    assert.match(css, /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)/i, `${cssFile} must respect prefers-reduced-motion: reduce`);
    assert.doesNotMatch(css, /border-radius:\s*999px/i, `${cssFile} should avoid uniform plastic 999px pill radii`);
  }

  assert.equal(
    new Set(fontPairings).size,
    demoPages.length,
    `each of the 9 demos must have a unique (font-display, font-body) pairing; got: ${fontPairings.join(", ")}`
  );

  const luxuryCss = fs.readFileSync(path.join(demoRoot, "css", "luxury.css"), "utf8");
  const studioDarkCss = fs.readFileSync(path.join(demoRoot, "css", "studio-dark.css"), "utf8");
  assert.match(getCssRule(luxuryCss, ":root"), /--radius:\s*0px/);
  assert.match(getCssRule(studioDarkCss, ":root"), /--radius:\s*2px/);
});

test("wellness quote stays within its container at tablet widths", () => {
  const wellnessCss = fs.readFileSync(path.join(demoRoot, "css", "wellness.css"), "utf8");
  assert.match(wellnessCss, /\.wellness-quote\s*\{[^}]*\bmax-width:\s*100%/s);
  assert.match(wellnessCss, /\.wellness-quote\s*\{[^}]*\bmin-width:\s*0/s);
  assert.match(wellnessCss, /\.wellness-quote p\s*\{[^}]*\boverflow-wrap:\s*anywhere/s);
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

"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..");
const publicRoot = path.join(projectRoot, "public");
const htmlFiles = [
  "index.html",
  "privacy.html",
  "demos/interior.html",
  "demos/store.html",
  "demos/wellness.html",
  "demos/cafe.html",
  "demos/saas.html",
  "demos/restaurant.html"
];

function readPublicFile(fileName) {
  return fs.readFileSync(path.join(publicRoot, fileName), "utf8");
}

test("all public pages use Vietnamese and have unique titles", () => {
  const titles = [];
  for (const fileName of htmlFiles) {
    const html = readPublicFile(fileName);
    assert.match(html, /<html lang="vi">/, `${fileName} should declare Vietnamese`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title, `${fileName} should include a title`);
    titles.push(title);
  }
  assert.equal(new Set(titles).size, titles.length, "page titles should be unique");
});

test("local links, fragments, stylesheets and photos resolve", () => {
  const idsByPage = new Map();
  for (const fileName of htmlFiles) {
    const html = readPublicFile(fileName);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${fileName} should not contain duplicate IDs`);
    idsByPage.set(fileName, new Set(ids));
  }

  for (const fileName of htmlFiles) {
    const html = readPublicFile(fileName);
    for (const [, target] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|tel:|data:|\/\/)/i.test(target)) continue;
      if (target.startsWith("#")) {
        assert.ok(idsByPage.get(fileName).has(target.slice(1)), `${fileName} points to missing fragment ${target}`);
        continue;
      }
      const [localPart, fragment] = target.split("#", 2);
      const localPath = localPart.split("?", 1)[0];
      const targetPath = path.resolve(publicRoot, path.dirname(fileName), localPath);
      assert.ok(targetPath.startsWith(`${publicRoot}${path.sep}`), `${fileName} path escapes public/: ${target}`);
      assert.ok(fs.existsSync(targetPath), `${fileName} points to missing file ${target}`);
      if (fragment && targetPath.endsWith(".html")) {
        const linkedHtml = fs.readFileSync(targetPath, "utf8");
        const escapedFragment = fragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        assert.match(linkedHtml, new RegExp(`\\bid="${escapedFragment}"`), `${fileName} points to missing section ${target}`);
      }
      if (fragment && path.resolve(publicRoot, path.dirname(fileName), localPath) === path.resolve(publicRoot, fileName)) {
        assert.ok(idsByPage.get(fileName).has(fragment), `${fileName} points to missing fragment #${fragment}`);
      }
    }
  }
});

test("main page uses direct contact instead of a data-submission form", () => {
  const html = readPublicFile("index.html");
  assert.doesNotMatch(html, /<form\b|<textarea\b|type="submit"|data-netlify/i);
  assert.match(html, /id="brief"/);
  assert.match(html, /data-studio-contact/);
  assert.match(html, /id="contact-dialog"/);
  assert.match(html, /data-open-contact/);
  assert.match(html, /Liên hệ trực tiếp/);
  assert.match(html, /contact-dialog-close/);

  const config = readPublicFile("site-config.mjs");
  assert.match(config, /phone: "0818 756 569"/, "owner-provided phone should be configured");
  assert.match(config, /zaloUrl: "https:\/\/zalo\.me\/0818756569"/, "owner-provided Zalo link should be configured");
  for (const field of ["email", "facebookUrl", "instagramUrl", "websiteUrl", "address"]) {
    assert.match(config, new RegExp(`${field}: ""`), `${field} must stay unset until owner provides it`);
  }
  const contactUtils = readPublicFile("contact-utils.mjs");
  const contactController = readPublicFile("contact.mjs");
  assert.match(contactUtils, /mailto:/);
  assert.match(contactUtils, /tel:/);
  assert.match(contactUtils, /protocol !== "https:"/);
  assert.match(contactUtils, /noopener noreferrer/);
  assert.doesNotMatch(contactUtils, /innerHTML|insertAdjacentHTML/);
  assert.match(contactController, /showModal\(\)/);
  assert.match(contactController, /contactDialog\.close\(\)/);
});

test("mobile menu retains explicit keyboard and focus handling", () => {
  const html = readPublicFile("index.html");
  const script = readPublicFile("script.js");
  assert.match(html, /aria-controls="mobile-menu-dialog"/);
  assert.match(html, /id="mobile-menu-dialog"/);
  assert.match(html, /class="menu-close"/);
  assert.match(script, /const focusableControls = \[menuCloseButton,/);
  assert.match(script, /event\.key !== "Tab"/);
  assert.match(script, /event\.key === "Escape"/);
  assert.match(script, /background\.inert = shouldOpen/);
  assert.doesNotMatch(script, /leadForm|projectType|data-select-plan/);
});

test("main site retains its service, design, pricing and information sections", () => {
  const html = readPublicFile("index.html");
  for (const id of ["dich-vu", "mau-thiet-ke", "bang-gia", "quy-trinh", "cau-hoi", "brief"]) assert.match(html, new RegExp(`\\bid="${id}"`), `missing section #${id}`);
  for (const price of ["5,9", "9,9", "18,9", "40 triệu"]) assert.ok(html.includes(price), `missing displayed price ${price}`);
  for (const fileName of ["interior.html", "store.html", "wellness.html", "cafe.html", "saas.html", "restaurant.html"]) assert.ok(html.includes(`./demos/${fileName}`), `missing design page ${fileName}`);
});

test("homepage portfolio shows 6 design styles in a horizontal carousel without decorative demo overlays", () => {
  const html = readPublicFile("index.html");
  const styles = readPublicFile("styles.css");
  const script = readPublicFile("script.js");
  assert.doesNotMatch(html, /hero-art|preview-photo|work-design-ui|visual-corner-label|demo-stamp/);
  assert.doesNotMatch(styles, /\.thank-you-page|\.thank-you-card/);
  assert.doesNotMatch(readPublicFile("robots.txt"), /thank-you\.html/);
  assert.match(html, /id="work-carousel"/);
  assert.match(html, /data-work-scroll="prev"/);
  assert.match(html, /data-work-scroll="next"/);
  assert.match(styles, /\.work-carousel\s*\{[^}]*overflow-x:\s*auto/s);
  assert.match(styles, /\.work-carousel\s*\{[^}]*scroll-snap-type:\s*x mandatory/s);
  assert.match(styles, /\.work-carousel\.is-gliding/);
  assert.match(script, /workCarousel\.scrollBy/);
  assert.match(script, /pointermove/);
  assert.match(script, /requestAnimationFrame/);
  for (const imagePath of ["interior-modern.jpg", "food-preserves.jpg", "spa-room.jpg", "cafe-espresso.jpg", "saas-workspace.jpg", "restaurant-wine.jpg"]) {
    assert.ok(html.includes(`./images/${imagePath}`), `the corresponding sample needs its local photo ${imagePath}`);
  }
  for (const demoPath of ["./demos/interior.html", "./demos/store.html", "./demos/wellness.html", "./demos/cafe.html", "./demos/saas.html", "./demos/restaurant.html"]) {
    assert.ok(html.includes(`<a class="work-visual" href="${demoPath}"`), `photo container should link directly to ${demoPath}`);
  }
});

test("homepage uses an editorial masthead and intentionally varied portfolio rail", () => {
  const html = readPublicFile("index.html");
  const styles = readPublicFile("styles.css");

  assert.match(html, /Không làm theo khuôn/);
  assert.match(html, /Mở lối riêng cho thương hiệu/);
  assert.match(html, /class="work-card work-card--portrait"/);
  assert.match(html, /class="work-card work-card--landscape"/);
  assert.match(styles, /\.hero h1\s*\{[^}]*font-family:\s*"Cambria"/s);
  assert.match(styles, /\.work-card--portrait\s+\.work-visual/);
  assert.match(styles, /\.work-card\s*\{[^}]*background:\s*transparent/s);
  assert.match(styles, /\.work-carousel\s*\{[^}]*align-items:\s*flex-start/s);
});

test("pricing cards select, highlight and navigate directly to contact", () => {
  const html = readPublicFile("index.html");
  const script = readPublicFile("script.js");
  const styles = readPublicFile("styles.css");
  const contactController = readPublicFile("contact.mjs");
  const planNames = [...html.matchAll(/data-plan-select="([^"]+)"/g)].map(([, name]) => name);

  assert.deepEqual(planNames, ["Landing page", "Website doanh nghiệp", "Website bán hàng"]);
  for (const planName of planNames) {
    assert.ok(html.includes(`<a class="price-card" href="#brief" data-plan-select="${planName}">`));
  }
  assert.doesNotMatch(html, /class="plan-select"|data-contact-plan=/);
  assert.match(html, /id="plan-selection-status"[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(html, /id="contact-selected-plan"[^>]*data-selected-plan[^>]*hidden/);
  assert.ok(script.includes('card.classList.toggle("is-selected", isSelected)'));
  assert.ok(script.includes('card.setAttribute("aria-current", "true")'));
  assert.ok(script.includes('card.removeAttribute("aria-current")'));
  assert.ok(script.includes("contactOpenButton.dataset.contactPlan = planName;"));
  assert.ok(script.includes('contactPlanSummary.textContent = `Gói bạn đang quan tâm: ${planName}`;'));
  assert.ok(script.includes("contactOpenButton.focus({ preventScroll: true })"));
  assert.ok(contactController.includes(':not([data-plan-select])'));
  assert.match(styles, /\.price-card\.is-selected/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.doesNotMatch(script, /fetch\s*\(|localStorage|sessionStorage|XMLHttpRequest/);
});

test("privacy page describes the current no-form, static-site behavior", () => {
  const privacy = readPublicFile("privacy.html");
  assert.match(privacy, /trang tĩnh/);
  assert.match(privacy, /Không có biểu mẫu/);
  assert.match(privacy, /Nhật ký máy chủ/);
  assert.doesNotMatch(privacy, /Netlify Forms|form hiện chưa kết nối/i);
});

test("Netlify continues to publish only public files with security headers", () => {
  const config = fs.readFileSync(path.join(projectRoot, "netlify.toml"), "utf8");
  assert.match(config, /publish\s*=\s*"public"/);
  assert.match(config, /X-Content-Type-Options\s*=\s*"nosniff"/);
  assert.match(config, /X-Frame-Options\s*=\s*"DENY"/);
  assert.match(config, /Content-Security-Policy\s*=\s*"default-src 'self'/);
});

test("only the small site/contact scripts are present and syntax-valid", () => {
  for (const relativePath of ["script.js", "contact.mjs", "contact-utils.mjs"]) {
    const scriptPath = path.join(publicRoot, relativePath);
    const script = fs.readFileSync(scriptPath, "utf8");
    const result = spawnSync(process.execPath, ["--check", scriptPath], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr || `${relativePath} should pass node --check`);
    assert.doesNotMatch(script, /\beval\s*\(|\bnew\s+Function\s*\(|fetch\s*\(/);
  }
});

test("obsolete business workflow pages and scripts have been removed", () => {
  for (const relativePath of [
    "demos/booking.html", "demos/quote.html", "demos/demo-rules.mjs", "demos/store.mjs",
    "demos/booking.mjs", "demos/quote.mjs", "demos/demo-common.mjs", "thank-you.html"
  ]) assert.equal(fs.existsSync(path.join(publicRoot, relativePath)), false, `${relativePath} should not remain`);
});

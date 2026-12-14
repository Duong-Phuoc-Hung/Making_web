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
  "demos/restaurant.html",
  "demos/luxury.html",
  "demos/resort.html",
  "demos/studio-dark.html"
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
  assert.match(html, /data-copy-phone-status[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(contactController, /Trình duyệt không hỗ trợ sao chép tự động/);
  assert.match(contactUtils, /export async function copyPhoneNumber/);
  assert.match(contactUtils, /role/);
  assert.match(contactController, /showModal\(\)/);
  assert.match(contactController, /contactDialog\.close\(\)/);
});

test("phone copying validates input and reports clipboard capability", async () => {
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

test("homepage leads with its service and labels self-authored concepts before selling packages", () => {
  const html = readPublicFile("index.html");
  assert.ok(html.includes("Thiết kế website để khách hàng hiểu vì sao nên chọn bạn."));
  const workStart = html.indexOf('<section class="work section"');
  const servicesStart = html.indexOf('<section class="services section');
  assert.ok(workStart >= 0 && servicesStart >= 0 && workStart < servicesStart, "portfolio concepts should appear before service packages");
  assert.match(html, /Mẫu concept tự xây dựng/);
  assert.doesNotMatch(html, /Trải nghiệm website thật|Xem website thật/);
  assert.match(html, /Nhắn Zalo/);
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
  assert.match(script, /const reachedScrollBoundary = \(glideVelocity < 0 && workCarousel\.scrollLeft <= 0\)/);
  assert.match(script, /if \(!didScroll \|\| reachedScrollBoundary\) \{\s*stopGlide\(\);\s*return;/);
  for (const imagePath of ["interior-modern.jpg", "food-preserves.jpg", "spa-room.jpg", "cafe-espresso.jpg", "saas-workspace.jpg", "restaurant-wine.jpg"]) {
    assert.ok(html.includes(`./images/${imagePath}`), `the corresponding sample needs its local photo ${imagePath}`);
  }
  for (const demoPath of ["./demos/interior.html", "./demos/store.html", "./demos/wellness.html", "./demos/cafe.html", "./demos/saas.html", "./demos/restaurant.html"]) {
    assert.ok(html.includes(`<a class="work-visual" href="${demoPath}"`), `photo container should link directly to ${demoPath}`);
  }
});

test("homepage uses a service-first message and a varied concept portfolio", () => {
  const html = readPublicFile("index.html");
  const styles = readPublicFile("styles.css");
  const atlas = readPublicFile("design-atlas.mjs");

  assert.match(html, /Thiết kế website để khách hàng hiểu vì sao nên chọn bạn\./);
  assert.doesNotMatch(html, /data-design-atlas|class="design-lab"/);
  assert.match(html, /class="hero-mosaic"/);
  assert.match(html, /href="https:\/\/zalo\.me\/0818756569"[^>]*>Nhắn Zalo/);
  assert.match(html, /class="work-card work-card--portrait"/);
  assert.match(html, /class="work-card work-card--landscape"/);
  for (const concept of ["interior", "store", "wellness", "cafe", "saas", "restaurant"]) {
    assert.match(atlas, new RegExp(`\\n  ${concept}: Object\\.freeze\\(\\{`), `missing allowlisted concept ${concept}`);
  }
  assert.match(styles, /\.hero-mosaic\s*\{/);
  assert.match(styles, /@font-face\s*\{\s*font-family:\s*"Plus Jakarta Sans"/);
  assert.match(styles, /@font-face\s*\{\s*font-family:\s*"Inter"/);
  for (const [, fontRel] of styles.matchAll(/url\("\.\/(fonts\/[^"]+\.woff2)"\)/g)) {
    const fontPath = path.join(publicRoot, fontRel);
    assert.ok(fs.existsSync(fontPath), `missing self-hosted font ${fontRel}`);
    assert.equal(fs.readFileSync(fontPath).subarray(0, 4).toString("ascii"), "wOF2", `${fontRel} must be a valid WOFF2 file`);
  }
  assert.match(styles, /\.concept-note\s*\{/);
  assert.match(styles, /\.scroll-progress\s*\{/);
  assert.match(styles, /\.work-swatches\s*\{/);
  assert.match(styles, /\.principles-grid\s*\{/);
  assert.match(styles, /\.hero-top\s*\{/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(styles, /Cambria|showcase-shell|b8e57a|eaf2df/i, "legacy beige/green/serif overrides must not remain");
  assert.match(html, /id="tieu-chuan"/);
  assert.match(html, /data-scroll-progress/);
  assert.match(html, /data-reveal/);
  assert.match(html, /data-magnetic/);
  assert.doesNotMatch(html, /data-studio-cursor|data-service-lens|hero-mosaic-index|studio-marquee|bento-visual/, "avoid AI-template marquee, toy wireframe boxes, and floating badges");
  assert.doesNotMatch(html, /\bstyle="/i, "strict CSP style-src 'self' requires zero inline style attributes in index.html");
  assert.doesNotMatch(html, /<iframe\b|id="showroom"/, "homepage should stay pure editorial without embedded iframe showroom clutter");
  assert.match(styles, /\.work-card, \.work-card--portrait[^\{]*\{[^}]*background:\s*var\(--white\)/s);
  assert.match(styles, /\.work-carousel\s*\{[^}]*align-items:\s*flex-start/s);
});

test("design atlas updates only to known concepts and exposes its state accessibly", async () => {
  class MockElement extends EventTarget {
    constructor(dataset = {}) {
      super();
      this.dataset = dataset;
      this.attributes = {};
      this.textContent = "";
      this.src = "";
      this.alt = "";
      this.href = "";
      this.elements = new Map();
      this.controls = [];
    }

    querySelector(selector) {
      return this.elements.get(selector) ?? null;
    }

    querySelectorAll(selector) {
      return selector === "button[data-concept-trigger]" ? this.controls : [];
    }

    setAttribute(name, value) {
      this.attributes[name] = String(value);
    }
  }

  const globalNames = ["document", "HTMLElement", "HTMLImageElement", "HTMLAnchorElement", "HTMLButtonElement"];
  const originalGlobals = new Map(globalNames.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  try {
    const root = new MockElement({ theme: "interior" });
    const image = new MockElement();
    const category = new MockElement();
    const name = new MockElement();
    const index = new MockElement();
    const description = new MockElement();
    const link = new MockElement();
    const counter = new MockElement();
    const status = new MockElement();
    const controls = ["interior", "store", "wellness", "cafe", "saas", "restaurant"].map(
      (conceptId) => new MockElement({ conceptTrigger: conceptId })
    );
    root.controls = controls;
    root.elements = new Map([
      ["#design-lab-image", image],
      ["#design-lab-category", category],
      ["#design-lab-name", name],
      ["#design-lab-index", index],
      ["#design-lab-description", description],
      ["#design-lab-link", link],
      ["#design-lab-counter", counter],
      ["#design-lab-status", status]
    ]);

    globalThis.HTMLElement = MockElement;
    globalThis.HTMLImageElement = MockElement;
    globalThis.HTMLAnchorElement = MockElement;
    globalThis.HTMLButtonElement = MockElement;
    globalThis.document = { querySelector: (selector) => selector === "[data-design-atlas]" ? root : null };

    const { DESIGN_CONCEPTS, getDesignConcept } = await import("../public/design-atlas.mjs?runtime-test=1");
    assert.deepEqual(Object.keys(DESIGN_CONCEPTS), ["interior", "store", "wellness", "cafe", "saas", "restaurant"]);
    assert.equal(Object.isFrozen(DESIGN_CONCEPTS), true);
    assert.equal(getDesignConcept("restaurant").href, "./demos/restaurant.html");
    assert.equal(getDesignConcept("../external"), null);
    assert.equal(getDesignConcept(null), null);
    assert.equal(getDesignConcept(42), null);
    assert.equal(root.dataset.theme, "interior");
    assert.equal(root.dataset.ready, "true", "selection controls are exposed only after the module mounts");
    assert.equal(controls[0].attributes["aria-pressed"], "true");

    controls[5].dispatchEvent(new Event("click"));
    assert.equal(root.dataset.theme, "restaurant");
    assert.equal(image.src, "./images/restaurant-wine.jpg");
    assert.equal(image.alt, "Ảnh minh họa concept website nhà hàng BẾP MÙA");
    assert.equal(name.textContent, "BẾP MÙA");
    assert.equal(index.textContent, "06");
    assert.equal(link.href, "./demos/restaurant.html");
    assert.equal(counter.textContent, "06 / 06");
    assert.match(status.textContent, /BẾP MÙA, nhà hàng và ẩm thực/);
    assert.deepEqual(controls.map((control) => control.attributes["aria-pressed"]), ["false", "false", "false", "false", "false", "true"]);

    controls[5].dataset.conceptTrigger = "https://example.invalid";
    controls[5].dispatchEvent(new Event("click"));
    assert.equal(root.dataset.theme, "restaurant", "unknown identifiers must not alter the selected concept");
    assert.equal(link.href, "./demos/restaurant.html", "unknown identifiers must not navigate to external URLs");
  } finally {
    for (const [name, descriptor] of originalGlobals) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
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

test("Vercel and Netlify retain security headers and allow same-origin previews only", () => {
  const netlify = fs.readFileSync(path.join(projectRoot, "netlify.toml"), "utf8");
  const vercel = fs.readFileSync(path.join(projectRoot, "vercel.json"), "utf8");
  assert.match(netlify, /publish\s*=\s*"public"/);
  for (const [name, config] of [["Netlify", netlify], ["Vercel", vercel]]) {
    assert.match(config, /X-Content-Type-Options[^\n]*nosniff/);
    assert.match(config, /X-Frame-Options[^\n]*SAMEORIGIN/);
    assert.match(config, /frame-ancestors 'self'/);
    assert.doesNotMatch(config, /frame-ancestors 'none'/, `${name} must allow the local showroom to embed demos`);
    assert.doesNotMatch(config, /frame-ancestors[^;]*https?:\/\//, `${name} must not allow third-party embedding origins`);
  }
});

test("only the small site/contact scripts are present and syntax-valid", () => {
  for (const relativePath of ["script.js", "design-atlas.mjs", "showroom.mjs", "contact.mjs", "contact-utils.mjs"]) {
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

test("interactive concept filter, budget estimator, process stepper and quick-dock stay form-free and CSP-safe", () => {
  const html = readPublicFile("index.html");
  const styles = readPublicFile("styles.css");
  const script = readPublicFile("script.js");

  assert.match(html, /data-concept-filter="all"/);
  assert.match(html, /data-concept-count/);
  assert.match(html, /id="budget-estimator"/);
  assert.match(html, /data-est-plan="Website doanh nghiệp"/);
  assert.match(html, /data-est-addon="Song ngữ Việt \/ Anh"/);
  assert.match(html, /data-est-total/);
  assert.match(html, /data-process-step="0"/);
  assert.match(html, /data-process-progress/);
  assert.match(html, /data-quick-dock/);
  assert.doesNotMatch(html, /<form\b|type="submit"|\bstyle="/i);
  assert.match(styles, /\[data-spotlight\]::before/);
  assert.match(styles, /\.estimator-panel\s*\{/);
  assert.match(styles, /\.process-deliverables\s*\{/);
  assert.match(styles, /\.quick-dock\s*\{/);
  assert.match(script, /applyConceptFilter/);
  assert.match(script, /renderEstimator/);
  assert.match(script, /setProcessStep/);
  assert.doesNotMatch(script, /innerHTML|insertAdjacentHTML/);
});

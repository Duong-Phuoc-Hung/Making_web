"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectRoot = path.resolve(__dirname, "..");
const publicRoot = path.join(projectRoot, "public");

function readPublicFile(fileName) {
  return fs.readFileSync(path.join(publicRoot, fileName), "utf8");
}

test("recommendations are deterministic, catalog-bound, and reject invalid input", async () => {
  const { recommendConcept } = await import("../public/showroom.mjs?recommendation-test=1");

  assert.equal(recommendConcept("home", "brand").concept.id, "interior");
  assert.equal(recommendConcept("retail", "products").concept.id, "store");
  assert.equal(recommendConcept("wellness", "contact").concept.id, "wellness");
  assert.equal(recommendConcept("food", "brand").concept.id, "cafe");
  assert.equal(recommendConcept("food", "products").concept.id, "restaurant");
  assert.equal(recommendConcept("technology", "solution").concept.id, "saas");
  assert.equal(recommendConcept("other", "contact").concept.id, "wellness");
  assert.equal(recommendConcept("__proto__", "brand"), null);
  assert.equal(recommendConcept("constructor", "brand"), null);
  assert.equal(recommendConcept("home", "__proto__"), null);
  assert.equal(recommendConcept(null, "brand"), null);
  assert.equal(recommendConcept("home", 12), null);
});

test("showroom changes viewport, loads comparison on demand, and hands off a recommendation", async () => {
  class MockElement extends EventTarget {
    constructor({ dataset = {}, value = "", hidden = false, disabled = false, attributes = {} } = {}) {
      super();
      this.dataset = dataset;
      this.value = value;
      this.hidden = hidden;
      this.disabled = disabled;
      this.attributes = { ...attributes };
      this.textContent = "";
      this.title = "";
      this.href = "";
      this.elements = new Map();
      this.groups = new Map();
    }

    querySelector(selector) {
      return this.elements.get(selector) ?? null;
    }

    querySelectorAll(selector) {
      return this.groups.get(selector) ?? [];
    }

    getAttribute(name) {
      return Object.hasOwn(this.attributes, name) ? this.attributes[name] : null;
    }

    setAttribute(name, value) {
      this.attributes[name] = String(value);
      if (name === "hidden") this.hidden = true;
      if (name === "disabled") this.disabled = true;
    }

    removeAttribute(name) {
      delete this.attributes[name];
      if (name === "hidden") this.hidden = false;
      if (name === "disabled") this.disabled = false;
      if (name === "data-contact-context") delete this.dataset.contactContext;
    }
  }

  const timers = new Map();
  const observers = [];
  let nextTimerId = 1;
  class MockIntersectionObserver {
    constructor(callback, options) {
      this.callback = callback;
      this.options = options;
      this.targets = new Set();
      observers.push(this);
    }

    observe(target) {
      this.targets.add(target);
    }

    notify(target, isIntersecting = true) {
      assert.ok(this.targets.has(target), "only observed frames should produce visibility events");
      this.callback([{ target, isIntersecting }], this);
    }
  }

  const globalNames = [
    "document",
    "HTMLElement",
    "HTMLSelectElement",
    "HTMLIFrameElement",
    "HTMLAnchorElement",
    "HTMLButtonElement",
    "IntersectionObserver",
    "setTimeout",
    "clearTimeout"
  ];
  const originalGlobals = new Map(globalNames.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));

  try {
    globalThis.IntersectionObserver = MockIntersectionObserver;
    globalThis.setTimeout = (callback, delay) => {
      const timerId = nextTimerId++;
      timers.set(timerId, { callback, delay });
      return timerId;
    };
    globalThis.clearTimeout = (timerId) => timers.delete(timerId);

    const root = new MockElement({ dataset: { viewport: "desktop" } });
    const primarySelect = new MockElement({ value: "interior" });
    const secondarySelect = new MockElement({ value: "store" });
    const viewportGrid = new MockElement();
    const primaryFrame = new MockElement({ attributes: { src: "./demos/interior.html" } });
    const secondaryFrame = new MockElement();
    const primaryName = new MockElement();
    const secondaryName = new MockElement();
    const primaryOpen = new MockElement();
    const secondaryOpen = new MockElement();
    const primaryCard = new MockElement({ dataset: { conceptId: "interior" } });
    const secondaryCard = new MockElement({ dataset: { conceptId: "store" }, hidden: true });
    const compareControl = new MockElement({ attributes: { "aria-pressed": "false" } });
    const secondaryControl = new MockElement({ hidden: true });
    const status = new MockElement();
    const industrySelect = new MockElement({ value: "home" });
    const goalSelect = new MockElement({ value: "brand" });
    const recommendButton = new MockElement();
    const recommendationPanel = new MockElement({ hidden: true });
    const recommendationText = new MockElement();
    const finderStatus = new MockElement();
    const contactLink = new MockElement();
    const contactSummary = new MockElement({ hidden: true });
    const viewportButtons = ["desktop", "tablet", "mobile"].map((viewport, index) => new MockElement({
      dataset: { showroomViewport: viewport },
      attributes: { "aria-pressed": String(index === 0) }
    }));
    const visibleControls = [new MockElement({ hidden: true }), new MockElement({ hidden: true })];

    root.elements = new Map([
      ["[data-showroom-primary]", primarySelect],
      ["[data-showroom-secondary]", secondarySelect],
      ["[data-showroom-preview-grid]", viewportGrid],
      ['iframe[data-showroom-frame="primary"]', primaryFrame],
      ['iframe[data-showroom-frame="secondary"]', secondaryFrame],
      ['[data-showroom-name="primary"]', primaryName],
      ['[data-showroom-name="secondary"]', secondaryName],
      ['[data-showroom-open="primary"]', primaryOpen],
      ['[data-showroom-open="secondary"]', secondaryOpen],
      ['[data-showroom-card="primary"]', primaryCard],
      ['[data-showroom-card="secondary"]', secondaryCard],
      ["[data-showroom-compare]", compareControl],
      ["#showroom-secondary-control", secondaryControl],
      ["#showroom-status", status],
      ["[data-showroom-industry]", industrySelect],
      ["[data-showroom-goal]", goalSelect],
      ["[data-showroom-recommend]", recommendButton],
      ["[data-showroom-recommendation]", recommendationPanel],
      ["[data-showroom-recommendation-text]", recommendationText],
      ["[data-showroom-finder-status]", finderStatus],
      ["[data-showroom-contact]", contactLink]
    ]);
    root.groups = new Map([
      ["button[data-showroom-viewport]", viewportButtons],
      ["[data-showroom-controls]", visibleControls]
    ]);

    globalThis.HTMLElement = MockElement;
    globalThis.HTMLSelectElement = MockElement;
    globalThis.HTMLIFrameElement = MockElement;
    globalThis.HTMLAnchorElement = MockElement;
    globalThis.HTMLButtonElement = MockElement;
    globalThis.document = {
      baseURI: "https://studio.example/",
      querySelector(selector) {
        if (selector === "[data-showroom]") return root;
        if (selector === "#contact-showroom-summary") return contactSummary;
        return null;
      }
    };

    await import("../public/showroom.mjs?dom-test=1");
    assert.equal(root.dataset.ready, "true");
    assert.equal(primaryFrame.getAttribute("src"), "./demos/interior.html");
    assert.match(status.textContent, /Đang tải preview concept FORME/);
    assert.equal(observers.length, 1);
    assert.equal(observers[0].options.rootMargin, "240px 0px");
    assert.equal(timers.size, 0, "lazy frames must not start a timeout while still offscreen");
    observers[0].notify(primaryFrame);
    assert.deepEqual([...timers.values()].map(({ delay }) => delay), [10000]);
    primaryFrame.dispatchEvent(new Event("load"));
    assert.equal(timers.size, 0, "load should cancel the watchdog");
    assert.match(status.textContent, /Preview concept FORME đã phát tín hiệu tải/);
    assert.match(status.textContent, /Nếu nội dung trống, hãy mở toàn trang/);
    assert.equal(secondaryFrame.getAttribute("src"), null, "comparison must stay unloaded until enabled");
    assert.equal(secondarySelect.disabled, true);
    assert.ok(visibleControls.every((control) => control.hidden === false));

    viewportButtons[2].dispatchEvent(new Event("click"));
    assert.equal(root.dataset.viewport, "mobile");
    assert.equal(viewportGrid.dataset.viewport, "mobile");
    assert.equal(viewportButtons[2].attributes["aria-pressed"], "true");
    assert.match(status.textContent, /Mobile/);

    compareControl.dispatchEvent(new Event("click"));
    assert.equal(compareControl.attributes["aria-pressed"], "true");
    assert.equal(viewportGrid.dataset.comparing, "true");
    assert.equal(secondarySelect.disabled, false);
    assert.equal(secondaryCard.hidden, false);
    assert.equal(secondaryFrame.getAttribute("src"), "./demos/store.html");
    assert.equal(timers.size, 0, "the hidden comparison frame must not start a watchdog");
    observers[0].notify(secondaryFrame);
    const [secondaryTimerId, secondaryTimer] = [...timers.entries()][0];
    assert.equal(secondaryTimer.delay, 10000);
    timers.delete(secondaryTimerId);
    secondaryTimer.callback();
    assert.equal(timers.size, 0);
    assert.match(status.textContent, /chưa phát tín hiệu tải trong thời gian chờ/);
    secondaryFrame.dispatchEvent(new Event("load"));
    assert.match(status.textContent, /Preview concept LÁ & HẠT đã phát tín hiệu tải/);

    secondarySelect.value = "restaurant";
    secondarySelect.dispatchEvent(new Event("change"));
    assert.equal(secondaryFrame.getAttribute("src"), "./demos/restaurant.html");
    assert.equal(secondaryOpen.href, "./demos/restaurant.html");
    assert.equal(timers.size, 1, "changing a visible frame should start a fresh watchdog");
    secondaryFrame.dispatchEvent(new Event("error"));
    assert.equal(timers.size, 0, "error should cancel the watchdog");
    assert.match(status.textContent, /Không xác nhận được trạng thái preview concept BẾP MÙA/);

    primarySelect.value = "restaurant";
    primarySelect.dispatchEvent(new Event("change"));
    assert.equal(primaryFrame.getAttribute("src"), "./demos/restaurant.html");
    assert.equal(timers.size, 2, "reselection while comparing should arm a watchdog for each visible frame");
    primaryFrame.contentDocument = { readyState: "complete", URL: "https://studio.example/demos/interior.html" };
    primaryFrame.dispatchEvent(new Event("load"));
    assert.equal(timers.size, 2, "a late load from the previous concept must not cancel the current watchdog");
    primaryFrame.contentDocument = { readyState: "complete", URL: "https://studio.example/demos/restaurant.html" };
    primaryFrame.dispatchEvent(new Event("load"));
    assert.equal(timers.size, 1, "the matching primary load should cancel only its own watchdog");
    assert.notEqual(secondarySelect.value, primarySelect.value, "comparison must keep two distinct concepts");

    industrySelect.value = "food";
    goalSelect.value = "products";
    recommendButton.dispatchEvent(new Event("click"));
    assert.equal(primarySelect.value, "restaurant");
    assert.equal(recommendationPanel.hidden, false);
    assert.match(recommendationText.textContent, /BẾP MÙA/);
    assert.match(contactLink.dataset.contactContext, /ẩm thực và đồ uống/);
    assert.match(contactLink.dataset.contactContext, /trưng bày sản phẩm hoặc menu/);
    assert.equal(contactSummary.hidden, false);
    assert.match(contactSummary.textContent, /BẾP MÙA/);
    secondaryFrame.dispatchEvent(new Event("load"));

    industrySelect.value = "__proto__";
    recommendButton.dispatchEvent(new Event("click"));
    assert.equal(recommendationPanel.hidden, true);
    assert.equal(contactLink.dataset.contactContext, undefined);
    assert.equal(contactSummary.hidden, true);
    assert.match(finderStatus.textContent, /Chọn ngành nghề và mục tiêu hợp lệ/);
  } finally {
    for (const [name, descriptor] of originalGlobals) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});

test("preview frames stay local, scriptless, and cannot be used for third-party embeds", () => {
  const html = readPublicFile("index.html");
  const vercel = JSON.parse(fs.readFileSync(path.join(projectRoot, "vercel.json"), "utf8"));
  const netlify = fs.readFileSync(path.join(projectRoot, "netlify.toml"), "utf8");
  const frames = [...html.matchAll(/<iframe\b[^>]*>/g)].map((match) => match[0]);

  assert.equal(frames.length, 2, "showroom should provide primary and comparison frames");
  for (const frame of frames) {
    assert.match(frame, /sandbox="allow-same-origin"/, "the same-origin sandbox token preserves the demo's local CSS and image origin");
    assert.doesNotMatch(frame, /sandbox="[^"]*(?:allow-scripts|allow-forms|allow-popups|allow-top-navigation)/, "preview frames must not run code, submit forms, open popups, or escape the parent");
    assert.match(frame, /loading="lazy"/);
    assert.doesNotMatch(frame, /src="https?:/i, "the iframe must not load a third-party origin");
  }
  assert.match(frames[0], /src="\.\/demos\/interior\.html"/);
  assert.doesNotMatch(frames[1], /\bsrc=/, "the comparison frame should load only after the user enables it");
  assert.equal(vercel.headers[0].headers.find((header) => header.key === "X-Frame-Options")?.value, "SAMEORIGIN");
  assert.match(vercel.headers[0].headers.find((header) => header.key === "Content-Security-Policy")?.value ?? "", /frame-ancestors 'self'/);
  assert.match(netlify, /X-Frame-Options\s*=\s*"SAMEORIGIN"/);
  assert.match(netlify, /frame-ancestors 'self'/);

  const contactController = readPublicFile("contact.mjs");
  assert.match(contactController, /contactContext\?\.trim\(\)\.slice\(0, 220\)/);
  assert.match(contactController, /contactDescription\.textContent\s*=\s*contextLines\.join\(" "\)/);
  assert.doesNotMatch(contactController, /innerHTML|insertAdjacentHTML/);
});

test("cinema showroom dock, stepper, keyboard navigation, and gallery cards stay synchronized and reject invalid IDs", async () => {
  class MockClassList {
    constructor() {
      this.values = new Set();
    }
    toggle(name, force) {
      if (force) this.values.add(name);
      else this.values.delete(name);
    }
    contains(name) {
      return this.values.has(name);
    }
  }

  class MockElement extends EventTarget {
    constructor({ dataset = {}, value = "", hidden = false, disabled = false, attributes = {} } = {}) {
      super();
      this.dataset = dataset;
      this.value = value;
      this.hidden = hidden;
      this.disabled = disabled;
      this.attributes = { ...attributes };
      this.textContent = "";
      this.title = "";
      this.href = "";
      this.elements = new Map();
      this.groups = new Map();
      this.classList = new MockClassList();
      this.focused = false;
      this.scrolledIntoView = 0;
    }

    querySelector(selector) {
      return this.elements.get(selector) ?? null;
    }

    querySelectorAll(selector) {
      return this.groups.get(selector) ?? [];
    }

    getAttribute(name) {
      return Object.hasOwn(this.attributes, name) ? this.attributes[name] : null;
    }

    setAttribute(name, value) {
      this.attributes[name] = String(value);
      if (name === "hidden") this.hidden = true;
      if (name === "disabled") this.disabled = true;
    }

    removeAttribute(name) {
      delete this.attributes[name];
      if (name === "hidden") this.hidden = false;
      if (name === "disabled") this.disabled = false;
      if (name === "data-contact-context") delete this.dataset.contactContext;
    }

    focus() {
      this.focused = true;
    }

    scrollIntoView() {
      this.scrolledIntoView += 1;
    }
  }

  const globalNames = [
    "document",
    "HTMLElement",
    "HTMLSelectElement",
    "HTMLIFrameElement",
    "HTMLAnchorElement",
    "HTMLButtonElement"
  ];
  const originalGlobals = new Map(globalNames.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));

  try {
    const concepts = ["interior", "store", "wellness", "cafe", "saas", "restaurant"];
    const root = new MockElement({ dataset: { viewport: "desktop" } });
    const primarySelect = new MockElement({ value: "interior" });
    const secondarySelect = new MockElement({ value: "store" });
    const viewportGrid = new MockElement();
    const primaryFrame = new MockElement({ attributes: { src: "./demos/interior.html" } });
    const secondaryFrame = new MockElement();
    const primaryName = new MockElement();
    const secondaryName = new MockElement();
    const primaryOpen = new MockElement();
    const secondaryOpen = new MockElement();
    const primaryCard = new MockElement({ dataset: { conceptId: "interior" } });
    const secondaryCard = new MockElement({ dataset: { conceptId: "store" }, hidden: true });
    const compareControl = new MockElement({ attributes: { "aria-pressed": "false" } });
    const secondaryControl = new MockElement({ hidden: true });
    const status = new MockElement();
    const industrySelect = new MockElement({ value: "home" });
    const goalSelect = new MockElement({ value: "brand" });
    const recommendButton = new MockElement();
    const recommendationPanel = new MockElement({ hidden: true });
    const recommendationText = new MockElement();
    const finderStatus = new MockElement();
    const contactLink = new MockElement();
    const counter = new MockElement();
    const primaryUrl = new MockElement();
    const secondaryUrl = new MockElement();
    const viewportButtons = ["desktop", "tablet", "mobile"].map((viewport, index) => new MockElement({
      dataset: { showroomViewport: viewport },
      attributes: { "aria-pressed": String(index === 0) }
    }));
    const dockTabs = concepts.map((id, index) => new MockElement({
      dataset: { showroomTab: id },
      attributes: { "aria-selected": String(index === 0) }
    }));
    const prevStep = new MockElement({ dataset: { showroomStep: "prev" } });
    const nextStep = new MockElement({ dataset: { showroomStep: "next" } });
    const visibleControls = [new MockElement({ hidden: true }), new MockElement({ hidden: true })];
    const galleryCards = concepts.map((id) => new MockElement({ dataset: { conceptCard: id } }));
    const galleryButtons = concepts.map((id) => new MockElement({ dataset: { loadConcept: id } }));
    const forgedButton = new MockElement({ dataset: { loadConcept: "https://evil.example" } });

    root.elements = new Map([
      ["[data-showroom-primary]", primarySelect],
      ["[data-showroom-secondary]", secondarySelect],
      ["[data-showroom-preview-grid]", viewportGrid],
      ['iframe[data-showroom-frame="primary"]', primaryFrame],
      ['iframe[data-showroom-frame="secondary"]', secondaryFrame],
      ['[data-showroom-name="primary"]', primaryName],
      ['[data-showroom-name="secondary"]', secondaryName],
      ['[data-showroom-open="primary"]', primaryOpen],
      ['[data-showroom-open="secondary"]', secondaryOpen],
      ['[data-showroom-card="primary"]', primaryCard],
      ['[data-showroom-card="secondary"]', secondaryCard],
      ["[data-showroom-compare]", compareControl],
      ["#showroom-secondary-control", secondaryControl],
      ["#showroom-status", status],
      ["[data-showroom-industry]", industrySelect],
      ["[data-showroom-goal]", goalSelect],
      ["[data-showroom-recommend]", recommendButton],
      ["[data-showroom-recommendation]", recommendationPanel],
      ["[data-showroom-recommendation-text]", recommendationText],
      ["[data-showroom-finder-status]", finderStatus],
      ["[data-showroom-contact]", contactLink],
      ["[data-showroom-counter]", counter],
      ['[data-showroom-url="primary"]', primaryUrl],
      ['[data-showroom-url="secondary"]', secondaryUrl]
    ]);
    root.groups = new Map([
      ["button[data-showroom-viewport]", viewportButtons],
      ["[data-showroom-controls]", visibleControls],
      ["button[data-showroom-tab]", dockTabs],
      ["button[data-showroom-step]", [prevStep, nextStep]]
    ]);

    globalThis.HTMLElement = MockElement;
    globalThis.HTMLSelectElement = MockElement;
    globalThis.HTMLIFrameElement = MockElement;
    globalThis.HTMLAnchorElement = MockElement;
    globalThis.HTMLButtonElement = MockElement;
    globalThis.document = {
      baseURI: "https://studio.example/",
      querySelector(selector) {
        if (selector === "[data-showroom]") return root;
        return null;
      },
      querySelectorAll(selector) {
        if (selector === "button[data-load-concept]") return [...galleryButtons, forgedButton];
        if (selector === "[data-concept-card]") return galleryCards;
        return [];
      }
    };

    await import("../public/showroom.mjs?cinema-test=1");
    assert.equal(root.dataset.activeConcept, "interior");
    assert.equal(counter.textContent, "01 / 06");
    assert.equal(primaryUrl.textContent, "concept / interior");
    assert.equal(primaryCard.dataset.state, "loading");
    assert.equal(galleryCards[0].classList.contains("is-active"), true);

    primaryFrame.dispatchEvent(new Event("load"));
    assert.equal(primaryCard.dataset.state, "loaded");

    // Step backward wraps cleanly from 01 (interior) -> 06 (restaurant).
    prevStep.dispatchEvent(new Event("click"));
    assert.equal(root.dataset.activeConcept, "restaurant");
    assert.equal(counter.textContent, "06 / 06");
    assert.equal(primaryUrl.textContent, "concept / restaurant");
    assert.equal(primaryFrame.getAttribute("src"), "./demos/restaurant.html");
    assert.equal(dockTabs[5].attributes["aria-selected"], "true");
    assert.equal(dockTabs[5].attributes.tabindex, "0");
    assert.equal(dockTabs[0].attributes.tabindex, "-1");
    assert.equal(galleryCards[5].classList.contains("is-active"), true);

    // Keyboard ArrowLeft on tab 06 moves to tab 05 (saas) and focuses it.
    const leftEvent = new Event("keydown", { cancelable: true });
    leftEvent.key = "ArrowLeft";
    dockTabs[5].dispatchEvent(leftEvent);
    assert.equal(root.dataset.activeConcept, "saas");
    assert.equal(counter.textContent, "05 / 06");
    assert.equal(dockTabs[4].focused, true);

    // Clicking "Xem trên sân khấu" on gallery card 04 (cafe) loads it and scrolls to stage.
    galleryButtons[3].dispatchEvent(new Event("click"));
    assert.equal(root.dataset.activeConcept, "cafe");
    assert.equal(primaryFrame.getAttribute("src"), "./demos/cafe.html");
    assert.equal(root.scrolledIntoView, 1);
    assert.equal(galleryCards[3].classList.contains("is-active"), true);

    // Forged concept IDs must be rejected without mutating the stage or iframe src.
    forgedButton.dispatchEvent(new Event("click"));
    assert.equal(root.dataset.activeConcept, "cafe");
    assert.equal(primaryFrame.getAttribute("src"), "./demos/cafe.html");
    assert.equal(root.scrolledIntoView, 1);
  } finally {
    for (const [name, descriptor] of originalGlobals) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  }
});

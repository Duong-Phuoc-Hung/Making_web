"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { pathToFileURL } = require("node:url");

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

test("README quick-start and architecture match the current Vite app", () => {
  const readme = readFile(projectRoot, "README.md");
  const projectPlan = readFile(projectRoot, "PROJECT_PLAN.md");
  const packageJson = JSON.parse(readFile(projectRoot, "package.json"));

  assert.match(readme, /npm ci/);
  assert.match(readme, /npm run dev/);
  assert.match(readme, /npm run typecheck/);
  assert.match(readme, /npm run build/);
  assert.match(readme, /npm run preview/);
  assert.match(readme, /React, TypeScript và Vite/);
  assert.match(readme, /9 concept/);
  assert.doesNotMatch(readme, /```powershell\s+python -m http\.server[\s\S]*?```/, "the outdated Python server command must not appear as a setup command");
  assert.equal(fs.existsSync(path.join(publicRoot, "index.html")), false, "the current Vite entry is at the repository root");
  assert.equal(packageJson.scripts.dev, "vite");
  assert.equal(packageJson.scripts.build, "vite build");
  assert.match(projectPlan, /React, TypeScript và Vite/);
  assert.match(projectPlan, /9 concept/);
  assert.doesNotMatch(projectPlan, /HTML, CSS và JavaScript thuần, static hosting, không thêm dependency/);
});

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
  const navbarTsx = readFile(srcRoot, "components/Navbar.tsx");

  const combined = [appTsx, dataTs, heroTsx, studioTsx, wizardTsx].join("\n");

  assert.doesNotMatch(combined, /<form\b|<textarea\b|type="submit"|data-netlify/i, "no data-submission forms allowed");
  assert.doesNotMatch(combined, /dangerouslySetInnerHTML|innerHTML|insertAdjacentHTML|eval\s*\(/, "no unsafe DOM injection");

  for (const id of ["mau-thiet-ke", "dich-vu", "bang-gia", "tro-ly-du-an", "quy-trinh", "cau-hoi", "brief"]) {
    assert.match(combined, new RegExp(`id="${id}"`), `missing section #${id}`);
  }

  const pageOrder = [
    appTsx.indexOf("<LiveConceptStudio"),
    appTsx.indexOf('<section className="section band-alabaster" id="dich-vu"'),
    appTsx.indexOf('<section className="section band-alabaster" id="quy-trinh"'),
    appTsx.indexOf("<ProjectBriefWizard"),
    appTsx.indexOf('<section className="section band-white" id="cau-hoi"'),
    appTsx.indexOf('<section className="section band-obsidian contact-section" id="brief"')
  ];
  assert.ok(pageOrder.every((position) => position >= 0), "all ordered homepage sections must be present");
  assert.deepEqual(pageOrder, [...pageOrder].sort((left, right) => left - right), "homepage sections must follow the buyer journey");

  const navItems = navbarTsx.match(/const NAV_ITEMS = \[([\s\S]*?)\] as const;/)?.[1];
  assert.ok(navItems, "Navbar.tsx should define NAV_ITEMS");
  const navOrder = ["#mau-thiet-ke", "#dich-vu", "#quy-trinh", "#tro-ly-du-an", "#cau-hoi"]
    .map((href) => navItems.indexOf(`href: "${href}"`));
  assert.ok(navOrder.every((position) => position >= 0), "all buyer-journey links must be present");
  assert.deepEqual(navOrder, [...navOrder].sort((left, right) => left - right), "navigation must follow homepage section order");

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

test("hero cycles all nine concepts with accessible playback controls", () => {
  const heroTsx = readFile(srcRoot, "components/Hero.tsx");
  const imageLoader = readFile(srcRoot, "utils/concept-image-loader.mjs");
  const dataTs = readFile(srcRoot, "data/studioData.ts");
  const concepts = dataTs.match(/export const CONCEPTS:\s*readonly ConceptItem\[\]\s*=\s*\[([\s\S]*?)\];/)?.[1];

  assert.ok(concepts, "studioData.ts should declare the full concept catalog");
  assert.equal([...concepts.matchAll(/\bid:\s*"[^"]+"/g)].length, 9, "the showcase must cycle through all nine site concepts");
  assert.match(heroTsx, /const SHOWCASE_SLIDES\s*=\s*\[\.\.\.CONCEPTS\][\s\S]*?\.map\(/, "showcase slides must derive from the complete concept catalog");
  assert.match(heroTsx, /window\.setTimeout\(/, "showcase should advance automatically when playback is enabled");
  assert.match(heroTsx, /const \[isPaused, setIsPaused\] = useState<boolean>\(true\);/, "showcase must stay paused on initial load until the user opts in");
  assert.match(heroTsx, /className=\{`theater-play-toggle\$\{!isPaused \? " is-active" : ""\}`\}/, "carousel playback must have a visible opt-in toggle control");
  assert.match(heroTsx, /aria-pressed=\{!isPaused\}/, "playback toggle pressed state must reflect active auto-advance");
  assert.match(heroTsx, /<span>Tự chạy<\/span>/, "toggle button must keep a stable visible label matching its accessible name");
  assert.match(heroTsx, /if \(isPaused \|\| !isPageVisible/, "paused carousel must not schedule another automatic slide");
  assert.match(heroTsx, /if \(prefersReducedMotion\) setIsPaused\(true\)/, "reduced-motion preference must pause automatic rotation");
  assert.match(heroTsx, /findNextAvailableIndex\(/, "failed image loads should be skipped or reported rather than silently stopping rotation");
  assert.match(imageLoader, /signal\.addEventListener\("abort"/, "replaced or unmounted image requests must release listeners and stop loading");
  assert.match(imageLoader, /setTimeout\(\(\) => finish\(false, true\), timeoutMs\)/, "stalled image requests must finish before blocking carousel recovery indefinitely");
  assert.match(heroTsx, /onError=\{\(event\) => recoverFromDisplayedImageError/, "a failed visible image should trigger bounded fallback recovery");
  assert.match(heroTsx, /preloadJpegConceptImage\(currentDisplayed, controller\.signal\)/, "visible WebP errors must retry the current concept as JPEG before skipping it");
  assert.match(heroTsx, /currentImageSource\.webpSrcSet &&/, "WebP source should render only when the verified source descriptor supplies WebP");
  assert.match(heroTsx, /srcSet=\{currentImageSource\.jpegSrcSet\}/, "the selected JPEG fallback descriptor must be passed to the actual image element");
  assert.match(heroTsx, /key=\{`\$\{current\.id\}-\$\{currentImageFormat\}`\}/, "switching formats must remount the picture with the verified source");
  const selectionHandler = heroTsx.slice(heroTsx.indexOf("const selectSlide ="), heroTsx.indexOf("const getFocusedRadioIndex ="));
  assert.ok(selectionHandler.indexOf("shouldPreserveRecoveryOnSelect") < selectionHandler.indexOf("activeRequestRef.current?.abort()"), "reselecting the failed current sample must preserve its in-flight recovery");
  const recoveryHandler = heroTsx.slice(heroTsx.indexOf("const recoverFromDisplayedImageError ="), heroTsx.indexOf("const handleShowcaseFocus ="));
  assert.match(heroTsx, /shouldCancelImageRecovery\(controller\.signal\)/, "image recovery cancellation should depend on explicit abort, not tab visibility");
  assert.doesNotMatch(recoveryHandler, /document\.visibilityState/, "backgrounding the page must not be treated as exhaustion of image alternatives");

  assert.match(heroTsx, /const SLIDE_INTERVAL_MS = 6_500;/);
  assert.match(selectionHandler, /restartRotation\(\);/, "manual selection must reset the dwell time, including reselecting the current sample");
  const autoplayEffect = heroTsx.slice(heroTsx.indexOf("if (isPaused || !isPageVisible"), heroTsx.indexOf("const selectSlide ="));
  assert.match(autoplayEffect, /keyboardFocus \|\| selectedSlideIdx !== displayedSlideIdx/, "do not overwrite keyboard navigation or pending manual image requests");
  assert.match(autoplayEffect, /canStartAutoAdvance[\s\S]*?activeRequestRef\.current\?\.abort\(\)/, "autoplay must not replace active image recovery");
  assert.match(autoplayEffect, /SLIDE_INTERVAL_MS[\s\S]*?clearTimeout\(timer\)[\s\S]*?rotationEpoch/);
  assert.match(recoveryHandler, /restartRotation\(\)/, "same-slide recovery must restart rotation");
  assert.match(heroTsx, /onBlurCapture=\{\(\) => setKeyboardFocus\(false\)\}/);
  assert.match(heroTsx, /reconcileSelectionAfterRecovery/, "image recovery must reconcile the displayed, selected, and focused radio state");
  assert.match(heroTsx, /getGridArrowTarget\(index, SHOWCASE_SLIDES\.length, 3, event\.key\)/, "mobile arrow navigation should follow the fixed three-column visual grid");
  assert.match(heroTsx, /aria-orientation=\{isMobileGrid \? "horizontal" : "vertical"\}/, "radio orientation should match the responsive chooser layout");
  assert.match(heroTsx, /role="radiogroup"/, "showcase selections should use a named radio group");
  assert.match(heroTsx, /role="radio"\s+aria-checked=\{active\}/, "showcase options should announce their current selection");
  assert.match(heroTsx, /prefersReducedMotion/, "visual transitions should respect the reduced-motion preference");
  assert.match(heroTsx, /transition=\{\{ duration: prefersReducedMotion \? 0 : 0\.45/, "automatic slide changes should avoid animated transitions for reduced-motion users by default");
  assert.match(heroTsx, /initial=\{prefersReducedMotion \? false : \{ opacity: 0, y: 24 \}\}/, "hero entry motion must be disabled for reduced-motion users");
  assert.match(heroTsx, /findNextAvailableIndex\([\s\S]*?preloadConceptImage\(SHOWCASE_SLIDES\[candidateIndex\], requestController\.signal\)/, "automatic slide changes must wait for a decoded image and skip failures");
  assert.match(heroTsx, /setSelectedSlideIdx\(displayedSlideRef\.current\)/, "a manually selected slide that fails must roll its checked state back to the visible slide");
  assert.match(heroTsx, /aria-live="polite"/, "manual loading and failure states should be announced politely");
  assert.doesNotMatch(heroTsx, /onMouseEnter=\{\(\) => setPaused\(true\)\}/, "hover must not silently disable automatic playback");

  const galleryTsx = readFile(srcRoot, "components/LiveConceptStudio.tsx");
  assert.match(galleryTsx, /useReducedMotion/, "gallery animations should honor the system reduced-motion preference");
  assert.match(galleryTsx, /initial=\{prefersReducedMotion \? false : \{ opacity: 1, y: 18 \}\}/, "scroll-reveal cards must stay visible and honor reduced motion if the observer is skipped");
});

test("FAQ and live estimate transitions disable motion when reduced motion is preferred", () => {
  const app = readFile(srcRoot, "App.tsx");
  const wizard = readFile(srcRoot, "components/ProjectBriefWizard.tsx");
  const faqMotion = app.slice(app.indexOf("<AnimatePresence initial={false}>", app.indexOf('id="cau-hoi"')), app.indexOf("className=\"faq-body-wrap\""));
  const estimateMotion = wizard.slice(wizard.indexOf("<m.strong"), wizard.indexOf("</m.strong>"));

  assert.match(app, /const prefersReducedMotion = useReducedMotion\(\)/, "FAQ motion must use the system preference");
  assert.match(faqMotion, /initial=\{prefersReducedMotion \? false : \{ height: 0, opacity: 0 \}\}/, "reduced-motion FAQ panels must not start hidden");
  assert.match(faqMotion, /exit=\{\{ height: 0, opacity: 0 \}\}/, "FAQ exit must still remove collapsed content");
  assert.match(faqMotion, /duration: prefersReducedMotion \? 0 : 0\.22/, "FAQ transitions should be immediate only under reduced motion");
  assert.match(wizard, /const prefersReducedMotion = useReducedMotion\(\)/, "estimate motion must use the system preference");
  assert.match(estimateMotion, /initial=\{prefersReducedMotion \? false : \{ opacity: 0\.4, y: 4 \}\}/, "reduced-motion estimate changes must not flash at an intermediate state");
  assert.match(estimateMotion, /duration: prefersReducedMotion \? 0 : 0\.2/, "estimate transitions should be immediate only under reduced motion");
});

test("contact uses one work email link instead of a duplicate Zalo address", () => {
  const app = readFile(srcRoot, "App.tsx");
  const contact = app.slice(app.indexOf('id="brief"'), app.indexOf("</main>"));
  assert.match(readFile(srcRoot, "data/studioData.ts"), /email: "[^"\s@]+@[^"\s@]+\.[a-z]+"/);
  assert.match(contact, /href=\{`mailto:\$\{STUDIO_CONTACT\.email\}`\}>\s*\{STUDIO_CONTACT\.email\}/);
  assert.doesNotMatch(contact, /Zalo tư vấn|zalo\.me\//);
  assert.match(contact, /href=\{STUDIO_CONTACT\.zaloUrl\}/);
  assert.match(contact, /href=\{`tel:\$\{STUDIO_CONTACT\.phoneRaw\}`\}/);
});

test("showcase image recovery skips unavailable samples, wraps once, and stops when no alternative loads", async () => {
  const helperUrl = pathToFileURL(path.join(srcRoot, "utils/find-next-available.mjs")).href;
  const { findNextAvailableIndex } = await import(helperUrl);
  const recoveryAttempts = [];
  const recoveredIndex = await findNextAvailableIndex(3, 5, async (index) => {
    recoveryAttempts.push(index);
    return index === 0;
  });
  assert.equal(recoveredIndex, 0, "recovery should wrap around and select the first loadable next slide");
  assert.deepEqual(recoveryAttempts, [4, 0], "unavailable WebP+JPEG candidates should be skipped without repeating them");

  const failedAttempts = [];
  const failedIndex = await findNextAvailableIndex(1, 4, async (index) => {
    failedAttempts.push(index);
    return false;
  });
  assert.equal(failedIndex, null, "all failed alternatives should return a visible stop condition");
  assert.deepEqual(failedAttempts, [2, 3, 0], "every alternative should be attempted at most once");
  await assert.rejects(findNextAvailableIndex(-1, 4, async () => true), RangeError);
  await assert.rejects(findNextAvailableIndex(0, 0, async () => true), RangeError);

  let cancelled = false;
  const cancelledAttempts = [];
  const cancelledResult = await findNextAvailableIndex(0, 4, async (index) => {
    cancelledAttempts.push(index);
    cancelled = true;
    return false;
  }, () => cancelled);
  assert.equal(cancelledResult, null, "a cancelled recovery search should stop");
  assert.deepEqual(cancelledAttempts, [1], "cancellation should prevent starting another image request");
});

test("image loader falls back, times out stalled requests, and cleans up on abort", async () => {
  const loaderUrl = pathToFileURL(path.join(srcRoot, "utils/concept-image-loader.mjs")).href;
  const { getConceptImageSource, loadImageCandidate, preloadConceptImage } = await import(loaderUrl);
  const verifiedJpeg = getConceptImageSource({ id: "sample", image: "/images/sample.jpg" }, "jpeg");
  assert.deepEqual(verifiedJpeg, {
    webpSrcSet: undefined,
    jpegSrc: "/images/sample.jpg",
    jpegSrcSet: undefined,
    sizes: undefined
  }, "a verified JPEG concept must render its JPEG file and must not retain a failing WebP source");
  const verifiedResortJpeg = getConceptImageSource({ id: "resort", image: "/images/resort-villa.jpg" }, "jpeg");
  assert.match(verifiedResortJpeg.jpegSrcSet, /resort-villa-sm\.jpg/);
  assert.equal(verifiedResortJpeg.webpSrcSet, undefined);

  class FakeImage {
    constructor() {
      this.complete = false;
      this.naturalWidth = 0;
      this.src = "";
      this.srcset = "";
      this.sizes = "";
      this.listeners = new Map();
    }

    addEventListener(type, listener) {
      const listeners = this.listeners.get(type) ?? new Set();
      listeners.add(listener);
      this.listeners.set(type, listeners);
    }

    removeEventListener(type, listener) {
      this.listeners.get(type)?.delete(listener);
    }

    removeAttribute(attribute) {
      if (attribute === "src") this.src = "";
      if (attribute === "srcset") this.srcset = "";
      if (attribute === "sizes") this.sizes = "";
    }

    decode() {
      return Promise.resolve();
    }

    emit(type) {
      for (const listener of [...(this.listeners.get(type) ?? [])]) listener(new Event(type));
    }

    listenerCount() {
      return [...this.listeners.values()].reduce((total, listeners) => total + listeners.size, 0);
    }
  }

  const successfulImage = new FakeImage();
  const successPromise = loadImageCandidate(
    { src: "/images/ready.webp" },
    new AbortController().signal,
    100,
    () => successfulImage
  );
  successfulImage.naturalWidth = 80;
  successfulImage.emit("load");
  assert.equal(await successPromise, true, "a loaded and decoded image should be accepted");
  assert.equal(successfulImage.listenerCount(), 0, "successful loads should remove every event listener");

  const stalledImage = new FakeImage();
  const stalledResult = await loadImageCandidate(
    { src: "/images/stalled.webp" },
    new AbortController().signal,
    15,
    () => stalledImage
  );
  assert.equal(stalledResult, false, "a request that never emits load/error must time out");
  assert.equal(stalledImage.src, "", "timed-out requests should release their image source");
  assert.equal(stalledImage.listenerCount(), 0, "timed-out requests should remove every event listener");

  const abortController = new AbortController();
  const abortedImage = new FakeImage();
  const abortedPromise = loadImageCandidate(
    { src: "/images/aborted.webp" },
    abortController.signal,
    5_000,
    () => abortedImage
  );
  abortController.abort();
  assert.equal(await abortedPromise, false, "an aborted image request should settle without waiting for its timeout");
  assert.equal(abortedImage.src, "", "aborted requests should release their image source");
  assert.equal(abortedImage.listenerCount(), 0, "aborted requests should remove every event listener");

  const webpImage = new FakeImage();
  const jpegImage = new FakeImage();
  webpImage.naturalWidth = 300;
  webpImage.decode = () => Promise.reject(new Error("Corrupt WebP"));
  const images = [webpImage, jpegImage];
  const fallbackPromise = preloadConceptImage(
    { id: "sample", image: "/images/sample.jpg" },
    new AbortController().signal,
    100,
    () => images.shift()
  );
  webpImage.emit("load");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(jpegImage.src, "/images/sample.jpg", "a rejected WebP decode should start its JPEG fallback even when naturalWidth is nonzero");
  jpegImage.naturalWidth = 120;
  jpegImage.emit("load");
  assert.equal(await fallbackPromise, "jpeg", "the JPEG fallback format must be reported so the component can actually render it");
});

test("mobile grid arrows stay within visual rows and recovery restores radio selection and focus", async () => {
  const stateUrl = pathToFileURL(path.join(srcRoot, "utils/carousel-state.mjs")).href;
  const { canStartAutoAdvance, getGridArrowTarget, reconcileSelectionAfterRecovery, shouldCancelImageRecovery, shouldPreserveRecoveryOnSelect } = await import(stateUrl);

  assert.equal(getGridArrowTarget(4, 9, 3, "ArrowLeft"), 3);
  assert.equal(getGridArrowTarget(4, 9, 3, "ArrowRight"), 5);
  assert.equal(getGridArrowTarget(4, 9, 3, "ArrowUp"), 1);
  assert.equal(getGridArrowTarget(4, 9, 3, "ArrowDown"), 7);
  assert.equal(getGridArrowTarget(2, 9, 3, "ArrowRight"), null, "right from the last column should not jump to the next row");
  assert.equal(getGridArrowTarget(3, 9, 3, "ArrowLeft"), null, "left from the first column should stay in its row");
  assert.equal(getGridArrowTarget(0, 9, 3, "ArrowUp"), null);
  assert.equal(getGridArrowTarget(6, 9, 3, "ArrowDown"), null);

  const pendingManualChoice = reconcileSelectionAfterRecovery({
    displayedIndex: 0,
    selectedIndex: 4,
    focusedIndex: 4,
    recoveredIndex: null,
    itemCount: 9
  });
  assert.deepEqual(pendingManualChoice, { displayedIndex: 0, selectedIndex: 0, focusedIndex: 0 });

  const successfulRecovery = reconcileSelectionAfterRecovery({
    displayedIndex: 0,
    selectedIndex: 4,
    focusedIndex: 4,
    recoveredIndex: 6,
    itemCount: 9
  });
  assert.deepEqual(successfulRecovery, { displayedIndex: 6, selectedIndex: 6, focusedIndex: 6 });

  const focusOutsideChooser = reconcileSelectionAfterRecovery({
    displayedIndex: 0,
    selectedIndex: 4,
    focusedIndex: null,
    recoveredIndex: null,
    itemCount: 9
  });
  assert.deepEqual(focusOutsideChooser, { displayedIndex: 0, selectedIndex: 0, focusedIndex: null });
  assert.equal(shouldPreserveRecoveryOnSelect(0, 0, "resort", "resort"), true, "clicking the failed visible option should not abort recovery");
  let recoveringSlideId = "resort";
  assert.equal(canStartAutoAdvance(recoveringSlideId), false, "autoplay must defer while the current sample is recovering");
  assert.equal(shouldPreserveRecoveryOnSelect(0, 0, "resort", recoveringSlideId), true, "reselecting the visible item during recovery must keep the request alive");
  recoveringSlideId = null;
  assert.equal(canStartAutoAdvance(recoveringSlideId), true, "autoplay may resume after recovery clears its marker");
  assert.equal(shouldPreserveRecoveryOnSelect(0, 0, "resort", recoveringSlideId), false, "a cleared marker must not strand reselect handling");
  assert.equal(shouldPreserveRecoveryOnSelect(1, 0, "interior", "resort"), false, "choosing a different sample should replace recovery with the new selection");

  const helperUrl = pathToFileURL(path.join(srcRoot, "utils/find-next-available.mjs")).href;
  const { findNextAvailableIndex } = await import(helperUrl);
  const recoveryController = new AbortController();
  let isPageVisible = true;
  let resolveImage;
  const hiddenRecovery = findNextAvailableIndex(
    0,
    2,
    () => new Promise((resolve) => { resolveImage = resolve; }),
    () => recoveryController.signal.aborted
  );
  isPageVisible = false;
  assert.equal(shouldCancelImageRecovery(recoveryController.signal), false, "a hidden page should not cancel an in-flight recovery");
  resolveImage(true);
  assert.equal(await hiddenRecovery, 1, "a visibility change should not cancel a recovery still waiting for an image");
  assert.equal(isPageVisible, false, "the recovery test should complete while the page is hidden");
  recoveryController.abort();
  assert.equal(shouldCancelImageRecovery(recoveryController.signal), true, "explicit cancellation should still stop image recovery");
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

test("skip links can move focus to the main content landmark", () => {
  const app = readFile(srcRoot, "App.tsx");
  const privacy = readFile(publicRoot, "privacy.html");
  assert.match(app, /<a className="skip-link" href="#main">/);
  assert.match(app, /<main id="main" tabIndex=\{-1\}>/);
  assert.match(privacy, /<a class="skip-link" href="#main">/);
  assert.match(privacy, /<main id="main" class="section" tabindex="-1">/);
});

test("privacy page describes the current no-form, static-site behavior", () => {
  const privacy = readFile(publicRoot, "privacy.html");
  assert.match(privacy, /trang tĩnh/);
  assert.match(privacy, /Không có biểu mẫu/);
  assert.match(privacy, /Nhật ký máy chủ/);
  assert.doesNotMatch(privacy, /Netlify Forms|form hiện chưa kết nối|trước khi công bố chính thức|Khi kênh liên hệ cá nhân được cấu hình|không thay thế rà soát pháp lý/i);
});

test("privacy page provides Twitter/X metadata matching its Open Graph preview", () => {
  const privacy = readFile(publicRoot, "privacy.html");
  const ogTitle = privacy.match(/<meta property="og:title" content="([^"]+)">/)?.[1];
  const ogDescription = privacy.match(/<meta property="og:description" content="([^"]+)">/)?.[1];
  const ogImage = privacy.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  const twitterTitle = privacy.match(/<meta name="twitter:title" content="([^"]+)">/)?.[1];
  const twitterDescription = privacy.match(/<meta name="twitter:description" content="([^"]+)">/)?.[1];
  const twitterImage = privacy.match(/<meta name="twitter:image" content="([^"]+)">/)?.[1];

  assert.match(privacy, /<meta name="twitter:card" content="summary_large_image">/);
  assert.ok(ogTitle && ogDescription && ogImage, "privacy page should retain its Open Graph title, description, and image");
  assert.match(ogImage, /\/images\/privacy-og\.jpg$/, "privacy page must use its dedicated OG card image rather than a concept photo");
  assert.doesNotMatch(privacy, /resort-villa\.jpg/, "privacy page must not reuse the resort concept image for social previews");
  assert.match(privacy, /property="og:image:width" content="1200"/);
  assert.match(privacy, /property="og:image:height" content="630"/);
  const privacyOgPath = path.join(publicRoot, "images", "privacy-og.jpg");
  assert.ok(fs.existsSync(privacyOgPath), "public/images/privacy-og.jpg must exist");
  assert.deepEqual([...fs.readFileSync(privacyOgPath).subarray(0, 3)], [0xff, 0xd8, 0xff], "privacy-og.jpg must be a valid JPEG");
  assert.equal(twitterTitle, ogTitle);
  assert.equal(twitterDescription, ogDescription);
  assert.equal(twitterImage, ogImage);
});

test("narrow desktop navigation switches to the mobile drawer before wrapping", () => {
  const navbar = readFile(srcRoot, "components/Navbar.tsx");
  const studioCss = readFile(srcRoot, "styles/studio.css");
  assert.match(navbar, /matchMedia\("\(min-width: 1081px\)"\)/, "desktop drawer cleanup must match the CSS breakpoint");
  assert.match(studioCss, /@media \(max-width: 1080px\) \{[\s\S]*?\.nav-desktop,[\s\S]*?\.menu-toggle \{\s*display: inline-flex;/, "narrow desktop should use the single-row mobile menu before nav items wrap");
});

test("mobile modal focus trap covers the full background and exposes an in-dialog close button", () => {
  const navbar = readFile(srcRoot, "components/Navbar.tsx");
  const studioCss = readFile(srcRoot, "styles/studio.css");

  assert.match(navbar, /const focusables = Array\.from\(\s*drawerRef\.current\.querySelectorAll/);
  assert.match(navbar, /const focusIsOutsideDrawer = !drawerRef\.current\.contains\(document\.activeElement\)/);
  assert.match(navbar, /if \(focusIsOutsideDrawer \|\| \(event\.shiftKey && document\.activeElement === first\)\)/);
  assert.match(navbar, /useLayoutEffect\(\(\) => \{/);
  assert.match(navbar, /setMobileNavigationBackgroundInert\(\s*\[\s*headerInnerRef\.current,[\s\S]*?querySelector<HTMLElement>\("\.skip-link"\)[\s\S]*?getElementById\("main"\)[\s\S]*?querySelector<HTMLElement>\("\.site-footer"\)[\s\S]*?\],\s*isInert\s*\)/);
  assert.match(navbar, /const closeMobileMenu = \(transferFocusToDesktopNavigation = false\): void => \{[\s\S]*?setMobileMenuBackgroundInert\(false\);[\s\S]*?setMenuOpen\(false\);/);
  assert.match(navbar, /const handleMobileNavClick[\s\S]*?closeMobileMenu\(\)/);
  assert.match(navbar, /tabIndex=\{menuOpen \? -1 : undefined\}/, "the menu trigger must leave sequential focus while the modal is open");
  assert.match(navbar, /className="mobile-drawer-close"[\s\S]*?aria-label="Đóng menu"[\s\S]*?menuToggleRef\.current\?\.focus\(\)/);
  assert.match(navbar, /focusNavigationDestination\(target, menuToggleRef\.current\)/);
  assert.match(studioCss, /\.mobile-drawer-close\s*\{[^}]*min-height:\s*44px;/s, "the in-dialog close control must have a mobile-sized hit target");
  assert.match(studioCss, /\.mobile-drawer-close:focus-visible\s*\{/);
});

test("mobile navigation accessibility helpers focus destinations and toggle all background regions", async () => {
  const helperUrl = pathToFileURL(path.join(srcRoot, "utils/mobile-navigation-accessibility.mjs")).href;
  const { focusNavigationDestination, setMobileNavigationBackgroundInert } = await import(helperUrl);

  const createElement = ({ isHeading = false, isFocusable = false, child = null } = {}) => {
    const attributes = new Map();
    const element = {
      focused: false,
      focusOptions: undefined,
      matches(selector) {
        if (isHeading) return selector.includes("h2");
        return isFocusable;
      },
      querySelector() {
        return child;
      },
      hasAttribute(name) {
        return attributes.has(name);
      },
      setAttribute(name, value) {
        attributes.set(name, value);
      },
      getAttribute(name) {
        return attributes.get(name) ?? null;
      },
      focus(options) {
        this.focused = true;
        this.focusOptions = options;
      }
    };
    return element;
  };

  const heading = createElement({ isHeading: true });
  const section = createElement({ child: heading });
  assert.equal(focusNavigationDestination(section, null), true);
  assert.equal(heading.focused, true, "the section heading should receive focus after navigation");
  assert.equal(heading.getAttribute("tabindex"), "-1", "a non-interactive heading should become programmatically focusable");
  assert.deepEqual(heading.focusOptions, { preventScroll: true });
  assert.equal(section.focused, false, "focus should target the heading rather than the section wrapper");

  const fallback = createElement();
  assert.equal(focusNavigationDestination(null, fallback), false);
  assert.equal(fallback.focused, true, "a missing target should restore focus to the safe trigger");

  const nativeButton = createElement({ isFocusable: true });
  const buttonContainer = createElement({ child: nativeButton });
  assert.equal(focusNavigationDestination(buttonContainer, null), true);
  assert.equal(nativeButton.hasAttribute("tabindex"), false, "native controls must keep their existing tab order");

  const header = { inert: false };
  const skipLink = { inert: false };
  const main = { inert: false };
  const footer = { inert: false };
  setMobileNavigationBackgroundInert([header, skipLink, main, footer, null], true);
  assert.deepEqual([header.inert, skipLink.inert, main.inert, footer.inert], [true, true, true, true]);
  setMobileNavigationBackgroundInert([header, skipLink, main, footer], false);
  assert.deepEqual([header.inert, skipLink.inert, main.inert, footer.inert], [false, false, false, false]);
});

test("mobile drawer focus transfers to desktop navigation when the drawer owns focus", async () => {
  const helperUrl = pathToFileURL(path.join(srcRoot, "utils/mobile-navigation-accessibility.mjs")).href;
  const { focusDesktopNavigationIfDrawerHasFocus } = await import(helperUrl);
  const activeInDrawer = {};
  const activeOutsideDrawer = {};
  const drawer = { contains: (element) => element === activeInDrawer };
  const desktopNavigation = {
    focused: false,
    focusOptions: undefined,
    focus(options) {
      this.focused = true;
      this.focusOptions = options;
    }
  };

  assert.equal(focusDesktopNavigationIfDrawerHasFocus(drawer, desktopNavigation, activeInDrawer), true);
  assert.equal(desktopNavigation.focused, true, "focused drawer content should transfer focus to desktop navigation before unmount");
  assert.deepEqual(desktopNavigation.focusOptions, { preventScroll: true });
  assert.equal(focusDesktopNavigationIfDrawerHasFocus(drawer, desktopNavigation, activeOutsideDrawer), false);
  assert.equal(focusDesktopNavigationIfDrawerHasFocus(drawer, null, activeInDrawer), false);

  const navbar = readFile(srcRoot, "components/Navbar.tsx");
  assert.match(navbar, /closeMobileMenu\(true\)/, "desktop breakpoint closure should request focus transfer");
  assert.match(navbar, /focusDesktopNavigationIfDrawerHasFocus\(drawerRef\.current,[\s\S]*?document\.activeElement\)/);
  assert.ok(
    navbar.indexOf("setMobileMenuBackgroundInert(false);") < navbar.indexOf("focusDesktopNavigationIfDrawerHasFocus("),
    "the header must be made interactive before transferring focus to it"
  );
});

test("customer-facing motion copy avoids unmeasured FPS guarantees", () => {
  const comparison = readFile(srcRoot, "components/ComparisonMatrix.tsx");
  const data = readFile(srcRoot, "data/studioData.ts");
  assert.doesNotMatch(`${comparison}\n${data}`, /\b60\s?fps\b/i);
  assert.match(comparison, /Các hiệu ứng chính tôn trọng thiết lập giảm chuyển động của thiết bị/);
});

test("mobile comparison keeps one selected tier visible without horizontal scrolling", () => {
  const matrix = readFile(srcRoot, "components/ComparisonMatrix.tsx");
  const studioCss = readFile(srcRoot, "styles/studio.css");
  assert.match(matrix, /matrix-mobile-plan-picker[\s\S]*?aria-pressed=\{isSelected\}/, "mobile tier picker must expose the selected option accessibly");
  assert.match(matrix, /cmp-mobile-plan-column[\s\S]*?is-mobile-selected/, "table columns must identify the selected mobile tier");
  assert.match(studioCss, /\.matrix-mobile-plan-picker\s*\{\s*display:\s*none;/, "mobile plan picker should not duplicate the desktop comparison layout");
  assert.match(studioCss, /\.comparison-table \.cmp-mobile-plan-column:not\(\.is-mobile-selected\)\s*\{\s*display:\s*none;/, "small screens should show only the selected price tier");
  assert.match(studioCss, /\.comparison-table thead th\s*\{\s*position:\s*sticky;\s*top:\s*71px;/, "the selected tier context should sit cleanly below the 70px header + 1px border while reading comparison rows");
  assert.match(studioCss, /\.comparison-table tbody tr\s*\{\s*scroll-margin-top:\s*124px;/, "scrolled comparison rows should clear the sticky header");
});

test("comparison scroller focusability follows measured horizontal overflow", () => {
  const matrix = readFile(srcRoot, "components/ComparisonMatrix.tsx");
  const studioCss = readFile(srcRoot, "styles/studio.css");

  assert.match(matrix, /useEffect\(/, "overflow measurement must run asynchronously after layout to avoid forced synchronous reflow on mount");
  assert.doesNotMatch(matrix, /useLayoutEffect\(/, "ComparisonMatrix must not trigger synchronous layout reads during hydration");
  assert.match(matrix, /scrollRegion\.scrollWidth > scrollRegion\.clientWidth/, "focusability must reflect actual horizontal overflow");
  assert.match(matrix, /new ResizeObserver\(updateOverflowState\)[\s\S]*?observer\.observe\(scrollRegion\)[\s\S]*?observer\.observe\(table\)/, "observe both the viewport and table so size changes are detected");
  assert.match(matrix, /observer\.disconnect\(\)/, "the ResizeObserver must be disconnected on cleanup");
  assert.match(matrix, /window\.addEventListener\("resize", updateOverflowState\)[\s\S]*?window\.removeEventListener\("resize", updateOverflowState\)/, "resize fallback must also clean up when ResizeObserver is unavailable");
  assert.match(matrix, /\}, \[group, selectedPlanId\]\)/, "filter and selected-plan changes must trigger a fresh measurement");
  assert.match(matrix, /role=\{comparisonOverflows \? "region" : undefined\}/);
  assert.match(matrix, /aria-label=\{comparisonOverflows \? "Bảng so sánh các hạng mục giữa ba gói; có thể cuộn ngang" : undefined\}/, "the scroll region must have a meaningful name only when it overflows");
  assert.match(matrix, /tabIndex=\{comparisonOverflows \? 0 : undefined\}/, "a fitting table must not add a redundant tab stop");
  assert.match(studioCss, /\.comparison-scroll:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--accent\)/s, "keyboard focus on the scroller must be visibly indicated");
  assert.match(studioCss, /\.cmp-guarantee svg\s*\{[^}]*flex-shrink:\s*0;/s, "guarantee shield icon must not squish in narrow table cells");
  assert.match(studioCss, /\.cmp-pick-link\s*\{[^}]*white-space:\s*nowrap;/s, "comparison pick links must stay on one line on tablet widths");
  assert.match(studioCss, /\.cmp-pick-link svg\s*\{[^}]*flex-shrink:\s*0;/s, "comparison pick link arrow icon must keep its size");
  assert.match(studioCss, /\.comparison-scroll\s*\{[^}]*scrollbar-width:\s*thin;/s, "horizontal comparison scroller should use a refined thin scrollbar on tablet widths");
  assert.match(studioCss, /@media \(max-width: 640px\)[\s\S]*?\.section\s*\{\s*padding:\s*52px 0;/s, "mobile section spacing should stay compact for comfortable scrolling");
  assert.match(studioCss, /\.section\s*\{[^}]*content-visibility:\s*auto;/s, "below-the-fold sections should skip offscreen style/layout on initial mobile load");
  assert.match(studioCss, /\.specialized-cta\s*\{[^}]*min-height:\s*44px;/s, "specialized service links must meet accessible touch-target height");
});

test("mobile comparison overflow stays bounded inside the comparison wrapper", () => {
  const studioCss = readFile(srcRoot, "styles/studio.css");
  const mobileRuleStart = studioCss.indexOf("@media (max-width: 640px)");
  assert.notEqual(mobileRuleStart, -1, "phone-width comparison rules must be present");
  const mobileCss = studioCss.slice(mobileRuleStart);

  assert.match(
    mobileCss,
    /\.comparison-scroll\s*\{[^}]*?width:\s*100%;[^}]*?max-width:\s*100%;[^}]*?min-width:\s*0;[^}]*?overflow-x:\s*auto;/,
    "the comparison wrapper must contain any residual table overflow rather than expanding the page"
  );
  assert.match(
    mobileCss,
    /\.comparison-scroll\s*>\s*\.comparison-table\s*\{[^}]*?width:\s*100%;[^}]*?max-width:\s*100%;[^}]*?min-width:\s*0;[^}]*?table-layout:\s*fixed;/,
    "the single-selected-plan table must be width-bounded at phone widths"
  );
});

test("contrast, warm palette tokens, rush-fee scope, and A11y regressions stay fixed", () => {
  const studioCss = readFile(srcRoot, "styles/studio.css");
  const wizardTsx = readFile(srcRoot, "components/ProjectBriefWizard.tsx");
  const matrixTsx = readFile(srcRoot, "components/ComparisonMatrix.tsx");
  const navbarTsx = readFile(srcRoot, "components/Navbar.tsx");

  assert.doesNotMatch(studioCss, /#f4f7f4/i, "studio.css must not contain lingering greenish tint #f4f7f4");
  const notePreviewRule = studioCss.match(/\.est-note-preview\s*\{[^}]*\}/s)?.[0] ?? "";
  assert.match(notePreviewRule, /color:\s*var\(--accent\)/, ".est-note-preview on light surface must use --accent");
  assert.doesNotMatch(notePreviewRule, /--dark-accent/, ".est-note-preview must not use low-contrast --dark-accent");

  assert.match(wizardTsx, /rushEligibleAddonsCost/, "rush fee must exclude days === 0 maintenance retainers");
  assert.match(wizardTsx, /htmlFor="est-extra-pages"/, "range slider must have an explicit associated label");
  assert.match(matrixTsx, /<caption className="sr-only">/, "comparison table must provide a screen-reader caption");
  assert.doesNotMatch(matrixTsx, /role="tablist"/, "filter buttons should not use incomplete ARIA tablist pattern");
  assert.match(navbarTsx, /aria-controls="mobile-drawer"/, "mobile menu toggle must reference drawer id");
  assert.match(studioCss, /\.est-mobile-bar\s*\{/, "mobile wizard must expose a compact sticky quote summary bar");
  assert.match(studioCss, /\.comparison-table tbody th,\s*\.comparison-table tfoot th\s*\{\s*position:\s*sticky;/s, "comparison table must keep row labels sticky on narrow screens");

  const wellnessCss = readFile(publicRoot, "demos/css/wellness.css");
  assert.match(wellnessCss, /\[data-phase="inhale"\][\s\S]*?transition-duration:\s*4s/, "breathing orb inhale phase must animate for 4s");
  assert.match(wellnessCss, /\[data-phase="exhale"\][\s\S]*?transition-duration:\s*8s/, "breathing orb exhale phase must animate for 8s");

  for (const demoFile of ["interior.html", "resort.html", "wellness.html", "cafe.html", "restaurant.html", "luxury.html", "store.html", "saas.html", "studio-dark.html"]) {
    const html = readFile(publicRoot, `demos/${demoFile}`);
    assert.match(html, /<nav class="studio-return-bar" aria-label="Điều hướng về website studio">/, `${demoFile} should provide an explicit top-level return affordance`);
    assert.match(html, /href="\.\.\/index\.html#mau-thiet-ke" target="_top" aria-label="Quay lại bộ sưu tập mẫu của Mở Web Studio"/, `${demoFile} return link must escape the preview iframe`);
    assert.match(html, /<link rel="stylesheet" href="\.\/css\/studio-return\.css">/, `${demoFile} should load the shared studio return bar styles`);
    const backLinks = html.match(/<a\b[^>]*href="\.\.\/index\.html(?:#[^"]*)?"[^>]*>/g) || [];
    assert.ok(backLinks.length > 0, `${demoFile} should include at least one link back to index.html`);
    for (const link of backLinks) {
      assert.match(link, /target="_top"/, `${demoFile} back-link must escape preview iframe with target="_top": ${link}`);
    }
  }
  const storeHtml = readFile(publicRoot, "demos/store.html");
  const storeCss = readFile(publicRoot, "demos/css/store.css");
  assert.match(storeHtml, /href="#main" aria-label="LÁ &amp; HẠT, về đầu trang"/, "store logo should return to the demo top instead of silently leaving the demo");
  assert.match(storeHtml, /aria-label="Khám phá bộ sưu tập sản phẩm">Xem sản phẩm/, "store header CTA should remain concise on mobile");
  assert.match(storeCss, /\.pantry-header \.pantry-btn\s*\{[^}]*white-space:\s*nowrap;/s, "store header CTA must not wrap into multiple lines");
});

test("Vercel and Netlify publish dist/, retain security headers, and allow same-origin previews only", () => {
  const netlify = fs.readFileSync(path.join(projectRoot, "netlify.toml"), "utf8");
  const vercel = fs.readFileSync(path.join(projectRoot, "vercel.json"), "utf8");
  assert.match(netlify, /publish\s*=\s*"dist"/);
  assert.match(vercel, /"outputDirectory":\s*"dist"/);

  for (const [name, config] of [["Netlify", netlify], ["Vercel", vercel]]) {
    assert.match(config, /X-Content-Type-Options[^\n]*nosniff/);
    assert.match(config, /X-Frame-Options[^\n]*SAMEORIGIN/);
    assert.match(config, /Strict-Transport-Security[^\n]*max-age=31536000;\s*includeSubDomains/);
    assert.match(config, /frame-ancestors 'self'/);
    assert.doesNotMatch(config, /frame-ancestors 'none'/, `${name} must allow same-origin iframe previews`);
    assert.doesNotMatch(config, /frame-ancestors[^;]*https?:\/\//, `${name} must not allow third-party embedding origins`);
  }

  const dataTs = readFile(srcRoot, "data/studioData.ts");
  const siteConfig = readFile(publicRoot, "site-config.mjs");
  const studioEmail = dataTs.match(/email:\s*"([^"]+)"/)?.[1];
  assert.ok(studioEmail, "studioData.ts should define a contact email");
  assert.ok(siteConfig.includes(`email: "${studioEmail}"`), "public/site-config.mjs email must stay in sync with studioData.ts");

  const ciWorkflow = readFile(projectRoot, ".github/workflows/deploy-pages.yml");
  assert.doesNotMatch(ciWorkflow, /upload-pages-artifact|deploy-pages|path:\s*public\b/, "workflow must not deploy bare public/ without root index.html or CSP headers");
  assert.match(ciWorkflow, /permissions:\s*\n\s*contents:\s*read/, "CI workflow should use least-privilege read-only permissions");
  assert.match(ciWorkflow, /npm run typecheck/);
  assert.match(ciWorkflow, /npm run build/);
  assert.match(ciWorkflow, /npm test/);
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
  assert.ok(types.includes("ItemList"));
  assert.match(rootHtml, /property="og:image:width" content="1200"/);
  assert.match(rootHtml, /property="og:image:height" content="800"/);
  assert.match(rootHtml, /rel="alternate" hreflang="vi"/);
  assert.doesNotMatch(ldMatch[1], /AggregateRating/i, "must not fabricate fake AggregateRating schema");

  const robots = readFile(publicRoot, "robots.txt");
  assert.match(robots, /Sitemap:\s*https:\/\/mo-web-studio-five\.vercel\.app\/sitemap\.xml/);

  const sitemap = readFile(publicRoot, "sitemap.xml");
  const sitemapBaseUrl = "https://mo-web-studio-five.vercel.app";
  const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
  const expectedSitemapLocs = [
    `${sitemapBaseUrl}/`,
    ...staticHtmlFiles.map((fileName) => `${sitemapBaseUrl}/${fileName}`)
  ].sort();
  assert.deepEqual(sitemapLocs, expectedSitemapLocs, "sitemap must list exactly the homepage, privacy page, and all nine demos");

  const sitemapLastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]);
  assert.equal(sitemapLastmods.length, expectedSitemapLocs.length, "every sitemap URL must have one lastmod value");
  assert.ok(sitemapLastmods.every((value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))), "every lastmod must be an ISO calendar date");
  assert.ok(sitemapLastmods.every((value) => value === "2026-12-22"), "changed page content should use the verified 2026-12-22 update date");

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
  const roleWithName = /\brole\s*=\s*(?:"(?:dialog|group|region|tablist|radiogroup)"|\{comparisonOverflows\s*\?\s*"region"\s*:\s*undefined\})/;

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

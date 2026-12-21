import { useCallback, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { findNextAvailableIndex } from "../utils/find-next-available.mjs";
import { getConceptImageSource, preloadConceptImage, preloadJpegConceptImage } from "../utils/concept-image-loader.mjs";
import { canStartAutoAdvance, getGridArrowTarget, reconcileSelectionAfterRecovery, shouldCancelImageRecovery, shouldPreserveRecoveryOnSelect } from "../utils/carousel-state.mjs";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SLIDE_INTERVAL_MS = 6_500;
const AUTOMATIC_SCAN_DEADLINE_MS = 15_000;
type ImageFormat = "webp" | "jpeg";

const SHOWCASE_SLIDES = [...CONCEPTS]
  .sort((left, right) => Number(right.id === "resort") - Number(left.id === "resort"))
  .map((concept, index) => ({
    index: String(index + 1).padStart(2, "0"),
    id: concept.id,
    name: concept.name,
    tag: concept.tag,
    domain: concept.domain,
    image: concept.image,
    href: concept.href,
    summary: concept.summary
  }));

export function Hero() {
  const [displayedSlideIdx, setDisplayedSlideIdx] = useState(0);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(() =>
    typeof document === "undefined" || document.visibilityState === "visible"
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [isMobileGrid, setIsMobileGrid] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(max-width: 1080px)").matches
      : false
  );
  const [playbackStatus, setPlaybackStatus] = useState("");
  const [isPaused, setIsPaused] = useState<boolean>(() =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [rotationEpoch, setRotationEpoch] = useState(0);
  const [imageFormatBySlide, setImageFormatBySlide] = useState<Partial<Record<string, ImageFormat>>>({});
  const displayedSlideRef = useRef(0);
  const activeRequestRef = useRef<AbortController | null>(null);
  const recoverySlideRef = useRef<string | null>(null);
  const current = SHOWCASE_SLIDES[displayedSlideIdx] ?? SHOWCASE_SLIDES[0];
  const currentImageFormat = imageFormatBySlide[current.id] ?? "webp";
  const currentImageSource = getConceptImageSource(current, currentImageFormat);
  // A new dwell period starts after a manual choice, including reselecting the current slide.
  const restartRotation = (): void => setRotationEpoch((previous) => previous + 1);
  const togglePlayback = (): void => {
    if (isPaused) restartRotation();
    setIsPaused(!isPaused);
    setPlaybackStatus("");
  };
  const rememberImageFormat = useCallback((slideId: string, format: ImageFormat): void => {
    setImageFormatBySlide((previous) => previous[slideId] === format
      ? previous
      : { ...previous, [slideId]: format });
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = (event: MediaQueryListEvent): void => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) setIsPaused(true);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const mediaQuery = window.matchMedia("(max-width: 1080px)");
    const updateLayout = (event: MediaQueryListEvent): void => setIsMobileGrid(event.matches);
    setIsMobileGrid(mediaQuery.matches);
    mediaQuery.addEventListener("change", updateLayout);
    return () => mediaQuery.removeEventListener("change", updateLayout);
  }, []);

  useEffect(() => {
    const updateVisibility = (): void => setIsPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => () => {
    activeRequestRef.current?.abort();
    activeRequestRef.current = null;
    recoverySlideRef.current = null;
  }, []);

  useEffect(() => {
    if (isPaused || !isPageVisible || keyboardFocus || selectedSlideIdx !== displayedSlideIdx || SHOWCASE_SLIDES.length < 2) return undefined;
    let cancelled = false;
    let controller: AbortController | null = null;
    let deadlineTimer: number | undefined;
    let deadlineExceeded = false;

    const timer = window.setTimeout(() => {
      if (!canStartAutoAdvance(recoverySlideRef.current)) return;
      const requestController = new AbortController();
      controller = requestController;
      activeRequestRef.current?.abort();
      activeRequestRef.current = requestController;
      deadlineTimer = window.setTimeout(() => {
        deadlineExceeded = true;
        requestController.abort();
      }, AUTOMATIC_SCAN_DEADLINE_MS);

      const loadedFormats = new Map<number, ImageFormat>();
      void findNextAvailableIndex(
        displayedSlideIdx,
        SHOWCASE_SLIDES.length,
        async (candidateIndex) => {
          const format = await preloadConceptImage(SHOWCASE_SLIDES[candidateIndex], requestController.signal);
          if (format === null) return false;
          loadedFormats.set(candidateIndex, format);
          return true;
        },
        () => cancelled || requestController.signal.aborted || document.visibilityState !== "visible"
      ).then((nextIndex) => {
        if (deadlineTimer !== undefined) window.clearTimeout(deadlineTimer);
        if (cancelled || activeRequestRef.current !== requestController) return;
        activeRequestRef.current = null;
        if (deadlineExceeded) {
          restartRotation();
          setPlaybackStatus("Tải mẫu mất quá lâu. Đang chờ thử lại.");
          return;
        }
        if (requestController.signal.aborted) return;
        if (nextIndex === null) {
          restartRotation();
          setPlaybackStatus("Không tải được các mẫu tiếp theo. Đang chờ thử lại.");
          return;
        }
        displayedSlideRef.current = nextIndex;
        setDisplayedSlideIdx(nextIndex);
        setSelectedSlideIdx(nextIndex);
        rememberImageFormat(SHOWCASE_SLIDES[nextIndex].id, loadedFormats.get(nextIndex) ?? "webp");
        setPlaybackStatus("");
      }).catch(() => {
        if (deadlineTimer !== undefined) window.clearTimeout(deadlineTimer);
        if (cancelled || activeRequestRef.current !== requestController) return;
        activeRequestRef.current = null;
        restartRotation();
        setPlaybackStatus(deadlineExceeded
          ? "Tải mẫu mất quá lâu. Đang chờ thử lại."
          : "Chưa tải được mẫu. Đang chờ thử lại.");
      });
    }, SLIDE_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (deadlineTimer !== undefined) window.clearTimeout(deadlineTimer);
      if (controller && activeRequestRef.current === controller) {
        controller.abort();
        activeRequestRef.current = null;
      }
    };
  }, [displayedSlideIdx, selectedSlideIdx, keyboardFocus, isPageVisible, isPaused, rotationEpoch, rememberImageFormat]);

  const selectSlide = (index: number): void => {
    const slide = SHOWCASE_SLIDES[index];
    if (!slide) return;
    restartRotation();
    if (shouldPreserveRecoveryOnSelect(index, displayedSlideRef.current, slide.id, recoverySlideRef.current)) {
      setSelectedSlideIdx(index);
      return;
    }
    setPlaybackStatus("");
    activeRequestRef.current?.abort();
    activeRequestRef.current = null;
    recoverySlideRef.current = null;
    setSelectedSlideIdx(index);
    if (index === displayedSlideRef.current) return;

    const controller = new AbortController();
    activeRequestRef.current = controller;
    setPlaybackStatus(`Đang tải mẫu ${slide.name}…`);
    void preloadConceptImage(slide, controller.signal).then((format) => {
      if (controller.signal.aborted || activeRequestRef.current !== controller) return;
      activeRequestRef.current = null;
      if (format !== null) {
        displayedSlideRef.current = index;
        setDisplayedSlideIdx(index);
        setSelectedSlideIdx(index);
        rememberImageFormat(slide.id, format);
        setPlaybackStatus("");
        return;
      }
      setSelectedSlideIdx(displayedSlideRef.current);
      setPlaybackStatus(`Không tải được mẫu ${slide.name}. Mẫu đang hiển thị vẫn được giữ nguyên.`);
      const failedButton = document.getElementById(`hero-showcase-tab-${slide.id}`);
      if (document.activeElement === failedButton) {
        document.getElementById(`hero-showcase-tab-${SHOWCASE_SLIDES[displayedSlideRef.current].id}`)?.focus();
      }
    }).catch(() => {
      if (controller.signal.aborted || activeRequestRef.current !== controller) return;
      activeRequestRef.current = null;
      setSelectedSlideIdx(displayedSlideRef.current);
      setPlaybackStatus(`Có lỗi khi tải mẫu ${slide.name}. Mẫu đang hiển thị vẫn được giữ nguyên.`);
      const failedButton = document.getElementById(`hero-showcase-tab-${slide.id}`);
      if (document.activeElement === failedButton) {
        document.getElementById(`hero-showcase-tab-${SHOWCASE_SLIDES[displayedSlideRef.current].id}`)?.focus();
      }
    });
  };

  const getFocusedRadioIndex = (): number | null => {
    const activeElement = document.activeElement;
    const index = SHOWCASE_SLIDES.findIndex((slide) =>
      document.getElementById(`hero-showcase-tab-${slide.id}`) === activeElement
    );
    return index >= 0 ? index : null;
  };

  const focusRadioAt = (index: number): void => {
    const slide = SHOWCASE_SLIDES[index];
    if (slide) document.getElementById(`hero-showcase-tab-${slide.id}`)?.focus();
  };

  const recoverFromDisplayedImageError = (failedSlideId: string): void => {
    const currentIndex = displayedSlideRef.current;
    const currentDisplayed = SHOWCASE_SLIDES[currentIndex];
    if (!currentDisplayed || failedSlideId !== currentDisplayed.id || recoverySlideRef.current === failedSlideId) return;

    const recoverySnapshot = {
      displayedIndex: currentIndex,
      selectedIndex: selectedSlideIdx,
      focusedIndex: getFocusedRadioIndex(),
      recoveredIndex: null,
      itemCount: SHOWCASE_SLIDES.length
    };
    const commitRecoverySelection = (recoveredIndex: number | null): void => {
      const nextState = reconcileSelectionAfterRecovery({ ...recoverySnapshot, recoveredIndex });
      displayedSlideRef.current = nextState.displayedIndex;
      setDisplayedSlideIdx(nextState.displayedIndex);
      setSelectedSlideIdx(nextState.selectedIndex);
      if (nextState.focusedIndex !== null && getFocusedRadioIndex() !== null) {
        focusRadioAt(nextState.focusedIndex);
      }
    };

    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;
    recoverySlideRef.current = currentDisplayed.id;
    let deadlineExceeded = false;
    const deadlineTimer = window.setTimeout(() => {
      deadlineExceeded = true;
      controller.abort();
    }, AUTOMATIC_SCAN_DEADLINE_MS);

    const finishRecoveryFailure = (message: string): void => {
      window.clearTimeout(deadlineTimer);
      if (activeRequestRef.current !== controller) return;
      activeRequestRef.current = null;
      recoverySlideRef.current = null;
      commitRecoverySelection(null);
      restartRotation();
      setPlaybackStatus(message);
    };

    const recover = async (): Promise<void> => {
      commitRecoverySelection(null);
      setPlaybackStatus(`Mẫu ${currentDisplayed.name} không hiển thị được. Đang thử mẫu khác…`);

      if ((imageFormatBySlide[currentDisplayed.id] ?? "webp") === "webp") {
        const jpegAvailable = await preloadJpegConceptImage(currentDisplayed, controller.signal);
        if (activeRequestRef.current !== controller) {
          window.clearTimeout(deadlineTimer);
          return;
        }
        if (deadlineExceeded) {
          finishRecoveryFailure("Phục hồi ảnh mất quá lâu. Đang chờ thử lại.");
          return;
        }
        if (controller.signal.aborted) {
          window.clearTimeout(deadlineTimer);
          activeRequestRef.current = null;
          recoverySlideRef.current = null;
          return;
        }
        if (jpegAvailable) {
          window.clearTimeout(deadlineTimer);
          activeRequestRef.current = null;
          recoverySlideRef.current = null;
          rememberImageFormat(currentDisplayed.id, "jpeg");
          commitRecoverySelection(currentIndex);
          restartRotation();
          setPlaybackStatus("");
          return;
        }
      }

      const loadedFormats = new Map<number, ImageFormat>();
      const nextIndex = await findNextAvailableIndex(
        currentIndex,
        SHOWCASE_SLIDES.length,
        async (candidateIndex) => {
          const format = await preloadConceptImage(SHOWCASE_SLIDES[candidateIndex], controller.signal);
          if (format === null) return false;
          loadedFormats.set(candidateIndex, format);
          return true;
        },
        () => shouldCancelImageRecovery(controller.signal)
      );
      if (activeRequestRef.current !== controller) {
        window.clearTimeout(deadlineTimer);
        return;
      }
      if (deadlineExceeded) {
        finishRecoveryFailure("Phục hồi ảnh mất quá lâu. Đang chờ thử lại.");
        return;
      }
      if (controller.signal.aborted) {
        window.clearTimeout(deadlineTimer);
        activeRequestRef.current = null;
        recoverySlideRef.current = null;
        return;
      }
      window.clearTimeout(deadlineTimer);
      activeRequestRef.current = null;
      recoverySlideRef.current = null;
      if (nextIndex === null) {
        commitRecoverySelection(null);
        restartRotation();
        setPlaybackStatus("Không tải được mẫu thay thế. Đang chờ thử lại.");
        return;
      }
      commitRecoverySelection(nextIndex);
      rememberImageFormat(SHOWCASE_SLIDES[nextIndex].id, loadedFormats.get(nextIndex) ?? "webp");
      setPlaybackStatus("");
    };

    void recover().catch(() => {
      finishRecoveryFailure(deadlineExceeded
        ? "Phục hồi ảnh mất quá lâu. Đang chờ thử lại."
        : "Chưa khôi phục được ảnh. Đang chờ thử lại.");
    });
  };

  // Keyboard users can inspect a sample without the active link changing under focus.
  const handleShowcaseFocus = (event: FocusEvent<HTMLDivElement>): void => {
    setKeyboardFocus(event.target.matches(":focus-visible"));
  };

  const handleSlideKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (isMobileGrid && ["ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const gridTarget = getGridArrowTarget(index, SHOWCASE_SLIDES.length, 3, event.key);
      if (gridTarget === null) return;
      selectSlide(gridTarget);
      document.getElementById(`hero-showcase-tab-${SHOWCASE_SLIDES[gridTarget].id}`)?.focus();
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % SHOWCASE_SLIDES.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = SHOWCASE_SLIDES.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    selectSlide(nextIndex);
    document.getElementById(`hero-showcase-tab-${SHOWCASE_SLIDES[nextIndex].id}`)?.focus();
  };

  return (
    <section className="hero-editorial" id="top" aria-labelledby="hero-title">
      <div className="container">
        {/* Top Architectural Masthead */}
        <div className="hero-masthead">
          <div className="hero-headline-col">
            <div className="hero-meta-strip">
              <span>Mở Web Studio · Thiết kế và lập trình website</span>
            </div>
            <h1 id="hero-title" className="hero-display-title">
              Website thiết kế riêng cho{" "}
              <span className="hero-title-em">từng thương hiệu.</span>
            </h1>
          </div>

          <div className="hero-manifesto-col">
            <p className="hero-manifesto-text">
              Chọn một mẫu gần với nhu cầu của bạn. Studio sẽ cùng bạn chốt nội dung, thiết kế giao diện và bàn giao toàn bộ mã nguồn.
            </p>
            <div className="hero-cta-row">
              <a className="btn btn-dark btn-lg" href="#mau-thiet-ke">
                Xem 9 website mẫu <ArrowDownRight size={16} />
              </a>
              <a
                className="btn btn-outline-ink btn-lg"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>

        {/* Featured portfolio */}
        <m.div
          className="hero-theater"
          onFocusCapture={handleShowcaseFocus}
          onBlurCapture={() => setKeyboardFocus(false)}
          onPointerDownCapture={() => setKeyboardFocus(false)}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.7, delay: prefersReducedMotion ? 0 : 0.14, ease: EASE }}
        >
          <div
            className="theater-stage-panel"
            id="hero-showcase-panel"
            role="region"
            aria-label={`Mẫu website đang chọn: ${current.name}`}
          >
            <a
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              className="theater-stage"
              aria-label={`Mở trang mẫu ${current.name}`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <m.picture
                  key={`${current.id}-${currentImageFormat}`}
                  initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0.2, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: prefersReducedMotion ? 1 : 0.2 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: EASE }}
                >
                  {currentImageSource.webpSrcSet && (
                    <source
                      type="image/webp"
                      srcSet={currentImageSource.webpSrcSet}
                      sizes={currentImageSource.sizes}
                    />
                  )}
                  <img
                    data-slide-id={current.id}
                    onError={(event) => recoverFromDisplayedImageError(event.currentTarget.dataset.slideId ?? "")}
                    src={currentImageSource.jpegSrc}
                    srcSet={currentImageSource.jpegSrcSet}
                    sizes={currentImageSource.sizes}
                    alt={`Giao diện mẫu ${current.name}`}
                    fetchPriority={displayedSlideIdx === 0 ? "high" : "auto"}
                    decoding="async"
                  />
                </m.picture>
              </AnimatePresence>
              <div className="theater-scrim" />
              <div className="theater-top-bar">
                <span className="theater-domain-tag">
                  {current.index} · {current.domain}
                </span>
                <span className="theater-open-pill">
                  Mở bản đầy đủ <ArrowUpRight size={13} />
                </span>
              </div>
              <m.div
                key={`caption-${current.id}`}
                className="theater-caption"
                initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: EASE }}
              >
                <span>{current.tag}</span>
                <strong>{current.name}</strong>
                <p>{current.summary}</p>
              </m.div>
            </a>
            {!prefersReducedMotion && !isPaused && isPageVisible && !keyboardFocus && selectedSlideIdx === displayedSlideIdx && (
              <m.div
                key={`progress-${current.id}-${rotationEpoch}`}
                className="theater-progress-bar"
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: SLIDE_INTERVAL_MS / 1000, ease: "linear" }}
              />
            )}
          </div>

          <div className="theater-rail" role="group" aria-label="Dự án tiêu biểu">
            <div className="theater-rail-head">
              <span>Dự án tiêu biểu</span>
              <div className="theater-rail-actions">
                <button
                  type="button"
                  className="theater-play-toggle"
                  aria-label={isPaused ? "Bật tự động chuyển mẫu" : "Tạm dừng tự động chuyển mẫu"}
                  aria-pressed={isPaused}
                  onClick={togglePlayback}
                >
                  {isPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                  <span>{isPaused ? "Tự chạy" : "Tạm dừng"}</span>
                </button>
                <span aria-hidden="true">{current.index} / {String(SHOWCASE_SLIDES.length).padStart(2, "0")}</span>
              </div>
            </div>
            <div className="theater-rail-list" role="radiogroup" aria-label="Chọn một trong chín mẫu website" aria-orientation={isMobileGrid ? "horizontal" : "vertical"}>
              {SHOWCASE_SLIDES.map((item, idx) => {
                const active = idx === selectedSlideIdx;
                return (
                  <button
                    key={item.id}
                    id={`hero-showcase-tab-${item.id}`}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-controls="hero-showcase-panel"
                    aria-label={`${item.index} — ${item.name}, ${item.tag}`}
                    tabIndex={active ? 0 : -1}
                    className={`theater-rail-item${active ? " is-active" : ""}`}
                    onClick={() => selectSlide(idx)}
                    onKeyDown={(event) => handleSlideKeyDown(event, idx)}
                  >
                    <span className="rail-idx">{item.index}</span>
                    <span className="rail-copy">
                      <strong>{item.name}</strong>
                      <span>{item.tag}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="theater-playback-status" role="status" aria-live="polite" aria-atomic="true">
              {playbackStatus}
            </span>
          </div>
        </m.div>

        {/* Flush 4-Column Swiss Proof Ledger */}
        <dl className="hero-ledger" id="nang-luc">
          <div>
            <dt>Trọn gói khởi điểm</dt>
            <dd>5,9 triệu</dd>
          </div>
          <div>
            <dt>Tiến độ cam kết</dt>
            <dd>5–21 ngày</dd>
          </div>
          <div>
            <dt>Quyền sở hữu mã nguồn</dt>
            <dd>100% trọn vẹn</dd>
          </div>
          <div>
            <dt>Báo giá thiết kế</dt>
            <dd>Không phí ẩn</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

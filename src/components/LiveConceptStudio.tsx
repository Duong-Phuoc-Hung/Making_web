import { useEffect, useMemo, useRef, useState } from "react";
import { m } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Laptop,
  MonitorSmartphone,
  Search,
  Smartphone,
  Tablet,
  X
} from "lucide-react";
import {
  CONCEPTS,
  type ConceptCategory,
  type ConceptItem,
  type ConceptPreset
} from "../data/studioData";

type ViewportMode = "desktop" | "tablet" | "mobile";

interface LiveConceptStudioProps {
  readonly onApplyConcept?: (preset: ConceptPreset) => void;
}

const CATEGORIES: readonly { id: ConceptCategory; label: string; count: number }[] = [
  { id: "all", label: "Tất cả", count: CONCEPTS.length },
  {
    id: "space",
    label: "Không gian & Nghỉ dưỡng",
    count: CONCEPTS.filter((item) => item.category === "space").length
  },
  {
    id: "commerce",
    label: "Thương mại & Bán lẻ",
    count: CONCEPTS.filter((item) => item.category === "commerce").length
  },
  {
    id: "tech",
    label: "Công nghệ & SaaS",
    count: CONCEPTS.filter((item) => item.category === "tech").length
  }
];

const VIEWPORTS: readonly { id: ViewportMode; label: string; icon: typeof Laptop; width: string }[] = [
  { id: "desktop", label: "Desktop", icon: Laptop, width: "100%" },
  { id: "tablet", label: "Tablet", icon: Tablet, width: "768px" },
  { id: "mobile", label: "Mobile", icon: Smartphone, width: "390px" }
];

export function LiveConceptStudio({ onApplyConcept }: LiveConceptStudioProps) {
  const [category, setCategory] = useState<ConceptCategory>("all");
  const [query, setQuery] = useState<string>("");
  const [previewConceptId, setPreviewConceptId] = useState<string | null>(null);
  const [openNonce, setOpenNonce] = useState<number>(0);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [loadedKey, setLoadedKey] = useState<string>("");
  const sectionRef = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastTriggerIdRef = useRef<string | null>(null);
  const applySeqRef = useRef<number>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONCEPTS.filter((item) => {
      const matchCat = category === "all" || item.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack =
        `${item.name} ${item.tag} ${item.domain} ${item.summary} ${item.layoutNote} ${item.pills.join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

  const previewConcept = useMemo(
    () => (previewConceptId ? CONCEPTS.find((c) => c.id === previewConceptId) ?? null : null),
    [previewConceptId]
  );

  const activeViewport = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0];
  const currentFrameKey = previewConcept ? `${previewConcept.id}:${openNonce}` : "";

  const restoreOriginFocus = () => {
    const originId = lastTriggerIdRef.current;
    window.requestAnimationFrame(() => {
      const originBtn = originId ? triggerRefs.current[originId] : null;
      if (originBtn && document.contains(originBtn)) {
        originBtn.focus();
        return;
      }
      const fallbackTab = sectionRef.current?.querySelector<HTMLButtonElement>(".gallery-tab.is-active");
      fallbackTab?.focus();
    });
  };

  useEffect(() => {
    if (!previewConceptId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreviewConceptId(null);
        restoreOriginFocus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [previewConceptId]);

  const openPreview = (id: string) => {
    lastTriggerIdRef.current = id;
    setPreviewConceptId(id);
    setOpenNonce((n) => n + 1);
    setLoadedKey("");
    window.requestAnimationFrame(() => {
      if (previewRef.current) {
        const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth";
        const top = previewRef.current.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top: Math.max(0, top), behavior });
      }
    });
  };

  const closePreview = () => {
    setPreviewConceptId(null);
    restoreOriginFocus();
  };

  const stepPreview = (delta: number) => {
    if (!previewConcept) return;
    const idx = CONCEPTS.findIndex((c) => c.id === previewConcept.id);
    const nextIdx = (idx + delta + CONCEPTS.length) % CONCEPTS.length;
    setPreviewConceptId(CONCEPTS[nextIdx].id);
    setOpenNonce((n) => n + 1);
    setLoadedKey("");
  };

  const handleApplyConcept = (item: ConceptItem) => {
    applySeqRef.current += 1;
    onApplyConcept?.({
      tierId: item.recommendedTierId,
      industry: item.wizardIndustry,
      styleId: item.styleId,
      conceptName: item.name,
      nonce: applySeqRef.current
    });
  };

  return (
    <section
      ref={sectionRef}
      className="section band-obsidian"
      id="mau-thiet-ke"
      aria-labelledby="work-title"
    >
      <div className="container">
        <div className="section-head section-head--dark">
          <div>
            <p className="section-kicker section-kicker--dark">01 / Phòng nghiên cứu giao diện</p>
            <h2 id="work-title">Chín ngôn ngữ thiết kế riêng cho từng ngành hàng.</h2>
          </div>
          <p className="section-intro section-intro--dark">
            Mỗi mẫu là một trang web hoàn chỉnh nhiều phân khu. Nhấn trực tiếp để mở bản đầy đủ hoặc bấm <strong>Xem thử</strong> để kiểm tra hiển thị trên Desktop, Tablet và Mobile.
          </p>
        </div>

        {/* Dark Editorial Filter & Search Bar */}
        <div className="gallery-toolbar">
          <div className="gallery-tabs" role="group" aria-label="Lọc mẫu giao diện theo ngành">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`gallery-tab${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => setCategory(cat.id)}
                >
                  {active && <span className="gallery-tab-bg" aria-hidden="true" />}
                  <span className="gallery-tab-label">
                    {cat.label} <em>{cat.count}</em>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="gallery-result-count" aria-live="polite">
            Hiển thị {filtered.length} / {CONCEPTS.length} mẫu
          </p>

          <div className="gallery-search-wrap">
            <Search size={15} className="gallery-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm ngành nghề (vd: Resort, SaaS, Nội thất...)"
              className="gallery-search-input"
              aria-label="Tìm kiếm mẫu giao diện theo từ khóa"
            />
            {query && (
              <button
                type="button"
                className="gallery-search-clear"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => setQuery("")}
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* On-Demand Live Device Preview Drawer */}
        {previewConcept && (
          <m.div
            ref={previewRef}
            role="region"
            className="preview-drawer"
            aria-label={`Xem thử giao diện ${previewConcept.name}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="preview-drawer-bar">
              <div className="preview-drawer-title">
                <div className="preview-step-arrows" role="group" aria-label="Chuyển mẫu trước hoặc sau">
                  <button type="button" className="preview-arrow-btn" aria-label="Mẫu trước" onClick={() => stepPreview(-1)}>
                    <ChevronLeft size={15} />
                  </button>
                  <button type="button" className="preview-arrow-btn" aria-label="Mẫu tiếp theo" onClick={() => stepPreview(1)}>
                    <ChevronRight size={15} />
                  </button>
                </div>
                <strong>{previewConcept.name}</strong>
                <span>{previewConcept.tag}</span>
                <span className="preview-vp-size">{activeViewport.width}</span>
              </div>

              <div className="viewport-switcher" role="group" aria-label="Chọn màn hình xem thử">
                {VIEWPORTS.map((vp) => {
                  const Icon = vp.icon;
                  const active = viewport === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      className={`vp-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setViewport(vp.id)}
                    >
                      <Icon size={14} />
                      <span>{vp.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="preview-drawer-actions">
                <button
                  type="button"
                  className="btn btn-dark-outline btn-sm preview-apply-btn"
                  onClick={() => handleApplyConcept(previewConcept)}
                >
                  Dùng phong cách này <ArrowRight size={13} />
                </button>
                <a
                  className="btn btn-accent btn-sm"
                  href={previewConcept.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mở tab riêng <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  className="preview-close-btn"
                  aria-label="Đóng khung xem thử"
                  onClick={closePreview}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="preview-canvas">
              <div
                className={`preview-frame preview-frame--${viewport}`}
                style={{ maxWidth: activeViewport.width }}
              >
                {loadedKey !== currentFrameKey && (
                  <div className="preview-loading" aria-hidden="true">
                    Đang tải giao diện {previewConcept.name}...
                  </div>
                )}
                <iframe
                  key={currentFrameKey}
                  src={previewConcept.href}
                  title={`Xem thử trực tiếp ${previewConcept.name}`}
                  onLoad={() => setLoadedKey(currentFrameKey)}
                />
              </div>
            </div>
          </m.div>
        )}

        {/* Asymmetric Editorial Gallery Grid */}
        {filtered.length === 0 ? (
          <div className="filter-empty">
            <p>Không tìm thấy mẫu giao diện phù hợp với từ khóa &ldquo;{query}&rdquo;.</p>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
            >
              Hiển thị lại cả {CONCEPTS.length} mẫu
            </button>
          </div>
        ) : (
          <div className="concept-grid">
            {filtered.map((item, idx) => {
              const isPreviewing = previewConceptId === item.id;
              const isLead = idx === 0 && category === "all" && !query.trim();
              const numLabel = String(idx + 1).padStart(2, "0");
              return (
                <m.article
                  key={item.id}
                  data-concept={item.id}
                  className={`concept-card${isLead ? " concept-card--lead" : ""}${isPreviewing ? " is-active" : ""}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.05 }}
                >
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="concept-card-media"
                    aria-label={`Mở trang mẫu ${item.name}`}
                  >
                    <picture>
                      <source
                        type="image/webp"
                        srcSet={item.image.replace(/\.jpg$/, ".webp")}
                      />
                      <img
                        src={item.image}
                        alt={item.alt}
                        className={item.imageTop ? "img-top" : undefined}
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                    <span className="card-index-chip">{numLabel}</span>
                    <span className="card-hover-domain">{item.domain} ↗</span>
                  </a>

                  <div className="concept-card-body">
                    <div className="concept-card-toprow">
                      <span className="concept-tag">{item.tag}</span>
                      <span className="concept-budget-pill">{item.budgetLabel}</span>
                    </div>
                    <h3>
                      <a href={item.href} target="_blank" rel="noopener noreferrer">
                        {item.name}
                      </a>
                    </h3>
                    <p>{item.summary}</p>
                    <div className="concept-swatches" aria-hidden="true">
                      {item.palette.map((swatchHex, swatchIdx) => (
                        <span key={`${item.id}-${swatchIdx}-${swatchHex}`} className="concept-swatch" />
                      ))}
                    </div>
                    <ul className="concept-pills">
                      {item.pills.map((pill) => (
                        <li key={pill} className="concept-pill">
                          {pill}
                        </li>
                      ))}
                    </ul>
                    <p className="concept-layout-note">{item.layoutNote}</p>
                    <div className="concept-card-actions">
                      <a
                        className="concept-link-primary"
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Mở trang mẫu <ArrowUpRight size={14} />
                      </a>
                      <button
                        ref={(el) => {
                          triggerRefs.current[item.id] = el;
                        }}
                        type="button"
                        className="concept-preview-trigger"
                        onClick={() => openPreview(item.id)}
                      >
                        <MonitorSmartphone size={14} />
                        <span>{isPreviewing ? "Đang xem thử" : "Xem thử"}</span>
                      </button>
                      <button
                        type="button"
                        className="concept-apply-btn"
                        onClick={() => handleApplyConcept(item)}
                      >
                        <span>Dùng phong cách này</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </m.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

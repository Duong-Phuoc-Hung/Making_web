import { useEffect, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Gauge,
  Headphones,
  Layers,
  Mail,
  MessageCircle,
  Minus,
  Plus
} from "lucide-react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { LiveConceptStudio } from "./components/LiveConceptStudio";
import { ComparisonMatrix } from "./components/ComparisonMatrix";
import { ProjectBriefWizard } from "./components/ProjectBriefWizard";
import { BrandLogo } from "./components/BrandLogo";
import {
  FAQS,
  PRICING_TIERS,
  PROCESS_STEPS,
  SERVICES,
  STUDIO_CONTACT,
  type ConceptPreset
} from "./data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function App() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedPlanId, setSelectedPlanId] = useState<string>("business");
  const [hoveredPlanId, setHoveredPlanId] = useState<string | null>(null);
  const [appliedBrief, setAppliedBrief] = useState<string>("");
  const [appliedConceptPreset, setAppliedConceptPreset] = useState<ConceptPreset | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [phoneCopyStatus, setPhoneCopyStatus] = useState<string>("");
  const [emailCopyStatus, setEmailCopyStatus] = useState<string>("");
  const [briefCopyStatus, setBriefCopyStatus] = useState<string>("");

  useEffect(() => {
    if (!phoneCopyStatus) return undefined;
    const timer = window.setTimeout(() => setPhoneCopyStatus(""), 3500);
    return () => window.clearTimeout(timer);
  }, [phoneCopyStatus]);

  useEffect(() => {
    if (!emailCopyStatus) return undefined;
    const timer = window.setTimeout(() => setEmailCopyStatus(""), 3500);
    return () => window.clearTimeout(timer);
  }, [emailCopyStatus]);

  useEffect(() => {
    if (!briefCopyStatus) return undefined;
    const timer = window.setTimeout(() => setBriefCopyStatus(""), 3500);
    return () => window.clearTimeout(timer);
  }, [briefCopyStatus]);

  const activePricingId = hoveredPlanId ?? selectedPlanId;
  const specializedServices = SERVICES.slice(3);

  const handleApplyConcept = (preset: ConceptPreset) => {
    setSelectedPlanId(preset.tierId);
    setAppliedConceptPreset(preset);
    window.requestAnimationFrame(() => {
      const target = document.getElementById("tro-ly-du-an");
      if (!target) return;
      const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";
      target.scrollIntoView({ behavior, block: "start" });
    });
  };

  const handleCopyPhone = async () => {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(STUDIO_CONTACT.phoneRaw);
      setPhoneCopyStatus(`Đã sao chép số ${STUDIO_CONTACT.phoneDisplay}`);
    } catch {
      setPhoneCopyStatus("Trình duyệt chưa hỗ trợ sao chép tự động — vui lòng gọi trực tiếp.");
    }
  };

  const handleCopyEmail = async () => {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(STUDIO_CONTACT.email);
      setEmailCopyStatus(`Đã sao chép email ${STUDIO_CONTACT.email}`);
    } catch {
      setEmailCopyStatus("Trình duyệt chưa hỗ trợ sao chép tự động — vui lòng bấm trực tiếp địa chỉ email.");
    }
  };

  const handleCopyAppliedBrief = async () => {
    if (!appliedBrief) return;
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(appliedBrief);
      setBriefCopyStatus("Đã sao chép yêu cầu — bạn có thể dán vào Zalo hoặc email.");
    } catch {
      setBriefCopyStatus("Không thể sao chép tự động — vui lòng bôi đen đoạn tóm tắt phía trên.");
    }
  };

  return (
    <div className="app-root">
      <a className="skip-link" href="#main">
        Bỏ qua điều hướng
      </a>

      <Navbar />

      <main id="main" tabIndex={-1}>
        {/* 00 — Editorial Masthead + Full-Width Obsidian Showcase Theater */}
        <Hero />

        {/* 01 — Full-Bleed Dark Obsidian Asymmetric Portfolio Gallery */}
        <LiveConceptStudio onApplyConcept={handleApplyConcept} />

        {/* 02 — Warm Alabaster Swiss Pricing Ledger & Interactive Comparison Matrix */}
        <section className="section band-alabaster" id="dich-vu" aria-labelledby="pricing-title">
          <div className="container" id="bang-gia">
            <div className="section-head">
              <div>
                <p className="section-kicker">02 / Dịch vụ &amp; Bảng giá</p>
                <h2 id="pricing-title">Bảng giá thiết kế website.</h2>
              </div>
              <p className="section-intro">
                Chi phí phần thiết kế và lập trình (chưa gồm tên miền, hosting). Chọn một gói để đưa xuống bảng dự trù bên dưới.
              </p>
            </div>

            <div
              className="pricing-ledger"
              onMouseLeave={() => setHoveredPlanId(null)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setHoveredPlanId(null);
                }
              }}
            >
              {PRICING_TIERS.map((tier, idx) => {
                const isSpotlight = activePricingId === tier.id;
                const isSelected = selectedPlanId === tier.id;
                return (
                  <m.article
                    key={tier.id}
                    className={`pricing-col${isSpotlight ? " is-featured" : ""}${isSelected ? " is-selected" : ""}`}
                    onMouseEnter={() => setHoveredPlanId(tier.id)}
                    onFocus={() => setHoveredPlanId(tier.id)}
                    initial={prefersReducedMotion ? false : { opacity: 1, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.14 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: prefersReducedMotion ? 0 : idx * 0.06, ease: EASE }}
                  >
                    <div className="pricing-top">
                      <span className="pricing-kicker">{tier.kicker}</span>
                      {tier.featured && <span className="pricing-badge">Khuyên dùng</span>}
                      {isSelected && <span className="sr-only">Đang chọn gói này</span>}
                    </div>
                    <h3>{tier.name}</h3>
                    <p className="pricing-amount">
                      <strong>{tier.priceDisplay}</strong> <span>triệu đồng</span>
                    </p>
                    <p className="pricing-scope">
                      {tier.scope} · {tier.daysMin}–{tier.daysMax} ngày
                    </p>
                    <p className="pricing-desc">{tier.desc}</p>

                    <ul className="pricing-features">
                      {tier.features.map((feat) => (
                        <li key={feat}>
                          <Check size={15} aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href="#tro-ly-du-an"
                      className={`btn ${isSpotlight ? "btn-accent" : "btn-outline-ink"} pricing-cta`}
                      onClick={() => setSelectedPlanId(tier.id)}
                    >
                      Chọn gói &amp; dự trù <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  </m.article>
                );
              })}
            </div>

            {/* Interactive Grouped Comparison Matrix */}
            <ComparisonMatrix
              selectedPlanId={selectedPlanId}
              onSelectPlanId={setSelectedPlanId}
            />

            <ul className="specialized-table" aria-label="Dịch vụ triển khai theo yêu cầu">
              {specializedServices.map((service) => (
                <li key={service.index} className="specialized-row">
                  <div className="specialized-copy">
                    <span className="specialized-idx">{service.index}</span>
                    <div>
                      <h3>{service.name}</h3>
                      <p>{service.desc}</p>
                    </div>
                  </div>
                  <div className="specialized-meta">
                    <strong>{service.price}</strong>
                    <span>{service.timeline}</span>
                    <a className="specialized-cta" href="#brief">
                      Trao đổi yêu cầu <ArrowRight size={13} aria-hidden="true" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 03 — Warm Alabaster Architectural Process Timeline + Obsidian Deliverables Vault */}
        <section className="section band-alabaster" id="quy-trinh" aria-labelledby="process-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="section-kicker">03 / Quy trình triển khai</p>
                <h2 id="process-title">Từ ý tưởng đến bàn giao.</h2>
              </div>
              <p className="section-intro">
                Bạn duyệt kết quả từng bước trước khi studio chuyển sang bước tiếp theo.
              </p>
            </div>

            <div className="process-ledger">
              {PROCESS_STEPS.map((item, idx) => (
                <m.article
                  key={item.number}
                  className="process-col"
                  initial={prefersReducedMotion ? false : { opacity: 1, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.42, delay: prefersReducedMotion ? 0 : idx * 0.06, ease: EASE }}
                >
                  <div className="process-col-head">
                    <span className="process-big-num">{item.number}</span>
                    <span className="process-phase">{item.phase}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="process-desc">{item.desc}</p>
                  <ul className="process-list">
                    {item.deliverables.map((deliv) => (
                      <li key={deliv}>
                        <Check size={14} />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </m.article>
              ))}
            </div>

            <div className="deliverables-vault" role="group" aria-label="Cam kết khi bàn giao dự án">
              <div className="deliverables-head">
                <span>BÀN GIAO SAU NGHIỆM THU</span>
                <strong>4 cam kết khi hoàn thành dự án</strong>
              </div>
              <div className="deliverables-grid">
                <div className="deliverable-item">
                  <span className="deliverable-icon" aria-hidden="true">
                    <Layers size={18} />
                  </span>
                  <div>
                    <h3>Thiết kế riêng theo thương hiệu</h3>
                    <p>Duyệt bản mẫu Desktop &amp; Mobile trước khi lập trình, không dùng theme đại trà.</p>
                  </div>
                </div>
                <div className="deliverable-item">
                  <span className="deliverable-icon" aria-hidden="true">
                    <Code2 size={18} />
                  </span>
                  <div>
                    <h3>100% mã nguồn &amp; quyền quản trị</h3>
                    <p>Bàn giao toàn bộ mã nguồn sạch và hướng dẫn kết nối tên miền, hosting do bạn đứng tên.</p>
                  </div>
                </div>
                <div className="deliverable-item">
                  <span className="deliverable-icon" aria-hidden="true">
                    <Gauge size={18} />
                  </span>
                  <div>
                    <h3>Tối ưu tốc độ &amp; header CSP</h3>
                    <p>Font WOFF2 tiếng Việt tự host, ảnh WebP/JPEG tối ưu, HTTPS/HSTS và header CSP &apos;self&apos; đã kiểm chứng trên bản live.</p>
                  </div>
                </div>
                <div className="deliverable-item">
                  <span className="deliverable-icon" aria-hidden="true">
                    <Headphones size={18} />
                  </span>
                  <div>
                    <h3>Hướng dẫn &amp; hỗ trợ 30 ngày</h3>
                    <p>Tài liệu vận hành rõ ràng kèm hỗ trợ kỹ thuật trực tiếp qua Zalo và Email.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04 — Pure White Architectural Budget Estimator + Obsidian Spec Sheet */}
        <ProjectBriefWizard
          selectedPlanId={selectedPlanId}
          onSelectPlanId={setSelectedPlanId}
          appliedConceptPreset={appliedConceptPreset}
          onApplyBrief={(summary) => {
            setAppliedBrief(summary);
            setBriefCopyStatus("");
          }}
        />

        {/* 05 — Pure White 2-Column Sticky Editorial FAQ */}
        <section className="section band-white" id="cau-hoi" aria-labelledby="faq-title">
          <div className="container">
            <div className="faq-split">
              <div className="faq-aside">
                <p className="section-kicker">05 / Hỏi đáp</p>
                <h2 id="faq-title">Câu hỏi thường gặp.</h2>
                <p className="faq-aside-lead">
                  Thời gian thực hiện, quyền sở hữu website và hỗ trợ sau bàn giao.
                </p>
                <a
                  className="btn btn-outline-ink btn-sm"
                  href={STUDIO_CONTACT.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hỏi qua Zalo <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="faq-list">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  const triggerId = `faq-trigger-${item.num}`;
                  const panelId = `faq-panel-${item.num}`;
                  return (
                    <div key={item.num} className={`faq-item${isOpen ? " is-open" : ""}`}>
                      <h3 className="faq-heading">
                        <button
                          id={triggerId}
                          type="button"
                          className="faq-trigger"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                        >
                          <span className="faq-num">{item.num}</span>
                          <span className="faq-question">{item.question}</span>
                          <span className="faq-toggle-icon" aria-hidden="true">
                            {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                          </span>
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <m.div
                            id={panelId}
                            role="region"
                            aria-labelledby={triggerId}
                            initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE }}
                            className="faq-body-wrap"
                          >
                            <p className="faq-answer">{item.answer}</p>
                          </m.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 06 — Full-Bleed Matte Obsidian Closing Statement */}
        <section className="section band-obsidian contact-section" id="brief" aria-labelledby="contact-title">
          <div className="container">
            <div className="contact-grid">
              <div className="contact-left">
                <p className="section-kicker section-kicker--dark">06 / Trao đổi trực tiếp</p>
                <h2 id="contact-title">
                  Bạn muốn làm{" "}
                  <span className="contact-title-accent">website gì?</span>
                </h2>
                <p className="contact-lead">
                  Nhắn Zalo hoặc gọi để trao đổi nhanh. Nếu đã có tài liệu dự án, bạn có thể gửi qua email.
                </p>

                {appliedBrief && (
                  <div className="applied-brief-box">
                    <div className="applied-brief-head">
                      <span>TÓM TẮT DỰ TRÙ CỦA BẠN</span>
                      <button
                        type="button"
                        className="applied-brief-copy"
                        onClick={handleCopyAppliedBrief}
                      >
                        <Copy size={12} /> Sao chép
                      </button>
                    </div>
                    <p>{appliedBrief}</p>
                    {briefCopyStatus && (
                      <span className="applied-brief-status" role="status" aria-live="polite">
                        {briefCopyStatus}
                      </span>
                    )}
                  </div>
                )}

                <div className="contact-actions">
                  <a
                    className="btn btn-accent btn-lg"
                    href={STUDIO_CONTACT.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={16} aria-hidden="true" /> Nhắn Zalo ngay <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <a
                    className="btn btn-dark-outline btn-lg"
                    href={`mailto:${STUDIO_CONTACT.email}`}
                  >
                    <Mail size={16} aria-hidden="true" /> Gửi email
                  </a>
                </div>
              </div>

              <m.div
                className="contact-info-card"
                initial={prefersReducedMotion ? false : { opacity: 1, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.48, ease: EASE }}
              >
                <span className="contact-info-label">ĐIỆN THOẠI</span>
                <div className="contact-phone-row">
                  <a className="contact-phone-display" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
                    {STUDIO_CONTACT.phoneDisplay}
                  </a>
                  <button type="button" className="btn btn-dark-outline btn-sm" onClick={handleCopyPhone}>
                    <Copy size={14} aria-hidden="true" /> Sao chép số
                  </button>
                </div>
                {phoneCopyStatus && <p className="contact-status" role="status">{phoneCopyStatus}</p>}
                <dl className="contact-details">
                  <div>
                    <dt>Email làm việc</dt>
                    <dd>
                      <div className="contact-email-wrap">
                        <a className="contact-email" href={`mailto:${STUDIO_CONTACT.email}`}>
                          {STUDIO_CONTACT.email}
                        </a>
                        <button type="button" className="contact-copy-inline" onClick={handleCopyEmail}>
                          <Copy size={11} aria-hidden="true" /> Chép
                        </button>
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt>Giờ làm việc</dt>
                    <dd>Thứ 2 – Thứ 7 · 8:30 – 20:00</dd>
                  </div>
                  <div>
                    <dt>Chính sách dữ liệu</dt>
                    <dd>Không biểu mẫu · Không lưu máy chủ</dd>
                  </div>
                </dl>
                {emailCopyStatus && <p className="contact-status" role="status">{emailCopyStatus}</p>}
              </m.div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <a className="brand" href="#top" aria-label="Mở Web Studio, về đầu trang">
              <BrandLogo variant="dark" />
            </a>
            <p>Thiết kế và phát triển website doanh nghiệp — cấu trúc rõ ràng, vận hành ổn định và bàn giao 100% mã nguồn.</p>
          </div>

          <div className="footer-links">
            <a href="#mau-thiet-ke">Dự án mẫu</a>
            <a href="#dich-vu">Bảng giá</a>
            <a href="#quy-trinh">Quy trình</a>
            <a href="#tro-ly-du-an">Dự trù</a>
            <a href="#cau-hoi">Hỏi đáp</a>
            <a href="#brief">Liên hệ</a>
            <a href="/privacy.html">Thông tin dữ liệu</a>
            <a href="#top" className="footer-top-link">
              Về đầu trang <ArrowUp size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© 2026 {STUDIO_CONTACT.brand}</p>
          <p>Các thương hiệu trong website mẫu chỉ dùng để minh họa.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

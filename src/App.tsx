import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Phone,
  X
} from "lucide-react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { LiveConceptStudio } from "./components/LiveConceptStudio";
import { VisualCraftShowcase } from "./components/VisualCraftShowcase";
import { ProjectBriefWizard } from "./components/ProjectBriefWizard";
import {
  CONCEPTS,
  FAQS,
  PRICING_TIERS,
  PROCESS_STEPS,
  SERVICES,
  STUDIO_CONTACT
} from "./data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function App() {
  const [activeConceptId, setActiveConceptId] = useState<string>(CONCEPTS[0].id);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("business");
  const [wizardStep, setWizardStep] = useState<number>(0);
  const [appliedBrief, setAppliedBrief] = useState<string>("");
  const [activeProcessIdx, setActiveProcessIdx] = useState<number>(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [phoneCopyStatus, setPhoneCopyStatus] = useState<string>("");
  const [briefCopyStatus, setBriefCopyStatus] = useState<string>("");
  const [contactModalOpen, setContactModalOpen] = useState<boolean>(false);
  const [showBackTop, setShowBackTop] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 640);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!contactModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setContactModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [contactModalOpen]);

  const handleCopyPhone = async () => {
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(STUDIO_CONTACT.phoneRaw);
      setPhoneCopyStatus(`Đã sao chép số ${STUDIO_CONTACT.phoneDisplay}`);
    } catch {
      setPhoneCopyStatus("Trình duyệt chưa hỗ trợ sao chép tự động — hãy bấm gọi trực tiếp.");
    }
  };

  const handleCopyAppliedBrief = async () => {
    if (!appliedBrief) return;
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(appliedBrief);
      setBriefCopyStatus("Đã sao chép bản brief — dán ngay vào Zalo.");
    } catch {
      setBriefCopyStatus("Không thể sao chép tự động — hãy bôi đen đoạn brief phía trên.");
    }
  };

  const activeProcess = PROCESS_STEPS[activeProcessIdx] ?? PROCESS_STEPS[0];

  return (
    <div className="app-root">
      <a className="skip-link" href="#main">
        Bỏ qua điều hướng
      </a>

      <Navbar />

      <main id="main">
        {/* Hero — Architectural Warm Alabaster */}
        <Hero onSelectConcept={setActiveConceptId} />

        {/* 01 — Live Concept Preview Studio (Dark Gallery Cinema Band) */}
        <LiveConceptStudio
          activeConceptId={activeConceptId}
          onSelectConcept={setActiveConceptId}
        />

        {/* 02 — Architectural Craft & Wireframe Comparison (Warm Alabaster) */}
        <VisualCraftShowcase />

        {/* 03 — Services & Pricing (Pure White Swiss Editorial) */}
        <section className="section band-white services-section" id="dich-vu" aria-labelledby="services-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">03 / Hạng mục triển khai</p>
                <h2 id="services-title">
                  Năm mô hình website,
                  <br />
                  <span className="ink-muted">một tiêu chuẩn hoàn thiện.</span>
                </h2>
              </div>
              <p className="section-intro">
                Từ trang đích chiến dịch đến website doanh nghiệp, cửa hàng trực tuyến và web app nội bộ — mọi dự án đều được tổ chức cấu trúc nội dung trước khi thiết kế.
              </p>
            </div>

            <div className="services-list" role="list">
              {SERVICES.map((service) => (
                <article key={service.index} role="listitem" className="service-row">
                  <span className="service-index">{service.index}</span>
                  <div className="service-copy">
                    <h3>{service.name}</h3>
                    <p>{service.desc}</p>
                    <span className="service-ideal">Phù hợp: {service.idealFor}</span>
                  </div>
                  <div className="service-meta">
                    <strong className="service-price">{service.price}</strong>
                    <span className="service-time">{service.timeline}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Table (Pure White with High-Contrast Obsidian Center Column) */}
        <section className="section band-white pricing-section" id="bang-gia" aria-labelledby="pricing-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Bảng giá khởi điểm</p>
                <h2 id="pricing-title">
                  Minh bạch từ đầu,
                  <br />
                  <span className="ink-muted">không chi phí ẩn.</span>
                </h2>
              </div>
              <p className="section-intro">
                Mức giá khởi điểm theo từng quy mô. Chọn một gói để đưa trực tiếp xuống công cụ cấu hình dự trù 4 bước bên dưới.
              </p>
            </div>

            <div className="pricing-grid">
              {PRICING_TIERS.map((tier) => {
                const isSelected = selectedPlanId === tier.id;
                return (
                  <article
                    key={tier.id}
                    className={`pricing-card${tier.featured ? " is-featured" : ""}${isSelected ? " is-selected" : ""}`}
                  >
                    <div className="pricing-top">
                      <span className="pricing-kicker">{tier.kicker}</span>
                      {tier.featured && <span className="pricing-badge">Phổ biến cho SME</span>}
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
                          <Check size={14} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href="#tro-ly-du-an"
                      className={`btn ${tier.featured ? "btn-light" : "btn-dark"} pricing-cta`}
                      onClick={() => {
                        setSelectedPlanId(tier.id);
                        setWizardStep(2);
                      }}
                    >
                      Cấu hình gói này <ArrowRight size={14} />
                    </a>
                  </article>
                );
              })}
            </div>
            <p className="pricing-footnote">
              Cần Web app theo yêu cầu hoặc cổng vận hành nội bộ? Phạm vi kỹ thuật từ <strong>40 triệu đồng</strong> — trao đổi trực tiếp qua Zalo để nhận kiến trúc đề xuất.
            </p>
          </div>
        </section>

        {/* 04 — 4-Step Project Brief & Budget Wizard (Warm Alabaster) */}
        <ProjectBriefWizard
          step={wizardStep}
          onStepChange={setWizardStep}
          selectedPlanId={selectedPlanId}
          onSelectPlanId={setSelectedPlanId}
          onApplyBrief={(summary) => {
            setAppliedBrief(summary);
            setBriefCopyStatus("");
          }}
        />

        {/* 05 — 4-Step Interactive Process (Pure White) */}
        <section className="section band-white process-section" id="quy-trinh" aria-labelledby="process-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">05 / Quy trình làm việc</p>
                <h2 id="process-title">
                  Bốn chặng rõ ràng,
                  <br />
                  <span className="ink-muted">duyệt từng mốc trước khi code.</span>
                </h2>
              </div>
              <p className="section-intro">
                Mỗi chặng đều có đầu ra cụ thể để bạn kiểm soát tiến độ, chất lượng giao diện và quyền sở hữu toàn bộ tài sản số.
              </p>
            </div>

            <div className="process-layout">
              <div className="process-steps" role="tablist" aria-label="Bốn chặng quy trình triển khai">
                {PROCESS_STEPS.map((item, idx) => {
                  const isActive = idx === activeProcessIdx;
                  return (
                    <button
                      key={item.number}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`process-step-btn${isActive ? " is-active" : ""}`}
                      onClick={() => setActiveProcessIdx(idx)}
                    >
                      <span className="process-num">{item.number}</span>
                      <div className="process-step-text">
                        <span className="process-phase">{item.phase}</span>
                        <strong>{item.title}</strong>
                        <p>{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="process-detail" role="tabpanel">
                <motion.div
                  key={activeProcess.number}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: EASE }}
                  className="process-detail-sheet"
                >
                  <span className="process-detail-badge">
                    Chặng {activeProcess.number} · {activeProcess.phase}
                  </span>
                  <h3>{activeProcess.heading}</h3>
                  <ul className="process-deliverables">
                    {activeProcess.deliverables.map((deliv) => (
                      <li key={deliv}>
                        <Check size={15} />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* 06 — Minimal Hairline FAQ Accordion (Warm Alabaster for clean section separation) */}
        <section className="section band-alabaster faq-section" id="cau-hoi" aria-labelledby="faq-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">06 / Câu hỏi thường gặp</p>
                <h2 id="faq-title">
                  Giải đáp thẳng thắn
                  <br />
                  <span className="ink-muted">trước khi hợp tác.</span>
                </h2>
              </div>
              <p className="section-intro">
                Những câu hỏi thường gặp về thời gian triển khai, tên miền, quyền sở hữu mã nguồn và khả năng nâng cấp sau bàn giao.
              </p>
            </div>

            <div className="faq-list">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.num} className={`faq-item${isOpen ? " is-open" : ""}`}>
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    >
                      <span className="faq-num">{item.num}</span>
                      <span className="faq-question">{item.question}</span>
                      <ChevronDown className="faq-chevron" size={18} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EASE }}
                          className="faq-body-wrap"
                        >
                          <p className="faq-answer">{item.answer}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 07 — Full-Bleed Architectural Closing Contact Band (Deep Obsidian) */}
        <section className="section band-dark contact-section" id="brief" aria-labelledby="contact-title">
          <div className="container">
            <div className="contact-editorial">
              <div className="contact-left">
                <p className="eyebrow">07 / Liên hệ trực tiếp</p>
                <h2 id="contact-title">
                  Bắt đầu cuộc trò chuyện
                  <br />
                  <span className="ink-muted">về website tiếp theo của bạn.</span>
                </h2>
                <p className="contact-lead">
                  Không biểu mẫu phức tạp, không thu thập dữ liệu ngầm. Nhắn trực tiếp qua Zalo hoặc gọi điện để chốt hướng thiết kế và báo giá chi tiết.
                </p>

                {appliedBrief && (
                  <div className="applied-brief-box">
                    <div className="applied-brief-head">
                      <span>Brief bạn vừa cấu hình</span>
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
                    className="btn btn-light"
                    href={STUDIO_CONTACT.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={16} /> Nhắn Zalo ngay <ArrowUpRight size={15} />
                  </a>
                  <a className="btn btn-light-outline" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
                    <Phone size={15} /> Gọi {STUDIO_CONTACT.phoneDisplay}
                  </a>
                </div>

                <div className="contact-utility-links">
                  <button type="button" className="text-link-btn" onClick={handleCopyPhone}>
                    <Copy size={13} /> Sao chép số điện thoại
                  </button>
                  <span aria-hidden="true">·</span>
                  <button type="button" className="text-link-btn" onClick={() => setContactModalOpen(true)}>
                    Xem thông tin kênh liên hệ
                  </button>
                </div>

                {phoneCopyStatus && (
                  <p className="contact-status" role="status" aria-live="polite">
                    {phoneCopyStatus}
                  </p>
                )}
              </div>

              <div className="contact-right">
                <span className="contact-number-label">HOTLINE &amp; ZALO TRỰC TIẾP</span>
                <a className="contact-big-number" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
                  {STUDIO_CONTACT.phoneDisplay}
                </a>
                <dl className="contact-ledger">
                  <div>
                    <dt>Zalo tư vấn</dt>
                    <dd>zalo.me/{STUDIO_CONTACT.phoneRaw}</dd>
                  </div>
                  <div>
                    <dt>Giờ phản hồi</dt>
                    <dd>8:30 – 20:00 · Trong ngày làm việc</dd>
                  </div>
                  <div>
                    <dt>Minh bạch dữ liệu</dt>
                    <dd>Không form · Không lưu thông tin cá nhân</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <a className="brand brand--light" href="#top">
              <span className="brand-dot" aria-hidden="true" />
              <span className="brand-name">
                Mở Web<span> Studio</span>
              </span>
            </a>
            <p>Thiết kế &amp; phát triển website chuẩn quốc tế — rõ cấu trúc, mượt 60fps và bàn giao toàn quyền mã nguồn.</p>
          </div>

          <div className="footer-links">
            <a href="#mau-thiet-ke">9 Concept</a>
            <a href="#trai-nghiem">Chuẩn mực</a>
            <a href="#dich-vu">Dịch vụ</a>
            <a href="#bang-gia">Bảng giá</a>
            <a href="#tro-ly-du-an">Dự trù</a>
            <a href="/privacy.html">Thông tin dữ liệu</a>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© {STUDIO_CONTACT.brand} · Hotline / Zalo: {STUDIO_CONTACT.phoneDisplay}</p>
          <p>09 concept tự xây dựng · Thiết kế và phát triển với sự minh bạch.</p>
        </div>
      </footer>

      {/* Direct Contact Modal */}
      <AnimatePresence>
        {contactModalOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setContactModalOpen(false)}
          >
            <motion.div
              className="modal-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-modal-title"
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="modal-head">
                <h3 id="contact-modal-title">Liên hệ trực tiếp {STUDIO_CONTACT.brand}</h3>
                <button
                  type="button"
                  className="modal-close"
                  aria-label="Đóng hộp thoại liên hệ"
                  onClick={() => setContactModalOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <p className="modal-desc">
                Website không thu thập dữ liệu qua biểu mẫu. Bạn có thể nhắn trực tiếp qua Zalo hoặc gọi điện thoại để trao đổi phạm vi dự án:
              </p>
              <div className="modal-actions">
                <a
                  className="btn btn-dark"
                  href={STUDIO_CONTACT.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={15} /> Mở Zalo ({STUDIO_CONTACT.phoneDisplay})
                </a>
                <a className="btn btn-outline" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
                  <Phone size={15} /> Gọi {STUDIO_CONTACT.phoneDisplay}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back to Top */}
      <AnimatePresence>
        {showBackTop && (
          <motion.a
            href="#top"
            className="back-to-top"
            aria-label="Lên đầu trang"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
          >
            <ArrowUp size={17} />
          </motion.a>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

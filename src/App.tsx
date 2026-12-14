import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Phone
} from "lucide-react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { LiveConceptStudio } from "./components/LiveConceptStudio";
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
  const [appliedBrief, setAppliedBrief] = useState<string>("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [phoneCopyStatus, setPhoneCopyStatus] = useState<string>("");
  const [briefCopyStatus, setBriefCopyStatus] = useState<string>("");

  const specializedServices = SERVICES.slice(3);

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

  return (
    <div className="app-root">
      <a className="skip-link" href="#main">
        Bỏ qua điều hướng
      </a>

      <Navbar />

      <main id="main">
        {/* Hero — Kinetic Split-Stage with 3D Multi-Device Proof & Trust Commitments */}
        <Hero onSelectConcept={setActiveConceptId} />

        {/* 01 — Live Concept Preview Studio (Dark Gallery Cinema Band) */}
        <LiveConceptStudio
          activeConceptId={activeConceptId}
          onSelectConcept={setActiveConceptId}
        />

        {/* 02 — Unified Services & Pricing (Pure White — Zero Duplication) */}
        <section className="section band-white pricing-section" id="dich-vu" aria-labelledby="pricing-title">
          <div className="container" id="bang-gia">
            <div className="section-head">
              <div>
                <p className="eyebrow">02 / Dịch vụ &amp; bảng giá minh bạch</p>
                <h2 id="pricing-title">
                  Chi phí rõ từ đầu,
                  <br />
                  <span className="ink-muted">không phát sinh ẩn.</span>
                </h2>
              </div>
              <p className="section-intro">
                Ba gói nền tảng phổ biến cùng hai phạm vi triển khai chuyên biệt cho đặt lịch và web app. Chọn bất kỳ gói nào để tùy chỉnh chi tiết ở công cụ dự trù ngay bên dưới.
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
                      onClick={() => setSelectedPlanId(tier.id)}
                    >
                      Chọn &amp; tính dự trù <ArrowRight size={14} />
                    </a>
                  </article>
                );
              })}
            </div>

            {/* Compact Specialized Scope Strip (Services 04 & 05 — Zero Repetition) */}
            <div className="specialized-strip" role="list" aria-label="Phạm vi triển khai chuyên biệt">
              {specializedServices.map((service) => (
                <article key={service.index} role="listitem" className="specialized-row">
                  <span className="service-index">{service.index}</span>
                  <div className="service-copy">
                    <h3>{service.name}</h3>
                    <p>{service.desc}</p>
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

        {/* 03 — Single-Screen Apple Configurator (Warm Alabaster) */}
        <ProjectBriefWizard
          selectedPlanId={selectedPlanId}
          onSelectPlanId={setSelectedPlanId}
          onApplyBrief={(summary) => {
            setAppliedBrief(summary);
            setBriefCopyStatus("");
          }}
        />

        {/* 04 — Compact 4-Column Process Grid (Pure White) */}
        <section className="section band-white process-section" id="quy-trinh" aria-labelledby="process-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">04 / Quy trình 4 chặng</p>
                <h2 id="process-title">
                  Rõ ràng từng mốc,
                  <br />
                  <span className="ink-muted">duyệt giao diện trước khi code.</span>
                </h2>
              </div>
              <p className="section-intro">
                Mọi dự án đều đi qua 4 chặng cố định với đầu ra rõ ràng để bạn kiểm soát chất lượng, tiến độ và quyền sở hữu.
              </p>
            </div>

            <div className="process-grid">
              {PROCESS_STEPS.map((item) => (
                <article key={item.number} className="process-col">
                  <div className="process-col-head">
                    <span className="process-num">{item.number}</span>
                    <span className="process-phase">{item.phase}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="process-col-desc">{item.desc}</p>
                  <ul className="process-col-list">
                    {item.deliverables.map((deliv) => (
                      <li key={deliv}>
                        <Check size={13} />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 05 — Hairline FAQ Accordion (Warm Alabaster) */}
        <section className="section band-alabaster faq-section" id="cau-hoi" aria-labelledby="faq-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">05 / Câu hỏi thường gặp</p>
                <h2 id="faq-title">
                  Giải đáp thẳng thắn
                  <br />
                  <span className="ink-muted">trước khi hợp tác.</span>
                </h2>
              </div>
              <p className="section-intro">
                Thông tin rõ ràng về tiến độ, tên miền, quyền sở hữu mã nguồn và khả năng nâng cấp sau bàn giao.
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
                          transition={{ duration: 0.24, ease: EASE }}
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

        {/* 06 — Closing Architectural Contact Band (Deep Obsidian) */}
        <section className="section band-dark contact-section" id="brief" aria-labelledby="contact-title">
          <div className="container">
            <div className="contact-editorial">
              <div className="contact-left">
                <p className="eyebrow">06 / Liên hệ trực tiếp</p>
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
            <a href="#dich-vu">Dịch vụ &amp; Giá</a>
            <a href="#tro-ly-du-an">Dự trù</a>
            <a href="#quy-trinh">Quy trình</a>
            <a href="/privacy.html">Thông tin dữ liệu</a>
            <a href="#top" className="footer-top-link">
              Lên đầu trang <ArrowUp size={13} />
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© {STUDIO_CONTACT.brand} · Hotline / Zalo: {STUDIO_CONTACT.phoneDisplay}</p>
          <p>09 concept tự xây dựng · Thiết kế và phát triển với sự minh bạch.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

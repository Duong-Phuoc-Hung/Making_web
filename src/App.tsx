import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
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
  MessageCircle,
  Minus,
  Phone,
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
  const [selectedPlanId, setSelectedPlanId] = useState<string>("business");
  const [hoveredPlanId, setHoveredPlanId] = useState<string | null>(null);
  const [appliedBrief, setAppliedBrief] = useState<string>("");
  const [appliedConceptPreset, setAppliedConceptPreset] = useState<ConceptPreset | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [phoneCopyStatus, setPhoneCopyStatus] = useState<string>("");
  const [briefCopyStatus, setBriefCopyStatus] = useState<string>("");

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

  const handleCopyAppliedBrief = async () => {
    if (!appliedBrief) return;
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(appliedBrief);
      setBriefCopyStatus("Đã sao chép yêu cầu — bạn có thể dán trực tiếp vào Zalo.");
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

      <main id="main">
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
                <h2 id="pricing-title">Chi phí minh bạch theo đúng quy mô sản phẩm.</h2>
              </div>
              <p className="section-intro">
                Trọn gói từ thiết kế đến lập trình, không phát sinh chi phí ẩn. Chọn một gói để đưa trực tiếp xuống phiếu dự trù ngân sách bên dưới.
              </p>
            </div>

            <div
              className="pricing-ledger"
              onMouseLeave={() => setHoveredPlanId(null)}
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
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE }}
                  >
                    <div className="pricing-top">
                      <span className="pricing-kicker">{tier.kicker}</span>
                      {tier.featured && <span className="pricing-badge">Khuyên dùng</span>}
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
                          <Check size={15} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href="#tro-ly-du-an"
                      className={`btn ${isSpotlight ? "btn-accent" : "btn-outline-ink"} pricing-cta`}
                      onClick={() => setSelectedPlanId(tier.id)}
                    >
                      Chọn gói &amp; dự trù <ArrowRight size={14} />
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
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 03 — Pure White Architectural Budget Estimator + Obsidian Spec Sheet */}
        <ProjectBriefWizard
          selectedPlanId={selectedPlanId}
          onSelectPlanId={setSelectedPlanId}
          appliedConceptPreset={appliedConceptPreset}
          onApplyBrief={(summary) => {
            setAppliedBrief(summary);
            setBriefCopyStatus("");
          }}
        />

        {/* 04 — Warm Alabaster Architectural Process Timeline + Obsidian Deliverables Vault */}
        <section className="section band-alabaster" id="quy-trinh" aria-labelledby="process-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="section-kicker">04 / Quy trình triển khai</p>
                <h2 id="process-title">Bốn chặng làm việc rõ ràng, nghiệm thu từng mốc.</h2>
              </div>
              <p className="section-intro">
                Mỗi giai đoạn đều có sản phẩm trực quan để doanh nghiệp duyệt trước khi chuyển sang bước tiếp theo.
              </p>
            </div>

            <div className="process-ledger">
              {PROCESS_STEPS.map((item, idx) => (
                <m.article
                  key={item.number}
                  className="process-col"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE }}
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

            <div className="deliverables-vault" role="group" aria-label="Bộ hồ sơ bàn giao sản phẩm hoàn chỉnh">
              <div className="deliverables-head">
                <span>HỒ SƠ BÀN GIAO SẢN PHẨM THỰC TẾ</span>
                <strong>04 hạng mục doanh nghiệp toàn quyền sở hữu sau nghiệm thu</strong>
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
                    <h3>100% mã nguồn &amp; tên miền</h3>
                    <p>Bàn giao toàn bộ source code sạch, tài khoản hosting và quyền quản trị cao nhất.</p>
                  </div>
                </div>
                <div className="deliverable-item">
                  <span className="deliverable-icon" aria-hidden="true">
                    <Gauge size={18} />
                  </span>
                  <div>
                    <h3>Kiểm định tốc độ &amp; bảo mật</h3>
                    <p>Tối ưu tốc độ tải trang, chuẩn SEO Google on-page và cấu hình sẵn HTTPS/CSP.</p>
                  </div>
                </div>
                <div className="deliverable-item">
                  <span className="deliverable-icon" aria-hidden="true">
                    <Headphones size={18} />
                  </span>
                  <div>
                    <h3>Hướng dẫn &amp; hỗ trợ 1-1</h3>
                    <p>Tài liệu vận hành trực quan kèm hỗ trợ kỹ thuật trực tiếp qua Zalo sau bàn giao.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 05 — Pure White 2-Column Sticky Editorial FAQ */}
        <section className="section band-white" id="cau-hoi" aria-labelledby="faq-title">
          <div className="container">
            <div className="faq-split">
              <div className="faq-aside">
                <p className="section-kicker">05 / Giải đáp trước khi khởi động</p>
                <h2 id="faq-title">Thông tin cần biết trước khi khởi động.</h2>
                <p className="faq-aside-lead">
                  Giải đáp thẳng thắn về thời gian hoàn thiện, quyền sở hữu tên miền, mã nguồn và hỗ trợ mở rộng về sau.
                </p>
                <a
                  className="btn btn-outline-ink btn-sm"
                  href={STUDIO_CONTACT.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hỏi trực tiếp qua Zalo <ArrowUpRight size={14} />
                </a>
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
                        <span className="faq-toggle-icon" aria-hidden="true">
                          {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <m.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: EASE }}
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
                  Bắt đầu dự án website{" "}
                  <span className="contact-title-accent">ngay hôm nay.</span>
                </h2>
                <p className="contact-lead">
                  Website không thu thập dữ liệu qua biểu mẫu. Nhắn trực tiếp Zalo hoặc gọi hotline để trao đổi cấu trúc và nhận báo giá chi tiết trong ngày.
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
                    <MessageCircle size={16} /> Nhắn Zalo ngay <ArrowUpRight size={15} />
                  </a>
                  <a className="btn btn-dark-outline btn-lg" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
                    <Phone size={15} /> Gọi {STUDIO_CONTACT.phoneDisplay}
                  </a>
                  <button type="button" className="btn btn-dark-outline btn-lg" onClick={handleCopyPhone}>
                    <Copy size={14} /> Sao chép số
                  </button>
                </div>

                {phoneCopyStatus && (
                  <p className="contact-status" role="status" aria-live="polite">
                    {phoneCopyStatus}
                  </p>
                )}
              </div>

              <div className="contact-info-card">
                <span className="contact-info-label">HOTLINE &amp; ZALO CHÍNH THỨC</span>
                <a className="contact-phone-display" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
                  {STUDIO_CONTACT.phoneDisplay}
                </a>
                <dl className="contact-details">
                  <div>
                    <dt>Zalo tư vấn</dt>
                    <dd>zalo.me/{STUDIO_CONTACT.phoneRaw}</dd>
                  </div>
                  <div>
                    <dt>Giờ làm việc</dt>
                    <dd>Thứ 2 – Thứ 7 · 8:30 – 20:00</dd>
                  </div>
                  <div>
                    <dt>Chính sách dữ liệu</dt>
                    <dd>Không form · Không lưu dữ liệu</dd>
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
            <a className="brand" href="#top" aria-label="Mở Web Studio, về đầu trang">
              <BrandLogo variant="dark" />
            </a>
            <p>Thiết kế và phát triển website doanh nghiệp — cấu trúc rõ ràng, vận hành ổn định và bàn giao 100% mã nguồn.</p>
          </div>

          <div className="footer-links">
            <a href="#mau-thiet-ke">Dự án mẫu</a>
            <a href="#dich-vu">Bảng giá</a>
            <a href="#tro-ly-du-an">Dự trù</a>
            <a href="#quy-trinh">Quy trình</a>
            <a href="/privacy.html">Thông tin dữ liệu</a>
            <a href="#top" className="footer-top-link">
              Về đầu trang <ArrowUp size={13} />
            </a>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© {STUDIO_CONTACT.brand} · Hotline / Zalo: {STUDIO_CONTACT.phoneDisplay}</p>
          <p>09 mẫu concept minh họa · Thiết kế và phát triển với sự minh bạch.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

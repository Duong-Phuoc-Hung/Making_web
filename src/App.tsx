import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Gauge,
  Headphones,
  Layers,
  MessageCircle,
  Phone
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
  STUDIO_CONTACT
} from "./data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function App() {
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
        {/* Minimalist Studio Mockup Hero */}
        <Hero />

        {/* Searchable 9-Demo Portfolio Grid + On-Demand Live Device Previewer */}
        <LiveConceptStudio />

        {/* Enterprise Services, Pricing Cards & Detailed Comparison Table */}
        <section className="section band-platinum" id="dich-vu" aria-labelledby="pricing-title">
          <div className="container" id="bang-gia">
            <div className="section-head">
              <div>
                <p className="section-label">Dịch vụ &amp; Bảng giá</p>
                <h2 id="pricing-title">Các gói triển khai chuẩn cho doanh nghiệp.</h2>
              </div>
              <p className="section-intro">
                Chi phí minh bạch ngay từ đầu, không phát sinh ẩn. Chọn một gói để đưa trực tiếp xuống bảng dự trù ngân sách bên dưới.
              </p>
            </div>

            <div className="pricing-grid">
              {PRICING_TIERS.map((tier, idx) => {
                const isSelected = selectedPlanId === tier.id;
                return (
                  <motion.article
                    key={tier.id}
                    className={`pricing-card${tier.featured ? " is-featured" : ""}${isSelected ? " is-selected" : ""}`}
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
                      className={`btn ${tier.featured ? "btn-primary" : "btn-outline"} pricing-cta`}
                      onClick={() => setSelectedPlanId(tier.id)}
                    >
                      Chọn gói &amp; dự trù <ArrowRight size={14} />
                    </a>
                  </motion.article>
                );
              })}
            </div>

            {/* Interactive Grouped Comparison Matrix (Design, Motion, Tech & Delivery) */}
            <ComparisonMatrix
              selectedPlanId={selectedPlanId}
              onSelectPlanId={setSelectedPlanId}
            />

            <div className="specialized-table" role="list" aria-label="Dịch vụ triển khai theo yêu cầu">
              {specializedServices.map((service) => (
                <article key={service.index} role="listitem" className="specialized-row">
                  <div className="specialized-copy">
                    <h3>{service.name}</h3>
                    <p>{service.desc}</p>
                  </div>
                  <div className="specialized-meta">
                    <strong>{service.price}</strong>
                    <span>{service.timeline}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Budget Estimator with 1-Click Copy + Open Zalo */}
        <ProjectBriefWizard
          selectedPlanId={selectedPlanId}
          onSelectPlanId={setSelectedPlanId}
          onApplyBrief={(summary) => {
            setAppliedBrief(summary);
            setBriefCopyStatus("");
          }}
        />

        {/* 4-Step Implementation Process */}
        <section className="section band-platinum" id="quy-trinh" aria-labelledby="process-title">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="section-label">Quy trình triển khai</p>
                <h2 id="process-title">Bốn bước làm việc minh bạch, kiểm soát từng mốc.</h2>
              </div>
              <p className="section-intro">
                Mỗi giai đoạn đều có hạng mục nghiệm thu rõ ràng trước khi chuyển sang bước tiếp theo.
              </p>
            </div>

            <div className="process-grid">
              {PROCESS_STEPS.map((item, idx) => (
                <motion.article
                  key={item.number}
                  className="process-card"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE }}
                >
                  <div className="process-card-top">
                    <span className="process-step-num">Bước {item.number}</span>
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
                </motion.article>
              ))}
            </div>

            <div className="deliverables-bar" aria-label="Bộ hồ sơ bàn giao sản phẩm hoàn chỉnh">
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

        {/* 2-Column Sticky FAQ Accordion */}
        <section className="section band-white" id="cau-hoi" aria-labelledby="faq-title">
          <div className="container">
            <div className="faq-split">
              <div className="faq-aside">
                <p className="section-label">Câu hỏi thường gặp</p>
                <h2 id="faq-title">Thông tin cần biết trước khi triển khai.</h2>
                <p className="faq-aside-lead">
                  Giải đáp thẳng thắn về thời gian bàn giao, tên miền, quyền sở hữu mã nguồn và bảo trì mở rộng.
                </p>
                <a
                  className="btn btn-outline btn-sm"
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
                        <span className="faq-question">{item.question}</span>
                        <ChevronDown className="faq-chevron" size={18} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: EASE }}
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
          </div>
        </section>

        {/* Crisp Dark Obsidian Closing Contact Band */}
        <section className="section band-dark contact-section" id="brief" aria-labelledby="contact-title">
          <div className="container">
            <div className="contact-grid">
              <div className="contact-left">
                <p className="section-label section-label--navy">Liên hệ tư vấn</p>
                <h2 id="contact-title">Trao đổi trực tiếp về dự án website của doanh nghiệp.</h2>
                <p className="contact-lead">
                  Website không thu thập thông tin qua biểu mẫu. Vui lòng nhắn trực tiếp qua Zalo hoặc gọi hotline để nhận tư vấn cấu trúc và báo giá chi tiết.
                </p>

                {appliedBrief && (
                  <div className="applied-brief-box">
                    <div className="applied-brief-head">
                      <span>Tóm tắt dự trù của bạn</span>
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
                    className="btn btn-primary"
                    href={STUDIO_CONTACT.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={16} /> Nhắn Zalo ngay <ArrowUpRight size={15} />
                  </a>
                  <a className="btn btn-navy-outline" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
                    <Phone size={15} /> Gọi {STUDIO_CONTACT.phoneDisplay}
                  </a>
                  <button type="button" className="btn btn-navy-outline" onClick={handleCopyPhone}>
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
                <span className="contact-info-label">KÊNH LIÊN HỆ CHÍNH THỨC</span>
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
            <p>Thiết kế và phát triển website doanh nghiệp — cấu trúc rõ ràng, vận hành ổn định và bàn giao toàn quyền mã nguồn.</p>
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

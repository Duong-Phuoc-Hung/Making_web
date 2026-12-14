import { useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  Gauge,
  Globe,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw
} from "lucide-react";
import {
  PRICING_TIERS,
  STUDIO_CONTACT,
  WIZARD_ADDONS,
  WIZARD_INDUSTRIES,
  WIZARD_STYLES
} from "../data/studioData";

interface ProjectBriefWizardProps {
  readonly selectedPlanId: string;
  readonly onSelectPlanId: (id: string) => void;
  readonly onApplyBrief: (summary: string) => void;
}

const EXTRA_PAGE_PRICE = 0.8;
const MAX_EXTRA_PAGES = 10;

const ADDON_ICONS: Record<string, typeof Globe> = {
  bilingual: Globe,
  seo: Gauge,
  content: FileText,
  booking: CalendarCheck
};

function formatMillions(val: number): string {
  return val.toFixed(1).replace(".", ",");
}

export function ProjectBriefWizard({
  selectedPlanId,
  onSelectPlanId,
  onApplyBrief
}: ProjectBriefWizardProps) {
  const [industry, setIndustry] = useState<string>(WIZARD_INDUSTRIES[0]);
  const [styleId, setStyleId] = useState<string>(WIZARD_STYLES[0].id);
  const [extraPages, setExtraPages] = useState<number>(0);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [copyStatus, setCopyStatus] = useState("");

  const activeTier = PRICING_TIERS.find((t) => t.id === selectedPlanId) ?? PRICING_TIERS[1];
  const activeStyle = WIZARD_STYLES.find((s) => s.id === styleId) ?? WIZARD_STYLES[0];
  const activeAddons = WIZARD_ADDONS.filter((a) => addonIds.includes(a.id));

  const extraPagesCost = Number((extraPages * EXTRA_PAGE_PRICE).toFixed(1));
  const addonsCost = activeAddons.reduce((sum, a) => sum + a.price, 0);
  const totalMillions = Number((activeTier.price + extraPagesCost + addonsCost).toFixed(1));
  const depositMillions = Number((totalMillions * 0.5).toFixed(1));

  const extraDays = activeAddons.reduce((sum, a) => sum + a.days, 0) + Math.ceil(extraPages / 2);
  const minDays = activeTier.daysMin + extraDays;
  const maxDays = activeTier.daysMax + extraDays;

  const hasCustomizations = extraPages > 0 || addonIds.length > 0;

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    setCopyStatus("");
  };

  const resetConfig = () => {
    setExtraPages(0);
    setAddonIds([]);
    setCopyStatus("");
  };

  const buildBriefText = () => {
    const extras: string[] = [];
    if (extraPages > 0) extras.push(`+${extraPages} trang phụ`);
    for (const a of activeAddons) extras.push(a.name);
    const extrasText = extras.length > 0 ? extras.join(", ") : "Gói tiêu chuẩn";
    return `Mở Web Studio — Yêu cầu báo giá: Ngành ${industry} | Phong cách: ${activeStyle.name} | Gói: ${activeTier.name} (${extrasText}) | Ước tính: ${formatMillions(totalMillions)} triệu đồng · ${minDays}–${maxDays} ngày làm việc.`;
  };

  const copySummary = async (): Promise<boolean> => {
    const text = buildBriefText();
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyBrief = async () => {
    const ok = await copySummary();
    setCopyStatus(
      ok
        ? "Đã sao chép bảng ước tính — bạn có thể dán thẳng vào Zalo."
        : "Trình duyệt chưa cấp quyền sao chép — vui lòng nhấn Chuyển xuống liên hệ."
    );
  };

  const handleCopyAndOpenZalo = async () => {
    const ok = await copySummary();
    onApplyBrief(buildBriefText());
    setCopyStatus(
      ok
        ? "Đã sao chép nội dung & mở Zalo — chỉ cần bấm Dán (Ctrl+V) để gửi."
        : "Đã mở Zalo — bạn có thể lấy nội dung ở phần Liên hệ bên dưới."
    );
    window.open(STUDIO_CONTACT.zaloUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="section band-white" id="tro-ly-du-an" aria-labelledby="wizard-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="section-label">Ước tính chi phí</p>
            <h2 id="wizard-title">Tính nhanh ngân sách &amp; thời gian triển khai.</h2>
          </div>
          <p className="section-intro">
            Chọn gói nền tảng, số trang mở rộng và tính năng cần có — bảng tổng hợp bên phải tự cập nhật chi phí trọn gói, mức đặt cọc và thời gian hoàn thiện ngay lập tức.
          </p>
        </div>

        <div className="est-layout">
          {/* Left Compact & Complete Configurator */}
          <div className="est-panel">
            {/* Row 1: Package Selection */}
            <div className="est-section">
              <div className="est-section-head">
                <h3>
                  <span className="est-step-badge">1</span> Gói nền tảng
                </h3>
                {hasCustomizations && (
                  <button type="button" className="btn-text-reset" onClick={resetConfig}>
                    <RotateCcw size={13} /> Đặt lại mặc định
                  </button>
                )}
              </div>
              <div className="est-tier-grid">
                {PRICING_TIERS.map((tier) => {
                  const active = tier.id === activeTier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      className={`est-tier-card${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => onSelectPlanId(tier.id)}
                    >
                      <div className="est-tier-top">
                        <strong>{tier.name}</strong>
                        <span className="tier-radio" aria-hidden="true">
                          {active && <Check size={11} />}
                        </span>
                      </div>
                      <span className="est-tier-sub">{tier.daysMin}–{tier.daysMax} ngày</span>
                      <span className="est-tier-price">{tier.priceDisplay} triệu</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: Clean 2-Column Selects + Extra Pages Stepper */}
            <div className="est-section">
              <div className="est-section-head">
                <h3>
                  <span className="est-step-badge">2</span> Ngành nghề, phong cách &amp; quy mô trang
                </h3>
              </div>
              <div className="est-fields-grid">
                <label className="est-field">
                  <span>Lĩnh vực hoạt động</span>
                  <span className="est-select-wrap">
                    <select
                      value={industry}
                      onChange={(event) => setIndustry(event.target.value)}
                      className="est-select"
                    >
                      {WIZARD_INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} className="est-select-chevron" aria-hidden="true" />
                  </span>
                </label>

                <label className="est-field">
                  <span>Định hướng giao diện</span>
                  <span className="est-select-wrap">
                    <select
                      value={styleId}
                      onChange={(event) => setStyleId(event.target.value)}
                      className="est-select"
                    >
                      {WIZARD_STYLES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} className="est-select-chevron" aria-hidden="true" />
                  </span>
                </label>

                <div className="est-field est-field--stepper">
                  <div className="est-slider-head">
                    <span>Thêm trang nội dung phụ (+0,8 tr / trang)</span>
                    <strong className={`est-slider-badge${extraPages > 0 ? " is-active" : ""}`}>
                      {extraPages === 0 ? "Theo gói chuẩn" : `+${extraPages} trang (+${formatMillions(extraPagesCost)} tr)`}
                    </strong>
                  </div>
                  <div className="est-slider-box">
                    <div className="est-slider-row">
                      <button
                        type="button"
                        className="est-step-btn"
                        aria-label="Giảm số trang phụ"
                        disabled={extraPages === 0}
                        onClick={() => setExtraPages((p) => Math.max(0, p - 1))}
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={MAX_EXTRA_PAGES}
                        step={1}
                        value={extraPages}
                        onChange={(event) => setExtraPages(Number(event.target.value))}
                        className="est-range"
                        style={{ "--range-pct": `${(extraPages / MAX_EXTRA_PAGES) * 100}%` } as CSSProperties}
                        aria-label="Chọn số trang nội dung phụ"
                      />
                      <button
                        type="button"
                        className="est-step-btn"
                        aria-label="Tăng số trang phụ"
                        disabled={extraPages >= MAX_EXTRA_PAGES}
                        onClick={() => setExtraPages((p) => Math.min(MAX_EXTRA_PAGES, p + 1))}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <div className="est-slider-ticks" aria-hidden="true">
                      <span>0</span>
                      <span>2</span>
                      <span>4</span>
                      <span>6</span>
                      <span>8</span>
                      <span>10 trang</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: Optional Feature Add-ons */}
            <div className="est-section">
              <div className="est-section-head">
                <h3>
                  <span className="est-step-badge">3</span> Tính năng mở rộng (tùy chọn)
                </h3>
              </div>
              <div className="addon-grid">
                {WIZARD_ADDONS.map((addon) => {
                  const active = addonIds.includes(addon.id);
                  const AddonIcon = ADDON_ICONS[addon.id] ?? Globe;
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      className={`addon-row${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => toggleAddon(addon.id)}
                    >
                      <span className="addon-icon" aria-hidden="true">
                        <AddonIcon size={16} />
                      </span>
                      <div className="addon-info">
                        <strong>{addon.name}</strong>
                        <span>+{formatMillions(addon.price)} tr · +{addon.days} ngày</span>
                      </div>
                      <span className="ios-switch" aria-hidden="true">
                        <span className="ios-switch-thumb" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Compact Obsidian Quote Card */}
          <aside className="est-quote-card" aria-live="polite">
            <div className="est-quote-top">
              <div className="est-quote-bar">
                <span>ƯỚC TÍNH TRỌN GÓI</span>
                <span className="est-days-pill">
                  <Clock size={12} aria-hidden="true" /> {minDays}–{maxDays} ngày
                </span>
              </div>

              <div className="est-price-display">
                <motion.strong
                  key={totalMillions}
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {formatMillions(totalMillions)}
                </motion.strong>
                <span>triệu đồng</span>
              </div>

              <div className="est-payment-split">
                <div className="est-split-cell">
                  <span>Đợt 1 · Khởi tạo (50%)</span>
                  <strong>{formatMillions(depositMillions)} tr</strong>
                </div>
                <div className="est-split-cell">
                  <span>Đợt 2 · Bàn giao (50%)</span>
                  <strong>{formatMillions(totalMillions - depositMillions)} tr</strong>
                </div>
              </div>

              <ul className="est-breakdown">
                <li>
                  <span>{activeTier.name}</span>
                  <strong>{activeTier.priceDisplay} tr</strong>
                </li>
                {extraPages > 0 && (
                  <li className="is-extra">
                    <span>+ {extraPages} trang nội dung phụ</span>
                    <strong>+{formatMillions(extraPagesCost)} tr</strong>
                  </li>
                )}
                {activeAddons.map((addon) => (
                  <li key={addon.id} className="is-extra">
                    <span>+ {addon.name}</span>
                    <strong>+{formatMillions(addon.price)} tr</strong>
                  </li>
                ))}
              </ul>

              <p className="est-context-line">
                {industry} · {activeStyle.name}
              </p>
            </div>

            <div className="est-quote-actions">
              <button type="button" className="btn btn-primary" onClick={handleCopyAndOpenZalo}>
                <MessageCircle size={15} /> Sao chép &amp; mở Zalo <ArrowUpRight size={14} />
              </button>
              <div className="est-secondary-row">
                <a
                  className="est-sub-btn"
                  href="#brief"
                  onClick={() => onApplyBrief(buildBriefText())}
                >
                  <ArrowDown size={13} /> Gửi qua liên hệ
                </a>
                <button type="button" className="est-sub-btn" onClick={handleCopyBrief}>
                  <Copy size={13} /> Sao chép báo giá
                </button>
              </div>
              {copyStatus && (
                <p className="summary-status" role="status" aria-live="polite">
                  {copyStatus}
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

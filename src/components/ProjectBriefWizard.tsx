import { useEffect, useRef, useState, type CSSProperties } from "react";
import { m, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarCheck2,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FilePenLine,
  Gauge,
  Globe,
  Languages,
  MessageCircle,
  MessagesSquare,
  Minus,
  Newspaper,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
  Zap
} from "lucide-react";
import {
  PRICING_TIERS,
  STUDIO_CONTACT,
  WIZARD_ADDONS,
  WIZARD_INDUSTRIES,
  WIZARD_STYLES,
  type ConceptPreset
} from "../data/studioData";

interface ProjectBriefWizardProps {
  readonly selectedPlanId: string;
  readonly onSelectPlanId: (id: string) => void;
  readonly onApplyBrief: (summary: string) => void;
  readonly appliedConceptPreset?: ConceptPreset | null;
}

type MotionTierId = "basic" | "interactive" | "cinematic";
type SpeedTierId = "standard" | "rush";

const EXTRA_PAGE_PRICE = 0.8;
const MAX_EXTRA_PAGES = 15;
const CUSTOM_INDUSTRY_LABEL = WIZARD_INDUSTRIES[WIZARD_INDUSTRIES.length - 1];

const MOTION_TIERS: readonly { id: MotionTierId; label: string; sub: string; price: number; days: number }[] = [
  { id: "basic", label: "Theo gói", sub: "0 tr · sẵn có", price: 0, days: 0 },
  { id: "interactive", label: "Cuộn nâng cao", sub: "+1,5 tr · +2 ngày", price: 1.5, days: 2 },
  { id: "cinematic", label: "Chuyển cảnh riêng", sub: "+3,5 tr · +4 ngày", price: 3.5, days: 4 }
];

const SPEED_TIERS: readonly { id: SpeedTierId; label: string; sub: string; multiplier: number; factor: number }[] = [
  { id: "standard", label: "Tiêu chuẩn", sub: "Tối ưu chi phí", multiplier: 1, factor: 1 },
  { id: "rush", label: "Ưu tiên gấp", sub: "-30% ngày · +20% phần build", multiplier: 1.2, factor: 0.7 }
];

function formatMillions(val: number): string {
  return val.toFixed(1).replace(".", ",");
}

function renderAddonIcon(id: string) {
  switch (id) {
    case "bilingual":
      return <Languages size={15} />;
    case "seo-speed":
      return <Gauge size={15} />;
    case "copywriting":
      return <FilePenLine size={15} />;
    case "booking-pay":
      return <CalendarCheck2 size={15} />;
    case "cms-blog":
      return <Newspaper size={15} />;
    case "chat-crm":
      return <MessagesSquare size={15} />;
    case "domain-mail":
      return <Globe size={15} />;
    default:
      return <Wrench size={15} />;
  }
}

export function ProjectBriefWizard({
  selectedPlanId,
  onSelectPlanId,
  onApplyBrief,
  appliedConceptPreset
}: ProjectBriefWizardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [industry, setIndustry] = useState<string>(WIZARD_INDUSTRIES[0]);
  const [customIndustry, setCustomIndustry] = useState<string>("");
  const [styleId, setStyleId] = useState<string>(WIZARD_STYLES[0].id);
  const [extraPages, setExtraPages] = useState<number>(0);
  const [motionId, setMotionId] = useState<MotionTierId>("basic");
  const [speedId, setSpeedId] = useState<SpeedTierId>("standard");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState<string>("");
  const [copyStatus, setCopyStatus] = useState("");
  const [presetLabel, setPresetLabel] = useState<string>("");
  const lastAppliedNonceRef = useRef<number | null>(null);

  useEffect(() => {
    if (!copyStatus) return undefined;
    const timer = window.setTimeout(() => setCopyStatus(""), 3500);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  useEffect(() => {
    if (!appliedConceptPreset) return;
    if (lastAppliedNonceRef.current === appliedConceptPreset.nonce) return;
    lastAppliedNonceRef.current = appliedConceptPreset.nonce;
    setIndustry(appliedConceptPreset.industry);
    setStyleId(appliedConceptPreset.styleId);
    setCustomIndustry("");
    setPresetLabel(appliedConceptPreset.conceptName);
    setCopyStatus("");
  }, [appliedConceptPreset]);

  const activeTier = PRICING_TIERS.find((t) => t.id === selectedPlanId) ?? PRICING_TIERS[1];
  const activeStyle = WIZARD_STYLES.find((s) => s.id === styleId) ?? WIZARD_STYLES[0];
  const activeMotion = MOTION_TIERS.find((m) => m.id === motionId) ?? MOTION_TIERS[0];
  const activeSpeed = SPEED_TIERS.find((s) => s.id === speedId) ?? SPEED_TIERS[0];
  const activeAddons = WIZARD_ADDONS.filter((a) => addonIds.includes(a.id));

  const isCustomIndustry = industry === CUSTOM_INDUSTRY_LABEL;
  const resolvedIndustry =
    isCustomIndustry && customIndustry.trim()
      ? customIndustry.trim()
      : industry;

  const extraPagesCost = Number((extraPages * EXTRA_PAGE_PRICE).toFixed(1));
  const addonsCost = activeAddons.reduce((sum, a) => sum + a.price, 0);
  // Apply the +20% rush surcharge strictly to build-time scope; exclude maintenance retainers (days === 0).
  const rushEligibleAddonsCost = activeAddons
    .filter((a) => a.days > 0)
    .reduce((sum, a) => sum + a.price, 0);
  const rushEligibleSubtotal = Number(
    (activeTier.price + extraPagesCost + activeMotion.price + rushEligibleAddonsCost).toFixed(1)
  );
  const subtotal = Number((activeTier.price + extraPagesCost + activeMotion.price + addonsCost).toFixed(1));
  const rushFee = activeSpeed.id === "rush" ? Number((rushEligibleSubtotal * 0.2).toFixed(1)) : 0;
  const totalMillions = Number((subtotal + rushFee).toFixed(1));
  const depositMillions = Number((totalMillions * 0.5).toFixed(1));
  const balanceMillions = Number((totalMillions - depositMillions).toFixed(1));

  const extraDays =
    activeAddons.reduce((sum, a) => sum + a.days, 0) +
    activeMotion.days +
    Math.ceil(extraPages / 2);
  const minDays = Math.max(3, Math.round((activeTier.daysMin + extraDays) * activeSpeed.factor));
  const maxDays = Math.max(minDays + 2, Math.round((activeTier.daysMax + extraDays) * activeSpeed.factor));

  const hasCustomizations =
    extraPages > 0 ||
    motionId !== "basic" ||
    speedId !== "standard" ||
    addonIds.length > 0 ||
    customNote.trim().length > 0 ||
    customIndustry.trim().length > 0;

  const sliderPct = `${(extraPages / MAX_EXTRA_PAGES) * 100}%`;

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    setCopyStatus("");
  };

  const resetConfig = () => {
    setExtraPages(0);
    setMotionId("basic");
    setSpeedId("standard");
    setAddonIds([]);
    setCustomIndustry("");
    setCustomNote("");
    setPresetLabel("");
    setCopyStatus("");
  };

  const buildBriefText = () => {
    const extras: string[] = [];
    if (extraPages > 0) extras.push(`+${extraPages} trang phụ`);
    if (activeMotion.price > 0) extras.push(`Hiệu ứng ${activeMotion.label}`);
    if (activeSpeed.id === "rush") extras.push("Triển khai gấp (-30% thời gian)");
    for (const a of activeAddons) extras.push(a.name);
    const extrasText = extras.length > 0 ? extras.join(", ") : "Cấu hình tiêu chuẩn";
    const notePart = customNote.trim() ? ` | Ghi chú riêng: ${customNote.trim()}` : "";
    return `Mở Web Studio — Dự trù tùy chỉnh: Ngành ${resolvedIndustry} | Phong cách: ${activeStyle.name} | Gói: ${activeTier.name} (${extrasText})${notePart} | Ước tính: ${formatMillions(totalMillions)} triệu đồng · ${minDays}–${maxDays} ngày.`;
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
        ? "Đã sao chép bảng dự trù — dán vào Zalo hoặc email để trao đổi."
        : "Trình duyệt chưa cấp quyền sao chép — chọn Xem tại mục liên hệ."
    );
  };

  const handleCopyAndOpenZalo = () => {
    const summary = buildBriefText();
    onApplyBrief(summary);
    void copySummary().then((ok) => {
      setCopyStatus(
        ok
          ? "Đã sao chép & mở Zalo — dán nội dung vừa sao chép vào tin nhắn."
          : "Đã mở Zalo — bạn có thể lấy nội dung tóm tắt tại mục Liên hệ bên dưới."
      );
    });
  };

  return (
    <section className="section band-white" id="tro-ly-du-an" aria-labelledby="wizard-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="section-kicker">04 / Dự trù phạm vi &amp; Chi phí</p>
            <h2 id="wizard-title">Ước tính chi phí &amp; thời gian dự kiến.</h2>
          </div>
          <p className="section-intro">
            Chọn gói, số trang, tiến độ và {WIZARD_ADDONS.length} tính năng mở rộng để xem chi phí và thời gian dự kiến (chưa gồm tên miền và hosting).
          </p>
        </div>

        <div className="est-layout">
          {/* Left Ultra-Compact Full-Customization Configurator */}
          <div className="est-panel est-panel--compact">
            {presetLabel && (
              <div className="est-preset-banner" role="status">
                <span>Đang áp dụng định hướng từ mẫu {presetLabel}</span>
                <button
                  type="button"
                  className="est-preset-clear"
                  onClick={() => setPresetLabel("")}
                >
                  <X size={12} aria-hidden="true" /> Bỏ gắn mẫu
                </button>
              </div>
            )}

            {/* Row 1: Package + Inline Extra Pages */}
            <div className="est-section">
              <div className="est-section-head">
                <h3>
                  <span className="est-step-badge">01</span> Gói nền tảng &amp; quy mô trang
                </h3>
                {hasCustomizations && (
                  <button type="button" className="btn-text-reset" onClick={resetConfig}>
                    <RotateCcw size={12} /> Đặt lại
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
                      onClick={() => {
                        onSelectPlanId(tier.id);
                        setPresetLabel("");
                      }}
                    >
                      <div className="est-tier-top">
                        <strong>{tier.name}</strong>
                        <span className="tier-radio" aria-hidden="true">
                          {active && <Check size={10} strokeWidth={3} />}
                        </span>
                      </div>
                      <div className="est-tier-bottom">
                        <span className="est-tier-price">{tier.priceDisplay} tr</span>
                        <span className="est-tier-sub">{tier.daysMin}–{tier.daysMax} ngày</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="est-inline-slider">
                <div className="est-slider-head">
                  <label htmlFor="est-extra-pages">Thêm trang nội dung phụ (+0,8 tr / trang)</label>
                  <strong className={`est-slider-badge${extraPages > 0 ? " is-active" : ""}`}>
                    {extraPages === 0
                      ? "Theo gói chuẩn"
                      : `+${extraPages} trang (+${formatMillions(extraPagesCost)} tr)`}
                  </strong>
                </div>
                <div className="est-slider-row">
                  <button
                    type="button"
                    className="est-step-btn"
                    aria-label="Giảm số trang phụ"
                    disabled={extraPages === 0}
                    onClick={() => setExtraPages((p) => Math.max(0, p - 1))}
                  >
                    <Minus size={13} aria-hidden="true" />
                  </button>
                  <input
                    id="est-extra-pages"
                    type="range"
                    min={0}
                    max={MAX_EXTRA_PAGES}
                    step={1}
                    value={extraPages}
                    onChange={(event) => setExtraPages(Number(event.target.value))}
                    className="est-range"
                    style={{ "--slider-pct": sliderPct } as CSSProperties}
                    aria-valuetext={
                      extraPages === 0
                        ? "Theo gói chuẩn, không thêm trang phụ"
                        : `${extraPages} trang phụ, cộng ${formatMillions(extraPagesCost)} triệu đồng`
                    }
                  />
                  <button
                    type="button"
                    className="est-step-btn"
                    aria-label="Tăng số trang phụ"
                    disabled={extraPages >= MAX_EXTRA_PAGES}
                    onClick={() => setExtraPages((p) => Math.min(MAX_EXTRA_PAGES, p + 1))}
                  >
                    <Plus size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Row 2: Industry, Style, Motion Level & Delivery Speed */}
            <div className="est-section">
              <div className="est-section-head">
                <h3>
                  <span className="est-step-badge">02</span> Ngành nghề, phong cách, hiệu ứng &amp; tiến độ
                </h3>
              </div>

              <div className="est-fields-grid">
                <label className="est-field">
                  <span>Lĩnh vực hoạt động</span>
                  <div className="est-select-wrap">
                    <select
                      value={industry}
                      onChange={(event) => {
                        setIndustry(event.target.value);
                        setPresetLabel("");
                      }}
                      className="est-select"
                    >
                      {WIZARD_INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>
                          {ind}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="est-select-caret" aria-hidden="true" />
                  </div>
                </label>

                <label className="est-field">
                  <span>Định hướng giao diện</span>
                  <div className="est-select-wrap">
                    <select
                      value={styleId}
                      onChange={(event) => {
                        setStyleId(event.target.value);
                        setPresetLabel("");
                      }}
                      className="est-select"
                    >
                      {WIZARD_STYLES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="est-select-caret" aria-hidden="true" />
                  </div>
                </label>

                {isCustomIndustry && (
                  <label className="est-field est-field--full">
                    <span>Nhập tên ngành nghề của bạn</span>
                    <input
                      type="text"
                      value={customIndustry}
                      onChange={(event) => setCustomIndustry(event.target.value)}
                      placeholder="Ví dụ: Sản xuất cơ khí, Bất động sản nghỉ dưỡng, Nha khoa..."
                      className="est-text-input"
                      maxLength={80}
                    />
                  </label>
                )}

                <div className="est-field">
                  <span id="est-motion-label" className="est-field-label-icon">
                    <Sparkles size={12} aria-hidden="true" /> Mức độ hiệu ứng &amp; chuyển động
                  </span>
                  <div className="est-seg-group" role="group" aria-labelledby="est-motion-label">
                    {MOTION_TIERS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={`est-seg-btn${motionId === m.id ? " is-active" : ""}`}
                        aria-pressed={motionId === m.id}
                        onClick={() => setMotionId(m.id)}
                      >
                        <strong>{m.label}</strong>
                        <span>{m.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="est-field">
                  <span id="est-speed-label" className="est-field-label-icon">
                    <Zap size={12} aria-hidden="true" /> Tốc độ bàn giao
                  </span>
                  <div className="est-seg-group est-seg-group--2" role="group" aria-labelledby="est-speed-label">
                    {SPEED_TIERS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`est-seg-btn${speedId === s.id ? " is-active" : ""}`}
                        aria-pressed={speedId === s.id}
                        onClick={() => setSpeedId(s.id)}
                      >
                        <strong>{s.label}</strong>
                        <span>{s.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 3: 8 Compact Modular Add-ons + Custom Requirement Input */}
            <div className="est-section">
              <div className="est-section-head">
                <h3>
                  <span className="est-step-badge">03</span> Tính năng mở rộng &amp; yêu cầu riêng
                </h3>
                <span className="est-selected-count">
                  {addonIds.length > 0 ? `Đã chọn ${addonIds.length} tính năng` : "Tùy chọn linh hoạt"}
                </span>
              </div>

              <div className="addon-grid addon-grid--compact">
                {WIZARD_ADDONS.map((addon) => {
                  const active = addonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      className={`addon-chip${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => toggleAddon(addon.id)}
                    >
                      <span className="addon-chip-icon" aria-hidden="true">
                        {renderAddonIcon(addon.id)}
                      </span>
                      <span className="addon-chip-copy">
                        <strong>{addon.name}</strong>
                        <span className="addon-chip-desc">{addon.desc}</span>
                        <span>+{formatMillions(addon.price)} tr{addon.days > 0 ? ` · +${addon.days} ngày` : " · không tính phí gấp"}</span>
                      </span>
                      <span className="addon-chip-check" aria-hidden="true">
                        {active ? <Check size={12} strokeWidth={2.8} /> : <Plus size={12} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <label className="est-custom-note-wrap">
                <span>Yêu cầu riêng thêm (nếu có — tự gộp vào bản sao chép gửi Zalo hoặc email)</span>
                <input
                  type="text"
                  value={customNote}
                  onChange={(event) => setCustomNote(event.target.value)}
                  placeholder="Ví dụ: Tích hợp cổng thanh toán VNPay, đồng bộ đơn Shopee, lọc sản phẩm theo màu..."
                  className="est-text-input"
                  maxLength={160}
                />
              </label>
            </div>
          </div>

          {/* Right Sticky Spec Sheet */}
          <aside className="est-quote-card" id="phieu-du-tru">
            <div className="est-quote-top">
              <div className="est-quote-bar">
                <span>PHIẾU DỰ TRÙ CHI PHÍ</span>
                <span className="est-days-pill">
                  <Clock size={12} aria-hidden="true" /> {minDays}–{maxDays} ngày
                </span>
              </div>

              <div className="est-price-display" aria-live="polite" aria-atomic="true">
                <m.strong
                  key={totalMillions}
                  initial={prefersReducedMotion ? false : { opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                >
                  {formatMillions(totalMillions)}
                </m.strong>
                <span>triệu đồng</span>
                <span className="sr-only">, dự kiến {minDays} đến {maxDays} ngày</span>
              </div>

              <div className="est-payment-split">
                <div className="est-pay-col">
                  <span>Đợt 1 · Khởi tạo (50%)</span>
                  <strong>{formatMillions(depositMillions)} tr</strong>
                </div>
                <div className="est-pay-col">
                  <span>Đợt 2 · Bàn giao (50%)</span>
                  <strong>{formatMillions(balanceMillions)} tr</strong>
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
                {activeMotion.price > 0 && (
                  <li className="is-extra">
                    <span>+ Hiệu ứng {activeMotion.label}</span>
                    <strong>+{formatMillions(activeMotion.price)} tr</strong>
                  </li>
                )}
                {activeAddons.map((addon) => (
                  <li key={addon.id} className="is-extra">
                    <span>+ {addon.name}</span>
                    <strong>+{formatMillions(addon.price)} tr</strong>
                  </li>
                ))}
                {rushFee > 0 && (
                  <li className="is-extra">
                    <span>+ Ưu tiên tiến độ gấp (+20%)</span>
                    <strong>+{formatMillions(rushFee)} tr</strong>
                  </li>
                )}
              </ul>

              <p className="est-context-pill">
                {resolvedIndustry} · {activeStyle.name}
              </p>
              {customNote.trim() && (
                <p className="est-note-preview">
                  Ghi chú: {customNote.trim()}
                </p>
              )}
            </div>

            <div className="est-quote-actions">
              <a
                className="btn btn-accent"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCopyAndOpenZalo}
              >
                <MessageCircle size={15} aria-hidden="true" /> Sao chép &amp; mở Zalo <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <div className="est-secondary-row">
                <a
                  className="est-sub-btn"
                  href="#brief"
                  onClick={() => onApplyBrief(buildBriefText())}
                >
                  <ArrowDown size={13} aria-hidden="true" /> Xem tại mục liên hệ
                </a>
                <button type="button" className="est-sub-btn" onClick={handleCopyBrief}>
                  <Copy size={13} aria-hidden="true" /> Sao chép dự trù
                </button>
              </div>
              <p className="est-trust-note">
                <ShieldCheck size={13} aria-hidden="true" /> Chưa gồm tên miền &amp; hosting
              </p>
              {copyStatus && (
                <p className="summary-status" role="status" aria-live="polite">
                  {copyStatus}
                </p>
              )}
            </div>
          </aside>
        </div>

        {/* Compact sticky mobile quote summary bar (hidden on desktop) */}
        <div className="est-mobile-bar" role="region" aria-label="Tóm tắt chi phí dự kiến">
          <div className="est-mobile-bar-meta">
            <strong>{formatMillions(totalMillions)} tr</strong>
            <span>{minDays}–{maxDays} ngày</span>
          </div>
          <a href="#phieu-du-tru" className="btn btn-accent btn-sm">
            Xem phiếu dự trù <ArrowDown size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { ArrowDown, Copy, RotateCcw } from "lucide-react";
import {
  PRICING_TIERS,
  WIZARD_ADDONS,
  WIZARD_INDUSTRIES,
  WIZARD_STYLES
} from "../data/studioData";

interface ProjectBriefWizardProps {
  readonly selectedPlanId: string;
  readonly onSelectPlanId: (id: string) => void;
  readonly onApplyBrief: (summary: string) => void;
}

function formatMillions(val: number): string {
  return val.toFixed(1).replace(".", ",");
}

function buildDeliveryPhases(maxDays: number) {
  const p1 = Math.max(1, Math.round(maxDays * 0.16));
  const p2 = Math.max(2, Math.round(maxDays * 0.30));
  const p3 = Math.max(2, Math.round(maxDays * 0.38));
  const p4 = Math.max(1, maxDays - p1 - p2 - p3);

  const d1End = p1;
  const d2End = d1End + p2;
  const d3End = d2End + p3;
  const d4End = d3End + p4;

  return [
    { label: "Khảo sát", range: `N1–${d1End}`, weight: p1 },
    { label: "Thiết kế UI", range: `N${d1End + 1}–${d2End}`, weight: p2 },
    { label: "Lập trình", range: `N${d2End + 1}–${d3End}`, weight: p3 },
    { label: "Bàn giao", range: `N${d3End + 1}–${d4End}`, weight: p4 }
  ] as const;
}

export function ProjectBriefWizard({
  selectedPlanId,
  onSelectPlanId,
  onApplyBrief
}: ProjectBriefWizardProps) {
  const [industry, setIndustry] = useState<string>(WIZARD_INDUSTRIES[0]);
  const [styleId, setStyleId] = useState<string>(WIZARD_STYLES[0].id);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [copyStatus, setCopyStatus] = useState("");

  const activeTier = PRICING_TIERS.find((t) => t.id === selectedPlanId) ?? PRICING_TIERS[1];
  const activeStyle = WIZARD_STYLES.find((s) => s.id === styleId) ?? WIZARD_STYLES[0];
  const activeAddons = WIZARD_ADDONS.filter((a) => addonIds.includes(a.id));

  const totalMillions = Number(
    (activeTier.price + activeAddons.reduce((sum, a) => sum + a.price, 0)).toFixed(1)
  );
  const extraDays = activeAddons.reduce((sum, a) => sum + a.days, 0);
  const minDays = activeTier.daysMin + extraDays;
  const maxDays = activeTier.daysMax + extraDays;
  const phases = buildDeliveryPhases(maxDays);

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    setCopyStatus("");
  };

  const resetConfig = () => {
    setAddonIds([]);
    setCopyStatus("");
  };

  const buildBriefText = () => {
    const addonsText = activeAddons.length > 0 ? activeAddons.map((a) => a.name).join(", ") : "Gói cơ bản";
    return `Mở Web Studio — Brief dự án: Ngành ${industry} | Phong cách: ${activeStyle.name} | Gói: ${activeTier.name} (${addonsText}) | Dự trù: ${formatMillions(totalMillions)} triệu · ${minDays}–${maxDays} ngày làm việc.`;
  };

  const handleCopyBrief = async () => {
    const text = buildBriefText();
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(text);
      setCopyStatus("Đã sao chép brief — bạn có thể dán thẳng vào Zalo.");
    } catch {
      setCopyStatus("Trình duyệt chưa cấp quyền sao chép — bấm Chuyển brief xuống liên hệ.");
    }
  };

  return (
    <section className="section band-alabaster wizard-section" id="tro-ly-du-an" aria-labelledby="wizard-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">03 / Cấu hình dự án &amp; lộ trình trực tiếp</p>
            <h2 id="wizard-title">
              Chọn phạm vi cần làm,
              <br />
              <span className="ink-muted">thấy ngay chi phí &amp; tiến độ.</span>
            </h2>
          </div>
          <p className="section-intro">
            Hệ thống tự tính ngân sách, chia mốc lộ trình 4 chặng theo số ngày thực tế và soạn sẵn bản mô tả ngắn để bạn gửi trực tiếp qua Zalo.
          </p>
        </div>

        <div className="config-shell">
          {/* Left Single-Screen Configurator */}
          <div className="config-main">
            {/* 01 — Base Package */}
            <div className="config-block">
              <div className="config-block-head">
                <span className="config-step-label">01 · Gói nền tảng</span>
                {addonIds.length > 0 && (
                  <button type="button" className="wizard-reset" onClick={resetConfig}>
                    <RotateCcw size={12} /> Đặt lại tùy chọn
                  </button>
                )}
              </div>
              <div className="wizard-tier-grid">
                {PRICING_TIERS.map((tier) => {
                  const active = tier.id === activeTier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      className={`wizard-tier-card${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => onSelectPlanId(tier.id)}
                    >
                      <div className="wizard-choice-top">
                        <strong>{tier.name}</strong>
                        <i className="choice-dot" aria-hidden="true" />
                      </div>
                      <span className="wizard-tier-meta">
                        {tier.daysMin}–{tier.daysMax} ngày
                      </span>
                      <span className="wizard-tier-price">{tier.priceDisplay} tr</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02 — Industry & Style Compact Pills */}
            <div className="config-block">
              <div className="config-block-head">
                <span className="config-step-label">02 · Ngành nghề &amp; phong cách</span>
              </div>
              <div className="config-pill-group" role="group" aria-label="Chọn ngành nghề">
                {WIZARD_INDUSTRIES.map((ind) => {
                  const active = industry === ind;
                  return (
                    <button
                      key={ind}
                      type="button"
                      className={`config-pill${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setIndustry(ind)}
                    >
                      {ind}
                    </button>
                  );
                })}
              </div>
              <div className="config-pill-group config-pill-group--sub" role="group" aria-label="Chọn phong cách thẩm mỹ">
                {WIZARD_STYLES.map((st) => {
                  const active = styleId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`config-pill config-pill--style${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setStyleId(st.id)}
                    >
                      {st.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 03 — Optional Add-ons */}
            <div className="config-block">
              <div className="config-block-head">
                <span className="config-step-label">03 · Tính năng mở rộng (tùy chọn)</span>
              </div>
              <div className="wizard-addon-grid">
                {WIZARD_ADDONS.map((addon) => {
                  const active = addonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      className={`wizard-addon-card${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => toggleAddon(addon.id)}
                    >
                      <div>
                        <strong>{addon.name}</strong>
                        <span>
                          +{formatMillions(addon.price)} tr · +{addon.days} ngày
                        </span>
                      </div>
                      <span className="switch-track" aria-hidden="true">
                        <span className="switch-thumb" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Paper-Clean Live Quote & Proportional Timeline Sheet */}
          <aside className="wizard-receipt" aria-live="polite">
            <div className="receipt-top">
              <div className="receipt-head">
                <span className="receipt-kicker">BẢNG DỰ TRÙ &amp; LỘ TRÌNH</span>
                <span className="receipt-days">{minDays}–{maxDays} ngày</span>
              </div>
              <p className="receipt-total">
                <strong>{formatMillions(totalMillions)}</strong> <span>triệu đồng</span>
              </p>

              {/* Dynamic Proportional 4-Phase Delivery Timeline */}
              <div className="receipt-timeline" aria-label="Lộ trình triển khai dự kiến 4 chặng">
                <div className="timeline-bar">
                  {phases.map((p, idx) => (
                    <span
                      key={p.label}
                      className={`timeline-seg timeline-seg--${idx + 1}`}
                      style={{ flexGrow: p.weight }}
                    />
                  ))}
                </div>
                <div className="timeline-labels">
                  {phases.map((p) => (
                    <div key={p.label}>
                      <strong>{p.label}</strong>
                      <span>{p.range}</span>
                    </div>
                  ))}
                </div>
              </div>

              <dl className="receipt-context">
                <div>
                  <dt>Ngành nghề</dt>
                  <dd>{industry}</dd>
                </div>
                <div>
                  <dt>Phong cách</dt>
                  <dd>{activeStyle.name}</dd>
                </div>
              </dl>
              <ul className="receipt-lines">
                <li>
                  <span>{activeTier.name}</span>
                  <strong>{activeTier.priceDisplay} tr</strong>
                </li>
                {activeAddons.map((addon) => (
                  <li key={addon.id} className="is-addon">
                    <span>+ {addon.name}</span>
                    <strong>+{formatMillions(addon.price)} tr</strong>
                  </li>
                ))}
              </ul>
              <div className="receipt-brief-box">
                <span>Bản brief tạo tự động</span>
                <p>{buildBriefText()}</p>
              </div>
            </div>

            <div className="receipt-actions">
              <a
                className="btn btn-dark"
                href="#brief"
                onClick={() => onApplyBrief(buildBriefText())}
              >
                Chuyển brief xuống liên hệ <ArrowDown size={15} />
              </a>
              <button type="button" className="btn btn-outline" onClick={handleCopyBrief}>
                <Copy size={14} /> Sao chép brief gửi Zalo
              </button>
              {copyStatus && (
                <p className="receipt-status" role="status" aria-live="polite">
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

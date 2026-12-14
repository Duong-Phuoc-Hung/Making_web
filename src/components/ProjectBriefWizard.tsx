import { useState } from "react";
import { ArrowDown, ArrowUpRight, Copy, MessageCircle, RotateCcw } from "lucide-react";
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

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    setCopyStatus("");
  };

  const resetConfig = () => {
    setAddonIds([]);
    setCopyStatus("");
  };

  const buildBriefText = () => {
    const addonsText = activeAddons.length > 0 ? activeAddons.map((a) => a.name).join(", ") : "Gói tiêu chuẩn";
    return `Mở Web Studio — Yêu cầu báo giá: Ngành ${industry} | Định hướng: ${activeStyle.name} | Gói: ${activeTier.name} (${addonsText}) | Dự trù: ${formatMillions(totalMillions)} triệu đồng · ${minDays}–${maxDays} ngày làm việc.`;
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
        ? "Đã sao chép bảng tóm tắt — bạn có thể dán trực tiếp vào Zalo."
        : "Trình duyệt chưa cấp quyền sao chép — vui lòng nhấn Chuyển xuống liên hệ."
    );
  };

  const handleCopyAndOpenZalo = async () => {
    const ok = await copySummary();
    onApplyBrief(buildBriefText());
    setCopyStatus(
      ok
        ? "Đã sao chép sẵn nội dung & mở Zalo — chỉ cần bấm Dán (Ctrl+V) để gửi."
        : "Đã mở Zalo — bạn có thể sao chép nội dung ở phần Liên hệ bên dưới."
    );
    window.open(STUDIO_CONTACT.zaloUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="section band-tint" id="tro-ly-du-an" aria-labelledby="wizard-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="section-label">Dự trù ngân sách</p>
            <h2 id="wizard-title">Ước tính chi phí &amp; gửi nhanh qua Zalo.</h2>
          </div>
          <p className="section-intro">
            Chọn gói nền tảng, lĩnh vực hoạt động và các hạng mục mở rộng — bấm <strong>Sao chép &amp; mở Zalo</strong> để gửi thẳng cấu hình dự án chỉ trong 1 bước.
          </p>
        </div>

        <div className="estimator-grid">
          <div className="estimator-form-panel">
            <div className="estimator-group">
              <div className="estimator-group-head">
                <h3>1. Chọn gói nền tảng</h3>
                {addonIds.length > 0 && (
                  <button type="button" className="btn-text-reset" onClick={resetConfig}>
                    <RotateCcw size={13} /> Đặt lại tùy chọn
                  </button>
                )}
              </div>
              <div className="tier-select-grid">
                {PRICING_TIERS.map((tier) => {
                  const active = tier.id === activeTier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      className={`tier-option${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => onSelectPlanId(tier.id)}
                    >
                      <strong>{tier.name}</strong>
                      <span className="tier-option-meta">{tier.daysMin}–{tier.daysMax} ngày</span>
                      <span className="tier-option-price">{tier.priceDisplay} triệu</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="estimator-group">
              <div className="estimator-group-head">
                <h3>2. Lĩnh vực &amp; định hướng giao diện</h3>
              </div>
              <div className="chip-row" role="group" aria-label="Chọn lĩnh vực hoạt động">
                {WIZARD_INDUSTRIES.map((ind) => {
                  const active = industry === ind;
                  return (
                    <button
                      key={ind}
                      type="button"
                      className={`chip-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setIndustry(ind)}
                    >
                      {ind}
                    </button>
                  );
                })}
              </div>
              <div className="chip-row chip-row--secondary" role="group" aria-label="Chọn định hướng giao diện">
                {WIZARD_STYLES.map((st) => {
                  const active = styleId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`chip-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setStyleId(st.id)}
                    >
                      {st.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="estimator-group">
              <div className="estimator-group-head">
                <h3>3. Hạng mục mở rộng (tùy chọn)</h3>
              </div>
              <div className="addon-grid">
                {WIZARD_ADDONS.map((addon) => {
                  const active = addonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      className={`addon-row${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => toggleAddon(addon.id)}
                    >
                      <span className="addon-check" aria-hidden="true">
                        {active ? "✓" : ""}
                      </span>
                      <div className="addon-info">
                        <strong>{addon.name}</strong>
                        <span>+{formatMillions(addon.price)} triệu · +{addon.days} ngày</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="estimator-summary" aria-live="polite">
            <div className="summary-top">
              <div className="summary-head">
                <span>CHI PHÍ DỰ TRÙ</span>
                <span className="summary-days">{minDays}–{maxDays} ngày làm việc</span>
              </div>
              <p className="summary-total">
                <strong>{formatMillions(totalMillions)}</strong> <span>triệu đồng</span>
              </p>

              <dl className="summary-meta">
                <div>
                  <dt>Lĩnh vực</dt>
                  <dd>{industry}</dd>
                </div>
                <div>
                  <dt>Định hướng</dt>
                  <dd>{activeStyle.name}</dd>
                </div>
              </dl>

              <ul className="summary-lines">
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
            </div>

            <div className="summary-actions">
              <button type="button" className="btn btn-primary" onClick={handleCopyAndOpenZalo}>
                <MessageCircle size={15} /> Sao chép &amp; mở Zalo <ArrowUpRight size={14} />
              </button>
              <a
                className="btn btn-outline"
                href="#brief"
                onClick={() => onApplyBrief(buildBriefText())}
              >
                Chuyển thông tin xuống liên hệ <ArrowDown size={14} />
              </a>
              <button type="button" className="btn-text-copy" onClick={handleCopyBrief}>
                <Copy size={13} /> Chỉ sao chép đoạn tóm tắt
              </button>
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

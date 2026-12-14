import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, Check, Copy, RotateCcw, Sparkles } from "lucide-react";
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

const STEP_LABELS = [
  "01 · Ngành nghề",
  "02 · Phong cách",
  "03 · Gói & Tính năng",
  "04 · Xuất Brief"
] as const;

function formatMillions(val: number): string {
  return val.toFixed(1).replace(".", ",");
}

export function ProjectBriefWizard({
  selectedPlanId,
  onSelectPlanId,
  onApplyBrief
}: ProjectBriefWizardProps) {
  const [step, setStep] = useState(0);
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

  const resetWizard = () => {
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
      setCopyStatus("Đã sao chép bản brief — bạn có thể dán thẳng vào Zalo!");
    } catch {
      setCopyStatus("Trình duyệt chưa cấp quyền sao chép — hãy bấm Chuyển xuống liên hệ.");
    }
  };

  return (
    <section className="section wizard-section" id="tro-ly-du-an" aria-labelledby="wizard-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">04 — Trợ lý tạo brief &amp; dự trù 4 bước</p>
            <h2 id="wizard-title">
              Tự thiết kế cấu hình,
              <br />
              <span className="text-dim">nhận dự trù tức thì.</span>
            </h2>
          </div>
          <p className="section-intro">
            Chọn nhanh ngành nghề, phong cách và hạng mục cần thiết — hệ thống tự tổng hợp bản mô tả dự án gọn gàng để bạn gửi trực tiếp qua Zalo.
          </p>
        </div>

        <div className="wizard-shell">
          {/* Left Interactive Stepper Panel */}
          <div className="wizard-main">
            <div className="wizard-steps-bar" role="tablist" aria-label="Các bước tạo brief dự án">
              {STEP_LABELS.map((label, index) => {
                const isCurrent = step === index;
                const isDone = step > index;
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    className={`wizard-step-tab${isCurrent ? " is-active" : ""}${isDone ? " is-done" : ""}`}
                    onClick={() => setStep(index)}
                  >
                    {isDone && <Check size={12} />}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="wizard-body">
              <AnimatePresence mode="wait">
                {step === 0 && (
                  <motion.div
                    key="step-0"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="wizard-q">Doanh nghiệp bạn hoạt động trong lĩnh vực nào?</h3>
                    <div className="wizard-choice-grid">
                      {WIZARD_INDUSTRIES.map((ind) => {
                        const active = industry === ind;
                        return (
                          <button
                            key={ind}
                            type="button"
                            className={`wizard-choice${active ? " is-active" : ""}`}
                            aria-pressed={active}
                            onClick={() => setIndustry(ind)}
                          >
                            <span>{ind}</span>
                            <i className="choice-dot" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="wizard-q">Bạn muốn website mang tinh thần thẩm mỹ nào?</h3>
                    <div className="wizard-style-grid">
                      {WIZARD_STYLES.map((st) => {
                        const active = styleId === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            className={`wizard-style-card${active ? " is-active" : ""}`}
                            aria-pressed={active}
                            onClick={() => setStyleId(st.id)}
                          >
                            <div className="wizard-choice-top">
                              <strong>{st.name}</strong>
                              <i className="choice-dot" aria-hidden="true" />
                            </div>
                            <p>{st.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="wizard-q-row">
                      <h3 className="wizard-q">Chọn gói nền tảng &amp; tính năng mở rộng</h3>
                      {addonIds.length > 0 && (
                        <button type="button" className="wizard-reset" onClick={resetWizard}>
                          <RotateCcw size={12} /> Đặt lại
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
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="wizard-q">
                      <Sparkles size={18} /> Bản mô tả dự án sẵn sàng gửi studio
                    </h3>
                    <div className="wizard-brief-preview">
                      <p>{buildBriefText()}</p>
                    </div>
                    <p className="wizard-brief-hint">
                      Bạn có thể sao chép ngay đoạn tóm tắt trên để dán vào Zalo <strong>{STUDIO_CONTACT.phoneDisplay}</strong> — studio sẽ phản hồi lộ trình và báo giá chi tiết.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="wizard-nav">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                <ArrowLeft size={14} /> Bước trước
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={step === 3}
                onClick={() => setStep((s) => Math.min(3, s + 1))}
              >
                Bước tiếp theo <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Right Persistent Live Quote Receipt */}
          <aside className="wizard-receipt" aria-live="polite">
            <div className="receipt-top">
              <div className="receipt-head">
                <span className="receipt-kicker">BẢN DỰ TRÙ TRỰC TIẾP</span>
                <span className="receipt-days">{minDays}–{maxDays} ngày</span>
              </div>
              <p className="receipt-total">
                <strong>{formatMillions(totalMillions)}</strong> <span>triệu đồng</span>
              </p>
              <dl className="receipt-context">
                <div>
                  <dt>Ngành</dt>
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
            </div>

            <div className="receipt-actions">
              <a
                className="btn btn-primary"
                href="#brief"
                onClick={() => onApplyBrief(buildBriefText())}
              >
                Chuyển brief xuống liên hệ <ArrowDown size={15} />
              </a>
              <button type="button" className="btn btn-ghost" onClick={handleCopyBrief}>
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

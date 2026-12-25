import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Minus, ShieldCheck } from "lucide-react";
import { PRICING_TIERS } from "../data/studioData";

type MatrixGroup = "all" | "design" | "tech" | "delivery";
type PlanCol = "landing" | "business" | "commerce";

interface MatrixRow {
  readonly group: Exclude<MatrixGroup, "all">;
  readonly label: string;
  readonly detail: string;
  readonly landing: string | boolean;
  readonly business: string | boolean;
  readonly commerce: string | boolean;
}

const MATRIX_ROWS: readonly MatrixRow[] = [
  {
    group: "design",
    label: "Kiến trúc & bố cục giao diện (UI/UX)",
    detail: "Thiết kế riêng theo nhận diện thương hiệu, không dùng lại giao diện mẫu đại trà",
    landing: "1 trang dài chuyển đổi",
    business: "Đa trang (tối đa 6 trang)",
    commerce: "Đa trang + gian hàng"
  },
  {
    group: "design",
    label: "Chuyển động & hỗ trợ giảm chuyển động",
    detail: "Các hiệu ứng chính tôn trọng thiết lập giảm chuyển động của thiết bị",
    landing: "Cuộn mượt & phản hồi hover",
    business: "Hiệu ứng khi cuộn & hover",
    commerce: "Lọc nhanh, giỏ hàng & phóng ảnh"
  },
  {
    group: "design",
    label: "Chuẩn hiển thị đa thiết bị",
    detail: "Kiểm thử từng chi tiết trên điện thoại iOS, Android, máy tính bảng và màn hình lớn",
    landing: "Mobile, Tablet & Desktop",
    business: "Mobile, Tablet & Desktop",
    commerce: "Mobile, Tablet & Desktop"
  },
  {
    group: "design",
    label: "Số vòng chỉnh sửa thiết kế",
    detail: "Chốt trực quan bản thiết kế từng phần trước khi lập trình hoàn thiện",
    landing: "1 vòng chỉnh sửa",
    business: "2 vòng chỉnh sửa",
    commerce: "2 vòng chỉnh sửa"
  },
  {
    group: "tech",
    label: "Tốc độ tải nhanh & chuẩn SEO Google",
    detail: "Font tiếng Việt tải trực tiếp, ảnh tối ưu dung lượng, thẻ tiêu đề & OpenGraph",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "tech",
    label: "Bảo mật HTTPS & header CSP cơ bản",
    detail: "Thiết lập header CSP trên nền tảng hỗ trợ, mã nguồn tĩnh hạn chế phụ thuộc plugin",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "tech",
    label: "Danh mục sản phẩm, bộ lọc & giỏ hàng",
    detail: "Chọn biến thể và đặt hàng COD / liên hệ nhanh trên di động (chưa gồm cổng thanh toán)",
    landing: false,
    business: false,
    commerce: "Tối đa 30 SP ban đầu"
  },
  {
    group: "delivery",
    label: "Thời gian hoàn thiện cam kết",
    detail: "Chia rõ từng mốc duyệt ngay từ ngày khởi động dự án",
    landing: "5–7 ngày",
    business: "10–14 ngày",
    commerce: "14–21 ngày"
  },
  {
    group: "delivery",
    label: "Bàn giao 100% mã nguồn & quyền quản trị",
    detail: "Doanh nghiệp đứng tên tên miền, hosting và giữ toàn bộ mã nguồn",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "delivery",
    label: "Hướng dẫn quản trị & hỗ trợ sau bàn giao",
    detail: "Hỗ trợ qua Zalo và Email trong 30 ngày sau bàn giao (có gói mở rộng 12 tháng)",
    landing: true,
    business: true,
    commerce: true
  }
];

const MATRIX_TABS: readonly { id: MatrixGroup; label: string; count: number }[] = [
  { id: "all", label: "Tất cả hạng mục", count: MATRIX_ROWS.length },
  { id: "design", label: "Thiết kế & Hiệu ứng", count: MATRIX_ROWS.filter((r) => r.group === "design").length },
  { id: "tech", label: "Kỹ thuật & Bảo mật", count: MATRIX_ROWS.filter((r) => r.group === "tech").length },
  { id: "delivery", label: "Vận hành & Bàn giao", count: MATRIX_ROWS.filter((r) => r.group === "delivery").length }
];

const COLUMNS: readonly { id: PlanCol; name: string; price: string; recommended?: boolean }[] = (
  ["landing", "business", "commerce"] as const
).map((id) => {
  const tier = PRICING_TIERS.find((item) => item.id === id) ?? PRICING_TIERS[0];
  return {
    id,
    name: tier.name,
    price: `Từ ${tier.priceDisplay} triệu`,
    recommended: tier.featured
  };
});

function renderVal(val: string | boolean, spotlight = false) {
  if (val === true) {
    return (
      <span role="img" className={`cmp-check-pill${spotlight ? " is-featured" : ""}`} aria-label="Bao gồm">
        <Check size={14} strokeWidth={2.6} aria-hidden="true" />
      </span>
    );
  }
  if (val === false) {
    return (
      <span role="img" className="cmp-minus-pill" aria-label="Không bao gồm">
        <Minus size={14} aria-hidden="true" />
      </span>
    );
  }
  return <span className={`cmp-text${spotlight ? " is-featured" : ""}`}>{val}</span>;
}

interface ComparisonMatrixProps {
  readonly selectedPlanId: string;
  readonly onSelectPlanId: (id: string) => void;
}

export function ComparisonMatrix({ selectedPlanId, onSelectPlanId }: ComparisonMatrixProps) {
  const [group, setGroup] = useState<MatrixGroup>("all");
  const [hoveredCol, setHoveredCol] = useState<PlanCol | null>(null);
  const [comparisonOverflows, setComparisonOverflows] = useState(false);
  const comparisonScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollRegion = comparisonScrollRef.current;
    if (!scrollRegion) return;

    const updateOverflowState = (): void => {
      setComparisonOverflows(scrollRegion.scrollWidth > scrollRegion.clientWidth);
    };

    if (typeof ResizeObserver !== "undefined") {
      // Rely on ResizeObserver's async callback to avoid a synchronous forced reflow on mount.
      const observer = new ResizeObserver(updateOverflowState);
      observer.observe(scrollRegion);
      const table = scrollRegion.querySelector(".comparison-table");
      if (table) observer.observe(table);
      return () => observer.disconnect();
    }

    const frame = window.requestAnimationFrame(updateOverflowState);
    window.addEventListener("resize", updateOverflowState);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateOverflowState);
    };
  }, [group, selectedPlanId]);
  const rows = group === "all" ? MATRIX_ROWS : MATRIX_ROWS.filter((r) => r.group === group);

  const activeCol: PlanCol =
    hoveredCol ??
    (selectedPlanId === "landing" || selectedPlanId === "commerce" ? selectedPlanId : "business");
  const mobileSelectedCol: PlanCol =
    selectedPlanId === "landing" || selectedPlanId === "commerce" ? selectedPlanId : "business";

  return (
    <div className="comparison-wrap" role="region" aria-label="Bảng đối chiếu chi tiết các hạng mục giữa 3 gói">
      <div className="comparison-head-bar">
        <div>
          <h3>Đối chiếu chi tiết thiết kế, hiệu ứng &amp; kỹ thuật</h3>
          <p>Chọn hoặc di chuột vào cột gói để đối chiếu quyền lợi bàn giao.</p>
        </div>

        <div className="matrix-tabs" role="group" aria-label="Lọc nhóm tiêu chí so sánh">
          {MATRIX_TABS.map((tab) => {
            const active = group === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                className={`matrix-tab${active ? " is-active" : ""}`}
                onClick={() => setGroup(tab.id)}
              >
                {active && <span className="matrix-tab-bg" aria-hidden="true" />}
                <span className="matrix-tab-label">
                  {tab.label}
                  <em className="matrix-tab-count">{tab.count}</em>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="matrix-mobile-plan-picker" role="group" aria-label="Chọn gói hiển thị trong bảng so sánh">
        {COLUMNS.map((col) => {
          const isSelected = mobileSelectedCol === col.id;
          return (
            <button
              key={col.id}
              type="button"
              className={`matrix-mobile-plan-option${isSelected ? " is-selected" : ""}`}
              aria-pressed={isSelected}
              onClick={() => {
                setHoveredCol(null);
                onSelectPlanId(col.id);
              }}
            >
              <span>{col.name}</span>
              <small>{col.price}</small>
            </button>
          );
        })}
      </div>

      <p className="comparison-scroll-hint">Vuốt ngang bảng trên màn hình nhỏ để xem đủ 3 gói.</p>

      <div
        ref={comparisonScrollRef}
        className="comparison-scroll"
        role={comparisonOverflows ? "region" : undefined}
        aria-label={comparisonOverflows ? "Bảng so sánh các hạng mục giữa ba gói; có thể cuộn ngang" : undefined}
        tabIndex={comparisonOverflows ? 0 : undefined}
        onMouseLeave={() => setHoveredCol(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setHoveredCol(null);
          }
        }}
      >
        <table className="comparison-table">
          <caption className="sr-only">So sánh chi tiết hạng mục giữa ba gói thiết kế website</caption>
          <thead>
            <tr>
              <th scope="col">Hạng mục triển khai</th>
              {COLUMNS.map((col) => {
                const isSpotlight = activeCol === col.id;
                const isSelected = selectedPlanId === col.id;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    className={`${isSpotlight ? "is-col-featured " : ""}cmp-mobile-plan-column${mobileSelectedCol === col.id ? " is-mobile-selected" : ""}`}
                    onMouseEnter={() => setHoveredCol(col.id)}
                  >
                    <button
                      type="button"
                      className="cmp-col-trigger"
                      onClick={() => onSelectPlanId(col.id)}
                      onFocus={() => setHoveredCol(col.id)}
                      aria-pressed={isSelected}
                    >
                      {col.recommended && <span className="cmp-rec-badge">Khuyên dùng</span>}
                      <span className="cmp-col-name">{col.name}</span>
                      <small>{col.price}</small>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">
                  <strong className="cmp-row-title">{row.label}</strong>
                  <span className="cmp-row-detail">{row.detail}</span>
                </th>
                {COLUMNS.map((col) => {
                  const isSpotlight = activeCol === col.id;
                  return (
                    <td
                      key={col.id}
                      className={`${isSpotlight ? "is-col-featured " : ""}cmp-mobile-plan-column${mobileSelectedCol === col.id ? " is-mobile-selected" : ""}`}
                      onMouseEnter={() => setHoveredCol(col.id)}
                    >
                      {renderVal(row[col.id], isSpotlight)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">
                <span className="cmp-guarantee">
                  <ShieldCheck size={15} aria-hidden="true" /> Không chi phí ẩn · Chưa gồm tên miền &amp; hosting
                </span>
              </th>
              {COLUMNS.map((col) => {
                const isSpotlight = activeCol === col.id;
                return (
                  <td
                    key={col.id}
                    className={`${isSpotlight ? "is-col-featured " : ""}cmp-mobile-plan-column${mobileSelectedCol === col.id ? " is-mobile-selected" : ""}`}
                    onMouseEnter={() => setHoveredCol(col.id)}
                  >
                    <a
                      href="#tro-ly-du-an"
                      className={`cmp-pick-link${isSpotlight ? " cmp-pick-link--primary" : ""}`}
                      onClick={() => onSelectPlanId(col.id)}
                      onFocus={() => setHoveredCol(col.id)}
                    >
                      Chọn để dự trù <ArrowRight size={13} aria-hidden="true" />
                    </a>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

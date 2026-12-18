import { useState } from "react";
import { ArrowRight, Check, Minus, ShieldCheck } from "lucide-react";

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
    label: "Hiệu ứng chuyển động mượt (60fps)",
    detail: "Chuyển động GPU nhẹ, tự động tiết giảm khi thiết bị bật chế độ giảm chuyển động",
    landing: "Cuộn mượt & hover tinh gọn",
    business: "Scroll reveal + tương tác vi mô",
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
    label: "Số vòng duyệt & tinh chỉnh giao diện",
    detail: "Chốt trực quan bản thiết kế từng phần trước khi lập trình hoàn thiện",
    landing: "1 vòng duyệt",
    business: "2 vòng duyệt",
    commerce: "2 vòng duyệt"
  },
  {
    group: "tech",
    label: "Tốc độ tải nhanh & chuẩn SEO Google",
    detail: "Font tiếng Việt tự host, ảnh tối ưu dung lượng, cấu trúc thẻ tiêu đề & OpenGraph",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "tech",
    label: "Bảo mật HTTPS & cấu hình chống mã độc",
    detail: "Thiết lập sẵn header bảo mật CSP chuẩn, mã nguồn sạch không cài plugin thừa",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "tech",
    label: "Danh mục sản phẩm, bộ lọc & giỏ hàng",
    detail: "Trải nghiệm chọn biến thể và đặt hàng nhanh tối ưu cho người dùng di động",
    landing: false,
    business: false,
    commerce: "Tối đa 30 SP ban đầu"
  },
  {
    group: "delivery",
    label: "Thời gian hoàn thiện cam kết",
    detail: "Chia rõ mốc nghiệm thu từng chặng ngay từ ngày khởi động dự án",
    landing: "5–7 ngày",
    business: "10–14 ngày",
    commerce: "14–21 ngày"
  },
  {
    group: "delivery",
    label: "Bàn giao 100% mã nguồn & tài khoản",
    detail: "Doanh nghiệp toàn quyền sở hữu tên miền, hosting và toàn bộ source code",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "delivery",
    label: "Hướng dẫn quản trị & hỗ trợ sau bàn giao",
    detail: "Hỗ trợ kỹ thuật trực tiếp 1-1 qua Zalo trong suốt quá trình vận hành",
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

const COLUMNS: readonly { id: PlanCol; name: string; price: string; recommended?: boolean }[] = [
  { id: "landing", name: "Landing page", price: "Từ 5,9 triệu" },
  { id: "business", name: "Website doanh nghiệp", price: "Từ 9,9 triệu", recommended: true },
  { id: "commerce", name: "Website bán hàng", price: "Từ 18,9 triệu" }
];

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
  const rows = group === "all" ? MATRIX_ROWS : MATRIX_ROWS.filter((r) => r.group === group);

  const activeCol: PlanCol =
    hoveredCol ??
    (selectedPlanId === "landing" || selectedPlanId === "commerce" ? selectedPlanId : "business");

  return (
    <div className="comparison-wrap" role="region" aria-label="Bảng đối chiếu chi tiết các hạng mục giữa 3 gói">
      <div className="comparison-head-bar">
        <div>
          <h3>Đối chiếu chi tiết thiết kế, hiệu ứng &amp; kỹ thuật</h3>
          <p>Chọn hoặc di chuột vào cột gói để đối chiếu quyền lợi bàn giao.</p>
        </div>

        <div className="matrix-tabs" role="tablist" aria-label="Lọc nhóm tiêu chí so sánh">
          {MATRIX_TABS.map((tab) => {
            const active = group === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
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

      <p className="comparison-scroll-hint">Vuốt ngang bảng trên màn hình nhỏ để xem đủ 3 gói.</p>

      <div className="comparison-scroll" onMouseLeave={() => setHoveredCol(null)}>
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col">Hạng mục triển khai</th>
              {COLUMNS.map((col) => {
                const isSpotlight = activeCol === col.id;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    className={isSpotlight ? "is-col-featured" : undefined}
                    onMouseEnter={() => setHoveredCol(col.id)}
                  >
                    <button
                      type="button"
                      className="cmp-col-trigger"
                      onClick={() => onSelectPlanId(col.id)}
                      aria-pressed={isSpotlight}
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
                      className={isSpotlight ? "is-col-featured" : undefined}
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
                  <ShieldCheck size={15} /> Không phát sinh ẩn · Bàn giao 100% mã nguồn
                </span>
              </th>
              {COLUMNS.map((col) => {
                const isSpotlight = activeCol === col.id;
                return (
                  <td
                    key={col.id}
                    className={isSpotlight ? "is-col-featured" : undefined}
                    onMouseEnter={() => setHoveredCol(col.id)}
                  >
                    <a
                      href="#tro-ly-du-an"
                      className={`cmp-pick-link${isSpotlight ? " cmp-pick-link--primary" : ""}`}
                      onClick={() => onSelectPlanId(col.id)}
                    >
                      {isSpotlight ? "Chọn gói này" : "Ước tính"} <ArrowRight size={13} />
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

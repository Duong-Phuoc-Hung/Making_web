import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Minus, ShieldCheck } from "lucide-react";

type MatrixGroup = "all" | "design" | "tech" | "delivery";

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

function renderVal(val: string | boolean, featured = false) {
  if (val === true) {
    return (
      <span className={`cmp-check-pill${featured ? " is-featured" : ""}`} aria-label="Bao gồm">
        <Check size={14} strokeWidth={2.6} />
      </span>
    );
  }
  if (val === false) {
    return (
      <span className="cmp-minus-pill" aria-label="Không bao gồm">
        <Minus size={14} />
      </span>
    );
  }
  return <span className={`cmp-text${featured ? " is-featured" : ""}`}>{val}</span>;
}

interface ComparisonMatrixProps {
  readonly selectedPlanId: string;
  readonly onSelectPlanId: (id: string) => void;
}

export function ComparisonMatrix({ selectedPlanId, onSelectPlanId }: ComparisonMatrixProps) {
  const [group, setGroup] = useState<MatrixGroup>("all");
  const rows = group === "all" ? MATRIX_ROWS : MATRIX_ROWS.filter((r) => r.group === group);

  return (
    <div className="comparison-wrap" aria-label="Bảng đối chiếu chi tiết các hạng mục giữa 3 gói">
      <div className="comparison-head-bar">
        <div>
          <h3>Đối chiếu chi tiết thiết kế, hiệu ứng &amp; kỹ thuật</h3>
          <p>Minh bạch từng hạng mục bàn giao để doanh nghiệp dễ dàng chọn đúng gói phù hợp.</p>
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
                {active && (
                  <motion.span
                    layoutId="matrix-tab-pill"
                    className="matrix-tab-bg"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="matrix-tab-label">
                  {tab.label}
                  <em className="matrix-tab-count">{tab.count}</em>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="comparison-scroll">
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col">Hạng mục triển khai</th>
              <th scope="col" className={selectedPlanId === "landing" ? "is-col-selected" : undefined}>
                <span className="cmp-col-name">Landing page</span>
                <small>Từ 5,9 triệu</small>
              </th>
              <th scope="col" className="is-col-featured">
                <span className="cmp-rec-badge">Khuyên dùng</span>
                <span className="cmp-col-name">Website doanh nghiệp</span>
                <small>Từ 9,9 triệu</small>
              </th>
              <th scope="col" className={selectedPlanId === "commerce" ? "is-col-selected" : undefined}>
                <span className="cmp-col-name">Website bán hàng</span>
                <small>Từ 18,9 triệu</small>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row">
                  <strong className="cmp-row-title">{row.label}</strong>
                  <span className="cmp-row-detail">{row.detail}</span>
                </th>
                <td>{renderVal(row.landing)}</td>
                <td className="is-col-featured">{renderVal(row.business, true)}</td>
                <td>{renderVal(row.commerce)}</td>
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
              <td>
                <a
                  href="#tro-ly-du-an"
                  className="cmp-pick-link"
                  onClick={() => onSelectPlanId("landing")}
                >
                  Ước tính <ArrowRight size={13} />
                </a>
              </td>
              <td className="is-col-featured">
                <a
                  href="#tro-ly-du-an"
                  className="cmp-pick-link cmp-pick-link--primary"
                  onClick={() => onSelectPlanId("business")}
                >
                  Chọn gói này <ArrowRight size={13} />
                </a>
              </td>
              <td>
                <a
                  href="#tro-ly-du-an"
                  className="cmp-pick-link"
                  onClick={() => onSelectPlanId("commerce")}
                >
                  Ước tính <ArrowRight size={13} />
                </a>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

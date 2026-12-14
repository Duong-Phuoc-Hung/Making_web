import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Minus } from "lucide-react";

type MatrixGroup = "all" | "design" | "tech" | "delivery";

interface MatrixRow {
  readonly group: Exclude<MatrixGroup, "all">;
  readonly label: string;
  readonly detail: string;
  readonly landing: string | boolean;
  readonly business: string | boolean;
  readonly commerce: string | boolean;
}

const MATRIX_TABS: readonly { id: MatrixGroup; label: string }[] = [
  { id: "all", label: "Tất cả hạng mục" },
  { id: "design", label: "Thiết kế & Hiệu ứng" },
  { id: "tech", label: "Kỹ thuật & Bảo mật" },
  { id: "delivery", label: "Vận hành & Bàn giao" }
];

const MATRIX_ROWS: readonly MatrixRow[] = [
  {
    group: "design",
    label: "Kiến trúc & bố cục giao diện (UI/UX)",
    detail: "Thiết kế riêng theo nhận diện thương hiệu, không xào template chung",
    landing: "1 trang dài chuyển đổi",
    business: "Đa trang (tối đa 6 trang)",
    commerce: "Đa trang + gian hàng"
  },
  {
    group: "design",
    label: "Hiệu ứng chuyển động (Motion 60fps)",
    detail: "Chuyển động GPU mượt, tối ưu theo prefers-reduced-motion",
    landing: "Cuộn mượt & hover cơ bản",
    business: "Scroll reveal + tương tác vi mô",
    commerce: "Lọc nhanh, giỏ hàng & phóng ảnh"
  },
  {
    group: "design",
    label: "Chuẩn hiển thị đa thiết bị",
    detail: "Kiểm thử từng điểm ảnh trên iOS, Android, Tablet và Desktop",
    landing: "390px → 1440px",
    business: "390px → 1440px",
    commerce: "390px → 1440px"
  },
  {
    group: "design",
    label: "Số vòng chỉnh sửa giao diện chi tiết",
    detail: "Duyệt giao diện trước khi lập trình hoàn thiện",
    landing: "1 vòng duyệt",
    business: "2 vòng duyệt",
    commerce: "2 vòng duyệt"
  },
  {
    group: "tech",
    label: "Tốc độ tải & SEO on-page",
    detail: "Font tiếng Việt tự host, nén ảnh, cấu trúc thẻ & OpenGraph",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "tech",
    label: "Bảo mật HTTPS & header CSP chuẩn",
    detail: "Cấu hình sẵn chống chèn mã độc, không cài plugin rác",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "tech",
    label: "Bộ lọc danh mục, giỏ hàng & trang sản phẩm",
    detail: "Trải nghiệm chọn biến thể và đặt hàng tối ưu di động",
    landing: false,
    business: false,
    commerce: "Tối đa 30 SP ban đầu"
  },
  {
    group: "delivery",
    label: "Thời gian hoàn thiện dự kiến",
    detail: "Cam kết mốc duyệt từng chặng ngay khi khởi động",
    landing: "5–7 ngày",
    business: "10–14 ngày",
    commerce: "14–21 ngày"
  },
  {
    group: "delivery",
    label: "Bàn giao 100% mã nguồn & tài khoản",
    detail: "Doanh nghiệp toàn quyền sở hữu tên miền, hosting và code",
    landing: true,
    business: true,
    commerce: true
  },
  {
    group: "delivery",
    label: "Hướng dẫn quản trị & hỗ trợ sau bàn giao",
    detail: "Hỗ trợ kỹ thuật trực tiếp 1-1 qua Zalo khi vận hành",
    landing: true,
    business: true,
    commerce: true
  }
];

function renderVal(val: string | boolean) {
  if (val === true) return <Check size={16} className="cmp-yes" aria-label="Bao gồm" />;
  if (val === false) return <Minus size={16} className="cmp-no" aria-label="Không bao gồm" />;
  return <span className="cmp-text">{val}</span>;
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
          <p>Xem rõ từng hạng mục bạn nhận được trước khi chốt gói triển khai.</p>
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
                <span className="matrix-tab-label">{tab.label}</span>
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
                Landing page
                <small>Từ 5,9 triệu</small>
              </th>
              <th scope="col" className="is-col-featured">
                Website doanh nghiệp
                <small>Từ 9,9 triệu · Khuyên dùng</small>
              </th>
              <th scope="col" className={selectedPlanId === "commerce" ? "is-col-selected" : undefined}>
                Website bán hàng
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
                <td className="is-col-featured">{renderVal(row.business)}</td>
                <td>{renderVal(row.commerce)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Chọn gói để ước tính chi phí</th>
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
                  Ước tính <ArrowRight size={13} />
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

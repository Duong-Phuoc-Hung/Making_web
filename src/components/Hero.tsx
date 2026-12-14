import { ArrowRight, ArrowUpRight, CheckCircle2, Code2, Globe, Lock, Smartphone } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";

const ENTERPRISE_PILLARS = [
  {
    icon: Globe,
    title: "Kiến trúc chuẩn SEO & chuyển đổi",
    desc: "Tổ chức cấu trúc nội dung, tốc độ tải và thẻ dữ liệu theo đúng mục tiêu kinh doanh của từng ngành."
  },
  {
    icon: Smartphone,
    title: "Tương thích mọi màn hình",
    desc: "Kiểm thử trực tiếp trên máy tính, máy tính bảng và điện thoại iOS/Android trước khi bàn giao."
  },
  {
    icon: Lock,
    title: "Bảo mật & vận hành ổn định",
    desc: "Cấu hình sẵn HTTPS, chính sách bảo mật CSP nghiêm ngặt và không sử dụng mã nguồn rác."
  },
  {
    icon: Code2,
    title: "Bàn giao 100% mã nguồn",
    desc: "Doanh nghiệp sở hữu hoàn toàn mã nguồn, tên miền và tài khoản quản trị — không bị khóa nền tảng."
  }
] as const;

const DELIVERY_SPECS = [
  { label: "Phạm vi triển khai", value: "Landing page · Website doanh nghiệp · Bán hàng · Web app" },
  { label: "Chi phí khởi điểm", value: "Từ 5,9 triệu đồng (báo giá trọn gói trước khi thực hiện)" },
  { label: "Thời gian hoàn thiện", value: "5–21 ngày làm việc tùy quy mô dự án" },
  { label: "Cam kết nghiệm thu", value: "Duyệt giao diện từng giai đoạn · Bàn giao đầy đủ tài liệu" }
] as const;

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker">Mở Web Studio · Giải pháp Website Doanh Nghiệp</p>
            <h1 id="hero-title" className="hero-title">
              Thiết kế &amp; phát triển website chuẩn doanh nghiệp.
            </h1>
            <p className="hero-lead">
              Xây dựng website giới thiệu công ty, trang bán hàng và ứng dụng web theo yêu cầu — giao diện nghiêm túc, vận hành ổn định, tối ưu tốc độ tải và bàn giao toàn quyền mã nguồn.
            </p>

            <div className="hero-actions">
              <a className="btn btn-primary" href="#mau-thiet-ke">
                Xem 9 mẫu theo ngành <ArrowRight size={16} />
              </a>
              <a
                className="btn btn-navy-outline"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tư vấn qua Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          <aside className="hero-spec-card" aria-label="Thông số triển khai chuẩn">
            <div className="spec-card-head">
              <strong>Tiêu chuẩn triển khai dự án</strong>
              <span>Trực tiếp 1-1</span>
            </div>
            <dl className="spec-list">
              {DELIVERY_SPECS.map((item) => (
                <div key={item.label}>
                  <dt>
                    <CheckCircle2 size={15} /> {item.label}
                  </dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <div className="hero-pillars" aria-label="Năng lực cốt lõi">
          {ENTERPRISE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="hero-pillar">
                <div className="hero-pillar-icon" aria-hidden="true">
                  <Icon size={18} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

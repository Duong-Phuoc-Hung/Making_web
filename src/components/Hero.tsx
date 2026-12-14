import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-eyebrow-row">
          <span className="eyebrow">Mở Web Studio · Thiết kế &amp; phát triển website</span>
          <span className="hero-availability">
            <i aria-hidden="true" /> Nhận dự án mới · Phản hồi trong ngày
          </span>
        </div>

        <motion.h1
          id="hero-title"
          className="hero-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          Thiết kế website để khách hàng hiểu vì sao nên chọn bạn.
        </motion.h1>

        <div className="hero-subrow">
          <p className="hero-lead">
            Landing page, website doanh nghiệp, cửa hàng trực tuyến và web app. Tổ chức nội dung sắc nét, chuẩn hiển thị đa thiết bị và bàn giao toàn quyền mã nguồn.
          </p>
          <div className="hero-actions">
            <a className="btn btn-dark" href="#mau-thiet-ke">
              Xem 9 concept trực tiếp <ArrowDown size={15} />
            </a>
            <a
              className="btn btn-outline"
              href={STUDIO_CONTACT.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Nhắn Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        <dl className="hero-ledger" aria-label="Thông số dịch vụ cốt lõi">
          <div>
            <dt>Chi phí khởi điểm</dt>
            <dd>Từ 5,9 triệu đồng</dd>
          </div>
          <div>
            <dt>Trải nghiệm trực tiếp</dt>
            <dd>09 concept Desktop · Tablet · Mobile</dd>
          </div>
          <div>
            <dt>Quyền sở hữu</dt>
            <dd>100% mã nguồn &amp; tên miền thuộc doanh nghiệp</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

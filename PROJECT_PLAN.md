# Kế hoạch sản phẩm — Mở Web Studio

## Định vị và mục tiêu

- **Sản phẩm:** Ứng dụng giới thiệu dịch vụ thiết kế/lập trình website, xây dựng bằng React, TypeScript và Vite; các trang concept demo là HTML/CSS/JavaScript tĩnh.
- **Mục tiêu:** Trình bày phạm vi dịch vụ và giá khởi điểm, cho khách xem mẫu đa ngành, rồi liên hệ trực tiếp.
- **CTA chính:** Điện thoại, email và Zalo. Bộ dự trù tạo tóm tắt để người dùng tự sao chép/chia sẻ; không có form submit hoặc backend nhận lead.
- **Thương hiệu:** “Mở Web Studio” là tên khởi tạo, cần chủ website xác nhận trước khi công bố.

## Hành trình khách hàng và nội dung

| Khu vực | Nội dung | Vai trò |
|---|---|---|
| Hero | Định vị dịch vụ, CTA và showcase concept | Giới thiệu nhanh và đưa tới dịch vụ/mẫu |
| Mẫu website | 9 concept; lọc/tìm kiếm, mở demo, preview viewport Desktop/Tablet/Mobile | Cho khách xem và chọn hướng thiết kế phù hợp |
| Dịch vụ/bảng giá | Landing page, website doanh nghiệp, cửa hàng và web app | Nêu giá khởi điểm và giới hạn phạm vi |
| Dự trù | Chọn gói, phong cách, số trang, tiến độ và add-on | Tạo estimate/tóm tắt để khách tự trao đổi |
| Quy trình/FAQ | Mốc làm việc, bàn giao, chi phí và quyền sở hữu | Làm rõ kỳ vọng trước khi liên hệ |
| Contact | Link điện thoại/email/Zalo đã cấu hình | Khách tự liên hệ trực tiếp; website không thu lead |
| Privacy | Trang tĩnh mô tả cách xử lý dữ liệu hiện tại | Minh bạch việc không có form/backend/analytics trong phạm vi này |

Tên thương hiệu, sản phẩm/giá và ảnh trong demo không đại diện khách hàng hoặc kết quả dự án thật. Không thêm testimonial, review, logo khách hàng hay số liệu hiệu quả nếu chưa có bằng chứng và quyền công bố. Không có giỏ hàng, thanh toán, booking, CRM hoặc báo giá tự gửi.

## Kỹ thuật và ranh giới

- Trang chính: React + TypeScript + Vite; scripts và dependencies được quản lý trong `package.json`/`package-lock.json`.
- Build output: `dist/`; `index.html` ở root là Vite entry. Không phục vụ app bằng Python server trỏ riêng vào `public/`.
- Demo: 9 trang HTML tĩnh trong `public/demos/`; showroom chỉ dùng đường dẫn nội bộ được cho phép, iframe bị giới hạn bằng sandbox và cùng-origin CSP/headers trên hosting được hỗ trợ.
- Contact constants ở `src/data/studioData.ts`. Trước go-live, chủ website phải xác nhận chính tả và quyền truy cập phone/email/Zalo; không tự suy đoán hoặc sửa email.
- Website không có form, API, đăng nhập, analytics, cookie tracking, thanh toán hoặc lưu lead trong phạm vi hiện tại.
- Nếu bổ sung thu lead, booking, commerce hoặc analytics, lập yêu cầu riêng về consent, retention, permissions và security review.

## Giá và phạm vi

Giá khởi điểm hiện được quản lý trong `src/data/studioData.ts`; nội dung công khai chưa phải báo giá ràng buộc. Trước khi bán, xác nhận khả năng cung cấp, số trang/sản phẩm, thuế, domain, hosting, nội dung, quyền sở hữu mã nguồn, phí bên thứ ba và điều kiện hợp đồng.

## Checklist hoàn thiện/go-live

1. Chủ website xác nhận tên studio, logo, domain và quyền sử dụng nội dung.
2. Chủ website xác nhận từng kênh contact, đặc biệt là chính tả/khả năng nhận email; không gửi mail thử thay người dùng.
3. Đồng bộ `README.md`/kế hoạch với code hiện tại và giữ các claim hiệu năng có bằng chứng đo.
4. Chạy `npm ci`, `npm test`, `npm run typecheck` và `npm run build`; xử lý lỗi gate, ghi riêng warning không chặn.
5. Kiểm tra browser desktop, tablet và mobile: menu/keyboard/focus, showcase/gallery/demo-return, bảng giá, overflow, CTA, ảnh và lỗi console.
6. Kiểm tra Vercel production, HTTPS, title/description, favicon, CSP/security headers và preview iframe; không dùng GitHub Pages mirror làm bằng chứng headers.
7. Không công bố “production QA PASS” cho tới khi bước 5–6 có bằng chứng trực tiếp; không bật form/thu thập dữ liệu ngoài phạm vi nếu chưa có privacy/security sign-off.

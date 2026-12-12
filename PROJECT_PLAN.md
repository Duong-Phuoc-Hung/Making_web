# Kế hoạch sản phẩm — website dịch vụ thiết kế web

## Định vị

- **Sản phẩm:** Website giới thiệu dịch vụ thiết kế/lập trình web bằng HTML, CSS và JavaScript thuần.
- **Mục tiêu:** Trình bày dịch vụ và giá, cho khách xem các mẫu website nhiều trang, rồi liên hệ trực tiếp với chủ website.
- **CTA chính:** Kênh contact cá nhân; không dùng form thu thập yêu cầu.
- **Thương hiệu:** “Mở Web Studio” là tên khởi tạo, cần chủ website xác nhận trước khi công bố.

## Cấu trúc

| Khu vực | Nội dung | Vai trò |
|---|---|---|
| Hero | Định vị dịch vụ, CTA liên hệ, minh họa thiết kế | Giới thiệu nhanh và đường tới contact |
| Dịch vụ | Landing page, website doanh nghiệp, cửa hàng và web app | Giải thích phạm vi phục vụ |
| Mẫu website | Sáu concept; showroom preview trực tiếp, responsive viewport, so sánh hai mẫu và gợi ý theo ngành/mục tiêu | Cho xem, đối chiếu phong cách và chuyển ngữ cảnh phù hợp sang contact |
| Bảng giá | Các gói khởi điểm và giới hạn phạm vi | Dự trù ngân sách |
| Quy trình / FAQ | Cách làm việc, quyền sở hữu, chi phí và nội dung | Làm rõ kỳ vọng |
| Contact | Email/điện thoại/Zalo/social/địa chỉ do chủ website cấu hình | Cho phép liên hệ trực tiếp, không gửi form |
| Privacy | Hiện trạng: trang tĩnh, không có form, analytics hoặc database | Công khai giới hạn xử lý dữ liệu hiện tại |

## Sáu concept website và showroom

- **FORME:** Nội thất và kiến trúc.
- **LÁ & HẠT:** Bán lẻ và sản phẩm.
- **AN YÊN:** Wellness và chăm sóc.
- **NÂU:** Quán cà phê.
- **KHOÁI FLOW:** Công nghệ và SaaS.
- **BẾP MÙA:** Nhà hàng và ẩm thực.

Showroom dùng danh mục concept cố định, cho đổi Desktop/Tablet/Mobile, so sánh hai preview và gợi ý concept theo ngành nghề/mục tiêu. Gợi ý là bảng tra cứu minh bạch, không phải AI. Iframe chỉ dùng đường dẫn nội bộ đã cho phép, không được chạy script, gửi form, mở popup hoặc điều hướng trang cha; Vercel/Netlify phải giữ chính sách CSP `frame-ancestors 'self'`. GitHub Pages workflow không áp dụng được các response headers của hai nền tảng đó.

Tên thương hiệu, sản phẩm/giá và ảnh minh họa không đại diện khách hàng/dịch vụ thật. Không có giỏ hàng, thanh toán, booking, CRM hoặc báo giá tự động. CTA của trang mẫu quay về contact trên site chính.

## Kỹ thuật và ranh giới

- HTML/CSS/JS thuần, static hosting, không thêm dependency.
- Contact CTA mở dialog modal accessible; hiện số phone dạng `tel:` từ `public/site-config.mjs` khi chủ website cung cấp; không có form thu lead.
- Không có form, API, đăng nhập, analytics, cookie theo dõi, thanh toán hoặc lưu lead.
- Static hosting có thể xử lý request logs theo cấu hình của nhà cung cấp; privacy page nêu giới hạn này.
- Nếu sau này cần thu lead hoặc vận hành commerce/booking, thiết kế backend, consent, retention, permissions và security review thành phạm vi riêng.

## Bảng giá bản dựng

- Landing page: 5.900.000đ / 1 trang.
- Website doanh nghiệp: 9.900.000đ / tối đa 6 trang.
- Website bán hàng: 18.900.000đ / tối đa 30 sản phẩm.
- Web app theo yêu cầu: từ 40.000.000đ sau khi làm rõ phạm vi.

Đây là mức khởi điểm tham khảo, không phải trung bình thống kê hay báo giá ràng buộc. Mốc tham khảo công khai được kiểm tra ngày 03/12/2026 từ [K-TECH](https://k-tech.net.vn/) và [MONA Media](https://mona.media/); [Sapo](https://www.sapo.vn/) chỉ đối chiếu mô hình thuê bao, không phải dịch vụ thiết kế theo dự án. Cần xác nhận scope, thuế, hosting, nội dung, quyền mã nguồn và điều kiện hợp đồng trước khi bán.

## Checklist go-live

1. Xác nhận tên studio, logo, tên miền và quyền sử dụng nội dung.
2. Cung cấp kênh contact thật để cấu hình trong `public/site-config.mjs`.
3. Cập nhật giá và phạm vi theo khả năng cung cấp thực tế.
4. Thay concept bằng portfolio/ảnh thật chỉ khi có quyền sử dụng và được phép công bố.
5. Cập nhật privacy nếu website bật thêm tính năng dữ liệu.
6. Chạy `npm test`, deploy preview, kiểm tra desktop/mobile, HTTPS và security headers trên Vercel (production canonical); GitHub Pages mirror không có bảo đảm response headers tương đương.
7. Chưa bật thu thập dữ liệu hoặc workflow backend trong phạm vi hiện tại.

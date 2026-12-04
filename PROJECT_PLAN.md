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
| Mẫu website | FORME, LÁ & HẠT, AN YÊN — mỗi mẫu là trang tĩnh nhiều phần | Cho xem phong cách thiết kế hoàn chỉnh thay vì workflow app |
| Bảng giá | Các gói khởi điểm và giới hạn phạm vi | Dự trù ngân sách |
| Quy trình / FAQ | Cách làm việc, quyền sở hữu, chi phí và nội dung | Làm rõ kỳ vọng |
| Contact | Email/điện thoại/Zalo/social/địa chỉ do chủ website cấu hình | Cho phép liên hệ trực tiếp, không gửi form |
| Privacy | Hiện trạng: trang tĩnh, không có form, analytics hoặc database | Công khai giới hạn xử lý dữ liệu hiện tại |

## Ba concept website

- **FORME:** Nội thất — hero hình ảnh, dịch vụ, portfolio concept, quy trình.
- **LÁ & HẠT:** Cửa hàng — danh mục, product cards tĩnh, câu chuyện thương hiệu, thông tin sản phẩm minh họa.
- **AN YÊN:** Wellness — triết lý, dịch vụ, không gian và nội dung có trách nhiệm.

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
6. Chạy `npm test`, deploy preview, kiểm tra desktop/mobile, HTTPS và security headers.
7. Chưa bật thu thập dữ liệu hoặc workflow backend trong phạm vi hiện tại.

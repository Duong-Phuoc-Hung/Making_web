# Mở Web Studio — website dịch vụ thiết kế web

Website tiếng Việt giới thiệu dịch vụ thiết kế website, bảng giá và ba mẫu website concept nhiều phần. Dự án dùng HTML/CSS/JavaScript thuần, không cần dependency bên thứ ba. “Mở Web Studio” và các thương hiệu trong trang mẫu là tên khởi tạo/concept, chưa xác nhận là thương hiệu hoặc dự án khách hàng thật.

## Chạy và kiểm thử

Yêu cầu Node.js 20+. Mở PowerShell ở thư mục dự án:

```powershell
npm test
python -m http.server 8000 --directory public
```

Mở `http://localhost:8000`. Các mẫu đầy đủ có thể xem trực tiếp tại:

- `http://localhost:8000/demos/interior.html`
- `http://localhost:8000/demos/store.html`
- `http://localhost:8000/demos/wellness.html`

Đây là trang thiết kế tĩnh để xem bố cục và nội dung; không có mua hàng, thanh toán, đặt lịch, gửi brief hoặc API.

## Cấu trúc

```text
Making_web-main/
├── public/
│   ├── index.html            # Trang dịch vụ, giá, mẫu và contact
│   ├── styles.css            # Giao diện studio responsive
│   ├── script.js             # Menu di động và năm hiện tại
│   ├── contact.mjs           # Hiển thị kênh liên hệ đã cấu hình
│   ├── contact-utils.mjs     # Tạo link contact hợp lệ, an toàn
│   ├── site-config.mjs       # Kênh liên hệ của chủ website; mặc định để trống
│   ├── privacy.html          # Thông tin hiện trạng xử lý dữ liệu
│   ├── IMAGE-CREDITS.md      # Nguồn và giấy phép ảnh stock thật
│   ├── images/               # Ảnh JPEG stock Pexels, lưu cục bộ
│   └── demos/
│       ├── interior.html     # Mẫu website studio nội thất
│       ├── store.html        # Mẫu website cửa hàng sản phẩm
│       ├── wellness.html     # Mẫu website studio wellness
│       ├── templates.css     # Kiểu dùng chung cho các mẫu
│       └── README.md         # Phạm vi và quy ước mẫu thiết kế
├── tests/
│   ├── site.test.js          # Trang chính, contact, liên kết và cấu hình
│   └── templates.test.js     # Cấu trúc và ranh giới của các trang mẫu
├── netlify.toml              # Build, thư mục publish và security headers
├── package.json              # Lệnh test, không có dependencies
└── PROJECT_PLAN.md           # Kế hoạch và checklist go-live
```

## Mẫu website

| Concept | Nội dung hiển thị |
|---|---|
| FORME | Trang studio nội thất: hero, dịch vụ, gallery portfolio và quy trình |
| LÁ & HẠT | Trang cửa hàng: bộ sưu tập sản phẩm, câu chuyện và giá trị thương hiệu |
| AN YÊN | Trang wellness: triết lý, dịch vụ, không gian và nội dung có trách nhiệm |

Thương hiệu, sản phẩm, giá và nội dung trong các trang mẫu là concept để trình bày thiết kế; không đại diện doanh nghiệp, hàng hóa, địa điểm, khách hàng hoặc dự án thật. Hình ảnh là ảnh chụp stock thật có nguồn và giấy phép ghi trong `public/IMAGE-CREDITS.md`; không phải ảnh dự án khách hàng. Không có testimonial giả.

## Contact cá nhân

Nút “Liên hệ” mở hộp thoại truy cập được bằng bàn phím với các kênh trong `public/site-config.mjs`; chọn số điện thoại sẽ mở app gọi qua `tel:`. Các giá trị hiện để trống cho tới khi chủ website cung cấp thông tin đã xác nhận. Hộp thoại không thu lead, không gửi form và không cần backend. Có thể điền `email`, `phone`, `zaloUrl`, `facebookUrl`, `instagramUrl`, `websiteUrl` và `address`.

## Deploy Netlify

1. Thay “Mở Web Studio” bằng tên thương hiệu bạn muốn dùng; xác minh quyền sử dụng tên và tên miền.
2. Điền contact thật vào `public/site-config.mjs`; kiểm tra các liên kết trên trang contact.
3. Nếu trưng bày dự án thực tế, thay nội dung concept và ảnh stock bằng tư liệu thật mà bạn có quyền công bố. Không gắn nhãn khách hàng hoặc testimonial nếu chưa có căn cứ/đồng ý.
4. Rà soát giá, phạm vi, thuế, thời gian, bảo hành, quyền sở hữu và chính sách dữ liệu theo hoạt động thực tế.
5. Chạy `npm test`, kết nối thư mục dự án với Netlify và deploy preview. Kiểm tra mobile, HTTPS, title/description, favicon và security headers trước khi công bố.

`netlify.toml` publish thư mục `public` và chạy `npm test` trước deploy. Đây là website tĩnh; hiện không có form gửi yêu cầu để cấu hình hoặc kiểm thử. Nếu sau này bổ sung thu thập dữ liệu, phải thiết kế lại consent, nơi nhận, lưu trữ và chính sách trước khi bật.

## Mức giá đề xuất trong bản dựng

| Dịch vụ | Giá hiển thị | Phạm vi mô tả |
|---|---:|---|
| Landing page | 5.900.000đ | 1 trang |
| Website doanh nghiệp | 9.900.000đ | Tối đa 6 trang |
| Website bán hàng | 18.900.000đ | Tối đa 30 sản phẩm |
| Web app theo yêu cầu | Từ 40.000.000đ | Báo giá sau khi làm rõ phạm vi |

Giá là đề xuất khởi điểm, không phải báo giá ràng buộc; chưa gồm VAT, domain, hosting, phí nền tảng, nội dung có bản quyền hay dịch vụ bên thứ ba. Mốc tham khảo công khai được kiểm tra ngày 03/12/2026 từ [K-TECH](https://k-tech.net.vn/) và [MONA Media](https://mona.media/); [Sapo](https://www.sapo.vn/) chỉ dùng để đối chiếu mô hình nền tảng thuê bao, không so sánh trực tiếp với dịch vụ thiết kế theo dự án. Rà soát lại theo chi phí và năng lực thực tế trước khi công bố.

## Quyền sở hữu

Không thêm framework/theme trả phí hoặc thành phần thương mại bên thứ ba. Các ảnh stock JPEG trong `public/images/` được dùng theo Pexels License; nguồn ảnh được ghi tại `public/IMAGE-CREDITS.md`. Chúng chỉ là ảnh minh họa giao diện, không phải tư liệu của dự án khách hàng. Quyền sở hữu logo, ảnh riêng, nội dung và mã nguồn của dự án tương lai cần được xác định riêng.

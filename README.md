# Mở Web Studio — website dịch vụ thiết kế web

Website tiếng Việt giới thiệu dịch vụ thiết kế website, bảng giá và showroom gồm sáu concept. Người xem có thể mở preview trực tiếp, đổi Desktop/Tablet/Mobile, so sánh hai concept và nhận gợi ý theo ngành nghề/mục tiêu. Dự án dùng HTML/CSS/JavaScript thuần, không cần dependency bên thứ ba. “Mở Web Studio” và các thương hiệu trong trang mẫu là tên khởi tạo/concept, chưa xác nhận là thương hiệu hoặc dự án khách hàng thật.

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
│   ├── contact.mjs           # Hiển thị kênh liên hệ và ngữ cảnh showroom
│   ├── contact-utils.mjs     # Tạo link contact hợp lệ, an toàn
│   ├── showroom.mjs          # Preview, so sánh, đổi viewport và gợi ý concept
│   ├── design-atlas.mjs      # Danh mục sáu concept được cho phép
│   ├── site-config.mjs       # Điện thoại/Zalo đã cấu hình; kênh khác tùy chọn
│   ├── privacy.html          # Thông tin hiện trạng xử lý dữ liệu
│   ├── IMAGE-CREDITS.md      # Nguồn và giấy phép ảnh stock thật
│   ├── images/               # Ảnh JPEG stock Pexels, lưu cục bộ
│   └── demos/
│       ├── interior.html     # Concept nội thất FORME
│       ├── store.html        # Concept cửa hàng LÁ & HẠT
│       ├── wellness.html     # Concept wellness AN YÊN
│       ├── cafe.html         # Concept quán cà phê NÂU
│       ├── saas.html         # Concept phần mềm KHOÁI FLOW
│       ├── restaurant.html   # Concept nhà hàng BẾP MÙA
│       └── templates.css     # Kiểu dùng chung cho các mẫu
├── tests/
│   ├── site.test.js          # Trang chính, contact, liên kết và cấu hình
│   ├── showroom.test.js      # Preview, recommendation và ranh giới iframe
│   └── templates.test.js     # Cấu trúc và ranh giới của các trang mẫu
├── netlify.toml              # Build, thư mục publish và security headers
├── vercel.json               # Cấu hình deploy và security headers trên Vercel
├── package.json              # Lệnh test, không có dependencies
└── PROJECT_PLAN.md           # Kế hoạch và checklist go-live
```

## Mẫu website

| Concept | Nội dung hiển thị |
|---|---|
| FORME | Trang studio nội thất: hero, dịch vụ, gallery portfolio và quy trình |
| LÁ & HẠT | Trang cửa hàng: bộ sưu tập sản phẩm, câu chuyện và giá trị thương hiệu |
| AN YÊN | Trang wellness: triết lý, dịch vụ, không gian và nội dung có trách nhiệm |
| NÂU | Concept quán cà phê: menu và câu chuyện rang xay |
| KHOÁI FLOW | Concept SaaS: sản phẩm và các tính năng phần mềm |
| BẾP MÙA | Concept nhà hàng: thực đơn, không gian và câu chuyện bếp |

Thương hiệu, sản phẩm, giá và nội dung trong các trang mẫu là concept để trình bày thiết kế; không đại diện doanh nghiệp, hàng hóa, địa điểm, khách hàng hoặc dự án thật. Hình ảnh là ảnh chụp stock thật có nguồn và giấy phép ghi trong `public/IMAGE-CREDITS.md`; không phải ảnh dự án khách hàng. Không có testimonial giả. Gợi ý trong showroom là tra cứu cố định theo thư viện mẫu, không phải AI hay dự báo hiệu quả kinh doanh. Preview chỉ nạp đường dẫn nội bộ đã cho phép; iframe không được cấp quyền chạy script, gửi form, mở popup hoặc điều hướng trang cha.

## Contact cá nhân

Nút “Liên hệ” mở hộp thoại truy cập được bằng bàn phím với các kênh trong `public/site-config.mjs`; hiện số điện thoại `0818 756 569` và Zalo `0818756569` theo thông tin chủ website cung cấp. Các kênh email/mạng xã hội/địa chỉ khác để trống. Hộp thoại không thu lead, không gửi form và không cần backend. Có thể cấu hình `email`, `phone`, `zaloUrl`, `facebookUrl`, `instagramUrl`, `websiteUrl` và `address`.

## Deploy production

Production hiện được triển khai trên Vercel: <https://mo-web-studio-five.vercel.app/>. `vercel.json` publish thư mục `public` và cấu hình CSP cùng các security headers cần để trang chính nhúng các demo cùng origin. Netlify cũng được cấu hình trong `netlify.toml` nếu cần dùng làm hosting thay thế.

Repo có workflow GitHub Pages tại `.github/workflows/deploy-pages.yml`; GitHub Pages không áp dụng các response headers trong `vercel.json` hoặc `netlify.toml`. Vì vậy hãy dùng Vercel làm bản production chuẩn cho preview iframe; không xem bản Pages là nơi đã xác minh cùng chính sách bảo vệ framing.

Trước khi công bố thay đổi: chạy `npm test`, kiểm tra deploy production trên Vercel, HTTPS, title/description, favicon và security headers. Đây là website tĩnh; không có form gửi yêu cầu để cấu hình hoặc kiểm thử. Nếu sau này bổ sung thu thập dữ liệu, cần thiết kế consent, nơi nhận, lưu trữ và chính sách trước khi bật.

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

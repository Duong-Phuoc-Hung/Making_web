# Mở Web Studio — website dịch vụ thiết kế website

Ứng dụng tiếng Việt giới thiệu dịch vụ thiết kế website, giá tham khảo và showroom gồm **9 concept**. Trang chính dùng React, TypeScript và Vite; các trang concept trong `public/demos/` là HTML/CSS/JavaScript độc lập để mở trong preview cùng origin.

Tên Mở Web Studio và tên thương hiệu trong demo là tên concept/khởi tạo, không phải bằng chứng về khách hàng thật. Ảnh demo là ảnh stock có nguồn trong `public/IMAGE-CREDITS.md`; không có testimonial hoặc kết quả kinh doanh giả.

## Yêu cầu

- Node.js theo `engines` trong `package.json`.
- npm đi kèm Node.js.

## Chạy ứng dụng

Tại thư mục repo:

```powershell
npm ci
npm run dev
```

Mở URL local do Vite hiển thị trong terminal. Không dùng `python -m http.server --directory public` cho trang chính: entry của ứng dụng là `index.html` ở thư mục gốc, còn `public/` chỉ chứa assets và các trang tĩnh được Vite copy sang `dist/`.

## Kiểm tra và build

```powershell
npm test
npm run typecheck
npm run build
npm run preview
```

`npm run preview` dùng để xem bản build local sau khi `npm run build` thành công. Test hiện chạy bằng Node.js `node --test`; test suite có kiểm tra source, logic tiện ích và asset/config nhưng không thay thế kiểm thử trình duyệt production.

## Chức năng hiện tại

- Trang chính giới thiệu dịch vụ, phạm vi giá khởi điểm, quy trình và FAQ.
- Showroom 9 concept có lọc/tìm kiếm, mở preview nội bộ, chọn viewport Desktop/Tablet/Mobile và xem riêng từng demo.
- Bộ dự trù ước tính phạm vi/chi phí; người dùng có thể sao chép tóm tắt hoặc mở Zalo để tự gửi. Website không tự submit brief.
- Liên hệ trực tiếp bằng điện thoại, email hoặc Zalo theo cấu hình trong `src/data/studioData.ts`.
- Không có form thu lead, backend, database, analytics, thanh toán hoặc đặt lịch trong phạm vi hiện tại.

## Cấu trúc chính

```text
index.html                       # Vite entry document
src/
  App.tsx                         # Trang chính, dịch vụ, dự trù và contact
  components/                     # Navbar, Hero, showroom, comparison, FAQ...
  data/studioData.ts              # Concept, pricing và contact constants
  styles/studio.css               # Giao diện ứng dụng React
  utils/                          # Helpers có test độc lập
public/
  privacy.html                    # Thông tin quyền riêng tư
  images/                         # Ảnh demo/local assets
  demos/                          # 9 trang HTML demo và assets riêng
  fonts/                          # Font tự lưu trữ
  sitemap.xml, robots.txt         # SEO/static metadata
  styles.css                      # Styles cho các trang static
  favicon.svg, site.webmanifest   # Static public assets
 tests/
  site.test.js                    # App, content, navigation, metadata và helper checks
  demo-a11y-performance.test.js   # Contrast, assets, reduced motion và source checks
```

## Liên hệ và dữ liệu

Liên hệ là các đường dẫn trực tiếp trên trình duyệt; không có endpoint nhận lead. Bộ dự trù chỉ tạo tóm tắt để người dùng tự sao chép/chia sẻ, và privacy page nêu hiện trạng static-site. **Xác nhận chính tả và quyền truy cập của mọi kênh contact với chủ website trước khi công bố hoặc chạy traffic.** Không tự đổi địa chỉ email nếu chưa được chủ website xác nhận.

## Deploy

Vercel và Netlify được cấu hình để publish `dist/`. Dùng Vercel làm môi trường production chuẩn vì preview iframe cần chính sách response headers/CSP; GitHub Pages mirror không đảm bảo các headers tương đương. Trước khi công bố thay đổi, kiểm tra deploy production, HTTPS, metadata, favicon, security headers và trải nghiệm browser desktop/mobile. Không tuyên bố production QA PASS chỉ từ build/test local.

Giá hiện là mức khởi điểm tham khảo; xác nhận lại phạm vi, thuế, domain, hosting, nội dung, quyền sở hữu và điều kiện hợp đồng trước khi báo giá ràng buộc.

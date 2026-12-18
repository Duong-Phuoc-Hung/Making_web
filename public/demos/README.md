# Website mẫu (09 Concept Websites)

Các trang trong thư mục này là **concept website đa ngành** do Mở Web Studio thiết kế và lập trình tách biệt hoàn toàn theo từng thương hiệu giả định. Mục đích là trình diễn kiến trúc bố cục, hệ màu, bộ chữ tiếng Việt và tương tác phía trình duyệt theo ngành. Toàn bộ trang mẫu **không có chức năng mua hàng, thanh toán, đặt lịch, gửi biểu mẫu hay gọi API**. Ảnh chụp được lưu cục bộ (chủ yếu từ nguồn stock minh họa), không đại diện cho doanh nghiệp hay dự án thương mại có thật.

## Kiến trúc mô-đun & Chuẩn bảo mật CSP

File CSS dùng chung cũ (`templates.css`) đã được gỡ bỏ hoàn toàn. Mỗi mẫu trong 9 demo hiện vận hành độc lập với cặp tệp riêng:

- **HTML**: `public/demos/<name>.html` (`<html lang="vi">`, nội dung mặc định hiển thị đầy đủ kể cả khi tắt JavaScript, giữ liên kết quay về `../index.html#brief` và `../index.html#mau-thiet-ke`).
- **CSS riêng**: `public/demos/css/<name>.css`
  - Chỉ tự nhúng (`@font-face`) các biến thể `.woff2` từ `../../fonts/` mà trang đó thực sự sử dụng.
  - Khai báo đầy đủ bộ token `:root` chuẩn hóa (`--paper`, `--surface`, `--ink`, `--muted`, `--accent`, `--deep`, `--accent-on-dark`, `--font-display`, `--font-body`, `--font-mono`) với độ tương phản chữ tối thiểu đạt **WCAG AA (>= 4.5:1)**, hỗ trợ `:focus-visible` và `@media (prefers-reduced-motion: reduce)`.
- **JavaScript riêng (CSP-safe)**: `public/demos/js/<name>.js` được nạp qua `<script src="./js/<name>.js" defer></script>`.
  - Tuân thủ nghiêm ngặt chính sách `script-src 'self'` và `style-src 'self'`: không có inline `<script>`, không có inline `style="..."`, không có trình xử lý sự kiện nội tuyến (`onclick=`), không có `<form>` / `<textarea>` / `type="submit"`, không dùng `innerHTML` / `insertAdjacentHTML` / `eval()`.
  - Cập nhật DOM an toàn bằng `textContent`, `replaceChildren()`, thuộc tính `hidden`, `classList`, `aria-pressed`, `aria-selected` và vùng thông báo `aria-live="polite"`.
- **Hình ảnh cục bộ**: Mỗi `<img>` đều được bọc trong thẻ `<picture>` riêng với một `<source type="image/webp" srcset="../images/<name>.webp">` và ảnh dự phòng `.jpg` có đủ `alt`, `width`, `height`. Nguồn ảnh và giấy phép được ghi trong `public/IMAGE-CREDITS.md`.

## Danh sách 09 mẫu giao diện

1. **`interior.html` — FORME Studio (`forme-studio.vn`)**
   - **Ngành**: Kiến trúc & Nội thất nhà ở · **Tài nguyên**: `css/interior.css`, `js/interior.js`
   - **Bộ chữ**: `Archivo` (600, 700) / `Be Vietnam Pro` (400, 500) / `IBM Plex Mono`
   - **Bảng màu**: Đá vôi `#f1eee6`, bề mặt `#fcfaf5`, mực `#1f201b`, nhấn đất nung `#8a442d` (sáng) / `#e6a992` (nền tối `#282a22`)
   - **Kiến trúc & Tương tác**: Lưới kiến trúc bất đối xứng, thanh hồ sơ công trình; bộ lọc loại hình dự án (`Tất cả / Nhà phố / Căn hộ / Biệt thự`) và bảng tra cứu thông số vật liệu (`Gỗ sồi hun khói / Đá Travertine / Vữa khoáng`).

2. **`studio-dark.html` — VECTRA Lab (`vectra-lab.ai`)**
   - **Ngành**: Hạ tầng AI Inference Gateway · **Tài nguyên**: `css/studio-dark.css`, `js/studio-dark.js`
   - **Bộ chữ**: `Bricolage Grotesque` (700, 800) / `Inter` (400, 500, 600) / `IBM Plex Mono`
   - **Bảng màu**: Nền tối `#06080f`, bề mặt `#0e1320`, chữ `#f8fafc`, nhấn xanh kỹ thuật `#60a5fa` / `#93c5fd`, bo góc 2px
   - **Kiến trúc & Tương tác**: Khối Bento nền tối và bảng điều khiển telemetry; công tắc chuyển chế độ Gateway (`Multi-GPU Failover / PII Edge Redaction / Semantic Cache`) cập nhật dòng trace trực tiếp và thanh trượt ước lượng sản lượng token hàng tháng (cache hit & độ trễ p99).

3. **`resort.html` — SÓNG Retreat (`song-retreat.vn`)**
   - **Ngành**: Khu nghỉ dưỡng boutique ven biển · **Tài nguyên**: `css/resort.css`, `js/resort.js`
   - **Bộ chữ**: `Cormorant Garamond` (600, 700) / `Be Vietnam Pro` (400, 500) / `IBM Plex Mono`
   - **Bảng màu**: Cát biển `#f3efe8`, bề mặt `#fbf9f5`, xanh vịnh sâu `#0c1d20`, nhấn ngọc lam `#0f5c5c` (sáng) / `#93d4ce` (nền tối `#0c1d20`)
   - **Kiến trúc & Tương tác**: Header trong suốt phủ trên ảnh toàn khung vịnh biển, thẻ biệt thự phân tầng; bộ chọn phân khu biệt thự (`Garden Pavilion / Lagoon Pool / Ocean Cliff`) và bộ chuyển nhịp trải nghiệm theo khung giờ trong ngày (`06:30 / 10:00 / 16:30 / 19:00`).

4. **`luxury.html` — ATELIER VÕ (`atelier-vo.vn`)**
   - **Ngành**: Nhà mốt may đo & thủ công cao cấp · **Tài nguyên**: `css/luxury.css`, `js/luxury.js`
   - **Bộ chữ**: `Playfair Display` (600, 600i, 700) / `Inter` (400, 500, 600) / `IBM Plex Mono`
   - **Bảng màu**: Lụa alabaster `#f8f5f0`, ngà `#fffdf9`, espresso `#141210`, nhấn đồng cổ điển `#72552a` (sáng) / `#dfc496` (nền tối `#141210`), cạnh sắc `0px`
   - **Kiến trúc & Tương tác**: Header nhà mốt căn giữa, lookbook chân dung 4:5; trình chuyển bản in `Look 01–04` kết hợp công tắc chế độ may (`Sẵn theo size / May đo Bespoke`) cập nhật định lượng vải (GSM), giờ hoàn thiện, giá minh họa và ghi chú thử mộc.

5. **`saas.html` — KHOÁI FLOW (`khoai-flow.vn`)**
   - **Ngành**: Nền tảng điều phối quy trình B2B · **Tài nguyên**: `css/saas.css`, `js/saas.js`
   - **Bộ chữ**: `Plus Jakarta Sans` (600, 700, 800) / `Inter` (400, 500, 600) / `IBM Plex Mono`
   - **Bảng màu**: Xanh băng `#f3f6fb`, trắng `#ffffff`, navy `#0f172a`, nhấn cobalt `#1d4ed8` (sáng) / `#93c5fd` (nền tối `#0f172a`)
   - **Kiến trúc & Tương tác**: Bảng Kanban phê duyệt, lưới Bento tính năng và bảng gói 3 tầng (không nhãn giả); bộ lọc Kanban theo phòng ban (`Tất cả / Mua hàng / Kế toán / Pháp chế`) và công tắc chu kỳ thanh toán (`Tháng / Năm -20%`).

6. **`cafe.html` — NÂU ROASTERY (`nau-roastery.vn`)**
   - **Ngành**: Xưởng rang & cà phê đặc sản · **Tài nguyên**: `css/cafe.css`, `js/cafe.js`
   - **Bộ chữ**: `Bricolage Grotesque` (600, 700, 800) / `Be Vietnam Pro` (400, 500, 600) / `IBM Plex Mono`
   - **Bảng màu**: Nền espresso tối `#171412`, bề mặt `#221d19`, chữ `#f4ede2`, nhấn đồng rang `#d89b52` trên nền tối `#27201b`
   - **Kiến trúc & Tương tác**: Thực đơn quầy bar phân cột, thang đo mức độ rang 5 nấc; chuyển tab thực đơn (`Espresso & Sữa / Thủ công & Ủ lạnh / Hạt rang 250g`) và máy tính tỷ lệ pha Pour-Over (`15g–24g` hạt tự động tính lượng nước, nước ủ bloom và thời gian chiết xuất).

7. **`store.html` — LÁ & HẠT (`la-va-hat.vn`)**
   - **Ngành**: Thực phẩm tự nhiên theo mùa · **Tài nguyên**: `css/store.css`, `js/store.js`
   - **Bộ chữ**: `Fraunces` (600, 700) / `Be Vietnam Pro` (400, 500, 600) / `IBM Plex Mono`
   - **Bảng màu**: Yến mạch `#f4f5ec`, kem ấm `#fffefa`, mực `#1f261d`, nhấn xanh tán lá `#2f5229` (sáng) / `#c4dfb3` (nền tối `#273624`)
   - **Kiến trúc & Tương tác**: Kệ sản phẩm nông sản theo mùa và nhật ký thu hoạch (ghi rõ **giá minh họa, không có chức năng mua hàng**); bộ lọc danh mục (`Tất cả / Trà hoa / Hạt & Granola / Mật & Gia vị`) và trình ghép hộp quà minh họa tối đa 4 hũ.

8. **`wellness.html` — AN YÊN Studio (`an-yen.vn`)**
   - **Ngành**: Không gian chăm sóc thân tâm · **Tài nguyên**: `css/wellness.css`, `js/wellness.js`
   - **Bộ chữ**: `Fraunces` (600, 700) / `Inter` (400, 500, 600) / `IBM Plex Mono`
   - **Bảng màu**: Vải lanh `#f3efe7`, gạo mềm `#fbf9f4`, tuyết tùng `#222620`, nhấn xô thơm `#3b5239` (sáng) / `#c7dfc3` (nền tối `#2c362c`)
   - **Kiến trúc & Tương tác**: Nhịp chữ tĩnh tại, trích dẫn không gian và thanh thông số âm học (ghi rõ **không cung cấp dịch vụ y tế/trị liệu thật, giá mang tính minh họa**); gợi ý liệu trình theo vùng căng thẳng (`Vai gáy / Giấc ngủ / Thư giãn sâu`) và bộ đếm nhịp thở `4-7-8` khởi động ở trạng thái tạm dừng, chỉ chạy khi bấm nút và tôn trọng `prefers-reduced-motion`.

9. **`restaurant.html` — BẾP MÙA (`bep-mua.vn`)**
   - **Ngành**: Nhà hàng ẩm thực theo mùa · **Tài nguyên**: `css/restaurant.css`, `js/restaurant.js`
   - **Bộ chữ**: `Newsreader` (500, 600i, 700) / `Inter` (400, 500, 600) / `IBM Plex Mono`
   - **Bảng màu**: Giấy da `#faf3ec`, kem `#fffdf9`, ca cao `#231916`, nhấn đỏ rượu đất nung `#9a3412` (sáng) / `#fdba74` (nền tối `#3b1610`)
   - **Kiến trúc & Tương tác**: Trang bìa tạp chí ẩm thực hai khung ảnh và tờ thực đơn viền đôi; bộ chuyển thực đơn theo mùa (`Hải sản & Bò ủ / Thực vật`) và công tắc ghép đồ uống (`Vang hữu cơ / Trà ủ lạnh không cồn`) cập nhật món và mức giá minh họa.

## Liên kết điều hướng

Mọi CTA trên các trang mẫu đều dẫn trực tiếp về trang chính của Mở Web Studio (`../index.html#brief` và `../index.html#mau-thiet-ke`), sử dụng kênh liên hệ trực tiếp qua Hotline/Zalo (`0818 756 569`) được cấu hình thống nhất trong `src/data/studioData.ts` và `public/site-config.mjs`.

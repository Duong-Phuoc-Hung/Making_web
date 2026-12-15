export type ConceptCategory = "all" | "space" | "commerce" | "tech";

export interface ConceptItem {
  readonly id: string;
  readonly name: string;
  readonly tag: string;
  readonly category: Exclude<ConceptCategory, "all">;
  readonly href: string;
  readonly image: string;
  readonly imageTop?: boolean;
  readonly alt: string;
  readonly summary: string;
  readonly palette: readonly [string, string, string];
  readonly pills: readonly [string, string];
}

export interface ServiceItem {
  readonly index: string;
  readonly name: string;
  readonly desc: string;
  readonly price: string;
  readonly timeline: string;
  readonly idealFor: string;
}

export interface PricingTier {
  readonly id: string;
  readonly name: string;
  readonly kicker: string;
  readonly price: number;
  readonly priceDisplay: string;
  readonly scope: string;
  readonly daysMin: number;
  readonly daysMax: number;
  readonly desc: string;
  readonly featured?: boolean;
  readonly features: readonly string[];
}

export interface AddonItem {
  readonly id: string;
  readonly name: string;
  readonly desc: string;
  readonly price: number;
  readonly days: number;
}

export interface ProcessStep {
  readonly number: string;
  readonly phase: string;
  readonly title: string;
  readonly desc: string;
  readonly heading: string;
  readonly deliverables: readonly [string, string, string];
}

export interface FaqItem {
  readonly num: string;
  readonly question: string;
  readonly answer: string;
}

export const STUDIO_CONTACT = {
  brand: "Mở Web Studio",
  phoneDisplay: "0818 756 569",
  phoneRaw: "0818756569",
  zaloUrl: "https://zalo.me/0818756569"
} as const;

export const CONCEPTS: readonly ConceptItem[] = [
  {
    id: "interior",
    name: "FORME Studio",
    tag: "Nội thất & Kiến trúc",
    category: "space",
    href: "/demos/interior.html",
    image: "/images/interior-modern.jpg",
    alt: "Phòng khách duplex tối giản với cầu thang gỗ và ánh sáng tự nhiên",
    summary: "Tông kem ấm tối giản, lưới khoảng thở rộng cho portfolio kiến trúc và quy trình thiết kế.",
    palette: ["#f4efe6", "#25251f", "#b56c4f"],
    pills: ["Editorial", "Portfolio"]
  },
  {
    id: "studio-dark",
    name: "VECTRA Lab",
    tag: "AI & Apple Pro Dark",
    category: "tech",
    href: "/demos/studio-dark.html",
    image: "/images/hardware-dark.jpg",
    alt: "Không gian làm việc nền tối tối giản cho sản phẩm AI",
    summary: "Nền tối obsidian chuẩn Linear & Apple Pro, viền kính mảnh và lưới Bento cho sản phẩm AI.",
    palette: ["#06080f", "#60a5fa", "#e2e8f0"],
    pills: ["Apple Pro", "Dark AI"]
  },
  {
    id: "resort",
    name: "SÓNG Retreat",
    tag: "Nghỉ dưỡng & Resort",
    category: "space",
    href: "/demos/resort.html",
    image: "/images/resort-villa.jpg",
    alt: "Khu nghỉ dưỡng ven biển lúc hoàng hôn với hồ bơi phản chiếu ánh đèn ấm",
    summary: "Phong cách Aman Resorts với ảnh tràn khung, sắc xanh biển sâu và bố cục biệt thự tĩnh tại.",
    palette: ["#f3efe8", "#0c1d20", "#0f5c5c"],
    pills: ["Resort", "Toàn khung"]
  },
  {
    id: "luxury",
    name: "ATELIER VÕ",
    tag: "Thời trang & Luxury",
    category: "commerce",
    href: "/demos/luxury.html",
    image: "/images/luxury-editorial.jpg",
    imageTop: true,
    alt: "Chân dung thời trang tối giản trên nền kem ấm",
    summary: "Lookbook Paris nền alabaster và vàng champagne, tôn vinh phom dáng và chất liệu thủ công.",
    palette: ["#f8f5f0", "#141210", "#9c7944"],
    pills: ["Lookbook", "Luxury"]
  },
  {
    id: "saas",
    name: "KHOÁI Flow",
    tag: "Công nghệ & SaaS",
    category: "tech",
    href: "/demos/saas.html",
    image: "/images/saas-workspace.jpg",
    alt: "Bàn làm việc 2 màn hình cho phát triển phần mềm và UI",
    summary: "Xanh cobalt hiện đại, lưới Bento bất đối xứng làm rõ tính năng B2B và cấu trúc gói.",
    palette: ["#f3f6fb", "#2457d6", "#0f172a"],
    pills: ["SaaS B2B", "Bento Grid"]
  },
  {
    id: "cafe",
    name: "NÂU Roastery",
    tag: "Cà phê & F&B",
    category: "commerce",
    href: "/demos/cafe.html",
    image: "/images/cafe-espresso.jpg",
    alt: "Ly espresso nóng tại không gian quán cà phê ấm cúng",
    summary: "Nền tối espresso tương phản đồng ấm, bố cục bảng thực đơn và không gian xưởng rang.",
    palette: ["#171412", "#c78652", "#efe4d6"],
    pills: ["Dark F&B", "Thực đơn"]
  },
  {
    id: "store",
    name: "LÁ & HẠT",
    tag: "Thương mại & Bán lẻ",
    category: "commerce",
    href: "/demos/store.html",
    image: "/images/food-preserves.jpg",
    alt: "Thực phẩm hữu cơ và nguyên liệu tươi trên nền sáng tối giản",
    summary: "Xanh lá editorial mộc mạc, làm nổi bật bộ sưu tập sản phẩm và câu chuyện nguồn gốc.",
    palette: ["#f2f0e6", "#354a32", "#87a36f"],
    pills: ["Bán lẻ", "Sản phẩm"]
  },
  {
    id: "wellness",
    name: "AN YÊN Studio",
    tag: "Dịch vụ & Wellness",
    category: "space",
    href: "/demos/wellness.html",
    image: "/images/spa-room.jpg",
    alt: "Phòng trị liệu thư giãn ngập ánh sáng tự nhiên",
    summary: "Nhịp chữ thư thái, bảng liệu trình tinh gọn và cảm giác không gian trị liệu yên tĩnh.",
    palette: ["#f6f4ef", "#526152", "#b4a48d"],
    pills: ["Wellness", "Liệu trình"]
  },
  {
    id: "restaurant",
    name: "BẾP MÙA",
    tag: "Nhà hàng & Ẩm thực",
    category: "commerce",
    href: "/demos/restaurant.html",
    image: "/images/restaurant-wine.jpg",
    alt: "Món khai vị theo mùa được phục vụ trong không gian nhà hàng ánh nến ấm",
    summary: "Đỏ đất & bố cục tạp chí, đặt thực đơn theo mùa và câu chuyện bếp làm điểm nhấn.",
    palette: ["#faf3ec", "#993b2a", "#2c1d18"],
    pills: ["Tạp chí", "Ẩm thực"]
  }
];

export const SERVICES: readonly ServiceItem[] = [
  {
    index: "01",
    name: "Landing page",
    desc: "Trang đích tập trung cho chiến dịch ra mắt, dịch vụ chủ lực hoặc sản phẩm mới.",
    price: "Từ 5,9 triệu",
    timeline: "5–7 ngày",
    idealFor: "Chạy quảng cáo, ra mắt sản phẩm, hồ sơ năng lực 1 trang"
  },
  {
    index: "02",
    name: "Website doanh nghiệp",
    desc: "Website đa trang định vị thương hiệu, năng lực chuyên môn và chuyển đổi khách B2B.",
    price: "Từ 9,9 triệu",
    timeline: "10–14 ngày",
    idealFor: "Studio, công ty dịch vụ, thương hiệu cần xây dựng uy tín lâu dài"
  },
  {
    index: "03",
    name: "Website bán hàng",
    desc: "Danh mục sản phẩm trực quan, giỏ hàng mượt mà và luồng đặt hàng tối ưu di động.",
    price: "Từ 18,9 triệu",
    timeline: "14–21 ngày",
    idealFor: "Cửa hàng bán lẻ, thương hiệu thời trang, F&B đóng gói"
  },
  {
    index: "04",
    name: "Website dịch vụ & đặt lịch",
    desc: "Trình bày bảng liệu trình, hạng phòng và luồng nhận lịch hẹn rõ ràng.",
    price: "Báo giá theo yêu cầu",
    timeline: "12–18 ngày",
    idealFor: "Spa, phòng khám, resort, homestay kiến trúc, tư vấn 1-1"
  },
  {
    index: "05",
    name: "Web app theo yêu cầu",
    desc: "Cổng khách hàng, dashboard quản trị hoặc công cụ vận hành nội bộ xây dựng riêng.",
    price: "Từ 40 triệu",
    timeline: "Theo phạm vi",
    idealFor: "Doanh nghiệp cần quy trình số hóa chuyên biệt & bảo mật cao"
  }
];

export const PRICING_TIERS: readonly PricingTier[] = [
  {
    id: "landing",
    name: "Landing page",
    kicker: "Chiến dịch & sản phẩm",
    price: 5.9,
    priceDisplay: "5,9",
    scope: "Giá khởi điểm · 1 trang",
    daysMin: 5,
    daysMax: 7,
    desc: "Một trang tập trung kể chuyện rõ ràng và chuyển đổi khách hàng tiềm năng.",
    features: [
      "Thiết kế theo nhận diện thương hiệu",
      "Giao diện responsive trên di động & desktop",
      "Nút liên hệ trực tiếp Zalo / Hotline",
      "SEO on-page & OpenGraph cơ bản",
      "1 vòng chỉnh sửa thiết kế chi tiết"
    ]
  },
  {
    id: "business",
    name: "Website doanh nghiệp",
    kicker: "Doanh nghiệp vừa & nhỏ",
    price: 9.9,
    priceDisplay: "9,9",
    scope: "Giá khởi điểm · tối đa 6 trang",
    daysMin: 10,
    daysMax: 14,
    featured: true,
    desc: "Website đa trang chuẩn quốc tế giúp khách hàng tin tưởng tay nghề ngay lần đầu truy cập.",
    features: [
      "Kiến trúc nội dung theo mục tiêu kinh doanh",
      "Thiết kế riêng & chuyển động mượt 60fps",
      "Trang dịch vụ, giới thiệu & liên hệ rõ ràng",
      "SEO on-page & tối ưu tốc độ tải ảnh",
      "2 vòng chỉnh sửa thiết kế chi tiết"
    ]
  },
  {
    id: "commerce",
    name: "Website bán hàng",
    kicker: "Cửa hàng trực tuyến",
    price: 18.9,
    priceDisplay: "18,9",
    scope: "Giá khởi điểm · tối đa 30 sản phẩm",
    daysMin: 14,
    daysMax: 21,
    desc: "Danh mục sản phẩm, giỏ hàng và trải nghiệm mua sắm tinh gọn cho thương hiệu đang tăng trưởng.",
    features: [
      "Thiết kế trang sản phẩm & bộ lọc danh mục",
      "Giỏ hàng & luồng đặt hàng thuận tiện",
      "Tối ưu hiển thị sản phẩm trên di động",
      "Hướng dẫn tự quản lý & cập nhật nội dung",
      "2 vòng chỉnh sửa thiết kế chi tiết"
    ]
  }
];

export const WIZARD_INDUSTRIES = [
  "Nội thất & Kiến trúc",
  "Thời trang & Luxury",
  "Nhà hàng & Cà phê",
  "Nghỉ dưỡng & Resort",
  "Công nghệ & SaaS / AI",
  "Dịch vụ & Doanh nghiệp",
  "Y tế, Spa & Giáo dục",
  "Ngành nghề khác (tự nhập)"
] as const;

export const WIZARD_STYLES = [
  { id: "dark-pro", name: "Dark Editorial Apple Pro", desc: "Nền đen carbon sang trọng, chữ lớn, ảnh rực nét" },
  { id: "light-swiss", name: "Sáng tối giản Stripe / Swiss", desc: "Nền sáng thoáng, cấu trúc rõ ràng, dễ đọc" },
  { id: "warm-luxury", name: "Warm Luxury Lookbook", desc: "Tông kem ấm, vàng champagne, tinh tế như tạp chí" },
  { id: "bold-contrast", name: "Tương phản Editorial", desc: "Kết hợp xen kẽ nền sáng & đảo tối nổi bật" },
  { id: "brand-guide", name: "Theo bộ nhận diện sẵn có", desc: "Bám sát logo, bảng màu và tài liệu thương hiệu của bạn" }
] as const;

export const WIZARD_ADDONS: readonly AddonItem[] = [
  { id: "bilingual", name: "Song ngữ Việt / Anh", desc: "Chuyển ngôn ngữ mượt cho khách quốc tế", price: 2.0, days: 3 },
  { id: "seo-speed", name: "SEO & tốc độ nâng cao", desc: "Tối ưu Core Web Vitals & dữ liệu cấu trúc", price: 1.5, days: 2 },
  { id: "copywriting", name: "Biên tập nội dung & ảnh", desc: "Tổ chức lại thông điệp bán hàng mạch lạc", price: 1.5, days: 2 },
  { id: "booking-pay", name: "Đặt lịch / Thanh toán", desc: "Kết nối lịch hẹn hoặc cổng thanh toán trực tuyến", price: 3.0, days: 4 },
  { id: "cms-blog", name: "Blog / Tự quản trị CMS", desc: "Tự đăng bài viết, tin tức & cập nhật sản phẩm", price: 2.0, days: 3 },
  { id: "chat-crm", name: "Chat Zalo / CRM & Analytics", desc: "Gắn nút chat trực tiếp, đo lường chuyển đổi GA4", price: 1.0, days: 1 },
  { id: "domain-mail", name: "Cấu hình Domain & Email DN", desc: "Trỏ tên miền, SSL và email theo tên miền riêng", price: 1.5, days: 1 },
  { id: "care-12m", name: "Bảo trì & nâng cấp 12 tháng", desc: "Sao lưu định kỳ, cập nhật kỹ thuật ưu tiên 1-1", price: 2.5, days: 0 }
];

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    number: "01",
    phase: "Khảo sát",
    title: "Trao đổi mục tiêu",
    desc: "Làm rõ khách hàng mục tiêu, định vị thương hiệu và tính năng cốt lõi.",
    heading: "Tài liệu định hướng & cấu trúc nội dung sơ bộ",
    deliverables: [
      "Xác định mục tiêu chuyển đổi và nhóm khách hàng chính",
      "Đề xuất sơ đồ trang (sitemap) phù hợp ngành nghề",
      "Danh sách nội dung & hình ảnh doanh nghiệp cần chuẩn bị"
    ]
  },
  {
    number: "02",
    phase: "Trước khi làm",
    title: "Chốt phạm vi & báo giá",
    desc: "Thống nhất giải pháp kỹ thuật, mốc duyệt giao diện, tiến độ và chi phí.",
    heading: "Báo giá minh bạch & lộ trình từng mốc duyệt",
    deliverables: [
      "Xác nhận chi phí trọn gói, không phát sinh ẩn",
      "Lịch trình rõ ngày duyệt giao diện & ngày bàn giao",
      "Điều khoản rõ ràng về quyền sở hữu mã nguồn & tài khoản"
    ]
  },
  {
    number: "03",
    phase: "Theo dự án",
    title: "Thiết kế & phát triển",
    desc: "Triển khai giao diện tương tác, lập trình sạch và cập nhật tiến độ liên tục.",
    heading: "Bản xem trước trực tuyến trên điện thoại & máy tính",
    deliverables: [
      "Thiết kế giao diện riêng theo màu sắc & nhịp chữ thương hiệu",
      "Lập trình mã nguồn sạch, tối ưu tốc độ tải & SEO on-page",
      "Gửi link kiểm thử trực tiếp để góp ý chỉnh sửa theo từng vòng"
    ]
  },
  {
    number: "04",
    phase: "Trước khi ra mắt",
    title: "Kiểm tra & bàn giao",
    desc: "Kiểm thử đa thiết bị, cấu hình tên miền/HTTPS và bàn giao toàn quyền.",
    heading: "Kiểm thử đa thiết bị & bàn giao toàn quyền vận hành",
    deliverables: [
      "Kiểm tra hiển thị trên iOS, Android, tablet và desktop",
      "Cấu hình tên miền, HTTPS và tối ưu ảnh trước khi mở chính thức",
      "Bàn giao mã nguồn, tài khoản quản trị và hướng dẫn sử dụng"
    ]
  }
];

export const FAQS: readonly FaqItem[] = [
  {
    num: "01",
    question: "Thời gian làm website mất bao lâu?",
    answer: "Thông thường từ 5–7 ngày cho Landing page và 10–21 ngày cho Website doanh nghiệp / bán hàng, tùy độ phức tạp tính năng và tốc độ duyệt nội dung. Mốc bàn giao cụ thể được chốt trước khi bắt đầu."
  },
  {
    num: "02",
    question: "Giá đã gồm tên miền và hosting chưa?",
    answer: "Chưa. Tên miền, hosting và phí dịch vụ bên thứ ba được tách riêng để doanh nghiệp đứng tên chủ sở hữu trực tiếp và chủ động chọn nhà cung cấp."
  },
  {
    num: "03",
    question: "Tôi có được giữ toàn bộ mã nguồn website không?",
    answer: "Có. Quyền sở hữu mã nguồn, tài khoản quản trị và tài liệu bàn giao được ghi rõ trong hợp đồng trước khi triển khai."
  },
  {
    num: "04",
    question: "Tôi chưa có sẵn nội dung hoặc hình ảnh thì sao?",
    answer: "Studio hỗ trợ lên khung nội dung chi tiết cần chuẩn bị. Nếu cần viết bài chuyên sâu, chụp ảnh sản phẩm hoặc mua ảnh bản quyền sẽ được báo giá tách bạch rõ ràng."
  },
  {
    num: "05",
    question: "Có hỗ trợ nâng cấp hoặc tích hợp đặt lịch, thanh toán không?",
    answer: "Có. Mọi website đều được viết mã nguồn sạch, cấu trúc mô-đun dễ mở rộng thêm song ngữ, đặt lịch hẹn, thanh toán hoặc cổng quản trị khi doanh nghiệp phát triển."
  }
];

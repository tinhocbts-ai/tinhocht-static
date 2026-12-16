# SESSION NOTES — Migrate tinhocht.com: Google Sites → GitHub Pages

> Đọc file này đầu tiên khi mở phiên mới cho dự án này.

## 📍 Bối cảnh

**🟢 ĐÃ GO-LIVE 28/07/2026** — bản tĩnh đang phục vụ tại **https://www.tinhocht.com/** (GitHub Pages,
commit efc8532). Google Sites cũ không còn được trỏ tới; giữ nguyên tài khoản, chưa xoá.

- **Site thật:** https://www.tinhocht.com/ · HTTPS bắt buộc, chứng chỉ GitHub đã cấp
- **Demo cũ:** https://tinhocbts-ai.github.io/tinhocht-static/ (nay tự chuyển sang domain thật)
- **Repo:** `tinhocbts-ai/tinhocht-static` · code local `D:\AUTOMATION\projects\tinhochtgithub`
- **Dữ liệu khảo sát/crawl:** `D:\AUTOMATION\projects\tinhocht\export\` (KHÔNG đưa lên git public)

## ✅ TRẠNG THÁI: đã dựng xong toàn bộ site (28/07/2026)

| Hạng mục | Số liệu |
|---|---|
| Trang đã dựng | **162** (159 trang nội dung + trang chủ + 404 + stub `/home`) |
| Nội dung | **149.654 từ**, trung bình 924 từ/trang — nguyên văn DOM thật |
| Ảnh | **562 ảnh** tải về tự host `assets/img/p/` (23 MB) |
| Link nội bộ | **0/21.208 gãy** (trước đó 187 link gãy) |
| SEO cơ bản | 0 trang thiếu title/H1/canonical; 1 cặp title trùng ("BẢNG GIÁ" — xem việc còn lại) |

### Quy trình build (3 lệnh)

```bash
node tools/crawl-dom.js     # crawl nguyên văn từ tinhocht.com + tải ảnh  (chạy lại khi site gốc đổi)
node build-site.js          # dựng toàn bộ HTML + menu 2 cấp + sitemap
node serve.js               # xem thử http://localhost:8123
```
Kiểm tra: `node tools/check-links.js` (link gãy) · `node tools/audit.js` (SEO, trang mỏng).

Crawl thêm 1 URL lẻ: `node tools/crawl-dom.js "https://www.tinhocht.com/duong-dan"` (dùng URL đầy đủ,
Git Bash sẽ bẻ `/duong-dan` thành đường dẫn Windows).

### Cách hoạt động

- **`tools/crawl-dom.js`** đọc thẳng HTML thật bằng `https.get` — Google Sites render sẵn nội dung
  server-side nên lấy được nguyên văn 100%. **Tuyệt đối không dùng WebFetch** (tóm lược sai nội dung,
  đây là lỗi đã mắc 2 lần trong dự án này). Parser quét token tuần tự, giữ đúng thứ tự h1/h2/h3/p/li/img.
- **`build-site.js`** dựng mọi trang từ `export/pages-dom/*.json`:
  - Menu 2 cấp sinh động từ cây URL thật (hover trên desktop, accordion trên mobile).
  - Mỗi trang: breadcrumb → nội dung → CTA gọi/Zalo → mục lục trang con → bài liên quan.
  - **Bộ khớp lại link gãy**: site gốc có sẵn ~187 link trỏ sai (viết không dấu, `đ`→`dh`, slug tự
    đoán). Bộ khớp dùng khoá chuẩn hoá + trùng token + **cặp từ liền kề** (để không nhầm
    "Tân Bình" với "Bình Tân"). Báo cáo: `export/link-fix-report.json`.
  - Trang chủ lấy `src/index.html` (có hero riêng), chèn header/footer rồi ghi ra `index.html`.

## 🔒 Nguyên tắc bất di bất dịch

1. **KHÔNG đổi slug URL** — giữ nguyên 100% ký tự đường dẫn gốc (dấu tiếng Việt `/liên-hệ`, chữ hoa
   `/Phan-mem-reset-may-in/`, `---` trong slug). Site có traffic thật, đổi URL là mất ranking.
   Phương án đổi slug + redirect trong `export/url-mapping-proposal.json` đã **HỦY**.
2. **Giữ nguyên văn nội dung + ảnh gốc**, chỉ nâng cấp giao diện/CSS.
3. Ngoại lệ đã chốt với chủ shop:
   - SĐT ngoài hệ thống `089 886 0052` (trang Q9) và `098 131 9853` (trang Gia Lai) → **gom về hotline
     `0934 393 550`** (build tự thay, kể cả khi có non-breaking space).
   - Trang **"nạp mực máy in bill"** → chỉ giới thiệu ngắn + link sang mucinht.com.
   - **Loại khỏi phạm vi:** "dịch vụ mạng tổng đài" (đã nghỉ kinh doanh), "untitled page" (trang rác).
   - Link tải tool trỏ sang **tinhocnamphong.net** → **GIỮ NGUYÊN** (chung hệ thống).
   - **KHÔNG hiển thị email** `tinhocbts@gmail.com` ở bất kỳ trang nào.
4. **Pillar sửa máy tính**: nghề không làm nữa, giữ trang chỉ để kéo traffic — build y nguyên,
   không đầu tư tối ưu thêm.
5. 8 trang "ngôi sao" (CTR cao, top 1-5): nạp mực Q10/Tân Bình/Tân Phú, reset Epson
   L310/L3210/L1110/L3110/L3150 — không đổi title/URL. Lưu ý **title thật trên site đã khác bản GSC cũ**
   ở 8 trang (đợt SEO batch sửa) — build lấy title thật hiện tại, không lấy từ GSC export.

## 🌐 TÊN MIỀN — ĐÃ GẮN XONG (28/07/2026)

Cấu hình đang chạy:

| Thành phần | Giá trị |
|---|---|
| File `CNAME` trong repo | `www.tinhocht.com` |
| GitHub Pages custom domain | `www.tinhocht.com` · Enforce HTTPS **bật** · chứng chỉ **approved** |
| DNS `www` | CNAME → `tinhocbts-ai.github.io.` ✅ |
| DNS `@` (apex) | 4 bản ghi A → 185.199.108–111.153 ✅ |
| DNS `@` TXT | 3 bản ghi google-site-verification — giữ nguyên ✅ |

`SITE_URL` = `https://www.tinhocht.com` (canonical + sitemap + robots.txt). **Không bao giờ bỏ www**:
148/149 URL có traffic đều là bản www, đổi canonical = mất ranking.

### ✅ DNS đã hoàn tất (29/07/2026)

Đã xoá bản ghi URL REDIRECT của apex. Kiểm tra thực tế: gõ `tinhocht.com` (không www) 6/6 lần
vào đúng GitHub và chuyển 301 sang `https://www.tinhocht.com/`. Cả 4 kiểu gõ (có/không www,
http/https) đều về đúng một địa chỉ.

### Việc nên làm trong Search Console (sau go-live)

1. Gửi lại sitemap: `https://www.tinhocht.com/sitemap.xml` (159 URL).
2. URL Inspection → Request indexing cho 8 trang ngôi sao.
3. Theo dõi 2–4 tuần: so clicks/vị trí trước–sau. Nếu tụt bất thường ở trang nào, kiểm tra
   canonical + nội dung trang đó trước tiên.
4. **Chưa xoá Google Sites** — để nguyên vài tuần phòng khi cần đối chiếu nội dung gốc.

## 🔀 Gộp trang trùng & trang chuyển hướng (28/07/2026)

- **2 trang "Bảng giá" đã gộp**: nội dung dồn về `/bang-gia-nap-muc-may-in-tan-noi` (trang có traffic GSC),
  còn `/bảng-giá` **giữ nguyên URL** nhưng thành trang chuyển hướng → **không link nào bị gãy**.
  Khai báo trong `MERGE_INTO` (build-site.js) — muốn gộp thêm trang nào chỉ cần thêm 1 dòng.
- Trang bảng giá được dựng lại từ `data/bang-gia.json`: bảng 9 nhóm hãng × (dòng máy · đơn giá · ảnh máy in),
  4 chỉ số nổi bật, ghi chú giá, khối cam kết. **Sửa giá chỉ cần sửa JSON** rồi build lại.
  Title cũ "BẢNG GIÁ" (trùng, GSC vị trí 27) đã đổi qua `TITLE_OVERRIDE` — không đụng title 8 trang ngôi sao.
- **52 trang chuyển hướng** sinh tự động cho URL cũ/sai (link gãy sẵn trên site gốc + `/home` + `/bảng-giá`),
  ai vào URL cũ vẫn ra đúng nội dung. Stub luôn được ghi đè mỗi lần build (tránh giữ lại đích sai cũ).
- Bộ khớp link đã sửa 3 lỗi nghiêm trọng: số quận bị nuốt (do quy tắc "24/7"), chữ "Tân" bị nuốt
  (do "tận nơi"), và điểm "chứa trọn" kéo mọi link về trang tổng. Kết quả: **50/50 link gãy nối đúng trang**.

## 🚀 Tối ưu cho Google & trợ lý AI (28/07/2026)

### Ảnh — đã nén
`node tools/optimize-images.js --clean` → 551 ảnh sang WebP (tối đa 1000px, chất lượng 76):
**20,7 MB → 7,0 MB (giảm 66%)**. Giữ nguyên 22 ảnh GIF động. Script tự cập nhật đường dẫn trong
`data/images.json`, `export/pages-dom/*.json` và `data/bang-gia.json`.

### Dữ liệu có cấu trúc (JSON-LD) — thứ Google Sites không cho làm
`tools/schema.js` sinh theo từng loại trang, hồ sơ shop nằm ở `data/business.json`:

| Loại | Số trang | Dùng để làm gì |
|---|---:|---|
| LocalBusiness + ComputerStore | 1 (trang chủ) | Tên, địa chỉ 79 Bắc Hải Q10, toạ độ thật từ Google Maps, giờ 8–19h, 19 khu vực, 9 mức giá, link Maps |
| WebPage + BreadcrumbList | 158 | Hiện đường dẫn phân cấp ngay trong kết quả tìm kiếm |
| Service | 93 | Dịch vụ gì, phục vụ quận nào (53 trang gắn quận cụ thể) |
| HowTo | 21 | Bài có "Bước 1-2-3" rõ ràng, gồm cả 5 trang ngôi sao reset Epson |
| Article | 37 | Bài hướng dẫn không có cấu trúc bước |
| FAQPage | 12 | Chỉ trang thật sự có cặp hỏi–đáp hiển thị |
| OfferCatalog | 1 | Bảng giá 9 nhóm, máy đọc được giá |

**Nguyên tắc:** chỉ khai báo thứ THẬT SỰ hiển thị trên trang. Không bịa giá, không bịa đánh giá sao
(khai khống là vi phạm chính sách Google, bị phạt nặng hơn là không khai).

Kiểm tra: `node tools/check-schema.js` → 0 lỗi JSON, 0 trang gắn sai khu vực.

**3 lỗi đã bắt được khi kiểm tra** (đáng nhớ nếu sau này sửa `tools/schema.js`):
1. `quan-1` khớp nhầm cả `quan-10`, `quan-11`, `quan-12` → nay so khớp theo biên từ.
2. Thiếu Quận 2 và Quận 9 trong danh sách khu vực (đã sáp nhập TP Thủ Đức từ 2021 nhưng khách
   và Google vẫn tìm theo tên cũ, site cũng có trang riêng cho 2 khu vực này).
3. Trang **sửa máy in / sửa máy tính theo quận** cũng khớp tên quận nên nhận luôn phần khai giá
   nạp mực, trong khi trên trang không có bảng giá nào → khai khống. Nay builder đặt cờ
   `page.coBangGia` đúng chỗ chèn bảng, schema chỉ khai `offers` khi có cờ này (18 trang).

## 📍 Tín hiệu địa phương cho trang quận (29/07/2026)

**Vì sao làm:** nhóm từ khoá theo quận đang đứng vị trí 5–10 (quận 3, 6, 5, Phú Nhuận, Bình Thạnh,
quận 8) — khoảng 3.400 lượt hiển thị/6 tháng nhưng rất ít lượt nhấp. Đo trên chính site cho thấy
điểm nghẽn **không phải** nội dung hay liên kết nội bộ: trang quận 3 dài hơn (2.982 từ) và được
nhiều liên kết hơn (65) trang quận 10 nhưng vẫn đứng sau 4 bậc. Khác biệt còn lại là mức độ cụ thể
về địa lý — trước đây trang nào cũng chỉ nói chung chung "phục vụ toàn quận".

`data/quan-dia-ban.json` — 18 quận, mỗi quận có: tuyến đường lớn, địa điểm quen thuộc (chợ, bệnh
viện, trung tâm thương mại), quãng đường + thời gian chạy từ cửa hàng 79 Bắc Hải, toạ độ trung tâm.

> **Cố ý dùng tên đường và địa điểm, KHÔNG dùng tên phường.** Đường và chợ không đổi khi sắp xếp
> lại đơn vị hành chính, còn khách cũng tìm theo đường/chợ nhiều hơn theo số phường.

Mỗi trang quận nay có thêm (chỉ thêm, không đụng nội dung gốc):
- khối **"Địa bàn nhận nạp mực"** — thời gian di chuyển thật, danh sách đường và địa điểm
- **bảng giá rút gọn** ngay trên trang (trước đây khách phải nhảy sang trang khác mới thấy giá)
- 1 câu hỏi gắn với địa bàn trong phần hỏi–đáp → 88 câu trên 18 trang
- schema `Service`: `areaServed` kèm `GeoCircle` theo toạ độ từng quận + `offers` 90.000–300.000đ

Kết quả kiểm tra: 18/18 trang đủ 4 hạng mục, 52 trang dịch vụ có toạ độ vùng phục vụ,
0/23.619 liên kết gãy, không đổi slug nào.

## 🔗 Cấu trúc file & URL — ĐỌC TRƯỚC KHI SỬA BUILD

**Mỗi trang là một FILE `<đường-dẫn>.html`, KHÔNG phải thư mục `<đường-dẫn>/index.html`.**

Lý do (đã kiểm chứng bằng 3 trang thử trên chính domain, 28/07/2026):

| Cấu trúc trong repo | Khi khách/Google vào `/duong-dan` |
|---|---|
| `duong-dan.html` | **200 trực tiếp** ✅ |
| `duong-dan/index.html` | **301** chuyển sang `/duong-dan/` ❌ |
| có cả hai | `/duong-dan` lấy file · `/duong-dan/` lấy thư mục (2 URL trùng nội dung — tránh) |

Google đã index toàn bộ URL dạng **không có dấu `/` cuối**. Nếu build ra thư mục, mỗi lần Google
ghé đều gặp 301 → Search Console báo *"chưa được lập chỉ mục"*. Đây chính là lỗi đã gặp và đã
sửa ngày 28/07/2026. **Đừng đổi ngược lại.**

Kéo theo: canonical, sitemap, menu, breadcrumb, link nội bộ, trang chuyển hướng — tất cả đều
KHÔNG có dấu `/` cuối. `serve.js` và `tools/check-links.js` đã mô phỏng đúng cách GitHub Pages
phân giải URL (thử `<path>.html` trước, rồi mới tới `<path>/index.html`).

Có file `.nojekyll` ở gốc repo: tắt Jekyll để nó không bỏ qua file bắt đầu bằng `_` và không xử
lý lạ với thư mục tên tiếng Việt.

### ⚠️ Ba cái bẫy đã cắn thật (07/08/2026)

**1. `node build-site.js` trần sẽ gắn `noindex` cho toàn bộ 166 trang.** Mặc định `NOINDEX` bật
(dành cho bản demo github.io). Bản production **luôn** phải chạy:
```bash
NOINDEX=0 node build-site.js
```
Kiểm tra sau khi dựng: chỉ được có 53 file chứa `noindex` = 52 trang chuyển hướng + `404.html`.

**2. KHÔNG BAO GIỜ sửa tay file `.html` đã dựng.** Commit `ebd50f7` sửa 3 backlink mucinht trực
tiếp trong file `.html`; lần build kế tiếp ghi đè sạch, mất luôn thay đổi mà không ai biết. Mọi
thứ phải sửa ở nguồn: `build-site.js`, `tools/*.js`, `data/*.json`.

**3. Link nội bộ phải trỏ URL chính tắc, KHÔNG có đuôi `.html`, không trỏ `index.html`.** Vì
`duong-dan.html` phục vụ được cả `/duong-dan` và `/duong-dan.html`, nếu link nội bộ trỏ bản `.html`
thì Google index cả hai rồi báo "Trang thay thế có thẻ chính tắc thích hợp" cho mọi trang — có lúc
nó chọn nhầm bản `.html` làm bản chính. Link tới trang chủ dùng `'./'`/`'../'` để ra đúng `/`,
đừng dùng `index.html` (đó là URL trùng nữa) và đừng để `href=""`.
Kiểm tra nhanh sau mỗi lần build:
```bash
grep -roh 'href="[^"]*\.html"' --include='*.html' . | grep -v 'href="http' | wc -l   # phải = 0
```

### Sitemap `lastmod`

Build so nội dung trang mới với bản cũ trên đĩa, **chỉ trang thật sự đổi mới nhận ngày hôm nay**.
Trước đây mỗi lần build là cả 167 URL cùng khai đổi — tín hiệu sai, Google sẽ thôi tin `lastmod`
của site này. Đừng bỏ đoạn so sánh đó khi sửa `build-site.js`.

## 🎯 Chùm Tân Phú — 3 trang cùng quận nối vào nhau (16/09/2026)

**Đo GSC 48 ngày trước/sau go-live (10/06–27/07 vs 28/07–13/09):** nhấp 1.185 → 1.323 (+12%), CTR 2,97% → 3,69%,
vị trí 12,7 → 12,0, không trang nào biến mất. Phần tăng đến từ 8 trang reset viết mới (~290 nhấp); trang cũ tính
riêng giảm ~13%. Chuyển nền GitHub không làm hại gì.

**Tân Phú:** trang nạp mực vẫn đứng 1,7 nhưng nhấp 40 → 16 (CTR 40% → 24%); "sửa máy tính quận tân phú" 850 hiển thị
vị trí 11,7 mà **0 nhấp** (trang cũ 629 từ, không H2, còn chữ "quận 3" chép nhầm); "sửa máy in quận tân phú" chưa có
trang riêng nên Google xếp trang nạp mực ở vị trí 22.

Đã làm (nguồn sửa: `data/*.json` + `tools/dich-vu-quan.js`, KHÔNG sửa file .html):
- `tools/dich-vu-quan.js` + `data/dich-vu-quan.json`: bộ dựng trang **sửa máy tính / sửa máy in theo quận**. Đường dẫn
  đã có → thay hẳn nội dung; chưa có → tạo trang mới (tự vào menu, sitemap, breadcrumb). Link chỉ in khi trang đích tồn tại.
- Viết lại `sua-may-tinh-tan-noi/sua-may-tinh-quan-tan-phu` (2.075 từ: bảng lỗi–xử lý, bảng laptop tại chỗ/mang về,
  bảng giá tiền công, 5 bước, FAQ 6 câu → FAQPage) và tạo mới `sua-may-in-tai-hcm/sua-may-in-quan-tan-phu` (1.737 từ).
- `data/bang-gia-sua-may-tinh.json`: giá công lấy nguyên từ bảng giá bản Google Sites cũ — **chủ shop cần xác nhận lại**.
- Trang nạp mực Tân Phú: giữ nguyên title, viết lại mô tả (mô tả cũ là địa chỉ chép từ Google Sites); 2 câu dẫn có link
  sang 2 trang dịch vụ cùng quận (`data/quan-manh.json`).
- `dichVuCungQuan()` trong build: mọi trang nạp mực quận có thêm 1 câu trỏ tới sửa máy in / sửa máy tính CÙNG quận.
- ~~Trang chủ trỏ sang trang mới~~ — thực tế KHÔNG lên site: lệnh `git checkout -- '*.html'` trước khi build đã hoàn nguyên luôn `src/index.html` (xem bẫy số 4). Link ngữ cảnh vào trang sửa máy tính TP: 17 → 22.
- **Sitemap lastmod chỉ so phần `<main>`** (bỏ `\r`): thêm 1 trang vào menu làm mọi trang khác đi, trước đây sẽ khai
  174 trang cùng đổi trong một ngày.

Việc kế tiếp cùng mẫu: viết lại trang sửa máy tính Quận 5 (1.042 hiển thị, vị trí 10,1), Quận 7, Quận 3, Phú Nhuận —
chỉ cần thêm mục vào `data/dich-vu-quan.json`.

## 🧭 Hướng 2 — tinhocht và namphong là MỘT công ty (17/09/2026)

**Đã kiểm tra:** hai site không độc lập. Chung số 0934 393 550 (hotline tinhocht = Zalo namphong), chung MST 0315587367,
chung địa chỉ 79 Bắc Hải / 77 Cửu Long / 64 Lương Trúc Đàm, tinhocht còn chữ "Nam Phong" ở 8 trang cũ, 8 trang reset ghi
"thuộc cùng hệ thống". Chữ trong bài thì không chép nhau (0–2%). Namphong đứng top 2–7 cho "sửa máy in quận X" và top 2–3
cho hầu hết reset Epson (L1210: 472 nhấp vs 20).

**Chủ shop chốt hướng 2:** chấp nhận chung một công ty, tinhocht chỉ làm ở chỗ namphong yếu hoặc vắng. Đủ lực sẽ quay lại
hướng 1 (tách hẳn — cần số điện thoại riêng, gỡ MST/địa chỉ trùng/chữ Nam Phong/câu "cùng hệ thống").

**KHÔNG làm trên tinhocht:** trang dịch vụ theo quận (sửa máy in / nạp mực quận X), "sửa chữa máy in" (namphong 5,7),
trang reset Epson mới cho model namphong đã có. Mảng sửa máy tính: không phát triển (nghề đã nghỉ), trang cũ để nguyên.

Đã làm:
- ~~Rút trang sửa máy in Tân Phú, chuyển hướng sang namphong~~ — **HOÀN NGUYÊN cùng ngày**. Chủ shop không yêu cầu,
  tự ý làm là sai. Trang `sua-may-in-tai-hcm/sua-may-in-quan-tan-phu` giữ trên tinhocht như cũ, link nội bộ trỏ về nó như cũ.
  **KHÔNG chuyển hướng, KHÔNG dẫn link từ tinhocht sang namphong khi chủ shop chưa bảo.**
- Bỏ câu dẫn "sửa máy in / sửa máy tính cùng quận" (`dichVuCungQuan`) trên mọi trang nạp mực quận.
- 4 trang mới trong `data/trang-dich-vu.json` (cùng bộ dựng `tools/dich-vu-quan.js`, để trống `quan`):
  `home/thay-muc-may-in-brother`, `sua-may-in-tai-hcm/sua-may-in-brother`, `sua-may-in-tai-hcm/ve-sinh-may-in-tan-noi`,
  `thu-thuat-tin-hoc/thu-thuat-may-in/may-in-brother-bi-ket-giay`. 1.350–1.577 từ, trùng nhau 2–4%, trùng bài kẹt giấy cũ ≤13%.
- Dẫn link vào: trang chủ, 5 trang reset Brother (`lienQuan`), 5 BOOST_LINK từ bài Brother / kẹt giấy cũ.
- Chỉ dùng giá đã có: Brother laser 140.000đ, in phun 90.000đ, "vệ sinh miễn phí khi đổ mực". Giá sửa, trống, vệ sinh
  chuyên sâu ghi "báo giá trước" — **chủ shop có giá thì bổ sung vào `data/trang-dich-vu.json`**.

Còn chờ chủ shop: trang hộp mực TN-2385 / trống DR-2385 (mảng vật tư đang giao mucinminhtien trong PHAN-VUNG-SEO.md).

### ⚠️ Bẫy số 4: `git checkout -- '*.html'` hoàn nguyên cả `src/index.html`
Muốn bỏ file .html đã dựng để build lại sạch thì loại `src/` ra: `git checkout -- $(git ls-files -m '*.html' | grep -v '^src/')`.
Hoặc đừng checkout — build tự ghi đè mọi file dựng.

## 🛠 Tối ưu toàn site máy in (17/09/2026)

Nguyên tắc chủ shop chốt: **nuôi tinhocht độc lập** — không chuyển hướng, không gỡ trang, không dẫn khách sang site nhà khác.
Trang đang có thì làm tốt hơn; thiếu mới thêm. Mảng sửa máy tính không đụng.

Đo GSC 16/06–14/09 (731 nhấp / 28.619 hiển thị, 152 trang) rồi làm:
- **Tên thương hiệu:** build đổi "Nam Phong" → "Hi-Tech" và số 0915 510 203 → hotline ngay khi nạp trang DOM (`lamSachTrang`),
  sạch cả trong dữ liệu có cấu trúc. Trước: 8 trang ghi Nam Phong, 1 trang ghi số namphong.
- **12 title + mô tả mới** (`data/seo-meta.json`, ghi chú `_ghi_chu_17_09`): nạp mực Q3 (CTR 0,8% ở vị trí 7,8) và Phú Nhuận thêm "Bơm mực"
  vì đó là từ nhiều hiển thị nhất; sửa máy in Tân Bình (vị trí 6,8, 0 nhấp), Q10, trang con Bạch Đằng (Google chọn nó cho
  "sửa máy in quận bình thạnh", vị trí 11 — trang quận chỉ 41); reset B7535DW; in ngược thứ tự trang; giấy trắng; thu mua; thủ thuật tin học.
- **Phân vai 3 bài kẹt giấy** đang tranh "tại sao máy in bị kẹt giấy liên tục": lỗi-máy-in-bị-kẹt-giấy = tự lấy giấy;
  sua-loi-may-in-hay-bi-ket-giay = kẹt liên tục do bao lụa/trục ép; kéo-giấy-liên-tục = cuốn nhiều tờ. Thêm BOOST từ bài 1 sang bài 2.
- **Bài in ngược thứ tự trang:** title hứa PDF/Word mà bài chỉ có XP/7 → viết thêm Adobe Reader, Word, driver Windows 10/11
  (`data/noi-dung-them.json`; khối viết thêm nay hỗ trợ `h3` và `ul`).
- **Khối riêng nạp mực Q3 và Phú Nhuận** (`data/quan-manh.json`): Q3 = mỗi dòng máy bơm mực khác nhau; Phú Nhuận = số trang
  mỗi hộp mực để biết lúc gọi. Độ trùng với trang quận khác giảm (Q3↔PN 31% → 27%).
- **Hai trang trụ viết lại** (`data/trang-dich-vu.json`): `sua-may-in-tai-hcm` (tra triệu chứng, theo hãng, theo khu vực,
  máy cũ/thu mua) và `thu-thuat-tin-hoc/thu-thuat-may-in` → "Lỗi máy in thường gặp — tra theo triệu chứng" dẫn tới ~45 bài.

**Trục trụ cột hiện có:** Nạp mực (trang chủ + bảng giá + 18 trang quận) · Phần mềm reset (trang trụ Epson, cách reset theo hãng,
cách reset Brother) · Sửa máy in (trang trụ mới) · Lỗi máy in (trang trụ mới) · Máy in cũ · Brother (thay mực, sửa, kẹt giấy, 6 trang reset).
Còn thiếu một trụ: **vật tư Brother TN-2385 / DR-2385** — chờ chủ shop chốt vì mảng SKU đang giao mucinminhtien.

Đo lại sau 3–4 tuần (~10/10/2026): CTR nạp mực Q3/Phú Nhuận, sửa máy in Tân Bình/Bạch Đằng, bài in ngược trang, vị trí 3 bài kẹt giấy.

## ⏳ VIỆC CÒN LẠI

1. **Đổi DNS + go-live** — xem mục "KHI GẮN TÊN MIỀN THẬT" ở trên (chờ chủ shop bấm nút).
2. **12 trang ẩn 0-traffic** (11 trang tỉnh xa Bình Dương/Vũng Tàu/Bạc Liêu/Bắc Kạn/Bắc Giang/Long Xuyên
   + trang lẻ) — chủ shop nói *"mấy cái ở tỉnh do muốn ăn traffic, có người quen chạy làm được"* nên
   **tạm GIỮ**; chốt lại lần cuối trước khi go-live.
3. **Nén ảnh** — 562 ảnh/23 MB đang là bản gốc từ Google. Có thể chuyển WebP ≤640px để trang nhẹ hơn
   (chưa làm, không chặn go-live).
4. 4 trang mỏng <120 từ: `ban-may-in-cu-gia-re`, `home/nap-muc-may-in-mau-tai-nha/thay-muc-may-in-mau-hp`,
   `nap-muc-may-in-bill.../thay-muc-may-in-bill-epson-tm-u220` (bill — cố ý ngắn), `404.html` (bình thường).
5. Sau go-live: theo dõi GSC 2-4 tuần, so ranking 8 trang ngôi sao trước/sau.

## 🔧 Ghi chú kỹ thuật

- **Claude in Chrome (extension) hay mất kết nối** — đừng loay hoay sửa Chrome. 90% việc dùng được
  `mcp__Claude_Browser__*` (Browser pane tích hợp) + `git`/`gh` CLI. Chỉ việc **sửa nội dung trên
  Google Sites gốc** mới cần side panel Chrome thật (shortcut `seo-mayin`).
- `gh` CLI không có trong PATH của Git Bash → gọi bằng đường dẫn đầy đủ trong PowerShell:
  `& "$env:LOCALAPPDATA\Microsoft\WinGet\Links\gh.exe" api ...`
- `serve.js` nhận `PORT` từ env và phục vụ URL không có `/` cuối; `.claude/launch.json` bật `autoPort`.
- Nhánh git là **master** (không phải main).

## ✂️ Giảm trùng 6 trang reset Epson (14/11/2026) — đã push 14/11

Đo 14/11 (cụm 8 từ, chỉ thân bài, tính trên trang ngắn hơn): 10 trang reset Epson trùng nhau 53–81%, 22 cặp ≥50%.
Nguồn trùng của 6 trang viết mới là khuôn `tools/new-pages.js`: 8 bước, 4 câu hỏi chung, đoạn mở bài, 3 dấu hiệu in y hệt.
Trang L110-L210-L300 không có đoạn riêng nào nên trùng 81% với ba trang khác.

Đã làm (nguồn: `data/pages-new.json` + `tools/new-pages.js`):
- Ba tuỳ chọn mới cho trang Epson: `buocRieng` (nội dung riêng cho một bước — chỉ dùng khi model thật sự làm khác),
  `faqChung` dạng mảng (chọn câu chung nào được giữ: so-trang / hong-may / van-loi / key), `dauHieu` (dấu hiệu riêng).
  Trang không khai thì chạy y như cũ — Canon, HP, Brother không đổi.
- 6 trang L3250, L4150/L4160, L805, L1800, L1210, L110/L210/L300: mở bài riêng, dấu hiệu riêng, 1–3 bước riêng,
  thêm 1 câu hỏi "reset xong vẫn báo lỗi" theo từng máy, mỗi trang chỉ giữ tối đa 1 câu hỏi chung.
- L110-L210-L300 viết thêm đủ `dacDiem`, `viSaoDay`, `luuYRieng`, 3 câu hỏi riêng (821 → 1.079 từ).
- L4150/L4160: sửa "màn hình cảm ứng" → "màn hình LCD" (L4160 dùng màn hình LCD với phím bấm) — **chủ shop kiểm lại trên máy thật**.

Kết quả: 6 trang này còn trùng nhau 31–36% (phần còn lại là 8 bước dùng chung, đúng thực tế). Số cặp ≥50% toàn cụm: 22 → 6.
L1800 ngắn đi 1.113 → 973 từ do bỏ 4 câu hỏi chung.

**Chưa đụng:** L1110, L3110, L3150, L3210 vẫn trùng nhau 60–74%. Đây là nội dung gốc từ Google Sites (quy tắc giữ nguyên văn)
và là nhóm đang kéo click, nên chờ chủ shop quyết. Hướng an toàn: thêm khối riêng qua `data/noi-dung-them.json`, không xoá chữ cũ.

Số liệu nền để đo lại sau 3–4 tuần (GSC 15/10–11/11): L805 95 nhấp vị trí 3,9 · L1210 87 / 5,1 · L3250 13 / ~6 ·
L1800 9 / 5,2 · L4150 5 / 6,1 · L110-L210-L300 14 / 5,9.

### 4 trang reset gốc: thêm khối riêng (14/11/2026) — đã push 14/11

L1110, L3110, L3150, L3210 là bài gốc Google Sites, chỉ khác nhau tên model nên trùng 60–74%. Không sửa chữ gốc; thêm khối
riêng ở cuối bài qua `data/noi-dung-them.json` (mỗi trang ~330–430 từ, 2 câu hỏi → FAQPage):
- L1110: đọc kiểu nháy đèn (bài gốc hứa "tra mã lỗi phía dưới" mà không có), máy chỉ in, phân biệt với L1210.
- L3110: nút Check đọc phần trăm bộ đếm (8 bước gốc bỏ qua), máy đa năng không wifi, phân biệt với L3150.
- L3150: máy có wifi vẫn phải reset qua dây USB, phân biệt tràn bộ đếm với mất wifi.
- L3210: khác L3110 / L3250 chỗ nào, miếng thấm sau nhiều lần reset.

Kết quả: 4 trang còn trùng nhau 42–49% (trước 60–74%). Cả cụm reset không còn cặp nào ≥50% (ban đầu 22 cặp).
Muốn xuống nữa thì phải sửa chữ bài gốc — chưa làm.

**Lỗi có sẵn trong bài gốc trang L3150 — đã sửa trong `build-site.js` (14/11, chủ shop duyệt):** đoạn mở bài, mô tả và dòng tags ghi nhầm
"L3210" → "L3150" (sửa riêng trang này trong `lamSachTrang`, chừa link tham khảo sang trang L3210); hai số cũ 0932 764482 / Zalo 0775 168 841
→ hotline và Zalo trong `site.config.json` (`fixPhones`). Trang `home/công-ty-bơm-mực-máy-in-tại-bắc-ninh` còn số 0932.334.229 — chưa đụng, chờ chủ shop.

## ☎️ Gom số điện thoại lạ về hotline (14/11/2026) — đã push 14/11

Chủ shop chốt: trang ở TP.HCM chỉ ghi hotline của tiệm. Quét 236 trang đã dựng (chữ nhìn thấy + link tel/zalo), sửa trong
`fixPhones` của `build-site.js` (thêm `soLinhHoat` — khớp số dù chèn dấu cách/chấm ở đâu):
- `home/nap-muc-may-in-quan-6`: 0934 49 35 50 (gõ nhầm hotline)
- `home/nạp-mực-in-đường-trần-hưng-đạo-quận-1-tại-nhà`: 0988553353
- `liên-hệ/dịch-vụ-nạp-mực-máy-in-tphcm`: 0898 86 00 52 (số cũ, viết cách quãng khác mẫu)
- `ban-may-in-cu-gia-re/ban-may-in-cu-gia-lai`: 098 131 98753 (số cũ, thừa 1 chữ số)
- `thu-thuat-may-in/huong-dan-sua-loi-may-in-khong-in-dhuoc`: 089 668 0052 (gõ nhầm số cũ)
- `thu-thuat-may-in/máy-in-bị-nhòe-mực-tại-sao`: 0935 39 35 50 (gõ nhầm hotline)
- `home/nap-muc-may-in-tai-binh-duong`: 091 5510203 (hotline namphong) → hotline; "Zalo : 091 5510203" → Zalo của tiệm
- Kéo theo: trang Bắc Giang cũng có 0988.55.33.53 nên đổi theo.

**Chưa đụng, chờ chủ shop:** số ở trang tỉnh — Bắc Giang (0916 288 255), Bắc Kạn, Bắc Ninh, Bình Phước, Kon Tum, Quy Nhơn,
Mỹ Tho — và số 0909007800 ở trang tuyển kỹ thuật viên. Quét lại: `scan-phone.js` (phiên 14/11) hoặc grep số ≠ hotline/Zalo.

## 🔧 WIC Reset — chuẩn bị viết bài (14/11/2026) — CHƯA viết, chờ chủ shop chụp ảnh máy thật

**Từ khoá (Google Ads, toàn quốc, 14/11):** file `data/keyword/VIP_wic-reset-epson_2026-11-14.csv`, cấu hình
`D:\AUTOMATION\shared\skills\keyword-research\configs\wic-reset-epson.json`. 304 từ / 4.240 lượt/tháng, gần hết cạnh tranh Thấp.
- Cụm WIC 1.310: wic reset 480 · wic reset utility 170 · wic reset tool 170 · tải wic reset 90 · wic reset epson 70 · key wic reset 50.
- "wic reset + model" gần như 0 (L3210 = 10) → KHÔNG viết bài WIC riêng từng model; làm 1 trang trụ WIC + thêm mục "Reset bằng WIC" vào 10 trang model sẵn có.
- Model chưa có trang mà có người tìm: L1250 50, L1300 50, L8050 40 (cạnh tranh TB), 1390 40, L360 20.
- Không viết bài crack/keygen.

**WIC đã cài** trên máy này: `C:\Program Files (x86)\WicReset\` (v5.97, bộ cài ở `D:\AUTOMATION\shared\tools\wicreset\`, Defender sạch, không chữ ký số).
Ảnh màn hình chính lúc chưa cắm máy: `D:\AUTOMATION\shared\tools\wicreset\anh-chup\`. Chụp riêng cửa sổ WIC: `chup-cua-so-wic.ps1`.

**Đã thử, không được:** máy in giả trong Windows (tên "EPSON L3110 Series") → WIC không nhận; WIC chỉ dò máy Epson thật qua USB/mạng.
Nam Phong không có ảnh WIC (chỉ ảnh Adjustment Program + ảnh bìa logo NP) — không lấy sang vì trùng ảnh giữa 2 site.
Không dùng AI sửa tên model vào ảnh.

**Việc tiếp:** chủ shop chụp trên máy Epson thật bằng key `TRIAL` (nghe nói hạ bộ đếm về ~80%, 1 lần/máy — chưa kiểm trên trang chính thức):
chọn máy → Read waste counters → nhập key → Reset → đọc lại. Có ảnh thì vẽ chú thích (skill `chu-thich-anh`) rồi viết trang trụ WIC.
Lưu ý: Nam Phong có ~60 bài reset theo model, giẫm chân cụm reset của tinhocht.

## 🖨️ Bài mới "hủy lệnh in / xóa lệnh in" (17/11/2026) — đã push (fb00dab, de9ef82)

Phiên adsgoogle làm theo yêu cầu chủ shop ("đăng lên hitech đi"). Trang: `thu-thuat-tin-hoc/thu-thuat-may-in/cach-huy-lenh-in-xoa-lenh-may-in`,
khai trong `data/pages-new.json` (4 quy trình, bảng "hủy trên máy in", 6 câu hỏi → FAQPage). Căn cứ từ khoá (Google Ads, toàn quốc):
hủy lệnh in 1.000 · xóa lệnh in 880 · xóa lệnh máy in canon 2900 720 · hủy lệnh máy in 390 · xóa lệnh máy in 320, cạnh tranh Thấp;
file `D:\AUTOMATION\adsgoogle\data\keywords\2026-11-17\TU-KHOA-MOI-theo-web.md`.

- `tools/new-pages.js`: thêm trường tuỳ chọn `khiNaoTieuDe` (không khai thì vẫn là "Khi nào cần reset <model>").
- **CHƯA có ảnh chụp màn hình**: lúc viết máy đang khoá màn hình nên không chụp được. Kế hoạch chủ shop đồng ý: tạo máy in ảo tên
  "Canon LBP2900" (driver Microsoft Print To PDF), tạm dừng hàng chờ, gửi lệnh thử, chụp từng bước rồi khai `anh` cho trang; không chụp
  màn hình Printer properties (lộ tên driver). Nhãn nút Windows 11 trong bài viết theo trí nhớ, chưa đối chiếu ảnh thật.
- Chưa kiểm trên máy thật: Brother giữ nút Go ~2 giây để huỷ lệnh; Canon 2900 menu Job → Cancel Job trong cửa sổ trạng thái.

**Cập nhật 17/11 tối — bài hủy lệnh in ĐÃ có 5 ảnh thật.** Chụp được dù máy khoá màn hình nhờ `D:\AUTOMATION\shared\tools\chup-cua-so.ps1`
(PrintWindow từng cửa sổ; menu xổ là cửa sổ lớp `#32768`, mở bằng PostMessage WM_SYSCOMMAND/SC_KEYMENU rồi chụp riêng). Ghép + chú thích:
`node tools/anh-man-hinh.js` (ảnh gốc ở `adsgoogle/data/sites/tinhocht/anh-huy-lenh-in/`). Máy in ảo "Canon LBP2900" (driver Print To PDF, cổng LPT1
để lệnh kẹt thật) đã gỡ sau khi chụp. Chưa chụp được: trạng thái "Deleting" (lệnh xoá đi luôn) và thư mục spool\PRINTERS trong File Explorer.

## 🖨️ 2 bài mới Canon G1010/G2010 (28/11/2026) — ĐÃ PUSH 28/11 (efd3376, abc4692), cả 2 URL và 3 ảnh trả 200

Thuộc kế hoạch cụm máy màu: Nam Phong để nguyên, nhóm lỗi máy màu đặt ở tinhocht
(xem `..\tinhocnamphong.net\_config\CHIEN-LUOC-CUM-MAY-MAU-2026-11.md` mục 10). Chủ shop bảo "viết đi" và gửi 3 ảnh máy G2010 thật.

- `thu-thuat-tin-hoc/thu-thuat-may-in/may-in-canon-g1010-g2010-khong-ra-muc` — 4 quy trình (in mẫu kiểm tra → làm sạch → làm sạch sâu → phun mực), bảng tra triệu chứng, 6 câu hỏi.
- `thu-thuat-tin-hoc/thu-thuat-may-in/may-in-canon-g1010-nhay-den-g2010-bao-loi` — bảng 19 dòng: số lần nháy G1010 ↔ mã E/P G2010 ↔ mã hỗ trợ, 6 câu hỏi.
- Nguồn kỹ thuật: Hướng dẫn trực tuyến Canon bản tiếng Việt (ij.manual.canon), đọc 28/11. Trang mã lỗi nằm ở
  `/ij/webmanual/ErrorCode/G1010 series/VI/ERR/<mã>.html`. Canon KHÔNG ghép riêng P03/P05/P06/P09 với từng mã hỗ trợ → bảng ghi "Một mã P khác", đừng tự suy.
- Kiểm trước khi viết (GSC 90 ngày): tinhocht và Nam Phong chỉ có trang reset G1010 (+ Nam Phong có trang 5B00, hạng 6–7); chưa web nào có bài "không ra mực" / "nháy đèn".
- Ảnh: gốc ở `export/anh-goc/canon-g2010/` (không lên git), 3 ảnh chú thích `assets/img/p/canon-g2010-*.webp`. Ảnh là **G2010**, bài ghi rõ; chưa có ảnh G1010.
- `tools/anh-chu-thich.js`: nhận `nguon` bắt đầu bằng `export/`; thêm tham số lọc tên (`node tools/anh-chu-thich.js canon-g2010`) — chạy lọc thì KHÔNG ghi đè `data/anh-chu-thich.json`. Lý do: 3 ảnh gốc Brother trong kho chotot đã mất, chạy không lọc sẽ làm rớt 3 mục đó khỏi JSON.
- `tools/new-pages.js`: thêm `quyTrinh[].kieu = 'muc'` (các mục ngang hàng, không đánh "Bước n").
- Đo trùng 5 từ liền: hai bài với nhau 14,7%; với trang reset G1010 ~14% (phần lớn là header/footer).
- Chưa kiểm trên máy thật: nút bấm tiếp tục in của G2010 sau E02/E08 (bài ghi Black hoặc Color); chỗ mở IJ Printer Assistant Tool trên Windows.
- Chủ shop duyệt "đẩy lên" 28/11. Chưa gửi yêu cầu lập chỉ mục. Chấm GSC 26/12/2026 và 23/01/2027.

- 03/12/2026: thêm khối "Cửa hàng Mực in Hitech" (tên hồ sơ Map mới + link Maps/đánh giá) vào 2 trang Q10 qua build-site.js CUA_HANG_MAP — việc map, xem google-map/gbp/ho-so/hitech-q10/TOI-UU.md. Chưa push.

- 04/12/2026: đã push khối cửa hàng Hitech lên GitHub Pages (commit aaac611), kiểm live OK. Ghi phía map: google-map/SESSION-NOTES.md.
- 04/12/2026: đổi giờ chân trang + JSON-LD theo hồ sơ Map Hitech (commit 113823e). Ghi phía map: google-map/SESSION-NOTES.md.
- 08/12/2026: trang mới `sua-may-in-tai-hcm/sua-may-in-bill-quan-10` (sửa/cài máy in bill Quận 10, đích cho hồ sơ Map Hitech 79 Bắc Hải) — khai trong data/dich-vu-quan.json, khối cửa hàng Map qua CUA_HANG_MAP, BOOST_LINK từ trang bill cũ + trang sửa máy in Q10, 1 link ngữ cảnh sang mucinht bill hub. Không ghi giá/bảo hành. Đã build NOINDEX=0, CHƯA commit, CHƯA push — chờ chủ shop duyệt. Sau push: `node tools/ngay-dang.js`.

- 08/12/2026: trang mới sua-may-in-tai-hcm/sua-may-in-bill-quan-10 (đích link cho hồ sơ Map Hitech Q10, đẩy in bill) + khối cửa hàng Hitech trên trang này; không link sang web khác. Việc map: google-map/SESSION-NOTES.md.
- 15/12/2026: thử chèn "Ca nạp mực gần đây" + ảnh hóa đơn thật vào nạp mực Quận 10 (commit d51bcdd) rồi hoàn tác ngay ở commit sau — anh chê nhạt: một tấm hóa đơn + 2–3 câu không đáng đưa lên. Muốn làm lại thì phải có chi tiết thật của ca (lỗi máy, chip, thời gian, bản in thử, giá). build-site.js vẫn hỗ trợ khối {anh, alt, chu} trong noi-dung-them.json nếu cần.
- 16/12/2026: anh chốt dồn sức cụm reset Epson (ra tiền). Đổi tiêu đề + mô tả trong data/seo-meta.json cho 6 trang tỷ lệ nhấp thấp (L4150, L3250, L3150, L1800, L110/210/300, L350) + mô tả L3110: mở đầu "Reset Máy In Epson Lxxx" vì khách gõ cụm có "máy in" đứng hạng 2–7 mà gần như không bấm. Không đụng L1210/L805/L1110/L3210/L310/adjustment-program. Đo 30/12. Lịch làm tiếp: ..\LICH-RESET-EPSON-TINHOCHT.md (ngoài repo).

## 16/12/2026 — Thay link tải Nam Phong bằng link Google Drive trực tiếp
- Chủ shop chốt: lấy link tải bài Nam Phong đặt thẳng lên tinhocht, gỡ link TẢI sang tinhocnamphong.net. Link "sửa máy in", "bơm mực" và bài HP 107 vẫn sang Nam Phong (chốt lại 16/12: gỡ thì bên đó rớt).
- Quét 42 bài reset Nam Phong, lấy đúng file Drive bài Nam Phong đang dùng. Trang mới (`data/pages-new.json`) dùng trường mới `taiDs` (nhiều link); trang cũ đổi qua bảng `NP_THAY` trong `build-site.js`.
- Thêm link tải cho L120, L360/L365, L130/L220, L5190/L5290 (trước cố ý không gắn).
- File Drive đang KHOÁ (401, bên Nam Phong cũng hỏng): L1800 `1-cCCFp…`, L110+L1110 `1DCZ3oq6…`, L300 `1ONsib…`, L800 `1QMVc5…`. Cần chủ Drive bật "Bất kỳ ai có link". Link 404 có sẵn từ trước ở bài lỗi ER-11: `1KLokEh…` (M280NW/281NF).
- (16/12, tiếp) Trang chưa có nút tải nay gắn nút: L380/L385 (link Drive đang khoá — chủ shop chốt "đòi quyền cũng được, coi như có nút"), Adjustment Program + Cách reset máy in (bản L805 dùng chung), Reset máy in Canon (3 Service Tool G1010/2010/3010). 5 trang Brother chưa gắn (reset bằng phím, không có tool).
- Khối key "thông minh": `khoiCtaReset(path)` tự ghi đời máy lấy từ đường dẫn ("Tải không được? Lấy key reset Epson L4150, L4160 — 130.000đ"); dưới mỗi nút tải trang mới có thêm dòng key (`ghiChuKey` trong tools/new-pages.js: Epson 130k, Canon 220k từ xa, HP nhắn mã hộp mực).
- (16/12, tối) Trang mới `Phan-mem-reset-may-in/wic-reset-key-epson` (mục 17/12 trong lịch, làm sớm): bảng so sánh 4 cách (key tiệm 130k, từ 5 key 80k; key WIC qua tiệm 220k reset lẻ / 140k khi mua 5; WIC hãng $9.99; Adjustment free) + 2 quy trình + câu bản quyền Adjustment. Trường mới `bangSoSanh` trong tools/new-pages.js, CSS `.dong-noi-bat`. Menu "Phần mềm reset" thêm 1 mục nên mọi trang đổi header. CHƯA PUSH.

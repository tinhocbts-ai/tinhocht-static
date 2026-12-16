/* build-site.js — Dựng site tĩnh THẬT từ dữ liệu crawl DOM (export/pages-dom/).
 *
 * Chạy:  node build-site.js
 *
 * Nguyên tắc:
 *  - GIỮ NGUYÊN 100% slug URL gốc (site đang có traffic thật) + nguyên văn nội dung.
 *  - Menu 2 cấp sinh động từ chính cây URL thật.
 *  - Ảnh dùng bản tự host trong assets/img/p/ (crawl-dom.js đã tải về).
 *  - Trang chủ index.html do build.js dựng riêng (hero) — file này không đụng vào.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { buildSchema } = require('./tools/schema');
const { renderQuanManh, quanManhBlocks } = require('./tools/quan-manh');
/* Trang sửa máy tính / sửa máy in theo quận viết lại từ đầu — xem tools/dich-vu-quan.js */
const { DICH_VU_QUAN, DVQ_BY_PATH, renderDichVuQuan } = require('./tools/dich-vu-quan');
const { renderNewPage, toBlocks } = require('./tools/new-pages');

const ROOT = __dirname;
const EXPORT = 'D:\\AUTOMATION\\projects\\tinhocht\\export';
const DOM_DIR = path.join(EXPORT, 'pages-dom');
/* Domain chính là BẢN CÓ www: 148/149 URL đang có traffic trên GSC đều là www.tinhocht.com
   (bản không www hiện không phục vụ). Canonical + sitemap phải dùng đúng bản này, nếu không
   Google sẽ coi là URL khác và ranking cũ không chuyển sang. */
const SITE_URL = 'https://www.tinhocht.com';
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));

/* Thẻ chuyển đổi Google Ads (gọi + Zalo) — cfg.ads, chèn trước </head> của MỌI trang:
   khách bấm quảng cáo xong còn đi xem bảng giá rồi mới gọi, cuộc gọi đó vẫn phải được tính. */
function adsTag() {
  const a = cfg.ads;
  if (!a || !a.gtagId) return doiSoQC();
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${a.gtagId}"></script>
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${a.gtagId}');
document.addEventListener('click', function (e) {
  var l = e.target && e.target.closest ? e.target.closest('a[href]') : null;
  if (!l) return;
  var h = l.getAttribute('href') || '';
  var t = h.indexOf('tel:') === 0 ? '${a.sendToCall}' : h.indexOf('zalo.me') !== -1 ? '${a.sendToZalo}' : null;
  if (t) gtag('event', 'conversion', { send_to: t });
}, true);
</script>
${doiSoQC()}`;
}
/* 04/12/2026 — Số quảng cáo: khách đến từ quảng cáo (gclid/gbraid/wbraid) thấy hotline đổi thành cfg.qcSo (gọi + Zalo),
   nhớ 90 ngày. Google/khách tự nhiên vẫn thấy hotline. Kèm ghi lượt bấm gọi/Zalo có gclid vào sổ calllog (site=tinhocht).
   Mã giống mucintruongphat (_run/doi_so_gclid.mjs). Trang lp/ viết tay: chèn bản không calllog (lp đã có ads-calllog-v1). */
const CALLLOG_POST = 'https://docs.google.com/forms/d/e/1FAIpQLSdGmtnssPys8M0fVDWWuhj4UcL1jr1DjIik_SqHUC5X_qh3XA/formResponse';
function doiSoQC(calllog = true) {
  const q = cfg.qcSo;
  if (!q || !q.bat) return '';
  return `<!-- tht-doi-so-gclid-v1 --><script>
(function(){try{
var SO_CU='${cfg.hotlineTel}',SO_QC='${q.tel}',NGAY=90,K='_tht_qc',KG='_ht_gclid';
var qs=new URLSearchParams(location.search),g=qs.get('gclid'),b=qs.get('gbraid')||qs.get('wbraid')||qs.get('qc'),now=Date.now();
if(g){try{localStorage.setItem(KG,JSON.stringify({g:g,t:now}));}catch(x){}}
if(g||b){try{localStorage.setItem(K,String(now));sessionStorage.setItem(K,'1');}catch(x){}document.cookie=K+'=1;path=/;max-age='+(NGAY*86400)+';SameSite=Lax';}
function laQC(){try{if(sessionStorage.getItem(K))return true;var t=+localStorage.getItem(K);if(t&&now-t<NGAY*864e5)return true;}catch(x){}return document.cookie.indexOf(K+'=1')>-1;}
function gid(){try{var o=JSON.parse(localStorage.getItem(KG)||'null');if(!o||now-o.t>90*864e5)return'';return o.g;}catch(x){return'';}}
if(laQC()){
 var re1=/0934([ .]?)393[ .]?550/g,re2=/093([ .]?)439[ .]?3550/g;
 var f=function(m,s){return '089'+s+'886'+s+'9964';};
 var sua=function(t){return t.replace(re1,f).replace(re2,f);};
 var doi=function(root){
  if(!root)return;
  if(root.nodeType===3){var v=root.nodeValue,n2=sua(v);if(n2!==v)root.nodeValue=n2;return;}
  if(root.nodeType!==1||/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(root.nodeName))return;
  var as=root.querySelectorAll?[].slice.call(root.querySelectorAll('a[href]')):[],i,h;
  if(root.nodeName==='A')as.push(root);
  for(i=0;i<as.length;i++){h=as[i].getAttribute('href')||'';
   if(h.indexOf('tel:')===0){if(h.replace(/[^0-9]/g,'').indexOf(SO_CU.slice(1))>-1)as[i].setAttribute('href','tel:'+SO_QC);}
   else if(h.indexOf('zalo.me/'+SO_CU)>-1)as[i].setAttribute('href',h.replace(SO_CU,SO_QC));}
  var w=document.createTreeWalker(root,4,null,false),n,l=[];
  while(n=w.nextNode()){var p=n.parentNode?n.parentNode.nodeName:'';if(/^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p))continue;if(/09/.test(n.nodeValue))l.push(n);}
  for(i=0;i<l.length;i++){var v2=l[i].nodeValue,n3=sua(v2);if(n3!==v2)l[i].nodeValue=n3;}
 };
 new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)for(var j=0;j<ms[i].addedNodes.length;j++)doi(ms[i].addedNodes[j]);}).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',function(){doi(document.body);});
}
${calllog ? `if(window.__htCalllog)return;window.__htCalllog=1;
var sent={};
document.addEventListener('click',function(ev){
 if(!ev.isTrusted)return;
 var a=ev.target.closest?ev.target.closest('a[href^="tel:"],a[href*="zalo.me"]'):null;if(!a)return;
 var kind=a.getAttribute('href').indexOf('tel:')===0?'goi':'zalo';
 if(sent[kind])return;var gg=gid();if(!gg)return;sent[kind]=1;
 var d=new FormData();
 d.append('entry.1170266095',gg);d.append('entry.138633163',location.pathname);
 d.append('entry.2050608494',new Date().toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}));
 d.append('entry.1058356040','tinhocht');d.append('entry.1645863857',kind);
 fetch('${CALLLOG_POST}',{method:'POST',mode:'no-cors',body:d,keepalive:true});
},true);` : ''}
}catch(x){}})();
</script><!-- /tht-doi-so-gclid-v1 -->`;
}
const NOINDEX = process.env.NOINDEX !== '0'; // demo github.io: noindex; gắn domain thật -> NOINDEX=0
/* Đường dẫn các trang có nội dung thật sự khác so với lần dựng trước (dùng cho lastmod sitemap).
   Trang chủ ghi bằng khoá riêng '__home__' vì nó không nằm trong danh sách pages. */
const DOI_NOI_DUNG = new Set();

/* ---------------- tiện ích ---------------- */
/* 2 số ngoài hệ thống -> hotline công ty (đã chốt với chủ shop 28/07/2026).
   Chuẩn hoá cả non-breaking space vì Google Sites hay chèn  giữa các cụm số. */
/* Khớp một số điện thoại dù người gõ chèn dấu cách / chấm / gạch ở bất kỳ đâu giữa các chữ số. */
const soLinhHoat = so => new RegExp('(?<!\\d)' + so.split('').join('[\\s.\\-]*') + '(?!\\d)', 'g');
const fixPhones = s => String(s)
  .replace(/ | | /g, ' ')
  .replace(/089[\s.\-]*886[\s.\-]*0052/g, cfg.hotlineDisplay)
  .replace(/089[\s.\-]*886[\s.\-]*8864/g, cfg.hotlineDisplay)          // gõ nhầm 1 số của Zalo (…9964) — audit 21/09/2026
  .replace(/098[\s.\-]*131[\s.\-]*9853/g, cfg.hotlineDisplay)
  .replace(/0915[\s.\-]*510[\s.\-]*203/g, cfg.hotlineDisplay)          // hotline tinhocnamphong.net — nuôi tinhocht độc lập (17/09/2026)
  /* 14/11/2026 — chủ shop chốt: trang ở TP.HCM chỉ ghi hotline của tiệm. Quét 236 trang thấy các số
     dưới đây lọt lưới vì gõ nhầm hoặc viết cách quãng khác mẫu ở trên. Số ở trang TỈNH (Bắc Giang,
     Kon Tum, Quy Nhơn, Mỹ Tho, Bắc Kạn, Bắc Ninh, Bình Phước) và số tuyển dụng CHƯA đụng. */
  .replace(/Zalo\s*:\s*091[\s.\-]*5510203/g, 'Zalo : ' + cfg.zaloDisplay)   // Bình Dương: "Zalo : 091 5510203"
  .replace(soLinhHoat('09813198753'), cfg.hotlineDisplay)                  // máy in cũ giá lại: thừa 1 số
  .replace(soLinhHoat('0898860052'), cfg.hotlineDisplay)                   // liên hệ: "0898 86 00 52"
  .replace(soLinhHoat('0915510203'), cfg.hotlineDisplay)                   // Bình Dương: "091 5510203"
  .replace(soLinhHoat('0896680052'), cfg.hotlineDisplay)                   // lỗi không in được: gõ nhầm 089 886 0052
  .replace(soLinhHoat('0934493550'), cfg.hotlineDisplay)                   // nạp mực Quận 6: gõ nhầm hotline
  .replace(soLinhHoat('0935393550'), cfg.hotlineDisplay)                   // nhòe mực: gõ nhầm hotline
  .replace(soLinhHoat('0988553353'), cfg.hotlineDisplay)                   // Trần Hưng Đạo Quận 1 (số này cũng nằm ở trang Bắc Giang → đổi theo)
  /* 14/11/2026: hai số cũ còn sót trên trang reset Epson L3150 (mục "Về chúng tôi") */
  .replace(/0932[\s.\-]*764[\s.\-]*482/g, cfg.hotlineDisplay)
  .replace(/0775[\s.\-]*168[\s.\-]*841/g, cfg.zaloDisplay)
  /* 04/12/2026: 089 886 9964 thành số QUẢNG CÁO (chỉ hiện qua doiSoQC khi có gclid) → nội dung cũ ghi số này quy về hotline. */
  .replace(/0898869964/g, cfg.hotlineTel)
  .replace(/089[\s.\-]*886[\s.\-]*9964/g, cfg.hotlineDisplay)
  .replace(/0981319853|0898860052|0915510203/g, cfg.hotlineTel);
const esc = s => fixPhones(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const encPath = p => p.split('/').map(encodeURIComponent).join('/');

/* Ngày cho dữ liệu có cấu trúc. Toàn site trước 01/10/2026 không có datePublished/dateModified
   nào — bài hướng dẫn kỹ thuật không ngày trông như đã bỏ hoang, và các trợ lý AI gần như luôn
   ưu tiên nội dung có ngày.
   · datePublished: ngày URL lên bản tĩnh, sinh từ git bởi tools/ngay-dang.js.
   · dateModified : lấy đúng lastmod mà sitemap đang dùng (ngày nội dung đổi thật). Đọc từ
     sitemap.xml của LẦN DỰNG TRƯỚC, nên sau một lần sửa nội dung phải chạy build 2 lượt thì
     ngày trong schema mới khớp sitemap — lượt 2 không làm lastmod nhảy tiếp vì bộ so sánh
     chỉ nhìn <title>, <meta description> và <main>, còn schema nằm ngoài ba chỗ đó. */
const NGAY_DANG = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'ngay-dang.json'), 'utf8')).trang; }
  catch { return {}; }
})();
const LASTMOD_CU = (() => {
  const m = new Map();
  const f = path.join(ROOT, 'sitemap.xml');
  if (fs.existsSync(f)) {
    for (const x of fs.readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)) m.set(x[1], x[2]);
  }
  return m;
})();

/* Trang MỚI viết thêm (data/pages-new.json) — không có trên bản Google Sites cũ.
   Nhắm các model máy in đang có người tìm mà site chưa có trang. */
const NEW_PAGES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'pages-new.json'), 'utf8')).pages;
const NEW_BY_PATH = new Map(NEW_PAGES.map(p => [p.path, p]));

/* Nội dung cũ từ Google Sites gán NHÃN NGƯỢC cho 2 số: ghi "Tel: 089 886 9964" (số Zalo) và
   "Zalo: 0934 393 550" (số hotline) — ngược hẳn với site.config.json và ngược với chính nút bấm
   trên cùng trang đó (href="tel:0934393550", zalo.me/0898869964). Khách gọi vào số ghi là Tel thì
   gặp đường chỉ nhận Zalo, và ngược lại. Audit 21/09/2026 đếm được 15 trang bị lỗi này.
   Sửa theo NHÃN: số nào đứng sau chữ "Tel/điện thoại/hotline" thì thành hotline, sau "Zalo" thì
   thành số Zalo. Regex số cho phép mọi cách ngắt (0934393550 / 0934 393 550 / 0934 39 35 50). */
const rxSo = d => new RegExp(d.split('').join('[\\s.\\-]*'), 'gi');
const RX_SO_ZALO = rxSo(cfg.zaloTel);        // 0898869964
const RX_SO_HOTLINE = rxSo(cfg.hotlineTel);  // 0934393550
const fixNhanSo = s => String(s)
  .replace(new RegExp('((?:tel|điện\\s*thoại|hotline|đt)\\s*:?\\s*)' + RX_SO_ZALO.source, 'gi'),
    (m, nhan) => nhan + cfg.hotlineDisplay)
  .replace(new RegExp('(zalo\\s*:?\\s*)' + RX_SO_HOTLINE.source, 'gi'),
    (m, nhan) => nhan + cfg.zaloDisplay);

/* Địa chỉ công ty: chủ shop chốt 21/09/2026 — NAP chính là 79 Bắc Hải, Phường 15, Quận 10.
   Nội dung cũ còn khai 2 địa chỉ khác cho CÙNG một trụ sở Quận 10:
     · "77 Cửu Long, phường 15, quận 10" (3 trang) — đây lại đúng là địa chỉ tinhocnamphong.net
       đang hiện trong kết quả Google, nên để nguyên là tự trộn thực thể với site kia;
     · "95 bắc hải, quận 10" (1 trang) — biến thể sai số nhà của chính địa chỉ thật.
   Hai cái này quy về địa chỉ thật. CÁC CHI NHÁNH (Hồng Lạc/Âu Cơ – Tân Bình, Trần Văn Đang – Quận 3)
   và các trang tỉnh GIỮ NGUYÊN: chủ shop xác nhận đó là cửa hàng bạn / nhân viên mở. */
const fixDiaChi = s => String(s)
  .replace(/77\s*Cửu\s*Long/gi, '79 Bắc Hải')
  .replace(/95\s*bắc\s*hải/gi, '79 Bắc Hải');

/* Lỗi chính tả từ bản Google Sites cũ. Audit 21/09/2026: 131/179 trang dính ít nhất một lỗi —
   với một tiệm bán tay nghề kỹ thuật thì đây là tín hiệu tin cậy nhìn thấy ngay.
   CHỈ sửa những chữ không có nghĩa khác, và "sẻ" phải chừa "chia sẻ" (18 chỗ dùng đúng).
   KHÔNG đụng tới đường dẫn: hàm này chỉ chạy trên tiêu đề / mô tả / chữ trong khối nội dung. */
const fixChinhTa = s => String(s)
  .replace(/windown/gi, 'Windows')
  .replace(/xeroc/gi, 'Xerox')
  .replace(/mặt\s+dù/gi, 'mặc dù')
  .replace(/giáy/g, 'giấy').replace(/Giáy/g, 'Giấy')
  .replace(/kiễm/g, 'kiểm').replace(/Kiễm/g, 'Kiểm')
  .replace(/Kỹ thuật viện/g, 'Kỹ thuật viên')
  /* \b của JS chỉ tính ký tự ASCII nên "sẻ" / "gở" không bao giờ khớp \b…\b (ẻ, ở không phải
     ký tự từ theo ASCII). Dùng lookaround Unicode \p{L} thay cho \b. */
  .replace(/(?<![\p{L}])gở(?![\p{L}])/gu, 'gỡ')
  .replace(/(?<!chia )(?<![\p{L}])sẻ(?![\p{L}])/gu, 'sẽ')
  .replace(/(?<!Chia )(?<![\p{L}])Sẻ(?![\p{L}])/gu, 'Sẽ');

/* Nội dung cũ chép từ site nhà có ghi "Nam Phong". Chủ shop muốn tinhocht đứng độc lập (17/09/2026),
   nên đổi thành tên đang dùng trên chính các trang này. Chạy trên title, mô tả và mọi khối chữ. */
const lamSachTen = s => typeof s === 'string'
  ? fixChinhTa(fixDiaChi(fixNhanSo(fixPhones(s)))).replace(/Công ty tin học nam phong/gi, 'Công ty Tin Học Hi-Tech').replace(/\bNam\s+Phong\b/gi, 'Hi-Tech')
  : s;

/* Tiêu đề từ Google Sites còn kẹp dấu ngoặc kép quảng cáo: `… &quot;Giá Rẻ&quot;`. Trên kết quả
   Google nó hiện đúng ký tự " (đọc như nội dung chép lại) và ăn mất 2-4 ký tự trong 60 ký tự
   được hiển thị; H1 trên trang cũng in ra nguyên `&quot;`. Audit 21/09/2026: 24 trang / 9.653 lượt
   hiển thị. Bỏ dấu ngoặc, dọn dấu câu thừa còn lại, sửa vài lỗi chính tả nằm ngay trên tiêu đề. */
function lamSachTieuDe(t) {
  if (typeof t !== 'string') return t;
  return t
    .replace(/["'“”‘’]/g, '')
    .replace(/\s*[:\-–]\s*$/, '')
    .replace(/\s+([,.!?:;])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .replace(/\bGÍA\b/g, 'GIÁ')
    .trim();
}

function lamSachTrang(p) {
  p.title = lamSachTieuDe(lamSachTen(p.title)); p.metaDesc = lamSachTen(p.metaDesc);
  for (const b of p.blocks || []) {
    b.text = lamSachTen(b.text);
    for (const l of b.links || []) l.text = lamSachTen(l.text);
  }
  /* Trang reset L3150 chép từ trang L3210 nên đoạn mở bài, mô tả và dòng tags còn ghi nhầm "L3210"
     (14/11/2026). Chỉ sửa khối KHÔNG có link: khối có link là mục "tham khảo" trỏ sang đúng trang
     L3210, phải giữ nguyên. */
  if (p.path === 'Phan-mem-reset-may-in/download-phan-mem-reset-epson-l3150') {
    const sua = s => typeof s === 'string' ? s.replace(/L3210/gi, 'L3150') : s;
    p.metaDesc = sua(p.metaDesc);
    for (const b of p.blocks || []) if (!(b.links || []).length) b.text = sua(b.text);
  }
  return p;
}

function loadPages() {
  const pages = [];
  for (const f of fs.readdirSync(DOM_DIR)) {
    if (!f.endsWith('.json')) continue;
    const p = JSON.parse(fs.readFileSync(path.join(DOM_DIR, f), 'utf8'));
    if (!p.path || p.path === 'home') continue;              // /home == trang chủ (stub redirect)
    if (/dịch-vụ-mạng-tổng-đài|untitled-page/.test(p.path)) continue; // đã chốt loại
    pages.push(lamSachTrang(p));
  }
  // trang mới: tạo "blocks" giả để bộ sinh dữ liệu có cấu trúc đọc được các bước và hỏi–đáp
  for (const np of NEW_PAGES) {
    pages.push({ path: np.path, title: np.title, metaDesc: np.desc, blocks: toBlocks(np), isNew: true });
  }
  /* Trang dịch vụ theo quận viết lại (data/dich-vu-quan.json): đường dẫn đã có trên bản cũ
     thì THAY HẲN tiêu đề + nội dung; đường dẫn chưa có thì tạo trang mới. */
  for (const dv of DICH_VU_QUAN) {
    const cu = pages.find(p => p.path === dv.path);
    if (cu) { cu.title = dv.title; cu.metaDesc = dv.desc; cu.blocks = [{ t: 'h1', text: dv.h1 }]; }
    else pages.push({ path: dv.path, title: dv.title, metaDesc: dv.desc, blocks: [{ t: 'h1', text: dv.h1 }], isNew: true });
  }
  return pages;
}

/* Trang trùng nội dung -> gộp về 1 trang chính, URL cũ giữ lại dưới dạng chuyển hướng
   (KHÔNG xoá URL nào, nên link cũ trỏ vào đâu cũng không gãy). */
const MERGE_INTO = {
  'bảng-giá': 'bang-gia-nap-muc-may-in-tan-noi',
  /* Bài reset drum 2321D cũ trùng chủ đề y hệt trang reset mới, mà 3 tháng chỉ được 1 lượt nhấp
     (181 hiển thị, vị trí 27,3). Ba trang cùng nhắm "brother 2321d" khiến Google không biết chọn
     trang nào cho cụm reset — trang mới tụt xuống 52,9. Gộp bài cũ về trang mới để còn một đích
     duy nhất. Bài "nháy 4 đèn" GIỮ NGUYÊN vì đang ăn 78 nhấp và khác ý định tìm kiếm. */
  'thu-thuat-tin-hoc/thu-thuat-may-in/huong-dan-reset-drum-may-in-brother-hl-l2321d':
    'Phan-mem-reset-may-in/reset-may-in-brother-hl-l2321d',
};

/* Ghi đè title/description — CHỈ dùng cho trang gộp có title mơ hồ ("BẢNG GIÁ" bị trùng 2 trang,
   vị trí GSC 27 nên gần như không có ranking để mất). KHÔNG áp dụng cho 8 trang ngôi sao. */
/* Tiêu đề + mô tả viết tay cho các trang nhiều lượt hiển thị nhưng ít người bấm.
   Tách ra data/seo-meta.json để sửa nội dung hiển thị trên Google mà không phải đụng code. */
const SEO_META = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'seo-meta.json'), 'utf8'));

const TITLE_OVERRIDE = {
  /* Trang này đang đứng vị trí 3,1 với 256 lượt hiển thị nhưng 0 lượt nhấp (GSC 6 tháng).
     Title cũ có ký tự "▷▷" và mô tả tự cắt từ đoạn mở bài nói về "năm 2020" — người tìm thấy
     nội dung cũ nên không bấm. Đổi title + mô tả để lấy lại lượt nhấp; nội dung bài giữ nguyên. */
  'thu-thuat-tin-hoc/top-3-máy-in-chuyên-in-đơn-hàng-giá-rẻ-tiết-kiệm-chi-phí': {
    title: 'Top 3 Máy In Đơn Hàng Giá Rẻ Cho Shop Online — Chọn Loại Nào?',
    desc: 'So sánh 3 máy in đơn hàng cho shop online: Canon 2900 in A4 tiết kiệm và các lựa chọn khác, kèm giá nạp mực thực tế, tư vấn chọn theo lượng đơn/ngày.',
  },
  /* Bài hướng dẫn ruy băng đang đứng vị trí 6,3 với 727 lượt hiển thị nhưng chỉ 24 lượt nhấp
     (3,3% — thấp so với vị trí này). Giữ nguyên title vì đang xếp hạng tốt, chỉ viết mô tả
     riêng thay cho đoạn tự cắt, để người tìm thấy ngay "có hình từng bước, tự làm được". */
  'thu-thuat-tin-hoc/thu-thuat-may-in/huong-dan-cach-thay-ruy-bang-may-in-hoa-dhon-epson-lq-300-310-2190': {
    title: 'Hướng Dẫn Cách Thay Ruy Băng Máy In Hóa Đơn Epson LQ 300/310/2190',
    desc: 'Cách thay ruy băng máy in kim Epson LQ 300+, LQ 310, LQ 2190 — từng bước kèm hình, tự làm trong 5 phút không cần gọi thợ, kèm mẹo tránh kẹt băng.',
  },
  /* Trang này trùng chủ đề với bài trên nên bị chia phiếu (vị trí 16, 0 lượt nhấp). Nội dung thật
     của nó là TRANG DỊCH VỤ, nên đổi title theo hướng "thay tận nơi" để tách khỏi ý định "tự làm". */
  'home/thay-ruy-bang-muc-may-in-kim-epson-lq-300-lq-310': {
    title: 'Thay Ruy Băng Máy In Kim Epson LQ 300/310 Tận Nơi TP.HCM',
    desc: 'Thay ruy băng máy in kim Epson LQ 300, LQ 310, LQ 2190 tận nơi TP.HCM — có mặt 20–30 phút, sẵn băng mực, kiểm tra đầu kim, căn chỉnh bản in khi bàn giao.',
  },
  'bang-gia-nap-muc-may-in-tan-noi': {
    title: 'Bảng Giá Nạp Mực Máy In Tận Nơi TP.HCM — Công Khai, Không Phụ Thu',
    desc: 'Bảng giá nạp mực máy in tận nơi TP.HCM của Tin Học HT: laser trắng đen từ 90.000đ, laser màu 300.000đ, in phun 90.000đ. Miễn phí đi lại nội thành, có mặt 20–30 phút, bảo hành đến hết mực.',
  },
};
for (const [k, v] of Object.entries(SEO_META)) {
  if (k.startsWith('_')) continue;
  TITLE_OVERRIDE[k] = { title: v.title, desc: v.desc };
}

/* Tên ngắn gọn cho menu/mục lục: bỏ đuôi quảng cáo sau dấu | - : ▷ */
function shortLabel(title) {
  let t = String(title).split(/\s*[|▷►]\s*/)[0];
  t = t.replace(/\s*[-–:]\s*(24\/7|giá rẻ|nhanh|uy tín|tốc độ|cực nhanh|có mặt).*$/i, '');
  t = t.replace(/["'”“]/g, '').replace(/\s*\?+\s*$/, '').replace(/\s+/g, ' ').trim();
  return t.length > 58 ? t.slice(0, 56).trim() + '…' : t;
}

/* ---------------- menu 2 cấp ---------------- */
const PILLARS = [
  { key: 'home', label: 'Nạp mực máy in', href: '', hrefIsIndex: false },
  { key: 'Phan-mem-reset-may-in', label: 'Phần mềm reset', href: 'Phan-mem-reset-may-in' },
  { key: 'sua-may-in-tai-hcm', label: 'Sửa máy in', href: 'sua-may-in-tai-hcm' },
  { key: 'sua-may-tinh-tan-noi', label: 'Sửa máy tính', href: 'sua-may-tinh-tan-noi' },
  { key: 'ban-may-in-cu-gia-re', label: 'Máy in cũ', href: 'ban-may-in-cu-gia-re' },
  /* Cụm linh kiện trước 22/09/2026 KHÔNG có trong menu và không trang nào ngoài chính nó trỏ tới
     (mồ côi hoàn toàn) — dù trang "bán card formater Canon LBP 2900" tự nó đã kiếm được
     253 lượt hiển thị / 6 lượt nhấp trong 90 ngày mà không có một link nội bộ nào. */
  { key: 'mua-bán-linh-kiện-máy-in-hp-canon-brother', label: 'Linh kiện', href: 'mua-bán-linh-kiện-máy-in-hp-canon-brother' },
  { key: 'thu-thuat-tin-hoc', label: 'Thủ thuật', href: 'thu-thuat-tin-hoc' },
  { key: 'bang-gia-nap-muc-may-in-tan-noi', label: 'Bảng giá', href: 'bang-gia-nap-muc-may-in-tan-noi' },
  { key: 'liên-hệ', label: 'Liên hệ', href: 'liên-hệ' },
];

/* 07/12/2026: Quận 1 và Quận 11 mỗi quận có 2 trang nạp mực cùng nằm trong menu nên tự giẫm chân
   (Q1: trang con đứng ~10, trang chính vắng). Giữ trang chính trong menu, rút trang con ra,
   trang con vẫn còn nguyên (không đổi slug, không xoá) và trỏ về trang chính qua CLUSTER_DAN. */
const MENU_AN = new Set([
  'home/nạp-mực-in-đường-trần-hưng-đạo-quận-1-tại-nhà',
  'home/nạp-mực-máy-in-quận-11-tốc-độ-giá-cả',
]);

function buildMenu(pages) {
  const byPath = new Map(pages.map(p => [p.path, p]));
  const menu = [];
  for (const pil of PILLARS) {
    const children = pages
      .filter(p => p.path.startsWith(pil.key + '/') && p.path.split('/').length === 2)
      .filter(p => !MENU_AN.has(p.path))
      .sort((a, b) => shortLabel(a.title).localeCompare(shortLabel(b.title), 'vi'));
    // href: trang mục lục nếu tồn tại, không thì trang chủ (với pillar 'home')
    const self = byPath.get(pil.key);
    const href = pil.key === 'home' ? '' : (self ? pil.href : (children[0] ? encPath(children[0].path) : ''));
    menu.push({
      label: pil.label,
      href,
      children: children.map(c => ({ label: shortLabel(c.title), href: encPath(c.path) })),
      moreHref: self ? pil.href : '',
    });
  }
  return menu;
}

function renderMenu(menu, prefix, curPath) {
  const items = menu.map(m => {
    const active = curPath && m.href && curPath.startsWith(m.href.replace(/\.html$/, '')) ? ' active' : '';
    const topHref = (prefix + m.href) || (prefix || './'); // pillar "Nạp mực" = trang chủ
    const top = '<a href="' + topHref + '" class="nav-top' + active + '">' + esc(m.label) +
      (m.children.length ? '<span class="caret" aria-hidden="true">▾</span>' : '') + '</a>';
    if (!m.children.length) return '<li class="nav-item">' + top + '</li>';
    const cols = m.children.length > 14 ? ' cols-3' : m.children.length > 6 ? ' cols-2' : '';
    const sub = '<ul class="submenu' + cols + '">' +
      m.children.map(c => '<li><a href="' + prefix + c.href + '">' + esc(c.label) + '</a></li>').join('') +
      (m.moreHref ? '<li class="submenu-all"><a href="' + prefix + m.moreHref + '">Xem tất cả ' + esc(m.label.toLowerCase()) + ' →</a></li>' : '') +
      '</ul>';
    return '<li class="nav-item has-sub">' + top +
      '<button class="sub-toggle" type="button" aria-label="Mở mục con">▾</button>' + sub + '</li>';
  }).join('\n        ');

  return `<header class="site-header">
  <div class="container header-inner">
    <a href="${prefix || './'}" class="logo">
      <img class="logo-icon" src="${prefix}assets/img/logo-ht.jpg" alt="Tin Học HT" width="42" height="42">
      <span class="logo-text">
        <span><span class="logo-text-1">Tin Học</span> <span class="logo-text-2">HT</span></span>
        <small>Nạp mực · Sửa máy in · Sửa máy tính</small>
      </span>
    </a>
    <button type="button" class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="mainNav" aria-label="Mở menu">
      <span></span><span></span><span></span>
    </button>
    <nav class="main-nav" id="mainNav" aria-label="Menu chính">
      <ul class="nav-list">
        <li class="nav-item"><a href="${prefix || './'}" class="nav-top">Trang chủ</a></li>
        ${items}
      </ul>
      <a href="tel:${cfg.hotlineTel}" class="hotline-btn hotline-btn-mobile">📞 Gọi ${cfg.hotlineDisplay}</a>
    </nav>
    <a href="tel:${cfg.hotlineTel}" class="hotline-btn hotline-btn-desktop">📞 ${cfg.hotlineDisplay}</a>
  </div>
</header>

<div class="mobile-cta-bar" aria-label="Liên hệ nhanh">
  <a href="tel:${cfg.hotlineTel}" class="mobile-cta call">📞 Gọi ngay</a>
  <a href="https://zalo.me/${cfg.zaloTel}" class="mobile-cta zalo" target="_blank" rel="noopener">💬 Chat Zalo</a>
</div>
<div class="float-cta" aria-label="Liên hệ nhanh nổi">
  <a href="https://zalo.me/${cfg.zaloTel}" class="float-btn float-zalo" target="_blank" rel="noopener" title="Chat Zalo">Zalo</a>
  <a href="tel:${cfg.hotlineTel}" class="float-btn float-call" title="Gọi điện">📞</a>
</div>`;
}

function renderFooter(menu, prefix) {
  // pillar "Nạp mực" có href rỗng (= trang chủ) -> phải ra './' hoặc '../', không được để href="" (tự trỏ vào chính nó)
  const links = menu.map(m => '<li><a href="' + ((prefix + m.href) || (prefix || './')) + '">' + esc(m.label) + '</a></li>').join('');
  return `<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-col">
      <h2>Tin Học HT</h2>
      <p>Chuyên nạp/bơm mực máy in, sửa máy in, sửa máy tính tận nơi tại TP.HCM — hơn 10 năm kinh nghiệm.</p>
      <p>${esc(cfg.addressFull)}</p>
      <p>Hotline: <a href="tel:${cfg.hotlineTel}">${cfg.hotlineDisplay}</a> · Zalo: <a href="https://zalo.me/${cfg.zaloTel}">${cfg.zaloDisplay}</a></p>
    </div>
    <div class="footer-col">
      <h2>Giờ làm việc</h2>
      <p>Cửa hàng 79 Bắc Hải: Thứ 2 – Thứ 7, 8:00 – 17:00 (Chủ nhật nghỉ)</p>
      <p>Kỹ thuật nạp mực, sửa máy tận nơi: 8:00 – 19:00 cả tuần, kể cả Chủ nhật</p>
      <p>Phục vụ 24/7 cho đơn khẩn cấp</p>
    </div>
    <div class="footer-col">
      <h2>Danh mục</h2>
      <ul><li><a href="${prefix || './'}">Trang chủ</a></li>${links}</ul>
    </div>
    <div class="footer-col">
      <h2>Khu vực phục vụ</h2>
      <p>Quận 1, 3, 5, 6, 7, 8, 9, 10, 11, 12, Tân Bình, Tân Phú, Phú Nhuận, Bình Thạnh, Gò Vấp, Bình Tân và các khu vực lân cận TP.HCM.</p>
    </div>
  </div>
  <p class="copyright">© 2026 Tin Học HT. All rights reserved.</p>
</footer>`;
}

/* ---------------- nội dung trang ---------------- */
/* Nhiều link nội bộ trên site gốc trỏ sai (viết không dấu trong khi URL thật có dấu,
   'đ' bị viết thành 'dh'...). Khớp lại bằng tên trang đã chuẩn hoá để link không chết. */
let PAGE_SET = new Set();     // path thật
let BASE_MAP = new Map();     // tên cuối đã chuẩn hoá -> path thật
let TOKEN_IDX = [];           // [{path, tokens:Set}] để khớp gần đúng
const FIX_LOG = new Map();    // href gãy -> path đã khớp lại
let unresolved = new Set();

function deaccent(s) {
  return String(s).toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');
}
function normKey(s) {
  return deaccent(s).replace(/dh/g, 'd').replace(/[^a-z0-9]/g, '');
}
/* Từ nhiễu trong slug quảng cáo. KHÔNG bỏ chữ số (số quận là thông tin phân biệt quan trọng:
   "quận 7" khác "quận 10"); chỉ bỏ cụm "24/7" khi 2 số đi liền nhau. */
const STOP = new Set(['i', 'la', 'va', 'cho', 'the', 'gia', 're', 'nhanh', 'nhat', 'uy', 'tin', 'tai', 'nha', 'o', '247', 'hcm', 'tphcm', 'tp']);
function tokenList(s) {
  return deaccent(s).replace(/dh/g, 'd')
    .replace(/\b24[\s\-\/]*7\b/g, ' ')          // "24/7", "24-7" -> bỏ, nhưng giữ số quận
    .replace(/\btan[\s\-]+noi\b/g, ' ')         // "tận nơi" -> bỏ, nhưng giữ "Tân" trong Tân Phú/Tân Bình
    .replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
}
function tokens(s) {
  return new Set(tokenList(s).filter(x => !STOP.has(x)));
}
/* Cặp từ liền kề — để phân biệt "quận Tân Bình" với "quận Bình Tân" (cùng tập từ, khác thứ tự) */
function bigrams(s) {
  const l = tokenList(s);
  const out = new Set();
  for (let i = 0; i < l.length - 1; i++) out.add(l[i] + '|' + l[i + 1]);
  return out;
}
function indexPages(allPages) {
  const pages = allPages.filter(p => !MERGE_INTO[p.path]);   // trang đã gộp không còn là đích
  PAGE_SET = new Set(pages.map(p => p.path));
  BASE_MAP = new Map();
  TOKEN_IDX = [];
  // URL của trang bị gộp -> trỏ thẳng sang trang chính
  for (const [from, to] of Object.entries(MERGE_INTO)) BASE_MAP.set(normKey(from.split('/').pop()), to);
  for (const p of pages) {
    const base = p.path.split('/').pop();
    const key = normKey(base);
    const cur = BASE_MAP.get(key);
    if (!cur || p.path.length < cur.length) BASE_MAP.set(key, p.path);
    // khoá phụ: chuẩn hoá theo title (nhiều link cũ đặt theo tiêu đề)
    const tkey = normKey(p.title);
    if (tkey && !BASE_MAP.has(tkey)) BASE_MAP.set(tkey, p.path);
    TOKEN_IDX.push({ path: p.path, tk: tokens(base), bg: bigrams(base) });
  }
}
/* Khớp lại link gãy: (1) đúng path, (2) khoá chuẩn hoá, (3) trùng token cao nhất.
   Chỉ nhận khi phần lớn token của bên ngắn hơn nằm trong bên kia (containment ≥ .8). */
/* Vài link gãy mà máy không tự đoán an toàn được -> chỉ định tay (đã đối chiếu nội dung trang đích) */
const ALIAS = {
  'kinh-nghiem---thu-thuat': 'thu-thuat-tin-hoc',
  'home/bom-muc-may-in-sieu-toc-quan-tan-binh-gia-80-000': 'home/nap-muc-may-in-quan-tan-binh',
  'home/nap-muc-may-in-gia-re-tp-hcm---chi-con-80k/nap-muc-may-in-hp-pro-m402dn':
    'home/nap-muc-may-in-gia-re-tp-hcm---chi-con-80k/nạp-mực-máy-in-hp-pro-m-404dn-giá-rẻ-nhất', // trang này viết về cả M402 và M404
};

function fixInternalPath(p, fromPath) {
  if (!p || PAGE_SET.has(p)) return p;
  if (ALIAS[p] && PAGE_SET.has(ALIAS[p])) { FIX_LOG.set(p, ALIAS[p]); return ALIAS[p]; }
  const base = p.split('/').pop();
  const exact = BASE_MAP.get(normKey(base)) || BASE_MAP.get(normKey(p.replace(/\//g, '')));
  if (exact) { FIX_LOG.set(p, exact); return exact; }

  const want = tokens(base);
  const wantBg = bigrams(base);
  if (want.size < 2) { unresolved.add(p); return p; }
  // số trong tên trang (quận 4, L3110, M254…) là yếu tố phân biệt — thiếu số là loại thẳng
  const wantNums = [...want].filter(t => /\d/.test(t));
  let best = null, bestScore = 0;
  for (const cand of TOKEN_IDX) {
    if (wantNums.length && !wantNums.every(n => cand.tk.has(n))) continue;
    let inter = 0;
    for (const t of want) if (cand.tk.has(t)) inter++;
    if (inter < 2) continue;
    // Dice cân bằng 2 phía; chỉ cho phép chấm theo "chứa trọn" khi ứng viên không quá ngắn
    // (nếu không, mọi link sẽ rơi hết về trang tổng vì tên trang tổng chỉ vài từ).
    const dice = 2 * inter / (want.size + cand.tk.size);
    const cont = inter / Math.min(want.size, cand.tk.size);
    const score = cand.tk.size >= want.size * 0.6 ? Math.max(dice, cont) : dice;
    let bg = 0;
    for (const g of wantBg) if (cand.bg.has(g)) bg++;
    const bgScore = wantBg.size ? bg / Math.min(wantBg.size, Math.max(cand.bg.size, 1)) : 0;
    const bonus = fromPath && cand.path.split('/')[0] === fromPath.split('/')[0] ? 0.03 : 0;
    const total = score + bonus + bgScore * 0.25 + inter / 200;
    // điểm bằng nhau -> ưu tiên trang tổng (path nông/ngắn hơn) thay vì 1 trang con ngẫu nhiên
    if (total > bestScore + 1e-9 ||
        (best && Math.abs(total - bestScore) < 1e-9 && cand.path.length < best.length)) {
      bestScore = Math.max(bestScore, total); best = cand.path;
    }
  }
  if (best && bestScore >= 0.8) { FIX_LOG.set(p, best); return best; }
  unresolved.add(p);
  return p;
}

/* Link ngoài đã chết (kiểm 14/11/2026): bỏ thẻ <a>, giữ nguyên chữ. Link sống nhưng còn http:// thì nâng https.
   Link sang tinhocnamphong.net: trang reset/lỗi máy in đã thay bằng link tải trực tiếp (16/12, xem NP_THAY); trang khác giữ nguyên. */
const LINK_CHET = /^https?:\/\/(filemare\.com\/|www\.mayin\.com\/8-tien-ich|(www\.)?muchinhitech\.com)/i;
const LINK_LEN_HTTPS = /^http:\/\/(www\.)?mediafire\.com\//i;

/* 16/12/2026 — chủ shop chốt: trang reset/lỗi máy in không dẫn sang tinhocnamphong.net nữa.
   Chỉ thay LINK TẢI bằng file Google Drive bài Nam Phong đang dùng. Link dịch vụ (sửa máy in, bơm mực) vẫn sang Nam Phong — chủ shop chốt 16/12: gỡ thì bên đó rớt. ''= bỏ thẻ <a>, giữ chữ. */
const GD = id => `https://drive.google.com/file/d/${id}/view?usp=sharing`;
const NP_THAY = {
  'phan-mem-reset-epson-l350': GD('1D0F8bOyJzGaXX3PBp9CQ8pWhsmMc_iQ0'),
  'download-phan-mem-reset-epson-l1110': GD('1DCZ3oq6XdOfk_b_8agHEtDAAQGki6AdH'),
  'phan-mem-reset-epson-l3210': GD('1HPVMnYwuACzLCUj9P1kTa5dGplQvzWz7'),
  'phan-mem-reset-may-in-epson-l3110': GD('10HfYvq3eMLdkaIUXAOngLauHuFqdVYJG'),
  'cach-reset-may-in-canon-pixma-ix-6770': GD('1XSdIEXONCxYAMBti7TCwAeixy-i4IukI'),
  'sua-loi-supply-problem-er-11-tren-may-in-mau-hp': GD('1WYuaANaW2AiY1KaoRsszCB9qozCz909q'),
};
const NP_TRANG_RESET = /^(Phan-mem-reset-may-in\/|thu-thuat-tin-hoc\/thu-thuat-may-in\/)/;
function thayLinkNamPhong(href, fromPath) {
  const m = href.match(/^https?:\/\/(?:www\.)?tinhocnamphong\.net\/?([^?#]*?)\/?(?:[?#].*)?$/i);
  if (!m || !NP_TRANG_RESET.test(fromPath || '')) return null;
  if (!m[1] && /download-phan-mem-reset-epson-l3150/.test(fromPath)) return GD('1Z9jx_5kkXpt_fY0_WLbQNS9hch3Hpkt0');
  return Object.prototype.hasOwnProperty.call(NP_THAY, m[1]) ? NP_THAY[m[1]] : null;
}

function resolveHref(href, prefix, fromPath) {
  if (!href) return '';
  if (LINK_CHET.test(href)) return '';
  const np = thayLinkNamPhong(href, fromPath);
  if (np !== null) { if (!np || /^https?:/.test(np)) return np; href = np; }
  if (LINK_LEN_HTTPS.test(href)) return href.replace(/^http:/i, 'https:');
  if (/^(tel:|mailto:|#)/i.test(href)) return href;
  let raw = null;
  const m = href.match(/^https?:\/\/(?:www\.)?tinhocht\.com(\/.*)?$/i);
  if (m) raw = m[1] || '/';
  else if (href.startsWith('/')) raw = href;
  if (raw === null) return href; // link ngoài (tinhocnamphong.net, mucinht.com…) — giữ nguyên
  let p = decodeURIComponent(raw).replace(/[?#].*$/, '').replace(/^\/+/, '').replace(/\/+$/, '');
  if (!p || p === 'home') return (prefix || './');
  p = fixInternalPath(p, fromPath);
  if (!PAGE_SET.has(p)) return (prefix || './'); // không có trang thật -> về trang chủ, không để 404
  return prefix + encPath(p);
}

function linkify(text, links, prefix, fromPath) {
  let html = esc(text);
  for (const l of (links || [])) {
    if (!l.text || l.text.length < 3) continue;
    const href = resolveHref(l.href, prefix, fromPath);
    if (!href) continue;
    const needle = esc(l.text);
    const idx = html.indexOf(needle);
    if (idx < 0) continue;
    const ext = /^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '';
    html = html.slice(0, idx) + '<a href="' + esc(href) + '"' + ext + '>' + needle + '</a>' + html.slice(idx + needle.length);
  }
  return html.replace(/\n/g, '<br>');
}

function renderBlocks(blocks, prefix, imgPrefix, fromPath) {
  const out = [];
  let listBuf = [];
  const flush = () => { if (listBuf.length) { out.push('<ul class="check-list">' + listBuf.join('') + '</ul>'); listBuf = []; } };

  let skipFirstH1 = true;
  for (const b of blocks) {
    if (b.t === 'li') { listBuf.push('<li>' + linkify(b.text, b.links, prefix, fromPath) + '</li>'); continue; }
    flush();
    if (b.t === 'img') {
      const src = b.local ? imgPrefix + b.local : b.src;
      const dim = (b.w && b.h && b.w < 4000) ? ' width="' + b.w + '" height="' + b.h + '"' : '';
      out.push('<img src="' + esc(src) + '" alt="' + esc(b.alt || '') + '"' + dim + ' loading="lazy">');
      continue;
    }
    if (b.t === 'h1') { if (skipFirstH1) { skipFirstH1 = false; continue; } out.push('<h2>' + linkify(b.text, b.links, prefix, fromPath) + '</h2>'); continue; }
    if (/^h[2-5]$/.test(b.t)) {
      const lv = b.t === 'h2' ? 'h2' : b.t === 'h3' ? 'h3' : 'h4';
      out.push('<' + lv + '>' + linkify(b.text, b.links, prefix, fromPath) + '</' + lv + '>');
      continue;
    }
    out.push('<p>' + linkify(b.text, b.links, prefix, fromPath) + '</p>');
  }
  flush();
  return out.join('\n      ');
}

/* Cắt mô tả ở ranh giới TỪ, quanh 155 ký tự. Trước đây cắt cứng ở 300 ký tự: Google chỉ hiện
   ~155 ký tự trên desktop và ~120 trên mobile, nên hơn nửa mô tả không ai thấy, lại còn đứt giữa
   từ. Audit 21/09/2026: 94 trang / 29.970 lượt hiển thị bị vậy, dài trung bình 206 ký tự.
   Ưu tiên cắt ở cuối câu (dấu . ! ?) nếu câu đó đã đủ dài, không thì cắt ở khoảng trắng + thêm "…".
   CHỈ áp cho mô tả máy tự lấy; mô tả viết tay trong data/seo-meta.json đi đường TITLE_OVERRIDE,
   không qua hàm này. */
function cutDesc(s, max = 155) {
  s = String(s).replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max + 1);
  const cauHet = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (cauHet >= 90) return cut.slice(0, cauHet + 1).trim();
  const khoangTrang = cut.lastIndexOf(' ');
  return cut.slice(0, khoangTrang > 90 ? khoangTrang : max).replace(/[,;:\-–—\s]+$/, '') + '…';
}

/* Ảnh: gắn alt + width/height còn thiếu, chạy trên HTML đã dựng (mọi bộ sinh trang đều đi qua).
   Audit 14/11/2026: 490/862 ảnh nội dung để alt="" (ảnh chép từ Google Sites cũ không có chú thích)
   và 487 ảnh thiếu kích thước. alt="" làm ảnh không bao giờ lên Google Hình ảnh và Google không biết
   ảnh minh hoạ gì; thiếu width/height làm trang nhảy khi ảnh tải xong.
   - alt: lấy tiêu đề mục (h1–h4) gần nhất phía trên ảnh — đúng ngữ cảnh ảnh đang minh hoạ; ảnh nằm
     trước mọi tiêu đề thì lấy tên trang. Nhiều ảnh dưới cùng một mục thì đánh số "ảnh 2, ảnh 3"
     để không trùng alt. Ảnh đã có alt viết tay thì KHÔNG đụng.
   - width/height: đọc từ data/img-size.json (sinh bằng `node tools/img-size.js`). CSS đã có
     `img { height: auto }` nên ảnh vẫn co theo khung, chỉ giữ chỗ đúng tỉ lệ. */
const IMG_SIZE = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'img-size.json'), 'utf8')); }
  catch { return {}; }
})();
const ANH_ALT_TAY = {   // ảnh trang chủ — alt viết theo nội dung ảnh thật
  'assets/img/home/home-3.jpg': '5 cam kết của Tin Học HT: đúng hẹn, tận tâm, chuyên nghiệp, trách nhiệm, uy tín',
  'assets/img/home/home-4.jpg': 'Gọi ngay để đặt lịch nạp mực máy in tận nơi',
  'assets/img/home/home-5.jpg': 'Kỹ thuật viên đi xe máy tới nạp mực máy in tận nơi TP.HCM',
  'assets/img/home/home-6.jpg': 'Máy in laser HP LaserJet trắng đen',
  'assets/img/home/home-7.jpg': 'Máy in Canon LBP 2900',
  'assets/img/home/home-8.jpg': 'Máy in laser Brother',
  'assets/img/home/home-9.jpg': 'Máy in đa năng Samsung',
  'assets/img/home/home-10.jpg': 'Máy in Xerox Phaser',
  'assets/img/home/home-11.jpg': 'Máy in laser trắng đen văn phòng',
  'assets/img/home/home-12.jpg': 'Máy in đa năng Panasonic',
  'assets/img/home/home-13.jpg': 'Máy in HP LaserJet Pro',
  'assets/img/home/home-14.jpg': 'Máy in OKI',
};
const THONG_KE_ANH = { alt: 0, kichThuoc: 0 };
function chuanHoaAnh(html, tenTrang) {
  const vung = html.match(/<main[\s\S]*?<\/main>/) || html.match(/<body[\s\S]*<\/body>/);
  if (!vung) return html;
  const sach = s => s.replace(/<[^>]+>/g, ' ').replace(/&quot;|["“”]/g, '').replace(/[📞💬▷►»→•]/gu, ' ').replace(/\s+/g, ' ')
    .replace(/^[\s\d.:–—-]+/, '').replace(/[\s:–—-]+$/, '').trim();
  let mucHienTai = '';
  const dem = new Map();
  const tenGon = sach(esc(tenTrang)).slice(0, 110);
  const moi = vung[0].replace(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>|<img\b[^>]*>/g, (tag, lv, noi) => {
    if (lv) { const t = sach(noi); if (t.length >= 4) mucHienTai = t.slice(0, 110); return tag; }
    const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1] || '';
    let rel = src.replace(/^(\.\.\/)+/, '').replace(/^\.?\//, '');
    try { rel = decodeURIComponent(rel); } catch { /* giữ nguyên */ }
    let out = tag;
    if (!/\swidth=/.test(out) && IMG_SIZE[rel]) {
      const [w, h] = IMG_SIZE[rel];
      out = out.replace(/^<img/, `<img width="${w}" height="${h}"`);
      THONG_KE_ANH.kichThuoc++;
    }
    if (!/\salt="[^"]+"/.test(out)) {
      let alt = ANH_ALT_TAY[rel];
      if (!alt) {
        const goc = mucHienTai || tenGon;
        const n = (dem.get(goc) || 0) + 1; dem.set(goc, n);
        alt = n === 1 ? goc : goc + ' – ảnh ' + n;
      }
      alt = alt.replace(/"/g, '&quot;');
      out = /\salt=/.test(out) ? out.replace(/\salt="[^"]*"/, ` alt="${alt}"`) : out.replace(/^<img/, `<img alt="${alt}"`);
      THONG_KE_ANH.alt++;
    }
    return out;
  });
  return html.replace(vung[0], () => moi);
}

function metaDescOf(page) {
  if (page.metaDesc) return cutDesc(page.metaDesc);
  const b = page.blocks.find(x => (x.t === 'p' || x.t === 'li') && x.text && x.text.length > 60);
  return b ? cutDesc(b.text) : shortLabel(page.title);
}

/* Open Graph + Twitter Card + favicon. Trước 22/09/2026 site KHÔNG có thẻ nào trong nhóm này:
   mỗi lần khách dán link vào Zalo hay Facebook là ra một ô xám không ảnh, không tiêu đề tử tế,
   và tab trình duyệt / kết quả Google trên mobile hiện icon trắng vì thiếu favicon.
   og:image ưu tiên ảnh thật của trang, thiếu thì dùng ảnh mặc định có logo + hotline. */
function ogTags({ title, desc, url, image, prefix }) {
  return [
    `<meta property="og:type" content="${url === SITE_URL + '/' ? 'website' : 'article'}">`,
    `<meta property="og:site_name" content="Mực In Hitech">`,
    `<meta property="og:locale" content="vi_VN">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(title)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<link rel="icon" href="${prefix}assets/img/favicon.png" type="image/png" sizes="48x48">`,
    `<link rel="apple-touch-icon" href="${prefix}assets/img/apple-touch-icon.png">`,
    `<meta name="theme-color" content="#0b5fa5">`,
  ].join('\n');
}

/* Danh sách cấp bậc trang — dùng chung cho breadcrumb hiển thị và dữ liệu có cấu trúc */
function crumbList(page, pages) {
  const parts = page.path.split('/');
  const byPath = new Map(pages.map(p => [p.path, p]));
  const out = [{ name: 'Trang chủ', url: '/' }];
  for (let i = 0; i < parts.length - 1; i++) {
    const sub = parts.slice(0, i + 1).join('/');
    if (sub === 'home') continue;
    const pg = byPath.get(sub);
    const pil = PILLARS.find(p => p.key === sub);
    if (pg || pil) out.push({ name: pil ? pil.label : shortLabel(pg.title), url: '/' + encPath(sub) });
  }
  out.push({ name: shortLabel(page.title), url: null });
  return out;
}

function breadcrumb(page, pages, prefix) {
  const parts = page.path.split('/');
  const byPath = new Map(pages.map(p => [p.path, p]));
  const crumbs = [{ label: 'Trang chủ', href: (prefix || './') }];
  for (let i = 0; i < parts.length - 1; i++) {
    const sub = parts.slice(0, i + 1).join('/');
    const pg = byPath.get(sub);
    const pil = PILLARS.find(p => p.key === sub);
    if (sub === 'home') continue;
    if (pg || pil) crumbs.push({ label: pil ? pil.label : shortLabel(pg.title), href: prefix + encPath(sub) });
  }
  crumbs.push({ label: shortLabel(page.title), href: null });
  return '<nav class="breadcrumb" aria-label="Đường dẫn"><ol>' + crumbs.map(c =>
    '<li>' + (c.href ? '<a href="' + c.href + '">' + esc(c.label) + '</a>' : '<span>' + esc(c.label) + '</span>') + '</li>').join('') + '</ol></nav>';
}

function childrenSection(page, pages, prefix) {
  const kids = pages.filter(p => p.path.startsWith(page.path + '/') && p.path.split('/').length === page.path.split('/').length + 1);
  if (!kids.length) return '';
  kids.sort((a, b) => shortLabel(a.title).localeCompare(shortLabel(b.title), 'vi'));
  return '\n      <section class="child-list"><h2>Xem thêm trong mục này</h2><ul class="card-grid">' +
    kids.map(k => '<li><a href="' + prefix + encPath(k.path) + '"><strong>' + esc(shortLabel(k.title)) + '</strong>' +
      '<span>' + esc(metaDescOf(k).slice(0, 110)) + '…</span></a></li>').join('') + '</ul></section>';
}

/* Giá trị thật từng trang (nhấp + hiển thị 90 ngày), do tools/gia-tri-trang.js kéo từ GSC.
   Thiếu file cũng chạy được, chỉ là xếp trang liên quan kém tối ưu hơn. */
const GIA_TRI = (() => {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'gia-tri-trang.json'), 'utf8'));
    const m = new Map();
    for (const [p, v] of Object.entries(j.trang || {})) m.set(p, v.diem || 0);
    return m;
  } catch { return new Map(); }
})();
const diemCua = p => GIA_TRI.get(p) ?? GIA_TRI.get(decodeURIComponent(p)) ?? 0;

function relatedSection(page, pages, prefix) {
  const parent = page.path.split('/').slice(0, -1).join('/');
  if (!parent) return '';
  /* Trước đây lấy 8 trang anh em ĐẦU BẢNG CHỮ CÁI — thành ra trang "bơm mực quận 4"
     (6 hiển thị, 0 nhấp) nhận 44 link nội bộ còn trang reset Epson L310 (297 nhấp/90 ngày)
     chỉ nhận 6. Nay chia làm hai phần:
       · 4 trang GIÁ TRỊ NHẤT trong cùng thư mục — dồn link về nơi có khách thật;
       · 2 trang KẾ TIẾP THEO VÒNG (thứ tự đường dẫn, quay vòng) — bảo đảm mọi trang đều
         được ít nhất 2 trang anh em trỏ tới, không sinh trang mồ côi.
     Chỉ dồn theo giá trị mà bỏ phần vòng thì đuôi dài mất sạch link — đã đo và thấy. */
  const anhEm = pages.filter(p => p.path !== page.path && p.path.startsWith(parent + '/') &&
    p.path.split('/').length === page.path.split('/').length);
  if (anhEm.length < 2) return '';

  const theoGiaTri = [...anhEm].sort((a, b) => diemCua(b.path) - diemCua(a.path)).slice(0, 4);

  const vong = [...anhEm, page].sort((a, b) => a.path.localeCompare(b.path, 'vi'));
  const viTri = vong.findIndex(p => p.path === page.path);
  const keTiep = [1, 2].map(k => vong[(viTri + k) % vong.length]).filter(p => p && p.path !== page.path);

  const sib = [];
  for (const p of theoGiaTri.concat(keTiep)) if (!sib.some(x => x.path === p.path)) sib.push(p);
  if (sib.length < 2) return '';
  return '\n      <section class="related"><h2>Bài viết / dịch vụ liên quan</h2><ul class="link-list">' +
    sib.map(s => '<li><a href="' + prefix + encPath(s.path) + '">' + esc(shortLabel(s.title)) + '</a></li>').join('') + '</ul></section>';
}

/* ---------------- trang Bảng giá (gộp 2 trang gốc) ---------------- */
const PRICE_PATH = 'bang-gia-nap-muc-may-in-tan-noi';   // trang chính (đang có traffic GSC)
const PRICE_MERGED = 'bảng-giá';                        // trang trùng nội dung -> chuyển hướng về trang chính

/* ---------------- liên kết chéo sang mucinht.com ----------------
   Mảng máy in bill / hoá đơn / tem mã vạch thuộc lãnh địa mucinht.com (đã chốt theo bảng phân
   vùng keyword). Các trang dưới đây của tinhocht đang có thứ hạng thật cho nhóm từ khoá đó,
   nên GIỮ NGUYÊN nội dung để không mất vị trí, chỉ thêm một khối dẫn khách sang mucinht.com. */
const MUCINHT = {
  service: 'https://mucinht.com/sua-may-in-bill-hoa-don-ma-vach-tphcm/',
  home: 'https://mucinht.com/',
};
/* Chỉ 3 trang thuộc mảng in nhiệt / in hoá đơn mới dẫn sang mucinht, và dẫn NHẸ:
   một dòng chữ cuối bài, không tiêu đề, không nút — chỉ để anchor mang từ khoá đi qua.
   2 bài ruy băng máy in kim KHÔNG dẫn đi: đó là ngách nạp mực/ruy băng của chính tinhocht.

   Mỗi trang trỏ THẲNG tới trang đích đúng chủ đề bên mucinht, không đi qua URL category
   (category bên đó trả 301 — đi vòng làm loãng tín hiệu liên kết). Sửa URL ở ĐÂY, đừng sửa
   tay trong file .html đã dựng: mỗi lần chạy build-site.js là mọi sửa tay bị ghi đè. */
const CROSS_LINK = {
  'nap-muc-may-in-bill---thay-muc-may-in-hoa-don': {
    truoc: 'Khách cần thay máy, mua giấy in nhiệt khổ 80mm hoặc',
    anchor: 'sửa máy in bill, máy in tem mã vạch',
    sau: 'có thể xem thêm bên mucinht.com cùng hệ thống.',
    url: 'https://mucinht.com/sua-may-in-bill-hoa-don-ma-vach-tphcm/',
  },
  'nap-muc-may-in-bill---thay-muc-may-in-hoa-don/thay-muc-may-in-bill-epson-tm-u220': {
    truoc: 'Ngoài ra, nếu cần',
    anchor: 'máy in hoá đơn Epson và giấy in nhiệt khổ 80mm',
    sau: 'thì bên mucinht.com có sẵn hàng.',
    url: 'https://mucinht.com/giay-in-bill-k57-k80-tphcm/',
  },
  'thu-thuat-tin-hoc/top-3-máy-in-chuyên-in-đơn-hàng-giá-rẻ-tiết-kiệm-chi-phí': {
    truoc: 'Shop in nhiều đơn mỗi ngày thường chuyển sang',
    anchor: 'máy in nhiệt in tem vận đơn khổ A6',
    sau: '— dòng máy này bên mucinht.com có bán và bảo hành.',
    url: 'https://mucinht.com/giay-in-nhiet-a6-tem-van-don/',
  },
};

function crossLinkBlock(o) {
  return `
      <p class="cross-hint">${esc(o.truoc)}
        <a href="${o.url || MUCINHT.service}" rel="noopener">${esc(o.anchor)}</a> ${esc(o.sau)}</p>`;
}

/* Hai bài cùng nhắm cụm "thay ruy băng máy in kim Epson LQ" đang giẫm chân nhau trên Google:
   bài hướng dẫn (290 từ) đứng vị trí 6,3 với 24 lượt nhấp, còn trang dịch vụ (929 từ) đứng
   vị trí 16 và 0 lượt nhấp. Cho trang yếu trỏ về bài mạnh để dồn tín hiệu về một chỗ. */
const BOOST_LINK = {
  /* Dan link tu trang GOOGLE HAY GHE sang trang MOI. GSC bao 6 trang moi "khong phat hien
     duoc trang gioi thieu nao" — nguyen nhan that: chung phan lon chi duoc link tu chinh
     cac trang moi khac ma Google cung chua bo toi. Phai co link tu trang DA INDEX va
     duoc bo thuong xuyen thi Google moi tim ra duong sang. */
  'home/thay-ruy-bang-muc-may-in-kim-epson-lq-300-lq-310': {
    to: 'thu-thuat-tin-hoc/thu-thuat-may-in/huong-dan-cach-thay-ruy-bang-may-in-hoa-dhon-epson-lq-300-310-2190',
    anchor: 'Hướng dẫn cách thay ruy băng máy in kim Epson LQ 300 / LQ 310 / LQ 2190',
    lead: 'Muốn tự thay ruy băng tại chỗ, xem hướng dẫn từng bước kèm hình:',
  },
  // tool-reset-bo-dem-epson-l3210 = trang manh nhat site (365 nhap/90 ngay), Google ghe thuong xuyen
  'Phan-mem-reset-may-in/tool-reset-bo-dem-epson-l3210': {
    to: 'ban-may-in-cu-gia-re/may-in-cu-dang-ban',
    anchor: 'danh sách máy in cũ đang bán kèm ảnh và giá',
    lead: 'Máy reset hoài vẫn hỏng, sửa tốn hơn giá trị máy thì xem thử',
  },
  'bang-gia-nap-muc-may-in-tan-noi': {
    to: 'ban-may-in-cu-gia-re/may-in-cu-dang-ban',
    anchor: 'máy in cũ đã kiểm tra, bảo hành 3 tháng',
    lead: 'Máy quá cũ, nạp mực xong vẫn in xấu thì thay máy có khi rẻ hơn — xem',
  },
  'thu-thuat-tin-hoc/thu-thuat-may-in/phan-mem-reset-may-in-epson-l310': {
    to: 'Phan-mem-reset-may-in/cach-reset-may-in',
    anchor: 'cách reset máy in theo từng hãng',
    lead: 'Máy hãng khác thì cách reset khác hẳn — tra bảng ở trang',
  },
  'thu-thuat-tin-hoc/thu-thuat-may-in/sua-loi-may-in-brother-hl-l2321d-nhay-4': {
    to: 'Phan-mem-reset-may-in/reset-may-in-brother-hl-l2321d',
    anchor: 'hướng dẫn reset mực và reset drum HL-L2321D',
    lead: 'Đèn tắt rồi mà máy vẫn báo hết mực thì cần reset bộ đếm — xem',
  },
  'thu-thuat-tin-hoc/huong-dan-sua-loi-may-in-brother': {
    to: 'Phan-mem-reset-may-in/cach-reset-may-in-brother',
    anchor: 'cách reset máy in Brother — phân biệt reset mực và reset drum',
    lead: 'Lỗi báo hết mực hoặc Replace Drum thì xử lý theo',
  },
  /* Hướng 2 (17/09/2026): dẫn khách từ bài hướng dẫn Brother / kẹt giấy đang có hiển thị sang
     4 trang mới ở chỗ namphong yếu hoặc vắng. Trang mới chỉ được Google tìm ra nhanh khi có link
     từ trang nó đã quen ghé. */
  'thu-thuat-tin-hoc/thu-thuat-may-in/huong-dan-tu-bom-muc-may-in-brother': {
    to: 'home/thay-muc-may-in-brother',
    anchor: 'thay mực máy in Brother tận nơi — 140.000đ gồm reset',
    lead: 'Không muốn dính mực tay hay sợ reset sai thì gọi',
  },
  'thu-thuat-tin-hoc/huong-dan-cach-nap-muc-reset-muc-may-in-brother-b7535dw': {
    to: 'home/thay-muc-may-in-brother',
    anchor: 'thay mực máy in Brother tận nơi',
    lead: 'Cần làm ngay tại văn phòng, kỹ thuật tới đổ mực và reset tại chỗ —',
  },
  'thu-thuat-tin-hoc/thu-thuat-may-in/tại-sao-máy-in-brother-bị-mờ-nguyên-nhân-và-tuyệt-chiêu': {
    to: 'sua-may-in-tai-hcm/sua-may-in-brother',
    anchor: 'sửa máy in Brother tận nơi',
    lead: 'Đổ mực rồi mà bản in vẫn mờ, vẫn vệt thì lỗi nằm ở trống hoặc cụm sấy — xem',
  },
  'thu-thuat-tin-hoc/thu-thuat-may-in/sua-loi-may-in-hay-bi-ket-giay': {
    to: 'thu-thuat-tin-hoc/thu-thuat-may-in/may-in-brother-bi-ket-giay',
    anchor: 'máy in Brother bị kẹt giấy — lấy giấy theo từng thông báo',
    lead: 'Máy Brother báo Jam Inside, Jam Rear, Jam 2-sided thì làm theo',
  },
  'thu-thuat-tin-hoc/thu-thuat-may-in/hướng-dẫn-sửa-lỗi-máy-in-kéo-giấy-liên-tục-đơn-giản-nhất': {
    to: 'sua-may-in-tai-hcm/ve-sinh-may-in-tan-noi',
    anchor: 'vệ sinh máy in tận nơi',
    lead: 'Bánh kéo giấy bám bụi là nguyên nhân hay gặp nhất — nếu không tự lau được thì gọi',
  },
  /* Trang sửa máy in Tân Bình (532 hiển thị/90 ngày) đã tự viết "khu vực Tân Bình - Tân Phú"
     trong bài nhưng không có link — trỏ sang trang sửa máy in Tân Phú để Google tìm ra. */
  'sua-may-in-tai-hcm/sua-may-in-tai-nha-quan-tan-binh': {
    to: 'sua-may-in-tai-hcm/sua-may-in-quan-tan-phu',
    anchor: 'sửa máy in tại nhà Quận Tân Phú',
    lead: 'Khách ở phía Tân Kỳ Tân Quý, Âu Cơ, Luỹ Bán Bích xem trang riêng cho khu vực đó:',
  },
  /* Ba bài kẹt giấy cũ cùng tranh "tại sao máy in bị kẹt giấy liên tục" (~200 hiển thị, cả ba đứng 30–70).
     Phân vai: bài này = tự lấy giấy, xử lý giấy; bài hay-bi-ket-giay = kẹt liên tục do hỏng linh kiện. */
  'thu-thuat-tin-hoc/thu-thuat-may-in/lỗi-máy-in-bị-kẹt-giấy': {
    to: 'thu-thuat-tin-hoc/thu-thuat-may-in/sua-loi-may-in-hay-bi-ket-giay',
    anchor: 'máy in kẹt giấy liên tục — rách bao lụa, hỏng trục ép',
    lead: 'Đã đổi giấy, lấy giấy đúng cách mà vẫn kẹt lại hoài thì lỗi nằm ở linh kiện, xem',
  },
  /* 08/12/2026: trang sửa máy in bill Quận 10 (đích của hồ sơ Map Hitech 79 Bắc Hải) — dẫn vào từ
     trang bill cũ và trang sửa máy in Quận 10 để Google tìm ra. */
  'nap-muc-may-in-bill---thay-muc-may-in-hoa-don': {
    to: 'sua-may-in-tai-hcm/sua-may-in-bill-quan-10',
    anchor: 'sửa máy in bill, máy in hóa đơn tại quán ở Quận 10',
    lead: 'Quán ở gần cửa hàng 79 Bắc Hải có máy in bill không in, không cắt giấy hay mất kết nối thì xem',
  },
  'sua-may-in-tai-hcm/sua-may-in-quan-10': {
    to: 'sua-may-in-tai-hcm/sua-may-in-bill-quan-10',
    anchor: 'sửa và cài đặt máy in bill cho quán cà phê, quán ăn Quận 10',
    lead: 'Máy in hóa đơn ở quầy thu ngân, máy in phiếu bếp có trang riêng:',
  },
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l3110': {
    to: 'Phan-mem-reset-may-in/phan-mem-reset-epson-l1210',
    anchor: 'phần mềm reset Epson L1210',
    lead: 'Máy L1210 dùng bản tool riêng, không dùng chung với L3110 —',
  },
};

function boostLinkBlock(cfgBoost, prefix) {
  return `
      <aside class="inline-guide">
        <p>${esc(cfgBoost.lead)}
          <a href="${prefix}${encPath(cfgBoost.to)}"><strong>${esc(cfgBoost.anchor)}</strong></a>
        </p>
      </aside>`;
}

/* ---------- Phân vai nhóm trang nạp mực TP.HCM ----------
   Vấn đề đo được: 6-9 trang cùng nhắm nhóm truy vấn "nạp / bơm / thay mực máy in" ở TP.HCM,
   nội dung trùng nhau rất nặng (trang chủ ↔ liên-hệ/dịch-vụ 81%, chi-con-80k ↔ siêu-tốc 71%,
   trang chủ ↔ siêu-tốc 58%). Cả nhóm nằm ở vị trí 18-36. Đối chiếu ngược: các trang tỉnh có
   nội dung riêng, không trùng ai, vẫn giữ vị trí 5,9-9,5 với tỷ lệ nhấp 5-9%. Nghĩa là Google
   không phạt vì thiếu nội dung mà vì không biết chọn trang nào trong mấy trang giống nhau.

   Cách xử lý ở đây (không xoá trang, không đổi URL): mỗi trang nhận một ý định riêng, và mọi
   trang trong nhóm đều in ra cùng một bảng phân vai này. Khách thấy ngay chỗ cần bấm, còn
   Google đọc được trang nào phụ trách việc gì thay vì phải tự đoán. */
/* ĐÃ THỬ VÀ BỎ: một bảng "phân vai" dùng chung in trên cả 6 trang, liệt kê mọi ý định kèm
   liên kết. Nghe hợp lý nhưng đo lại thì chính nó làm độ trùng lặp TĂNG — cặp "bao nhiêu tiền"
   ↔ "bảng giá" từ 31% lên 43%, cặp "giá rẻ" ↔ "ở đâu" từ 43% lên 45% — vì khối giống hệt nhau
   ở mọi trang. Rút khối xuống chỉ còn danh sách liên kết vẫn tăng (35-40%), do bản thân danh
   sách đã giống nhau. Trang ngắn như "bao nhiêu tiền" (630 từ) chịu ảnh hưởng nặng nhất.
   Kết luận: khối dùng chung không dùng được cho đúng nhóm trang đang bị trùng lặp.

   Thay bằng cách dưới đây: mỗi trang một câu dẫn VIẾT RIÊNG, trỏ tới đúng trang liên quan
   nhất với nó. Vẫn đủ để Google thấy quan hệ giữa các trang và khách vẫn có đường đi, nhưng
   không trang nào chứa đoạn văn giống trang khác. */
const CLUSTER_DAN = {
  /* 07/12/2026: trang con Quận 1 / Quận 11 rút khỏi menu, dẫn về trang nạp mực chính của quận */
  'home/nạp-mực-in-đường-trần-hưng-đạo-quận-1-tại-nhà': {
    to: 'home/nap-muc-may-in-quan-1',
    truoc: 'Ở các phường khác của Quận 1 như Bến Nghé, Đa Kao, Tân Định thì xem trang chung',
    anchor: 'nạp mực máy in Quận 1',
    sau: '— cùng bảng giá, cùng đội kỹ thuật.',
  },
  'home/nạp-mực-máy-in-quận-11-tốc-độ-giá-cả': {
    to: 'home/nap-muc-may-in-quan-11',
    truoc: 'Thông tin đầy đủ về khu vực phục vụ, thời gian tới và giá theo từng dòng máy có ở trang',
    anchor: 'nạp mực máy in tại nhà Quận 11',
    sau: '.',
  },
  'home/nap-muc-may-in-gia-re-tp-hcm---chi-con-80k': {
    to: 'bang-gia-nap-muc-may-in-tan-noi',
    truoc: 'Muốn biết chính xác máy mình hết bao nhiêu, tra theo mã máy in trong',
    anchor: 'bảng giá nạp mực máy in tận nơi',
    sau: '— giá ghi công khai theo từng dòng máy.',
  },
  'home/ban-can-nap-muc-may-in-gap-24-7-tai-hcm---thong-tin-o-day': {
    to: 'home/ở-đâu-bơm-mực-máy-in-nhanh-nhất',
    truoc: 'Nếu tiện đường và muốn chờ lấy liền, có thể mang máy tới thẳng',
    anchor: 'tiệm bơm mực máy in ở Quận 10',
    sau: 'thay vì đợi kỹ thuật di chuyển.',
  },
  'home/ở-đâu-bơm-mực-máy-in-nhanh-nhất': {
    to: 'home/ban-can-nap-muc-may-in-gap-24-7-tai-hcm---thong-tin-o-day',
    truoc: 'Máy đang cần dùng ngay mà không rảnh đem đi thì xem cách',
    anchor: 'gọi nạp mực gấp trong ngày, kể cả chủ nhật',
    sau: '— kỹ thuật mang dụng cụ tới chỗ khách.',
  },
  'home/bơm-mực-máy-in-bao-nhiêu-tiền': {
    to: 'home/nap-muc-may-in-mau-tai-nha',
    truoc: 'Máy in màu tính giá khác máy trắng đen, chi tiết xem ở',
    anchor: 'nạp mực máy in màu tại nhà',
    sau: '(có cả laser màu và máy in phun).',
  },
  'home/nap-muc-may-in-mau-tai-nha': {
    to: 'bang-gia-nap-muc-may-in-tan-noi',
    truoc: 'Nhà dùng cả máy trắng đen lẫn máy màu thì tra một lượt trong',
    anchor: 'bảng giá nạp mực đầy đủ theo dòng máy',
    sau: 'cho khỏi gọi hỏi hai lần.',
  },
  'bang-gia-nap-muc-may-in-tan-noi': {
    to: 'home/ban-can-nap-muc-may-in-gap-24-7-tai-hcm---thong-tin-o-day',
    truoc: 'Xem giá xong mà cần làm ngay hôm nay thì gọi theo hướng dẫn ở',
    anchor: 'nạp mực máy in gấp trong ngày',
    sau: '— nhận cả thứ 7 và chủ nhật.',
  },
};

/* Nội dung viết thêm cho hai trang trùng lặp nặng nhất (71% và 81% với trang khác).
   Chỉ nối vào cuối bài, không sửa chữ nào của bài gốc. Xem data/noi-dung-them.json. */
const THEM = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'noi-dung-them.json'), 'utf8'));

function bangThoiGianDiChuyen() {
  /* Bảng này sinh từ data/quan-dia-ban.json nên không trang nào khác trên site có,
     đồng thời đúng là thứ khách vào trang "có mặt nhanh" muốn biết. */
  const ds = Object.entries(DIA_BAN).filter(([k]) => !k.startsWith('_'))
    .map(([, d]) => d).sort((a, b) => a.phut - b.phut);
  const rows = ds.map(d => `<tr><th scope="row">${esc(d.ten)}</th>
            <td>${String(d.km).replace('.', ',')} km</td>
            <td class="tg-phut">${d.phut} phút</td></tr>`).join('\n          ');
  return `
      <h2>Thời gian có mặt thực tế ở từng quận</h2>
      <p>Tính từ cửa hàng 79 Bắc Hải, Quận 10, trong điều kiện đường bình thường:</p>
      <div class="price-table-wrap">
        <table class="price-table tg-table">
          <thead><tr><th scope="col">Khu vực</th><th scope="col">Quãng đường</th><th scope="col">Thời gian chạy</th></tr></thead>
          <tbody>
          ${rows}
          </tbody>
        </table>
      </div>
      <p class="price-note">Cộng thêm khoảng 10 phút chuẩn bị mực và dụng cụ. Số phút là thời gian di chuyển,
         chưa tính thời gian làm việc tại chỗ — nạp mực xong thường mất thêm 15-20 phút.</p>`;
}

/* Hồ sơ Google Map "Mực in Hitech - Nạp mực, sửa máy in tận nơi" (79 Bắc Hải, CID 3399204240452265071).
   Tên hồ sơ đổi theo bảng hiệu ngày 03/12/2026. Không ghi giờ ở đây: giờ trên Map (T2–T7 8–17h)
   khác giờ ở chân trang, chủ shop chưa chốt. */
/* 08/12/2026: thêm trang sửa máy in bill Quận 10 (trang dựng từ data/dich-vu-quan.json — khối in ở nhánh DVQ) */
const CUA_HANG_MAP = new Set(['sua-may-in-tai-hcm/sua-may-in-quan-10', 'home/nap-muc-may-in-quan-10',
  'sua-may-in-tai-hcm/sua-may-in-bill-quan-10']);
function khoiCuaHangMap() {
  return `
      <section class="dia-ban cua-hang-map">
        <h2>Cửa hàng Mực in Hitech ở 79 Bắc Hải, Quận 10</h2>
        <p>Trên Google Maps, cửa hàng mang tên <strong>Mực in Hitech - Nạp mực, sửa máy in tận nơi</strong>,
           số 79 Bắc Hải, phường Hòa Hưng (phường 15 cũ), Quận 10. Khách ở gần mang máy in hoặc hộp mực tới tiệm
           làm lấy liền; ở xa thì gọi kỹ thuật tới tận nơi nạp mực, sửa máy in.</p>
        <p><a href="https://www.google.com/maps?cid=3399204240452265071" target="_blank" rel="noopener">Xem đường tới cửa hàng trên Google Maps</a>
           · <a href="https://search.google.com/local/writereview?placeid=ChIJKZgxvV8pdTERb6QoNz9mLC8" target="_blank" rel="noopener">Viết đánh giá cho Mực in Hitech</a></p>
      </section>`;
}

/* Khối CTA cho cụm reset Epson (chốt 12/12/2026 với chủ shop).
   Chủ shop chốt: GIỮ bài AdjProg/reset đang xếp hạng (từ khoá khách tìm), chỉ CHÈN khối CTA
   "gọi / xài key". KHÔNG đưa màn hình công cụ nội bộ của tiệm lên web (tránh lộ app), ảnh bài
   dùng banner + sơ đồ bước sẵn có. Key reset 130.000đ/máy (giá riêng tinhocht; mucinht khác).
   Khối giống nhau giữa các trang = coi như lời kêu gọi (boilerplate), cố ý ngắn để không làm
   tăng độ trùng thân bài của cụm (xem memory trang-reset-trung-nhau-nang). */
const CTA_RESET = new Set([
  'Phan-mem-reset-may-in',
  'Phan-mem-reset-may-in/cach-reset-may-in',
  'Phan-mem-reset-may-in/adjustment-program-epson',
  'Phan-mem-reset-may-in/wic-reset-key-epson',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l120',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l360-l365',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l130-l220',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l380-l385',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l5190-l5290',
  'Phan-mem-reset-may-in/tool-reset-bo-dem-epson-l3210',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l3110',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l1110',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l1210',
  'Phan-mem-reset-may-in/download-phan-mem-reset-epson-l3150',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l3250-l3251',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l4150-l4160',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l805',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l1800',
  'Phan-mem-reset-may-in/phan-mem-reset-epson-l110-l210-l300',
  'Phan-mem-reset-may-in/Phan-mem-reset-may-in-epson-l350',
  'thu-thuat-tin-hoc/thu-thuat-may-in/phan-mem-reset-may-in-epson-l310',
]);
/* 16/12/2026 — khối key "thông minh": tự ghi đúng đời máy của trang (lấy từ đường dẫn) để khách thấy
   đúng máy mình đang tìm; nhắc luôn trường hợp link tải đòi quyền / bị chặn → chuyển sang mua key. */
function modelTuDuongDan(path) {
  const ds = [...new Set([...String(path).matchAll(/(?:^|[-\/])l(\d{3,4})(?=$|[-\/])/gi)].map(m => 'L' + m[1]))];
  return ds.length ? 'Epson ' + ds.join(', ') : '';
}
function khoiCtaReset(path) {
  const may = modelTuDuongDan(path);
  return `
      <section class="them-noi-dung cta-reset">
        <h3>${may ? 'Tải không được? Lấy key reset ' + may + ' — 130.000đ' : 'Cần key reset hay ngại dính virus?'}</h3>
        <p>Link tải đòi quyền truy cập, file bị Windows chặn hay tool chạy báo lỗi là chuyện thường gặp. Bản Adjustment Program trôi nổi còn hay kèm mã độc và bắt tắt Windows Defender mới chạy — reset một cái máy in mà rước virus vào thì không đáng.</p>
        <p><strong>Gọi hoặc nhắn Zalo <a href="tel:${cfg.hotlineTel}">${cfg.hotlineDisplay}</a></strong> — tiệm gửi key reset${may ? ' đúng đời ' + may : ''} dùng được ngay (130.000đ một máy), hoặc kỹ thuật tới tận nơi tại TP.HCM reset giúp, in thử đạt rồi mới tính tiền.</p>
      </section>`;
}

/* 12/12/2026 — cụm reset Canon: chủ shop chốt reset bằng key TỪ XA giá 220.000đ/máy (KHÔNG nêu tên
   phần mềm dùng để reset), hộp mực laser có chip thì mời gọi để báo giá chip mới nhất (không ghi giá). */
const CTA_CANON = new Set([
  'Phan-mem-reset-may-in/reset-may-in-canon',
  'Phan-mem-reset-may-in/phan-mem-reset-canon-g1010-g2010-g3010',
  'thu-thuat-tin-hoc/thu-thuat-may-in/huong-dan-reset-may-in-phun-canon-toan-tap',
]);

function khoiCtaCanon() {
  return `
      <section class="them-noi-dung cta-reset cta-canon">
        <h3>Canon báo 5B00, 1700, P07 — reset từ xa, khỏi mang máy đi</h3>
        <p>Đa số máy in phun Canon <strong>reset được bằng key từ xa</strong>: kỹ thuật kết nối vào máy tính đang cắm máy in qua UltraViewer, reset bộ đếm mực thải và in thử ngay trong lúc còn kết nối. Phí <strong>220.000đ một máy</strong>.</p>
        <p>Máy laser Canon nạp mực xong vẫn báo hết mực thường do <strong>chip hộp mực</strong> — nhắn mã hộp mực để có giá chip mới nhất. <strong>Gọi hoặc nhắn Zalo <a href="tel:${cfg.hotlineTel}">${cfg.hotlineDisplay}</a></strong>, gửi kèm tên máy và mã lỗi đang hiện.</p>
      </section>`;
}

function noiDungThem(p) {
  const o = THEM[p];
  if (!o || !o.khoi) return '';
  const html = o.khoi.map(b => b.h2 ? `<h2>${esc(b.h2)}</h2>`
    : b.h3 ? `<h3>${esc(b.h3)}</h3>`
    : b.ul ? `<ul class="check-list">${b.ul.map(x => '<li>' + esc(x) + '</li>').join('')}</ul>`
    : `<p>${esc(b.p)}</p>`).join('\n      ');
  return `
      <section class="them-noi-dung">
      ${html}
      ${o.bangThoiGian ? bangThoiGianDiChuyen() : ''}
      </section>`;
}

/* Đưa phần viết thêm vào blocks để bộ sinh dữ liệu có cấu trúc đọc được như nội dung thật */
function themVaoBlocks(page) {
  const o = THEM[page.path];
  if (!o || !o.khoi) return;
  for (const b of o.khoi) {
    if (b.h2) page.blocks.push({ t: 'h2', text: b.h2 });
    else if (b.h3) page.blocks.push({ t: 'h3', text: b.h3 });
    else if (b.ul) for (const x of b.ul) page.blocks.push({ t: 'li', text: x });
    else page.blocks.push({ t: 'p', text: b.p });
  }
}

/* 07/12/2026: 5 trang sửa máy in mới (Q1, Q3, Q5, Q11, Phú Nhuận) chỉ được link từ menu và từ nhau.
   Anh chủ đổi hướng so với 17/09: muốn chiếm thêm chỗ khu trung tâm, nên trang nạp mực và sửa máy tính
   CÙNG QUẬN (Google ghé thường xuyên) mỗi trang một câu dẫn viết riêng sang trang sửa máy in của quận đó. */
const DAN_SUA_IN = {
  'home/nap-muc-may-in-quan-1': ['Máy in văn phòng ở Quận 1 bị kẹt giấy in 2 mặt, mất kết nối mạng hay scan không chạy thì xem', 'sửa máy in tận nơi Quận 1', '— thợ làm trong giờ trưa hoặc ngoài giờ cho các toà nhà.'],
  'home/nap-muc-may-in-quan-3': ['Nạp mực xong mà bản in vẫn nhăn, mờ hay máy kéo nhiều tờ thì lỗi nằm ở cụm sấy, bánh kéo — xem', 'sửa máy in tại nhà Quận 3', '.'],
  'home/nap-muc-may-in-quan-5': ['Tiệm ở khu Chợ Lớn dùng máy in kim in phiếu kho, hoá đơn nhiều liên bị mờ, lệch dòng thì xem', 'sửa máy in Quận 5, máy in kim Epson LQ', '.'],
  'home/nap-muc-may-in-quan-11': ['Máy Epson, Canon mực bình nháy đèn đỏ, tắc đầu phun hay in sọc thì xem', 'sửa máy in tại nhà Quận 11', '— reset, thông đầu phun tại chỗ.'],
  'home/nap-muc-may-in-quan-phu-nhua': ['Máy in màu in sai màu, máy wifi không tìm thấy trên điện thoại hay MacBook thì xem', 'sửa máy in Phú Nhuận', '.'],
  'sua-may-tinh-tan-noi/sua-may-tinh-quan-1': ['Văn phòng Quận 1 cần sửa luôn máy in mạng, máy đa năng dùng chung thì xem', 'sửa máy in văn phòng Quận 1', '.'],
  'sua-may-tinh-tan-noi/sua-may-tinh-quan-3': ['Máy in laser chạy cả ngày ở văn phòng, trung tâm Quận 3 hay hỏng cụm sấy, kẹt giấy — xem', 'sửa máy in Quận 3', '.'],
  'sua-may-tinh-tan-noi/sua-may-tinh-quan-5': ['Máy in phiếu, máy in kim ở cửa hàng Quận 5 có trang riêng:', 'sửa máy in tận nơi Quận 5', '.'],
  'sua-may-tinh-tan-noi/sua-may-tinh-quan-11': ['Máy in phun mực bình ở nhà báo lỗi, in mất màu thì xem', 'sửa máy in Quận 11', '.'],
  'sua-may-tinh-tan-noi/sua-may-tinh-quan-phu-nhuan': ['Máy in wifi, máy in màu ở căn hộ, studio Phú Nhuận có trang riêng:', 'sửa máy in tại nhà Phú Nhuận', '.'],
};
function danSuaIn(p, prefix, pageSet) {
  const o = DAN_SUA_IN[p]; if (!o) return '';
  const m = p.match(/quan-(1|3|5|11|phu-nhuan?)$/); if (!m) return '';
  const dich = 'sua-may-in-tai-hcm/sua-may-in-quan-' + (m[1].startsWith('phu') ? 'phu-nhuan' : m[1]);
  if (!pageSet.has(dich)) return '';
  return `
      <aside class="dan-cluster">
        <p>${esc(o[0])} <a href="${prefix}${encPath(dich)}">${esc(o[1])}</a>${o[2] === '.' ? '.' : ' ' + esc(o[2])}</p>
      </aside>`;
}

function danCluster(hienTai, prefix, pageSet) {
  const o = CLUSTER_DAN[hienTai];
  if (!o || !pageSet.has(o.to)) return '';
  return `
      <aside class="dan-cluster">
        <p>${esc(o.truoc)}
          <a href="${prefix}${encPath(o.to)}">${esc(o.anchor)}</a> ${esc(o.sau)}</p>
      </aside>`;
}

/* Trang hỏi về giá nhưng bản gốc Google Sites bị rớt cột giá (chỉ còn danh sách máy).
   Chèn thẳng bảng giá thật vào để khách đọc là biết luôn, không phải nhảy sang trang khác. */
const PRICE_EMBED = new Set([
  'home/bơm-mực-máy-in-bao-nhiêu-tiền',
  'home/nap-muc-may-in-gia-re-tp-hcm---chi-con-80k/nạp-mực-máy-in-giá-bao-nhiêu-rẻ-nhất-247',
]);

function priceTableCompact(prefix) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bang-gia.json'), 'utf8'));
  const rows = data.nhom.map(g => `<tr>
            <th scope="row"><span class="pt-hang">${esc(g.hang)}</span><span class="pt-loai">${esc(g.loai)}</span></th>
            <td class="pt-gia"><strong>${esc(g.gia)}</strong><small>${esc(data.donVi)}</small></td>
          </tr>`).join('\n          ');
  return `
      <section class="price-inline">
        <h2>Giá nạp mực máy in bao nhiêu tiền?</h2>
        <p>Bảng giá áp dụng tại TP.HCM, đã gồm công đến tận nơi — không phụ thu phí đi lại:</p>
        <div class="price-table-wrap">
          <table class="price-table price-table-compact">
            <thead><tr><th scope="col">Loại máy in</th><th scope="col">Giá nạp mực</th></tr></thead>
            <tbody>
          ${rows}
            </tbody>
          </table>
        </div>
        <ul class="price-notes"><li>${data.ghiChu.slice(0, 2).map(esc).join('</li><li>')}</li></ul>
        <p><a class="btn btn-outline" href="${prefix}${encPath(PRICE_PATH)}">Xem bảng giá đầy đủ theo từng dòng máy →</a></p>
      </section>`;
}

function renderPricePage(page, pages, prefix) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bang-gia.json'), 'utf8'));

  const rows = data.nhom.map(g => `
        <tr>
          <th scope="row">
            ${g.anh ? '<img class="pt-anh" src="' + prefix + esc(g.anh) + '" alt="Máy in ' + esc(g.hang) + ' ' + esc(g.loai) + '" loading="lazy">' : ''}
            <span class="pt-hang">${esc(g.hang)}</span><span class="pt-loai">${esc(g.loai)}</span>
          </th>
          <td class="pt-models"><ul>${g.models.map(m => '<li>' + esc(m) + '</li>').join('')}</ul></td>
          <td class="pt-gia"><strong>${esc(g.gia)}</strong><small>${esc(data.donVi)}</small></td>
        </tr>`).join('');
  const gallery = '';

  // giữ nguyên văn các đoạn mô tả / quy trình của trang gốc (bỏ phần liệt kê model & giá rời rạc)
  const keep = page.blocks.filter(b =>
    (b.t === 'p' || b.t === 'li') && b.text && b.text.length > 60 &&
    !/^-\s*Máy in/i.test(b.text) && !/^\d+[kK]$/.test(b.text.trim()));
  const intro = keep.slice(0, 2).map(b => '<p>' + linkify(b.text, b.links, prefix, page.path) + '</p>').join('\n      ');
  const rest = keep.slice(2).map(b => '<p>' + linkify(b.text, b.links, prefix, page.path) + '</p>').join('\n        ');

  return `<h1>${esc(page.title === 'BẢNG GIÁ' ? 'Bảng giá nạp mực máy in tận nơi TP.HCM' : page.title)}</h1>
      ${intro}

      <div class="price-highlight">
        <div><span class="ph-num">20–30′</span><span class="ph-lbl">Có mặt tận nơi</span></div>
        <div><span class="ph-num">90.000đ</span><span class="ph-lbl">Nạp mực laser từ</span></div>
        <div><span class="ph-num">0đ</span><span class="ph-lbl">Phí đi lại nội thành</span></div>
        <div><span class="ph-num">Hết mực</span><span class="ph-lbl">Thời gian bảo hành</span></div>
      </div>

      <section>
        <h2>Bảng giá nạp mực máy in theo hãng</h2>
        <div class="price-table-wrap">
          <table class="price-table">
            <thead><tr><th scope="col">Hãng máy in</th><th scope="col">Dòng máy áp dụng</th><th scope="col">Đơn giá</th></tr></thead>
            <tbody>${rows}
            </tbody>
          </table>
        </div>
        <ul class="price-notes">${data.ghiChu.map(x => '<li>' + esc(x) + '</li>').join('')}</ul>
      </section>

      <section class="price-commit">
        <h2>Cam kết khi nạp mực tại Tin Học HT</h2>
        <ul class="check-list">${data.camKet.map(x => '<li>' + esc(x) + '</li>').join('')}</ul>
      </section>

      <section class="khu-vuc-gia">
        <h2>Bảng giá này áp dụng ở những khu vực nào?</h2>
        <p>Mức giá trên áp dụng cho toàn bộ khu vực nội thành TP.HCM, đã gồm công tới tận nơi.
           Bấm vào quận của bạn để xem thời gian kỹ thuật có mặt và các dịch vụ kèm theo:</p>
        <ul class="link-list">${Object.keys(TEN_QUAN)
          .filter(q => PAGE_SET.has(pathCuaQuan(q)))
          .map(q => `<li><a href="${prefix}${encPath(pathCuaQuan(q))}">Nạp mực máy in ${esc(TEN_QUAN[q])}</a></li>`)
          .join('')}</ul>
      </section>
${gallery}
      <section class="price-more">
        ${rest}
      </section>`;
}

/* ---------------- khu vực lân cận + hỏi đáp cho trang dịch vụ theo quận ----------------
   Hai mục đích cùng lúc:
   1) Khách ở giáp ranh hai quận tìm được đúng trang mình cần.
   2) Chia đều liên kết nội bộ. Đo trên chính site: trang được ≥8 liên kết trỏ tới đứng
      trung bình vị trí 18,8; trang dưới 8 liên kết tụt xuống 23,1. Nhóm quận 7, 8, 9, 12,
      Gò Vấp, Bình Tân đang ở nhóm ít liên kết và cũng đang xếp hạng thấp nhất. */
const LAN_CAN = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'quan-lan-can.json'), 'utf8'));
const TEN_QUAN = LAN_CAN._ten_hien_thi;
/* Vài trang đặt URL không theo mẫu chung (giữ nguyên slug gốc nên không đổi được) */
const QUAN_PATH = {
  'quan-4': 'home/bơm-mực-máy-in-quận-4-có-mặt-nhanh-nhất-giá-rẻ',
};
const pathCuaQuan = q => QUAN_PATH[q] || ('home/nap-muc-may-in-' + q);

function quanCuaTrang(p) {
  for (const [q, duongDan] of Object.entries(QUAN_PATH)) if (duongDan === p) return q;
  const m = p.match(/^home\/nap-muc-may-in-(quan-[a-z0-9-]+)$/);
  return m && LAN_CAN[m[1]] ? m[1] : null;
}

function khuVucLanCan(quan, prefix, pageSet) {
  const ds = (LAN_CAN[quan] || []).filter(q => pageSet.has(pathCuaQuan(q)));
  if (ds.length < 2) return '';
  const ten = TEN_QUAN[quan];
  return `
      <section class="lan-can">
        <h2>Nạp mực máy in ở khu vực gần ${esc(ten)}</h2>
        <p>Kỹ thuật phụ trách ${esc(ten)} cũng nhận việc ở các quận sát bên. Nhà hoặc công ty nằm ở
           ranh giới thì bấm vào khu vực gần mình nhất để xem giá và thời gian có mặt:</p>
        <ul class="link-list">${ds.map(q =>
          `<li><a href="${prefix}${encPath(pathCuaQuan(q))}">Nạp mực máy in ${esc(TEN_QUAN[q])}</a></li>`).join('')}</ul>
      </section>`;
}

/* Địa bàn phục vụ của từng quận: tuyến đường, địa điểm quen thuộc, quãng đường từ cửa hàng.
   Lý do thêm: đo trên chính site cho thấy trang quận 3 dài hơn và được nhiều liên kết hơn
   trang quận 10 nhưng vẫn đứng sau 4 bậc. Khác biệt còn lại là mức độ cụ thể về địa lý —
   trang nào cũng nói chung chung "phục vụ toàn quận" thì không có gì để Google phân biệt.
   Nêu đúng tên đường, chợ, toà nhà và thời gian di chuyển thật là thứ khách cần biết,
   đồng thời bắt được các tìm kiếm kèm tên đường. */
const DIA_BAN = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'quan-dia-ban.json'), 'utf8'));
/* 3 quận mạnh nhất (Tân Bình / Quận 10 / Tân Phú) nhận thêm khối nội dung theo công thức
   đối thủ top — xem tools/quan-manh.js và data/quan-manh.json */
const QUAN_MANH = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'quan-manh.json'), 'utf8'));

function diaBanQuan(quan) {
  const d = DIA_BAN[quan];
  if (!d) return '';
  const ten = d.ten;
  const duong = d.duong.map(esc);
  const dsDuong = duong.slice(0, -1).join(', ') + ' và ' + duong[duong.length - 1];
  const diaDiem = d.diaDiem.map(esc);
  const dsDiaDiem = diaDiem.slice(0, -1).join(', ') + ' và ' + diaDiem[diaDiem.length - 1];
  const taiCho = d.km <= 1;
  const cauDiChuyen = taiCho
    ? `Cửa hàng nằm ngay tại ${esc(ten)} — số 79 Bắc Hải — nên khách trong quận gọi là kỹ thuật có mặt nhanh nhất,
       thường trong vòng 15 phút.`
    : `Từ cửa hàng ở 79 Bắc Hải (Quận 10) sang ${esc(ten)} khoảng ${String(d.km).replace('.', ',')} km, kỹ thuật chạy mất chừng
       ${d.phut} phút. Đây là quãng đường đi lại hằng ngày nên khách gọi buổi sáng thường được nhận trong buổi.`;
  return `
      <section class="dia-ban">
        <h2>Địa bàn nhận nạp mực máy in tại ${esc(ten)}</h2>
        <p>${cauDiChuyen}</p>
        <p>Kỹ thuật nhận việc trên khắp các tuyến ${dsDuong} cùng những khu vực lân cận. Khách ở quanh
           ${dsDiaDiem} là nhóm gọi thường xuyên nhất, phần lớn là văn phòng, cửa hàng photo và hộ kinh doanh
           in hoá đơn mỗi ngày.</p>
        <p>Nhà hoặc công ty nằm trong hẻm, trên tầng cao hay trong toà nhà văn phòng đều nhận bình thường,
           không tính thêm phí. Máy đặt ở đâu thì bơm mực ngay tại đó, không cần tháo máy mang đi.</p>
      </section>`;
}

/* Hỏi–đáp cho trang quận. Xoay theo số thứ tự quận để các trang không giống hệt nhau,
   và mỗi câu trả lời đều gắn với chính khu vực đó. */
function cauHoiQuan(quan) {
  const ten = TEN_QUAN[quan];
  const lc = (LAN_CAN[quan] || []).slice(0, 2).map(q => TEN_QUAN[q]).join(' và ');
  const bo = [
    ['Nạp mực máy in ở ' + ten + ' giá bao nhiêu?',
     'Máy in laser trắng đen 90.000đ, laser màu 300.000đ, máy in phun 90.000đ — giá đã gồm công tới tận nơi trong ' + ten + ', không phụ thu phí đi lại. Máy cần thay thêm linh kiện thì báo giá trước khi làm.'],
    ['Bao lâu thì có kỹ thuật tới ' + ten + '?',
     'Trong giờ hành chính thường 20–30 phút kể từ lúc gọi, vì luôn có kỹ thuật trực sẵn ở khu vực ' + ten + ' và ' + lc + '. Giờ cao điểm hoặc trời mưa có thể lâu hơn khoảng 15 phút.'],
    ['Nạp mực xong bản in có đậm đẹp như mực hãng không?',
     'Mực dùng là loại nhập từ Nhật và Mỹ, in ra đậm nét và đều màu. Trước khi bàn giao đều in thử tại chỗ cho khách xem, bản in chưa ưng thì làm lại ngay, không tính thêm tiền.'],
    ['Có làm ngoài giờ và cuối tuần ở ' + ten + ' không?',
     'Có. Nhận cả thứ 7, chủ nhật, ngày lễ và buổi tối. Cần gấp ngoài giờ thì gọi trước để kỹ thuật sắp lịch, không tính phụ phí ngoài giờ.'],
    ['Công ty ở ' + ten + ' có xuất hoá đơn và làm công nợ được không?',
     'Được. Xuất hoá đơn VAT đầy đủ theo yêu cầu, doanh nghiệp dùng thường xuyên có thể ký phiếu từng lần rồi thanh toán gộp cuối tháng.'],
    ['Bảo hành sau khi nạp mực thế nào?',
     'Bảo hành đến khi hết hộp mực. Trong thời gian đó bản in bị mờ, lem hay sọc thì gọi lại, kỹ thuật quay lại xử lý miễn phí.'],
  ];
  /* Mỗi trang lấy 3 câu trong bộ 6, xoay theo tên quận để không trang nào giống hệt trang nào.
     Dùng mã băm từ cả tên chứ không chỉ chữ số — nếu không thì Gò Vấp, Bình Tân, Tân Bình…
     (những quận không có số) sẽ rơi vào cùng một tổ hợp. */
  let h = 0;
  for (let i = 0; i < quan.length; i++) h = (h * 31 + quan.charCodeAt(i)) >>> 0;
  const chon = [], dung = new Set();
  for (let k = 0; chon.length < 3 && k < bo.length * 2; k++) {
    const idx = (h + k * 2 + Math.floor(k / 3)) % bo.length;
    if (dung.has(idx)) continue;
    dung.add(idx);
    chon.push(bo[idx]);
  }
  // câu giá luôn có mặt vì đó là thứ khách hỏi nhiều nhất
  if (!chon.includes(bo[0])) chon[2] = bo[0];

  /* Thêm một câu gắn với đúng địa bàn quận đó. Câu này có mặt ở mọi trang quận nhưng
     nội dung khác nhau hoàn toàn vì tên đường và địa điểm mỗi quận một khác, nên không
     tạo ra các đoạn trùng lặp giữa các trang. */
  const d = DIA_BAN[quan];
  if (d) {
    const duong = d.duong.slice(0, 4).join(', ');
    const noi = d.diaDiem.slice(0, 3).join(', ');
    chon.push([
      'Khu vực nào trong ' + ten + ' được nhận nạp mực tận nơi?',
      'Toàn bộ ' + ten + ', gồm các tuyến ' + duong + ' và vùng quanh ' + noi +
      '. Nhà trong hẻm hay văn phòng trên tầng cao đều nhận, không tính thêm phí đi lại.',
    ]);
  }
  return chon;
}

function hoiDapQuan(quan) {
  const chon = cauHoiQuan(quan);
  return `
      <section class="hoi-dap">
        <h2>Câu hỏi thường gặp khi nạp mực máy in ${esc(TEN_QUAN[quan])}</h2>
        ${chon.map(c => `<h3>${esc(c[0])}</h3>\n        <p>${esc(c[1])}</p>`).join('\n        ')}
      </section>`;
}

function ctaBlock() {
  return `\n      <aside class="cta-box">
        <p><strong>Cần nạp mực / sửa máy in gấp?</strong> Kỹ thuật có mặt trong 20–30 phút tại TP.HCM.</p>
        <p><a class="btn btn-primary" href="tel:${cfg.hotlineTel}">📞 Gọi ${cfg.hotlineDisplay}</a>
           <a class="btn btn-outline" href="https://zalo.me/${cfg.zaloTel}" target="_blank" rel="noopener">💬 Chat Zalo</a></p>
      </aside>`;
}

/* ---------------- build ---------------- */
function build() {
  const allPages = loadPages();
  indexPages(allPages);
  const pages = allPages.filter(p => !MERGE_INTO[p.path]); // trang gộp -> chỉ còn là chuyển hướng
  const menu = buildMenu(pages);
  let n = 0;

  for (const page of pages) {
    const depth = page.path.split('/').length - 1;   // file .html nằm ngay trong thư mục cha
    const prefix = '../'.repeat(depth);
    let body;
    if (NEW_BY_PATH.has(page.path)) {
      body = renderNewPage(NEW_BY_PATH.get(page.path), prefix, cfg, new Map(pages.map(x => [x.path, x.title])));
      if (CTA_RESET.has(page.path)) body += khoiCtaReset(page.path);
      if (CTA_CANON.has(page.path)) body += khoiCtaCanon();
    } else if (DVQ_BY_PATH.has(page.path)) {
      /* Trang sửa máy tính / sửa máy in theo quận: nội dung viết lại, blocks sinh kèm để
         dữ liệu có cấu trúc đọc được hỏi–đáp (FAQPage) và trích mô tả cho danh sách con */
      const r = renderDichVuQuan(DVQ_BY_PATH.get(page.path), prefix, cfg, PAGE_SET);
      body = r.html;
      page.blocks = r.blocks;
      if (CUA_HANG_MAP.has(page.path)) body += khoiCuaHangMap();
    } else if (page.path === PRICE_PATH) {
      body = renderPricePage(page, allPages, prefix);
      body += danCluster(page.path, prefix, PAGE_SET);
    } else {
      body = '<h1>' + esc(page.title) + '</h1>\n      ' + renderBlocks(page.blocks, prefix, prefix, page.path);
      if (PRICE_EMBED.has(page.path)) { body += priceTableCompact(prefix); page.coBangGia = true; }
      /* Mảng in nhiệt/hoá đơn: giữ nguyên nội dung (đang có thứ hạng thật), chỉ dẫn nhẹ sang mucinht */
      if (CROSS_LINK[page.path]) body += crossLinkBlock(CROSS_LINK[page.path]);
      /* Trang trùng chủ đề: trỏ về bài hướng dẫn đang xếp hạng tốt hơn */
      if (BOOST_LINK[page.path]) body += boostLinkBlock(BOOST_LINK[page.path], prefix);
      /* Hai trang trùng lặp nặng nhất: nối thêm phần nội dung riêng đã viết sẵn */
      if (THEM[page.path]) { body += noiDungThem(page.path); themVaoBlocks(page); }
      if (CTA_RESET.has(page.path)) body += khoiCtaReset(page.path);
      if (CTA_CANON.has(page.path)) body += khoiCtaCanon();
      /* Nhóm trang nạp mực TP.HCM đang giẫm chân nhau: mỗi trang một câu dẫn riêng trỏ tới
         trang liên quan nhất, để Google thấy quan hệ mà không sinh đoạn trùng nhau */
      body += danCluster(page.path, prefix, PAGE_SET);
      body += danSuaIn(page.path, prefix, PAGE_SET);
      /* Hai trang Quận 10 gắn với hồ sơ Google Map của cửa hàng: nêu đúng tên hồ sơ + link Maps/đánh giá */
      if (CUA_HANG_MAP.has(page.path)) body += khoiCuaHangMap();
      /* Trang dịch vụ theo quận: thêm hỏi–đáp riêng và khu vực giáp ranh (chỉ thêm, không sửa bài gốc) */
      const quan = quanCuaTrang(page.path);
      if (quan) {
        // đưa hỏi–đáp vào blocks để bộ sinh dữ liệu có cấu trúc nhận ra FAQPage
        for (const c of cauHoiQuan(quan)) {
          page.blocks.push({ t: 'h3', text: c[0] });
          page.blocks.push({ t: 'p', text: c[1] });
        }
        body += diaBanQuan(quan);
        /* 3 quận mạnh nhất: khối tăng cường theo công thức đối thủ top (so sánh, quy trình
           có hình, dấu hiệu cần nạp) — mỗi quận một góc riêng để không trùng nhau */
        if (QUAN_MANH[quan]) {
          body += renderQuanManh(QUAN_MANH[quan], prefix, esc, encPath);
          for (const b of quanManhBlocks(QUAN_MANH[quan])) page.blocks.push(b);
        }
        /* Bảng giá ngay trên trang quận: "giá bao nhiêu" là câu hỏi kèm theo nhiều nhất
           trong các tìm kiếm theo quận, trước đây khách phải nhảy sang trang khác mới thấy. */
        body += priceTableCompact(prefix);
        page.coBangGia = true;   // để phần dữ liệu có cấu trúc chỉ khai giá ở trang thật sự có bảng giá
        /* ĐÃ BỎ 17/09/2026: câu dẫn "sửa máy in / sửa máy tính cùng quận" trên mọi trang nạp mực quận.
           tinhocht và tinhocnamphong.net lộ rõ là một doanh nghiệp (chung số, MST, địa chỉ) mà namphong
           đứng top 2–7 cho "sửa máy in quận X". Chủ shop chọn hướng "chung một công ty": tinhocht không
           đẩy trang dịch vụ theo quận nữa. Xem SESSION-NOTES mục "Hướng 2". */
        body += hoiDapQuan(quan, prefix);
        body += khuVucLanCan(quan, prefix, PAGE_SET);
      }
    }

    const pageTitle = TITLE_OVERRIDE[page.path] ? TITLE_OVERRIDE[page.path].title : page.title;
    const pageDesc = TITLE_OVERRIDE[page.path] ? TITLE_OVERRIDE[page.path].desc : metaDescOf(page);

    /* Ảnh Open Graph: dùng ảnh mặc định 1200×630 (JPEG, có logo + hotline) cho MỌI trang.
       Cố ý không lấy ảnh đầu của trang: gần hết là .webp tên băm, không rõ kích thước thật
       (Zalo có trường hợp không đọc webp), và nhiều trang cũ ảnh đầu là banner clip-art 2020 —
       lấy làm ảnh chia sẻ thì xấu hơn là không có. Khi nào có ảnh 1200×630 riêng cho từng cụm
       thì thay ở đây. */
    const ogImage = SITE_URL + '/assets/img/og-default.jpg';

    const html = chuanHoaAnh(`<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<title>${esc(pageTitle)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="${esc(pageDesc)}">
<link rel="canonical" href="${SITE_URL}/${encPath(page.path)}">${NOINDEX ? '\n<meta name="robots" content="noindex"><!-- demo github.io — bỏ dòng này khi gắn domain thật (NOINDEX=0) -->' : ''}
${ogTags({ title: pageTitle, desc: pageDesc, url: SITE_URL + '/' + encPath(page.path), image: ogImage, prefix })}
<link rel="stylesheet" href="${prefix}assets/css/style.css">
<script type="application/ld+json">${buildSchema({
  SITE_URL, page, crumbs: crumbList(page, pages), title: pageTitle,
  description: pageDesc,
  imageUrl: (page.blocks || []).filter(b => b.t === 'img' && b.local)[0]
    ? SITE_URL + '/' + (page.blocks.filter(b => b.t === 'img' && b.local)[0].local) : '',
  datePublished: NGAY_DANG[page.path] || '',
  dateModified: LASTMOD_CU.get(SITE_URL + '/' + encPath(page.path)) || '',
})}</script>
${adsTag()}
</head>
<body>
${renderMenu(menu, prefix, page.path)}

<main>
  <div class="container">
    ${breadcrumb(page, pages, prefix)}
  </div>
  <section class="section">
    <div class="container page-content">
      ${body}${ctaBlock()}${childrenSection(page, pages, prefix)}${relatedSection(page, pages, prefix)}
    </div>
  </section>
</main>

${renderFooter(menu, prefix)}
<script src="${prefix}assets/js/nav.js"></script>
</body>
</html>
`, page.title);
    const outFile = path.join(ROOT, page.path.split('/').join(path.sep) + '.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    /* Ghi nhớ trang nào NỘI DUNG thật sự đổi so với lần dựng trước, để sitemap chỉ cập nhật
       lastmod đúng những trang đó. Khai cả 167 trang cùng đổi trong một ngày là tín hiệu sai
       gửi cho Google — lần sau nó không còn tin lastmod của site này nữa. */
    const cu = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : null;
    /* Chỉ so phần <main>: menu/chân trang đổi (thêm 1 trang vào menu) là mọi trang đều khác,
       nếu tính cả phần đó thì lastmod của 174 trang cùng nhảy về hôm nay — đúng cái tín hiệu sai
       nói ở trên. */
    /* So cả <main> LẪN tiêu đề + mô tả. Trước 01/10/2026 chỉ so <main>, nên một đợt chỉ sửa
       title/description trong data/seo-meta.json sẽ KHÔNG làm lastmod nhảy — tức là Google không
       nhận được tín hiệu nào để quay lại đọc. Đó đúng là thứ mình cần nó đọc lại nhất.
       Vẫn KHÔNG tính menu/chân trang: thêm 1 trang vào menu là cả 179 trang cùng "đổi", khai
       lastmod mới cho tất cả là tín hiệu sai, lần sau Google không còn tin lastmod của site này. */
    const ruot = h => {
      if (!h) return h;
      const than = (h.match(/<main[\s\S]*?<\/main>/) || [h])[0];
      const tieuDe = (h.match(/<title>[\s\S]*?<\/title>/) || [''])[0];
      const moTa = (h.match(/<meta name="description"[^>]*>/) || [''])[0];
      /* Thẻ <img> chỉ so theo src: đợt 14/11/2026 gắn alt/width/height cho 490 ảnh trên 148 trang —
         nội dung chữ không đổi, không nên khai lastmod mới hàng loạt chỉ vì thuộc tính ảnh. */
      const anhGon = s => s.replace(/<img\b[^>]*?\ssrc="([^"]*)"[^>]*>/g, '<img src="$1">');
      return anhGon(tieuDe + moTa + than).replace(/\r/g, '');  // bỏ \r: git autocrlf ghi CRLF lúc checkout
    };
    if (ruot(cu) !== ruot(html)) DOI_NOI_DUNG.add(page.path);
    fs.writeFileSync(outFile, html, 'utf8');
    n++;
  }

  // Header/footer dùng chung (partials/) — giữ để tham chiếu
  fs.writeFileSync(path.join(ROOT, 'partials', 'header.html'), renderMenu(menu, '', ''), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'partials', 'footer.html'), renderFooter(menu, ''), 'utf8');

  // Trang chủ: render src/index.html (hero riêng) + chèn thẳng header/footer 2 cấp, đổi include.js -> nav.js
  const srcIndex = path.join(ROOT, 'src', 'index.html');
  if (fs.existsSync(srcIndex)) {
    let home = fs.readFileSync(srcIndex, 'utf8');
    home = home.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => (k in cfg ? cfg[k] : m));
    home = home.replace('<div id="site-header"></div>', renderMenu(menu, '', ''));
    home = home.replace('<div id="site-footer"></div>', renderFooter(menu, ''));
    home = home.replace('assets/js/include.js', 'assets/js/nav.js');
    // Hồ sơ doanh nghiệp (địa chỉ, toạ độ, giờ mở cửa, khu vực phục vụ, bảng giá) — đặt ở trang chủ
    const homeSchema = buildSchema({
      SITE_URL, page: { path: '', blocks: [], title: 'Trang chủ' }, crumbs: [],
      title: (home.match(/<title>([^<]*)/) || [, ''])[1],
      description: (home.match(/name="description" content="([^"]*)"/) || [, ''])[1],
      imageUrl: SITE_URL + '/assets/img/logo-ht.jpg',
    });
    home = home.replace('</head>', '<script type="application/ld+json">' + homeSchema + '</script>\n' + adsTag() + '\n</head>');
    if (!NOINDEX) home = home.replace(/\s*<meta name="robots" content="noindex">(<!--[^>]*-->)?/g, '');
    home = chuanHoaAnh(home, 'Tin Học HT — nạp mực, sửa máy in tận nơi TP.HCM');
    const homeFile = path.join(ROOT, 'index.html');
    if (!fs.existsSync(homeFile) || fs.readFileSync(homeFile, 'utf8') !== home) DOI_NOI_DUNG.add('__home__');
    fs.writeFileSync(homeFile, home, 'utf8');
    console.log('  ✓ index.html (trang chủ, menu 2 cấp inline)');
    console.log(`  ✓ ảnh: gắn alt cho ${THONG_KE_ANH.alt} ảnh, width/height cho ${THONG_KE_ANH.kichThuoc} ảnh`);
  }

  // 404 + stub /home -> /
  const src404 = path.join(ROOT, 'src', '404.html');
  if (fs.existsSync(src404)) {
    let p404 = fs.readFileSync(src404, 'utf8').replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, k) => (k in cfg ? cfg[k] : m));
    fs.writeFileSync(path.join(ROOT, '404.html'), p404, 'utf8');
  }
  /* Stub chuyển hướng: URL cũ/sai -> trang thật.
     Gồm /home (gộp trang chủ) + mọi URL gãy mà bộ khớp đã tìm được trang đúng,
     để ai lỡ truy cập URL cũ (hoặc Google còn giữ) vẫn về đúng nội dung, không gặp 404. */
  function writeStub(fromPath, toPath, kieuFile) {
    if (!fromPath || (PAGE_SET.has(fromPath) && !kieuFile)) return false;       // không đè trang thật
    const dir = kieuFile ? path.dirname(path.join(ROOT, fromPath.split('/').join(path.sep))) : path.join(ROOT, fromPath.split('/').join(path.sep));
    const cur = kieuFile ? path.join(ROOT, fromPath.split('/').join(path.sep) + '.html') : path.join(dir, 'index.html');
    // luôn ghi lại: stub từ lần build trước có thể trỏ sai sau khi bộ khớp được sửa
    // kieuFile = trang da chu dong gop (MERGE_INTO) -> duoc phep ghi de ban cu
    if (!kieuFile && fs.existsSync(cur) && !/http-equiv="refresh"/.test(fs.readFileSync(cur, 'utf8'))) return false;
    const depth = fromPath.split('/').length - (kieuFile ? 1 : 0);
    const target = '../'.repeat(depth) + (toPath ? encPath(toPath) : '');
    const canon = SITE_URL + '/' + (toPath ? encPath(toPath) : '');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(cur,
      '<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="UTF-8">\n<title>Đang chuyển hướng…</title>\n' +
      '<link rel="canonical" href="' + canon + '">\n<meta name="robots" content="noindex">\n' +
      '<meta http-equiv="refresh" content="0; url=' + target + '">\n' +
      '<script>location.replace("' + target + '");</script>\n</head>\n' +
      '<body><p>Trang này đã chuyển sang <a href="' + target + '">' + canon + '</a></p></body>\n</html>\n', 'utf8');
    return true;
  }
  let nStub = writeStub('home', '') ? 1 : 0;
  for (const [from, to] of Object.entries(MERGE_INTO)) {
    fs.rmSync(path.join(ROOT, from.split('/').join(path.sep)), { recursive: true, force: true });
    if (writeStub(from, to)) nStub++;
    // URL Google da lap chi muc la ban KHONG co dau / cuoi -> chuyen huong ca file .html
    if (writeStub(from, to, true)) nStub++;
  }
  for (const [from, to] of FIX_LOG.entries()) if (writeStub(from, to)) nStub++;
  console.log('  ✓ ' + nStub + ' trang chuyển hướng (URL cũ/sai -> trang đúng)');

  // sitemap: trang chủ + tất cả trang (kể cả khi noindex, để sẵn cho lúc gắn domain)
  // lastmod: giữ nguyên ngày cũ cho trang không đổi nội dung, chỉ trang đổi mới lấy ngày hôm nay.
  const today = new Date().toISOString().slice(0, 10);
  const sitemapFile = path.join(ROOT, 'sitemap.xml');
  const lastmodCu = new Map();
  if (fs.existsSync(sitemapFile)) {
    for (const m of fs.readFileSync(sitemapFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g))
      lastmodCu.set(m[1], m[2]);
  }
  const urlCuaTrang = new Map(pages.map(p => [SITE_URL + '/' + encPath(p.path), p.path]));
  const urls = [SITE_URL + '/'].concat([...urlCuaTrang.keys()].sort());
  const lastmodCua = u => {
    const p = urlCuaTrang.get(u);
    if (p === undefined) return DOI_NOI_DUNG.has('__home__') ? today : (lastmodCu.get(u) || today);
    if (DOI_NOI_DUNG.has(p)) return today;
    return lastmodCu.get(u) || today;
  };
  fs.writeFileSync(sitemapFile,
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(u => '  <url><loc>' + u + '</loc><lastmod>' + lastmodCua(u) + '</lastmod></url>').join('\n') +
    '\n</urlset>\n', 'utf8');

  // báo cáo link nội bộ đã khớp lại / không khớp được (link gãy sẵn trên site gốc)
  const rep = {
    khopLai: [...FIX_LOG.entries()].map(([from, to]) => ({ from, to })),
    khongKhop: [...unresolved].sort(),
  };
  fs.writeFileSync(path.join(EXPORT, 'link-fix-report.json'), JSON.stringify(rep, null, 1), 'utf8');
  console.log('Link nội bộ gãy sẵn trên site gốc: đã khớp lại ' + rep.khopLai.length +
    ' kiểu link, không khớp được ' + rep.khongKhop.length + ' (trỏ tạm về trang chủ) — xem export/link-fix-report.json');

  // robots.txt — mở cho mọi bot + chỉ đường tới sitemap
  fs.writeFileSync(path.join(ROOT, 'robots.txt'),
    'User-agent: *\nAllow: /\n\nSitemap: ' + SITE_URL + '/sitemap.xml\n', 'utf8');

  console.log('Đã dựng ' + n + ' trang (nguyên văn DOM) + sitemap ' + urls.length + ' URL + robots.txt.');
  console.log('Menu 2 cấp: ' + menu.map(m => m.label + '(' + m.children.length + ')').join(', '));
  console.log(NOINDEX ? 'noindex: BẬT (demo). Gắn domain thật: NOINDEX=0 node build-site.js' : 'noindex: TẮT — bản production.');
}

build();

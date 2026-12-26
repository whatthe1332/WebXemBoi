/* Phép tính lá số Tử Vi, chạy được cả trong trình duyệt (window.Tinh) lẫn trong node (require).
   Thuần: không đụng tới trang, không lưu, không gửi gì đi đâu.
   Quy tắc và bảng: ../nguon-cac-mon/tu-vi-lap.md, tu-vi-bang.json. Bảng được nhúng vào đây bằng nguon/nhung-bang.cjs, đừng sửa tay.
   Kiểm: node nguon/thu-tinh.cjs so từng chi tiết với bộ tính gốc ../nguon-cac-mon/tu-vi-tinh.cjs. */
(function (goc, lam) { const T = lam(); if (typeof module === 'object' && module.exports) module.exports = T; else goc.Tinh = T; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const BANG = /*BANG*/{"chi":["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"],"can":["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"],"macDinh":{"lich":"vn","gioTy":"sang-ngay-sau","thangNhuan":"giu-thang","tuHoaCanh":"am-dong","tuHoaNham":"ta-phu","tuHoaMau":"huu-bat","khoiViet":"tan-bien","hoaLinh":"viet","trangSinh":"am-duong","daiHan":"tu-menh","thienTru":"tuat","thienQuy":"nghich","luuHa":"pho-thong","thienGiai":"thuan","nguyetDuc":"ty","doSang":"viet"},"canDan":[2,4,6,8,0,2,4,6,8,0],"napAm":[["Hải Trung Kim","Kim"],["Lư Trung Hỏa","Hỏa"],["Đại Lâm Mộc","Mộc"],["Lộ Bàng Thổ","Thổ"],["Kiếm Phong Kim","Kim"],["Sơn Đầu Hỏa","Hỏa"],["Giản Hạ Thủy","Thủy"],["Thành Đầu Thổ","Thổ"],["Bạch Lạp Kim","Kim"],["Dương Liễu Mộc","Mộc"],["Tuyền Trung Thủy","Thủy"],["Ốc Thượng Thổ","Thổ"],["Tích Lịch Hỏa","Hỏa"],["Tùng Bách Mộc","Mộc"],["Trường Lưu Thủy","Thủy"],["Sa Trung Kim","Kim"],["Sơn Hạ Hỏa","Hỏa"],["Bình Địa Mộc","Mộc"],["Bích Thượng Thổ","Thổ"],["Kim Bạch Kim","Kim"],["Phú Đăng Hỏa","Hỏa"],["Thiên Hà Thủy","Thủy"],["Đại Trạch Thổ","Thổ"],["Thoa Xuyến Kim","Kim"],["Tang Đố Mộc","Mộc"],["Đại Khê Thủy","Thủy"],["Sa Trung Thổ","Thổ"],["Thiên Thượng Hỏa","Hỏa"],["Thạch Lựu Mộc","Mộc"],["Đại Hải Thủy","Thủy"]],"tenCuc":{"2":"Thủy nhị cục","3":"Mộc tam cục","4":"Kim tứ cục","5":"Thổ ngũ cục","6":"Hỏa lục cục"},"tuViTheoCuc":{"2":[1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,0,0,1,1,2,2,3,3,4],"3":[4,1,2,5,2,3,6,3,4,7,4,5,8,5,6,9,6,7,10,7,8,11,8,9,0,9,10,1,10,11],"4":[11,4,1,2,0,5,2,3,1,6,3,4,2,7,4,5,3,8,5,6,4,9,6,7,5,10,7,8,6,11],"5":[6,11,4,1,2,7,0,5,2,3,8,1,6,3,4,9,2,7,4,5,10,3,8,5,6,11,4,9,6,7],"6":[9,6,11,4,1,2,10,7,0,5,2,3,11,8,1,6,3,4,0,9,2,7,4,5,1,10,3,8,5,6]},"nhomTuVi":{"Tử Vi":0,"Thiên Cơ":-1,"Thái Dương":-3,"Vũ Khúc":-4,"Thiên Đồng":-5,"Liêm Trinh":-8},"nhomThienPhu":{"Thiên Phủ":0,"Thái Âm":1,"Tham Lang":2,"Cự Môn":3,"Thiên Tướng":4,"Thiên Lương":5,"Thất Sát":6,"Phá Quân":10},"phuTinh":[{"ten":"Văn Xương","theo":"gio","bang":[10,9,8,7,6,5,4,3,2,1,0,11]},{"ten":"Văn Khúc","theo":"gio","bang":[4,5,6,7,8,9,10,11,0,1,2,3]},{"ten":"Địa Kiếp","theo":"gio","bang":[11,0,1,2,3,4,5,6,7,8,9,10]},{"ten":"Địa Không","theo":"gio","bang":[11,10,9,8,7,6,5,4,3,2,1,0]},{"ten":"Thai Phụ","theo":"gio","bang":[6,7,8,9,10,11,0,1,2,3,4,5]},{"ten":"Phong Cáo","theo":"gio","bang":[2,3,4,5,6,7,8,9,10,11,0,1]},{"ten":"Tả Phụ","theo":"thang","bang":[4,5,6,7,8,9,10,11,0,1,2,3]},{"ten":"Hữu Bật","theo":"thang","bang":[10,9,8,7,6,5,4,3,2,1,0,11]},{"ten":"Thiên Hình","theo":"thang","bang":[9,10,11,0,1,2,3,4,5,6,7,8]},{"ten":"Thiên Riêu","theo":"thang","bang":[1,2,3,4,5,6,7,8,9,10,11,0]},{"ten":"Thiên Y","theo":"thang","bang":[1,2,3,4,5,6,7,8,9,10,11,0]},{"ten":"Thiên Giải","theo":"thang","bang":[8,9,10,11,0,1,2,3,4,5,6,7],"bienThe":{"nhay-hai":[8,10,0,2,4,6,8,10,0,2,4,6]}},{"ten":"Địa Giải","theo":"thang","bang":[7,8,9,10,11,0,1,2,3,4,5,6]},{"ten":"Lộc Tồn","theo":"canNam","bang":[2,3,5,6,5,6,8,9,11,0]},{"ten":"Kình Dương","theo":"canNam","bang":[3,4,6,7,6,7,9,10,0,1]},{"ten":"Đà La","theo":"canNam","bang":[1,2,4,5,4,5,7,8,10,11]},{"ten":"Thiên Khôi","theo":"canNam","bang":[1,0,11,11,1,0,6,6,3,3],"bienThe":{"toan-thu":[1,0,11,11,1,0,1,6,3,3],"thien-luong":[1,0,11,9,7,0,7,6,5,3]}},{"ten":"Thiên Việt","theo":"canNam","bang":[7,8,9,9,7,8,2,2,5,5],"bienThe":{"toan-thu":[7,8,9,9,7,8,7,2,5,5],"thien-luong":[7,8,9,11,1,8,1,2,3,5]}},{"ten":"Thiên Quan","theo":"canNam","bang":[7,4,5,2,3,9,11,9,10,6]},{"ten":"Thiên Phúc","theo":"canNam","bang":[9,8,0,11,3,2,6,5,6,5]},{"ten":"Lưu Hà","theo":"canNam","bang":[9,10,7,4,5,6,8,3,11,2],"bienThe":{"tan-bien":[9,10,7,8,5,6,3,4,11,2]}},{"ten":"Thiên Trù","theo":"canNam","bang":[5,6,0,5,6,8,2,6,9,10],"bienThe":{"hoi":[5,6,0,5,6,8,2,6,9,11]}},{"ten":"Quốc Ấn","theo":"canNam","bang":[10,11,1,2,1,2,4,5,7,8]},{"ten":"Đường Phù","theo":"canNam","bang":[7,8,10,11,10,11,1,2,4,5]},{"ten":"Văn Tinh","theo":"canNam","bang":[5,6,8,9,8,9,11,0,2,3]},{"ten":"Thiên Không","theo":"chiNam","bang":[1,2,3,4,5,6,7,8,9,10,11,0]},{"ten":"Thiên Mã","theo":"chiNam","bang":[2,11,8,5,2,11,8,5,2,11,8,5]},{"ten":"Hồng Loan","theo":"chiNam","bang":[3,2,1,0,11,10,9,8,7,6,5,4]},{"ten":"Thiên Hỷ","theo":"chiNam","bang":[9,8,7,6,5,4,3,2,1,0,11,10]},{"ten":"Đào Hoa","theo":"chiNam","bang":[9,6,3,0,9,6,3,0,9,6,3,0]},{"ten":"Hoa Cái","theo":"chiNam","bang":[4,1,10,7,4,1,10,7,4,1,10,7]},{"ten":"Kiếp Sát","theo":"chiNam","bang":[5,2,11,8,5,2,11,8,5,2,11,8]},{"ten":"Cô Thần","theo":"chiNam","bang":[2,2,5,5,5,8,8,8,11,11,11,2]},{"ten":"Quả Tú","theo":"chiNam","bang":[10,10,1,1,1,4,4,4,7,7,7,10]},{"ten":"Phá Toái","theo":"chiNam","bang":[5,1,9,5,1,9,5,1,9,5,1,9]},{"ten":"Thiên Khốc","theo":"chiNam","bang":[6,5,4,3,2,1,0,11,10,9,8,7]},{"ten":"Thiên Hư","theo":"chiNam","bang":[6,7,8,9,10,11,0,1,2,3,4,5]},{"ten":"Long Trì","theo":"chiNam","bang":[4,5,6,7,8,9,10,11,0,1,2,3]},{"ten":"Phượng Các","theo":"chiNam","bang":[10,9,8,7,6,5,4,3,2,1,0,11]},{"ten":"Giải Thần","theo":"chiNam","bang":[10,9,8,7,6,5,4,3,2,1,0,11]},{"ten":"Thiên Đức","theo":"chiNam","bang":[9,10,11,0,1,2,3,4,5,6,7,8]},{"ten":"Nguyệt Đức","theo":"chiNam","bang":[5,6,7,8,9,10,11,0,1,2,3,4],"bienThe":{"toan-thu":[0,1,2,3,4,5,6,7,8,9,10,11]}},{"ten":"Tam Thai"},{"ten":"Bát Tọa"},{"ten":"Ân Quang"},{"ten":"Thiên Quý","bienThe":{}},{"ten":"Thiên Tài"},{"ten":"Thiên Thọ"},{"ten":"Thiên Thương"},{"ten":"Thiên Sứ"},{"ten":"Thiên La"},{"ten":"Địa Võng"},{"ten":"Đẩu Quân"}],"hoaLinh":{"Dần Ngọ Tuất":{"hoa":1,"linh":3},"Thân Tý Thìn":{"hoa":2,"linh":10},"Tỵ Dậu Sửu":{"hoa":3,"linh":10},"Hợi Mão Mùi":{"hoa":9,"linh":10}},"vongThaiTue":["Thái Tuế","Thiếu Dương","Tang Môn","Thiếu Âm","Quan Phù","Tử Phù","Tuế Phá","Long Đức","Bạch Hổ","Phúc Đức","Điếu Khách","Trực Phù"],"vongBacSi":["Bác Sĩ","Lực Sĩ","Thanh Long","Tiểu Hao","Tướng Quân","Tấu Thư","Phi Liêm","Hỷ Thần","Bệnh Phù","Đại Hao","Phục Binh","Quan Phủ"],"vongTrangSinh":{"thuTu":["Tràng Sinh","Mộc Dục","Quan Đới","Lâm Quan","Đế Vượng","Suy","Bệnh","Tử","Mộ","Tuyệt","Thai","Dưỡng"],"khoi":{"2":8,"3":11,"4":5,"5":8,"6":2}},"tenHoa":["Hóa Lộc","Hóa Quyền","Hóa Khoa","Hóa Kỵ"],"tuHoa":{"Giáp":["Liêm Trinh","Phá Quân","Vũ Khúc","Thái Dương"],"Ất":["Thiên Cơ","Thiên Lương","Tử Vi","Thái Âm"],"Bính":["Thiên Đồng","Thiên Cơ","Văn Xương","Liêm Trinh"],"Đinh":["Thái Âm","Thiên Đồng","Thiên Cơ","Cự Môn"],"Mậu":["Tham Lang","Thái Âm","Hữu Bật","Thiên Cơ"],"Kỷ":["Vũ Khúc","Tham Lang","Thiên Lương","Văn Khúc"],"Canh":["Thái Dương","Vũ Khúc","Thái Âm","Thiên Đồng"],"Tân":["Cự Môn","Thái Dương","Văn Khúc","Văn Xương"],"Nhâm":["Thiên Lương","Tử Vi","Tả Phụ","Vũ Khúc"],"Quý":["Phá Quân","Cự Môn","Thái Âm","Tham Lang"]},"tuHoaKhac":{"Canh":{"am-dong":["Thái Dương","Vũ Khúc","Thái Âm","Thiên Đồng"],"dong-am":["Thái Dương","Vũ Khúc","Thiên Đồng","Thái Âm"],"phu-dong":["Thái Dương","Vũ Khúc","Thiên Phủ","Thiên Đồng"],"dong-tuong":["Thái Dương","Vũ Khúc","Thiên Đồng","Thiên Tướng"]},"Nhâm":{"ta-phu":["Thiên Lương","Tử Vi","Tả Phụ","Vũ Khúc"],"thien-phu":["Thiên Lương","Tử Vi","Thiên Phủ","Vũ Khúc"]},"Mậu":{"huu-bat":["Tham Lang","Thái Âm","Hữu Bật","Thiên Cơ"],"thai-duong":["Tham Lang","Thái Âm","Thái Dương","Thiên Cơ"]}},"triet":{"Giáp Kỷ":[8,9],"Ất Canh":[6,7],"Bính Tân":[4,5],"Đinh Nhâm":[2,3],"Mậu Quý":[0,1]},"tieuHan":[10,7,4,1,10,7,4,1,10,7,4,1],"menhChu":["Tham Lang","Cự Môn","Lộc Tồn","Văn Khúc","Liêm Trinh","Vũ Khúc","Phá Quân","Vũ Khúc","Liêm Trinh","Văn Khúc","Lộc Tồn","Cự Môn"],"thanChu":["Linh Tinh","Thiên Tướng","Thiên Lương","Thiên Đồng","Văn Xương","Thiên Cơ","Hỏa Tinh","Thiên Tướng","Thiên Lương","Thiên Đồng","Văn Xương","Thiên Cơ"],"tenCung":["Mệnh","Huynh Đệ","Phu Thê","Tử Tức","Tài Bạch","Tật Ách","Thiên Di","Nô Bộc","Quan Lộc","Điền Trạch","Phúc Đức","Phụ Mẫu"],"doSang":{"viet":{"Tử Vi":["B","Đ","M","B","V","M","M","Đ","M","B","V","B"],"Thiên Cơ":["Đ","Đ","H","M","M","V","Đ","Đ","V","M","M","H"],"Thái Dương":["H","Đ","V","V","V","M","M","Đ","H","H","H","H"],"Vũ Khúc":["V","M","V","Đ","M","H","V","M","V","Đ","M","H"],"Thiên Đồng":["V","H","M","Đ","H","Đ","H","H","M","H","H","Đ"],"Liêm Trinh":["V","Đ","V","H","M","H","V","Đ","V","H","M","H"],"Thiên Phủ":["M","B","M","B","V","Đ","M","Đ","M","B","V","Đ"],"Thái Âm":["V","Đ","H","H","H","H","H","Đ","V","M","M","M"],"Tham Lang":["H","M","Đ","H","V","H","H","M","Đ","H","V","H"],"Cự Môn":["V","H","V","M","H","H","V","H","Đ","M","H","Đ"],"Thiên Tướng":["V","Đ","M","H","V","Đ","V","Đ","M","H","V","Đ"],"Thiên Lương":["V","Đ","V","V","M","H","M","Đ","V","H","M","H"],"Thất Sát":["M","Đ","M","H","H","V","M","Đ","M","H","H","V"],"Phá Quân":["M","V","H","H","Đ","H","M","V","H","H","Đ","H"],"Kình Dương":["H","Đ","H","H","Đ","H","H","Đ","H","H","Đ","H"],"Đà La":["H","Đ","H","H","Đ","H","H","Đ","H","H","Đ","H"],"Hỏa Tinh":["H","H","Đ","Đ","Đ","Đ","Đ","H","H","H","H","H"],"Linh Tinh":["H","H","Đ","Đ","Đ","Đ","Đ","H","H","H","H","H"],"Địa Không":["H","H","Đ","H","H","Đ","H","H","Đ","H","H","Đ"],"Địa Kiếp":["H","H","Đ","H","H","Đ","H","H","Đ","H","H","Đ"],"Văn Xương":["H","Đ","H","Đ","H","Đ","H","Đ","H","H","Đ","Đ"],"Văn Khúc":["H","Đ","H","Đ","H","Đ","H","Đ","H","H","Đ","Đ"]},"toanThu":{"Tử Vi":["B","M","V","V","Đ","V","M","M","V","V","Đ","V"],"Thiên Cơ":["M","H","Đ","V","L","B","M","H","Đ","V","L","B"],"Thái Dương":["H","K","V","M","V","V","V","Đ","Đ","B","K","H"],"Vũ Khúc":["V","M","Đ","L","M","B","V","M","Đ","L","M","B"],"Thiên Đồng":["V","K","L","B","B","M","H","K","V","B","B","M"],"Liêm Trinh":["B","L","M","B","L","H","B","L","M","B","L","H"],"Thiên Phủ":["M","M","M","Đ","M","Đ","V","M","Đ","V","M","Đ"],"Thái Âm":["M","M","V","H","H","H","K","K","L","V","V","M"],"Tham Lang":["V","M","B","L","M","H","V","M","B","L","M","H"],"Cự Môn":["V","K","M","M","H","V","V","K","M","M","H","V"],"Thiên Tướng":["M","M","M","H","Đ","Đ","M","Đ","M","H","Đ","Đ"],"Thiên Lương":["M","V","M","M","M","H","M","V","H","Đ","M","H"],"Thất Sát":["V","M","M","V","M","B","V","M","M","V","M","B"],"Phá Quân":["M","V","Đ","H","V","B","M","V","Đ","H","V","B"],"Văn Xương":["Đ","M","H","L","Đ","M","H","L","Đ","M","H","L"],"Văn Khúc":["Đ","M","B","V","Đ","M","H","V","Đ","M","H","V"],"Hỏa Tinh":["H","Đ","M","L","H","Đ","M","L","H","Đ","M","L"],"Linh Tinh":["H","Đ","M","L","H","Đ","M","L","H","Đ","M","L"],"Kình Dương":["H","M","-","H","M","-","H","M","-","H","M","-"],"Đà La":["-","M","H","-","M","H","-","M","H","-","M","H"]},"iztro":{"Tử Vi":["B","M","V","V","Đ","V","M","M","V","V","Đ","V"],"Thiên Cơ":["M","H","Đ","V","L","B","M","H","Đ","V","L","B"],"Thái Dương":["H","K","V","M","V","V","V","Đ","Đ","B","K","H"],"Vũ Khúc":["V","M","Đ","L","M","B","V","M","Đ","L","M","B"],"Thiên Đồng":["V","K","L","B","B","M","H","K","V","B","B","M"],"Liêm Trinh":["B","L","M","B","L","H","B","L","M","B","L","H"],"Thiên Phủ":["M","M","M","Đ","M","Đ","V","M","Đ","V","M","Đ"],"Thái Âm":["M","M","V","H","H","H","K","K","L","V","V","M"],"Tham Lang":["V","M","B","L","M","H","V","M","B","L","M","H"],"Cự Môn":["V","K","M","M","H","V","V","K","M","M","H","V"],"Thiên Tướng":["M","M","M","H","Đ","Đ","M","Đ","M","H","Đ","Đ"],"Thiên Lương":["M","V","M","M","M","H","M","V","H","Đ","M","H"],"Thất Sát":["V","M","M","V","M","B","V","M","M","V","M","B"],"Phá Quân":["M","V","Đ","H","V","B","M","V","Đ","H","V","B"],"Văn Xương":["Đ","M","H","L","Đ","M","H","L","Đ","M","H","L"],"Văn Khúc":["Đ","M","B","V","Đ","M","H","V","Đ","M","H","V"],"Hỏa Tinh":["H","Đ","M","L","H","Đ","M","L","H","Đ","M","L"],"Linh Tinh":["H","Đ","M","L","H","Đ","M","L","H","Đ","M","L"]}}}/*HET BANG*/;
  const CHI = BANG.chi, CAN = BANG.can;
  const du = (x, n) => ((x % n) + n) % n, m12 = x => du(x, 12), m10 = x => du(x, 10);

  /* ═════════ 1. LỊCH ÂM VIỆT NAM (công thức Jean Meeus, "Astronomical Algorithms") ═════════
     Tháng có Đông chí là tháng 11; tháng đầu tiên không có trung khí là tháng nhuận.
     Múi giờ tính lịch đổi theo thời: xem lechLich. */
  const RAD = Math.PI / 180;
  function jdn(y, m, d) { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; }
  function tuJdn(j) { const a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153); return { y: 100 * b + d - 4800 + Math.floor(m / 10), m: m + 3 - 12 * Math.floor(m / 10), d: e - Math.floor((153 * m + 2) / 5) + 1 }; }
  function deltaT(y) {
    let t;
    if (y < 1900) { t = y - 1860; return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174; }
    if (y < 1920) { t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
    if (y < 1941) { t = y - 1920; return 21.20 + 0.84493 * t - 0.076100 * t ** 2 + 0.0020936 * t ** 3; }
    if (y < 1961) { t = y - 1950; return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547; }
    if (y < 1986) { t = y - 1975; return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718; }
    if (y < 2005) { t = y - 2000; return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
    if (y < 2026) return 64.7 + (69.2 - 64.7) * (y - 2005) / 21;
    return 69.2 + 0.35 * (y - 2026);
  }
  const namCua = jd => 2000 + (jd - 2451545) / 365.2425, TT = jd => jd + deltaT(namCua(jd)) / 86400, UT = jd => jd - deltaT(namCua(jd)) / 86400;
  // Mặt trời: VSOP87 rút gọn
  const VSOP = [
    '175347046 0 0;3341656 4.6692568 6283.0758500;34894 4.62610 12566.15170;3497 2.7441 5753.3849;3418 2.8289 3.5231;3136 3.6277 77713.7715;2676 4.4181 7860.4194;2343 6.1352 3930.2097;1324 0.7425 11506.7698;1273 2.0371 529.6910;1199 1.1096 1577.3435;990 5.233 5884.927;902 2.045 26.298;857 3.508 398.149;780 1.179 5223.694;753 2.533 5507.553;505 4.583 18849.228;492 4.205 775.523;357 2.920 0.067;317 5.849 11790.629;284 1.899 796.298;271 0.315 10977.079;243 0.345 5486.778;206 4.806 2544.314;205 1.869 5573.143;202 2.458 6069.777;156 0.833 213.299;132 3.411 2942.463;126 1.083 20.775;115 0.645 0.980;103 0.636 4694.003;102 0.976 15720.839;102 4.267 7.114;99 6.21 2146.17;98 0.68 155.42;86 5.98 161000.69;85 1.30 6275.96;85 3.67 71430.70;80 1.81 17260.15;79 3.04 12036.46;75 1.76 5088.63;74 3.50 3154.69;74 4.68 801.82;70 0.83 9437.76;62 3.98 8827.39;61 1.82 7084.90;57 2.78 6286.60;56 4.39 14143.50;56 3.47 6279.55;52 0.19 12139.55;52 1.33 1748.02;51 0.28 5856.48;49 0.49 1194.45;41 5.37 8429.24;41 2.40 19651.05;39 6.17 10447.39;37 6.04 10213.29;37 2.57 1059.38;36 1.71 2352.87;36 1.78 6812.77;33 0.59 17789.85;30 0.44 83996.85;30 2.74 1349.87;25 3.16 4690.48',
    '628331966747 0 0;206059 2.678235 6283.075850;4303 2.6351 12566.1517;425 1.590 3.523;119 5.796 26.298;109 2.966 1577.344;93 2.59 18849.23;72 1.14 529.69;68 1.87 398.15;67 4.41 5507.55;59 2.89 5223.69;56 2.17 155.42;45 0.40 796.30;36 0.47 775.52;29 2.65 7.11;21 5.34 0.98;19 1.85 5486.78;19 4.97 213.30;17 2.99 6275.96;16 0.03 2544.31;16 1.43 2146.17;15 1.21 10977.08;12 2.83 1748.02;12 3.26 5088.63;12 5.27 1194.45;12 2.08 4694.00;11 0.77 553.57;10 1.30 6286.60;10 4.24 1349.87',
    '52919 0 0;8720 1.0721 6283.0758;309 0.867 12566.152;27 0.05 3.52;16 5.19 26.30;16 3.68 155.42;10 0.76 18849.23;9 2.06 77713.77;7 0.83 775.52;5 4.66 1577.34',
    '289 5.844 6283.076;35 0 0;17 5.49 12566.15', '114 3.142 0;8 4.13 6283.08', '1 3.14 0'
  ].map(s => s.split(';').map(r => r.split(' ').map(Number)));
  const R0 = [[100013989, 0, 0], [1670700, 3.0984635, 6283.07585], [13956, 3.05525, 12566.1517], [3084, 5.1985, 77713.7715]];
  function chuongDong(T) {
    const om = (125.04452 - 1934.136261 * T + 0.0020708 * T * T) * RAD, D = (297.85036 + 445267.111480 * T) * RAD, M = (357.52772 + 35999.050340 * T) * RAD, Mp = (134.96298 + 477198.867398 * T) * RAD, F = (93.27191 + 483202.017538 * T) * RAD, s = Math.sin;
    return (-17.1996 * s(om) - 1.3187 * s(2 * (F - D + om)) - 0.2274 * s(2 * (F + om)) + 0.2062 * s(2 * om) + 0.1426 * s(M) + 0.0712 * s(Mp) - 0.0517 * s(M + 2 * (F - D + om)) - 0.0386 * s(2 * F + om) - 0.0301 * s(Mp + 2 * (F + om)) + 0.0217 * s(-M + 2 * (F - D + om)) - 0.0158 * s(Mp - 2 * D) + 0.0129 * s(2 * (F - D) + om)) / 3600;
  }
  function kinhDoMatTroi(jdUt) {
    const t = (TT(jdUt) - 2451545) / 365250; let l = 0, r = 0;
    VSOP.forEach((b, i) => { let s = 0; for (const [a, p, c] of b) s += a * Math.cos(p + c * t); l += s * t ** i; });
    for (const [a, p, c] of R0) r += a * Math.cos(p + c * t);
    return du(l / 1e8 / RAD + 180 - 0.09033 / 3600 + chuongDong(t * 10) - 20.4898 / 3600 / (r / 1e8), 360);
  }
  function lucMatTroiToi(goc, jd) { for (let i = 0; i < 12; i++) { const h = du(goc - kinhDoMatTroi(jd) + 180, 360) - 180; jd += h * 365.2422 / 360; if (Math.abs(h) < 1e-8) break; } return jd; }
  // Lúc trăng mới (điểm Sóc), Meeus chương 49; k = 0 là 6/1/2000
  function soc(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T, E = 1 - 0.002516 * T - 0.0000074 * T2, s = Math.sin;
    const M = (2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3) * RAD, N = (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * RAD;
    const F = (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * RAD, O = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * RAD;
    let j = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.000000150 * T3 + 0.00000000073 * T4;
    j += -0.40720 * s(N) + 0.17241 * E * s(M) + 0.01608 * s(2 * N) + 0.01039 * s(2 * F) + 0.00739 * E * s(N - M) - 0.00514 * E * s(N + M)
      + 0.00208 * E * E * s(2 * M) - 0.00111 * s(N - 2 * F) - 0.00057 * s(N + 2 * F) + 0.00056 * E * s(2 * N + M) - 0.00042 * s(3 * N)
      + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * N - M) - 0.00017 * s(O) - 0.00007 * s(N + 2 * M)
      + 0.00004 * s(2 * N - 2 * F) + 0.00004 * s(3 * M) + 0.00003 * s(N + M - 2 * F) + 0.00003 * s(2 * N + 2 * F) - 0.00003 * s(N + M + 2 * F)
      + 0.00003 * s(N - M + 2 * F) - 0.00002 * s(N - M - 2 * F) - 0.00002 * s(3 * N + M) + 0.00002 * s(4 * N);
    for (const [g, h] of [[299.77 + 0.107408 * k - 0.009173 * T2, 325], [251.88 + 0.016321 * k, 165], [251.83 + 26.651886 * k, 164], [349.42 + 36.412478 * k, 126], [84.66 + 18.206239 * k, 110], [141.74 + 53.303771 * k, 62], [207.14 + 2.453732 * k, 60], [154.84 + 7.306860 * k, 56], [34.52 + 27.261239 * k, 47], [207.19 + 0.121824 * k, 42], [291.34 + 1.844379 * k, 40], [161.72 + 24.198154 * k, 37], [239.56 + 25.513099 * k, 35], [331.55 + 3.592518 * k, 23]]) j += h * 1e-6 * s(g * RAD);
    return UT(j);
  }
  const ngayDiaPhuong = (jd, lech) => Math.floor(jd + 0.5 + lech / 24);
  function thang11(Y, lech) { const dc = lucMatTroiToi(270, jdn(Y, 12, 21)), ngay = ngayDiaPhuong(dc, lech); let k = Math.round((dc - 2451550.09766) / 29.530588861) + 1; while (ngayDiaPhuong(soc(k), lech) > ngay) k--; return k; }
  const nhoTue = new Map(), nhoNam = new Map();
  function tue(Y, lech) {                                            // các tháng từ tháng 11 năm Y-1 tới trước tháng 11 năm Y
    const khoa = Y + '|' + lech; if (nhoTue.has(khoa)) return nhoTue.get(khoa);
    const k0 = thang11(Y - 1, lech), n = thang11(Y, lech) - k0, dau = [], tk = [], ds = []; let nhuan = -1, so = 11;
    for (let i = 0; i <= n; i++) dau.push(ngayDiaPhuong(soc(k0 + i), lech));
    for (let i = 0; i <= 12; i++) tk.push(ngayDiaPhuong(lucMatTroiToi(du(270 + 30 * i, 360), jdn(Y - 1, 12, 21) + 30.44 * i), lech));
    if (n === 13) for (let i = 1; i < 13; i++) if (!tk.some(d => d >= dau[i] && d < dau[i + 1])) { nhuan = i; break; }
    for (let i = 0; i < n; i++) { const la = i === nhuan; if (i > 0 && !la) so = so % 12 + 1; ds.push({ jdn: dau[i], dai: dau[i + 1] - dau[i], thang: so, nhuan: la, nam: so >= 11 && i < 3 ? Y - 1 : Y }); }
    nhoTue.set(khoa, ds); return ds;
  }
  const BAC_KINH_CU = 7 + 45 / 60 + 40 / 3600;                       // trước Tết 1929 lịch tính theo giờ Bắc Kinh cũ
  function lechLich(Y, mien) { if (Y <= 1928) return BAC_KINH_CU; if (Y <= 1967) return 8; if (Y <= 1975 && mien === 'nam') return 8; return 7; }
  function namAm(Y, mien, lech) {
    const z = lech === undefined ? lechLich(Y, mien) : lech, khoa = Y + '|' + z; if (nhoNam.has(khoa)) return nhoNam.get(khoa);
    const ds = tue(Y, z).filter(t => t.nam === Y).concat(tue(Y + 1, z).filter(t => t.nam === Y)).sort((p, q) => p.jdn - q.jdn); nhoNam.set(khoa, ds); return ds;
  }
  // lich: 'vn' (theo miền), 'tq' (lịch Trung Quốc, chỉ để so với lá số đã công bố), 'utc7'
  const lechTheo = (Y, lich, mien) => lich === 'utc7' ? 7 : lich === 'tq' ? (Y <= 1928 ? BAC_KINH_CU : 8) : lechLich(Y, mien);
  function duongSangAm(j, namDuong, lich = 'vn', mien = 'bac') {
    for (const Y of [namDuong + 1, namDuong, namDuong - 1]) { const ds = namAm(Y, mien, lechTheo(Y, lich, mien)); if (j < ds[0].jdn) continue; let t = ds[0]; for (const x of ds) if (x.jdn <= j) t = x; return { nam: Y, thang: t.thang, nhuan: t.nhuan, ngay: j - t.jdn + 1, soNgayThang: t.dai }; }
  }
  const chiGio = h => Math.floor(((h + 1) % 24) / 2);

  /* ═════════ 2. AN SAO ═════════ */
  const SAO = Object.fromEntries(BANG.phuTinh.map(s => [s.ten, s]));
  const nhomCo = (o, khoa) => { for (const k in o) if (k.split(' ').includes(khoa)) return o[k]; };
  const SO60 = (can, chi) => { for (let i = 0; i < 60; i++) if (i % 10 === can && i % 12 === chi) return i; };
  const SO_CUC = { 'Thủy': 2, 'Mộc': 3, 'Kim': 4, 'Thổ': 5, 'Hỏa': 6 };
  const LON = { ...BANG.nhomTuVi, ...BANG.nhomThienPhu }, SAO_LON = Object.keys(LON);
  const HIEN = ['Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'];   // 14 sao phụ có lời, trang chỉ hiện chừng này

  /** am: {nam, thang, nhuan, ngay}; gio: 0 = Tý … 11 = Hợi; gioi: 'nam' | 'nu'. Trả về đủ mọi chi tiết như bộ tính gốc. */
  function anTuAm(am, gio, gioi, phaiRieng = {}) {
    const phai = { ...BANG.macDinh, ...phaiRieng }, can = m10(am.nam + 6), chi = m12(am.nam + 8), duong = can % 2 === 0, thuan = duong === (gioi === 'nam'), chieu = thuan ? 1 : -1;
    let th = am.thang; if (am.nhuan && (phai.thangNhuan === 'thang-sau' || (phai.thangNhuan === 'chia-15' && am.ngay > 15))) th = th % 12 + 1;
    const ngay = am.ngay, menh = m12(2 + th - 1 - gio), than = m12(2 + th - 1 + gio);
    const canDan = BANG.canDan[can], canCung = x => m10(canDan + m12(x - 2));                      // can của ô: đếm từ Dần đủ vòng, không lùi
    const cuc = SO_CUC[BANG.napAm[SO60(canCung(menh), menh) >> 1][1]], vt = {};
    const tv = BANG.tuViTheoCuc[cuc][ngay - 1], tp = m12(4 - tv);
    for (const t in BANG.nhomTuVi) vt[t] = m12(tv + BANG.nhomTuVi[t]); for (const t in BANG.nhomThienPhu) vt[t] = m12(tp + BANG.nhomThienPhu[t]);
    const chiSo = { gio, thang: th - 1, canNam: can, chiNam: chi };
    for (const s of BANG.phuTinh) if (s.bang) vt[s.ten] = s.bang[chiSo[s.theo]];
    const bt = (ten, k) => { vt[ten] = SAO[ten].bienThe[k][chiSo[SAO[ten].theo]]; };
    if (phai.khoiViet !== 'tan-bien') { bt('Thiên Khôi', phai.khoiViet); bt('Thiên Việt', phai.khoiViet); }
    if (phai.luuHa === 'tan-bien') bt('Lưu Hà', 'tan-bien'); if (phai.thienTru === 'hoi') bt('Thiên Trù', 'hoi'); if (phai.thienGiai === 'nhay-hai') bt('Thiên Giải', 'nhay-hai'); if (phai.nguyetDuc === 'toan-thu') bt('Nguyệt Đức', 'toan-thu');
    Object.assign(vt, {
      'Tam Thai': m12(vt['Tả Phụ'] + ngay - 1), 'Bát Tọa': m12(vt['Hữu Bật'] - ngay + 1), 'Ân Quang': m12(vt['Văn Xương'] + ngay - 2), 'Thiên Quý': m12(vt['Văn Khúc'] + (phai.thienQuy === 'thuan' ? ngay - 2 : 2 - ngay)),
      'Thiên Tài': m12(menh + chi), 'Thiên Thọ': m12(than + chi), 'Thiên Thương': m12(menh - 7), 'Thiên Sứ': m12(menh - 5), 'Thiên La': 4, 'Địa Võng': 10, 'Đẩu Quân': m12(chi - (th - 1) + gio)
    });
    const kh = nhomCo(BANG.hoaLinh, CHI[chi]); let h = kh.hoa, l = kh.linh, dh = 1, dl = 1;
    if (phai.hoaLinh === 'viet') { dh = chieu; dl = -chieu; }
    if ((phai.hoaLinh === 'doi-cho-nu' && gioi === 'nu') || (phai.hoaLinh === 'doi-cho-am-nam-duong-nu' && !thuan)) [h, l] = [l, h];
    vt['Hỏa Tinh'] = m12(h + dh * gio); vt['Linh Tinh'] = m12(l + dl * gio);
    BANG.vongThaiTue.forEach((t, i) => vt[t] = m12(chi + i)); BANG.vongBacSi.forEach((t, i) => vt[t] = m12(vt['Lộc Tồn'] + chieu * i));
    const dt = phai.trangSinh === 'gioi-tinh' ? (gioi === 'nam' ? 1 : -1) : chieu; BANG.vongTrangSinh.thuTu.forEach((t, i) => vt[t] = m12(BANG.vongTrangSinh.khoi[cuc] + dt * i));
    let hoa = BANG.tuHoa[CAN[can]]; const bh = BANG.tuHoaKhac[CAN[can]]; if (bh) hoa = bh[{ 6: phai.tuHoaCanh, 8: phai.tuHoaNham, 4: phai.tuHoaMau }[can]];
    const tuHoa = BANG.tenHoa.map((t, i) => ({ hoa: t, sao: hoa[i], cung: vt[hoa[i]] })), hoaCua = t => { const x = tuHoa.find(y => y.sao === t); return x ? x.hoa : undefined; };
    const dauTuan = m12(chi - can), tuan = [m12(dauTuan + 10), m12(dauTuan + 11)], triet = nhomCo(BANG.triet, CAN[can]);
    const dauDH = phai.daiHan === 'cung-ke' ? menh + chieu : menh, khoiTH = BANG.tieuHan[chi], cTH = gioi === 'nam' ? 1 : -1, doSang = BANG.doSang[phai.doSang], cung = [];
    const mot = c => t => ({ ten: t, sang: doSang[t] ? doSang[t][c] : undefined, hoa: hoaCua(t) });
    for (let c = 0; c < 12; c++) {
      const buoc = m12(chieu * (c - dauDH));
      cung[c] = {
        chi: CHI[c], can: CAN[canCung(c)], ten: BANG.tenCung[m12(menh - c)], laThan: c === than, daiHan: [cuc + 10 * buoc, cuc + 10 * buoc + 9],
        tieuHanChi: CHI[m12(chi + cTH * (c - khoiTH))], tieuHanTuoiDau: 1 + m12(cTH * (c - khoiTH)), tuan: tuan.includes(c), triet: triet.includes(c),
        chinhTinh: SAO_LON.filter(t => vt[t] === c).map(mot(c)), phuTinh: Object.keys(vt).filter(t => vt[t] === c && !(t in LON)).map(mot(c))
      };
    }
    return {
      am, gio, gioi, thangAnSao: th, canChiNam: CAN[can] + ' ' + CHI[chi], canNam: CAN[can], amDuong: (duong ? 'Dương ' : 'Âm ') + (gioi === 'nam' ? 'Nam' : 'Nữ'), menh, than, cuc, tenCuc: BANG.tenCuc[cuc], napAmNam: BANG.napAm[SO60(can, chi) >> 1][0],
      menhChu: BANG.menhChu[menh], thanChu: BANG.thanChu[chi], tuHoa, tuan, triet, viTri: vt, cung, phai
    };
  }

  /* ═════════ 3. TỪ NGÀY DƯƠNG TỚI LÁ SỐ ═════════ */
  const hai = x => String(x).padStart(2, '0');
  /** v: { ngay, thang, nam (số, dương lịch), gio (0..23), phut?, gioi: 'nam'|'nu'|'' (chưa chọn), mien?: 'bac'|'nam', lich?, phai?, truPhut? }
      Chưa chọn nam nữ thì bỏ đại hạn, Hỏa Tinh, Linh Tinh: ba thứ ấy cần nam nữ mới tính được. */
  function lap(v) {
    const phai = { ...BANG.macDinh, ...(v.phai || {}) }; let j = jdn(v.nam, v.thang, v.ngay), h = v.gio, namTim = v.nam;
    if (v.truPhut) { const p = h * 60 + (v.phut || 0) - v.truPhut, t = tuJdn(j + Math.floor(p / 1440)); return Object.assign(lap({ ...v, truPhut: 0, ngay: t.d, thang: t.m, nam: t.y, gio: Math.floor(du(p, 1440) / 60), phut: du(p, 60) }), { vao: v }); }
    let gio = chiGio(h);
    if (h === 23) { if (phai.gioTy === 'sang-ngay-sau') j++; if (phai.gioTy === 'hoi-hom-truoc') gio = 11; }
    const am = duongSangAm(j, namTim, v.lich || phai.lich, v.mien || 'bac'), r = anTuAm(am, gio, v.gioi || 'nam', phai);
    const jg = h === 23 && phai.gioTy === '0h' ? j + 1 : j, cg = m10(m10(jg + 9) * 2 + gio);
    r.tuTru = { nam: r.canChiNam, thang: CAN[m10(am.nam * 12 + am.thang + 3)] + ' ' + CHI[m12(am.thang + 1)], ngay: CAN[m10(j + 9)] + ' ' + CHI[m12(j + 1)], gio: CAN[cg] + ' ' + CHI[gio] };
    r.vao = v; r.chuaChon = !v.gioi;
    if (r.chuaChon) { r.gioi = ''; r.amDuong = null; for (const t of ['Hỏa Tinh', 'Linh Tinh']) delete r.viTri[t]; for (const c of r.cung) { c.daiHan = null; c.phuTinh = c.phuTinh.filter(s => s.ten !== 'Hỏa Tinh' && s.ten !== 'Linh Tinh'); } }
    return r;
  }
  const phuHien = o => o.phuTinh.filter(s => HIEN.includes(s.ten)).sort((a, b) => HIEN.indexOf(a.ten) - HIEN.indexOf(b.ten));

  /** Những lá khác nên cho xem kèm, vì chỗ ấy các thầy chưa thống nhất. Trả [{ ma, vao }]; ma là khoá trong NoiDung.HAI_LA. */
  function laKhac(v, r = lap(v)) {
    const ds = [], phai = v.phai || {};
    if (v.gio === 23) ds.push({ ma: 'gioTy', vao: { ...v, phai: { ...phai, gioTy: '0h' } } });
    if (r.am.nhuan && r.am.ngay >= 16) ds.push({ ma: 'thangNhuan', vao: { ...v, phai: { ...phai, thangNhuan: 'thang-sau' } } });
    if (v.mienNam && trongKhoang(v, DONG_HO)) ds.push({ ma: 'mienNam', vao: { ...v, truPhut: 60 } });
    return ds;
  }
  const DONG_HO = [[1960, 1, 1], [1975, 6, 12]], HAI_LICH = [[1968, 1, 29], [1976, 1, 30]];
  const trongKhoang = (v, [a, b]) => { const j = jdn(v.nam, v.thang, v.ngay); return j >= jdn(...a) && j <= jdn(...b); };
  /** 'lich': bắt buộc hỏi miền vì hai miền dùng hai bản lịch; 'dongHo': chỉ hỏi nhỏ; null: không hỏi. */
  const hoiMien = v => trongKhoang(v, HAI_LICH) ? 'lich' : trongKhoang(v, DONG_HO) ? 'dongHo' : null;

  /** Kiểm ngày khách điền. homNay: {ngay, thang, nam}. Trả null nếu được, không thì mã lỗi. */
  function saiNgay(v, homNay) {
    if (![v.ngay, v.thang, v.nam].every(Number.isInteger)) return 'thieu';
    if (v.nam < 1900) return 'xaQua'; const t = tuJdn(jdn(v.nam, v.thang, v.ngay));
    if (v.thang < 1 || v.thang > 12 || v.ngay < 1 || t.y !== v.nam || t.m !== v.thang || t.d !== v.ngay) return 'khongCo';
    if (homNay && jdn(v.nam, v.thang, v.ngay) > jdn(homNay.nam, homNay.thang, homNay.ngay)) return 'chuaToi';
    return null;
  }

  /* ═════════ 4. TUỔI MỤ VÀ QUÃNG MƯỜI NĂM ═════════ */
  /** Tuổi mụ: năm âm hôm nay trừ năm âm sinh, cộng một. Đổi ở mùng 1 Tết. */
  const tuoiMu = (r, homNay) => duongSangAm(jdn(homNay.nam, homNay.thang, homNay.ngay), homNay.nam).nam - r.am.nam + 1;
  /** Trả { kieu: 'co', tuoi, o, tu, den, ke } hoặc { kieu: 'chuaChon' | 'chuaToi' | 'tren80', tuoi }. ke: ô kế tiếp nếu còn dưới hai năm. */
  function hanDangDi(r, homNay) {
    const tuoi = tuoiMu(r, homNay); if (r.chuaChon) return { kieu: 'chuaChon', tuoi }; if (tuoi < r.cuc) return { kieu: 'chuaToi', tuoi }; if (tuoi > 80) return { kieu: 'tren80', tuoi };
    const o = r.cung.findIndex(c => tuoi >= c.daiHan[0] && tuoi <= c.daiHan[1]), [tu, den] = r.cung[o].daiHan;
    return { kieu: 'co', tuoi, o, tu, den, ke: den - tuoi < 2 ? r.cung.findIndex(c => c.daiHan[0] === den + 1) : -1 };
  }

  /* ═════════ 5. HAI MƯƠI BỐN CÁCH CỤC (điều kiện: ../nguon-cac-mon/tu-vi-loi.md) ═════════ */
  function cachCuc(r) {
    const s = r.viTri, M = r.menh, tam = [M, m12(M + 4), m12(M + 8), m12(M + 6)], o = t => s[t] === M, chieu = t => tam.includes(s[t]), haiBen = [m12(M + 4), m12(M + 8)], CNDL = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'];
    const co = {
      'Phủ Tướng triều viên': haiBen.includes(s['Thiên Phủ']) && haiBen.includes(s['Thiên Tướng']) && s['Thiên Phủ'] !== s['Thiên Tướng'],
      'Tử Phủ đồng cung': o('Tử Vi') && o('Thiên Phủ'), 'Tử Vi ở Ngọ': o('Tử Vi') && M === 6,
      'Cơ Nguyệt Đồng Lương': CNDL.every(chieu) && CNDL.some(o), 'Cơ Lương gia hội': o('Thiên Cơ') && o('Thiên Lương'),
      'Cự Nhật đồng cung': o('Thái Dương') && o('Cự Môn'), 'Cự Cơ ở Mão': o('Cự Môn') && o('Thiên Cơ') && M === 3, 'Vũ Tham đồng hành': o('Vũ Khúc') && o('Tham Lang'),
      'Hỏa Tham, Linh Tham': o('Tham Lang') && (o('Hỏa Tinh') || o('Linh Tinh')), 'Thạch trung ẩn ngọc': o('Cự Môn') && (M === 0 || M === 6),
      'Thất Sát triều đẩu': o('Thất Sát') && [0, 2, 6, 8].includes(M), 'Anh tinh nhập miếu': o('Phá Quân') && (M === 0 || M === 6),
      'Nhật chiếu lôi môn': o('Thái Dương') && M === 3, 'Nhật lệ trung thiên': o('Thái Dương') && M === 6, 'Nguyệt lãng thiên môn': o('Thái Âm') && M === 11, 'Thủy trừng quế ngạc': o('Thái Âm') && M === 0,
      'Nhật Nguyệt đồng cung': o('Thái Dương') && o('Thái Âm'), 'Nhật Nguyệt tịnh minh': [2, 3, 4, 5, 6].includes(s['Thái Dương']) && [8, 9, 10, 11, 0, 1].includes(s['Thái Âm']) && chieu('Thái Dương') && chieu('Thái Âm'),
      'Lộc Mã giao trì': chieu('Lộc Tồn') && chieu('Thiên Mã'), 'Tả Hữu chầu về': chieu('Tả Phụ') && chieu('Hữu Bật'), 'Xương Khúc chầu về': chieu('Văn Xương') && chieu('Văn Khúc'),
      'Tọa quý hướng quý': (o('Thiên Khôi') && s['Thiên Việt'] === m12(M + 6)) || (o('Thiên Việt') && s['Thiên Khôi'] === m12(M + 6)),
      'Khoa Quyền Lộc hội đủ': r.tuHoa.slice(0, 3).every(x => tam.includes(x.cung)), 'Sát Phá Tham': o('Thất Sát') || o('Phá Quân') || o('Tham Lang')
    };
    return Object.keys(co).filter(k => co[k]);
  }

  return { CHI, CAN, SAO_LON, HIEN, MAC_DINH: BANG.macDinh, TEN_CUNG: BANG.tenCung, jdn, tuJdn, lechLich, namAm, duongSangAm, chiGio, anTuAm, lap, phuHien, laKhac, hoiMien, trongKhoang, saiNgay, tuoiMu, hanDangDi, cachCuc, hai, m12 };
});

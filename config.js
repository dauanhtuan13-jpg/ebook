/* ===== E-Book: config.js =====
   Đây là TỆP DUY NHẤT bạn cần chỉnh để đưa web vào hoạt động thật.
   Các khóa Firebase/EmailJS dưới đây là khóa "công khai" (public) theo thiết kế của dịch vụ,
   được bảo vệ bằng Firestore Rules và danh sách tên miền được phép, nên có thể để trên GitHub.
   TUYỆT ĐỐI KHÔNG đưa mật khẩu, "service account" hay "secret key" vào tệp này.
*/

window.EBOOK_CONFIG = {

    // 1) EMAIL CỦA ADMIN (viết thường). Khi chạy Firebase, hãy ĐỔI thành email THẬT của bạn,
    //    và nhớ đổi cùng email này trong firestore.rules. Admin phải xác minh email mới có quyền.
    //    (Chế độ demo dùng admin@ebook.vn / 123456 - chỉ để thử nghiệm.)
    adminEmails: ['dauanhtuan13@gmail.com'],

    // 2) FIREBASE: Project settings > Your apps > Web app > "firebaseConfig".
    //    Để TRỐNG apiKey => web chạy ở chế độ DEMO (dữ liệu chỉ nằm trong trình duyệt).
   // For Firebase JS SDK v7.20.0 and later, measurementId is optional
   firebaseConfig = {
    apiKey: "AIzaSyDLBYwRBs33U4ZHNqLG776V7GcIp9VsunM",
    authDomain: "ebook-f7235.firebaseapp.com",
    projectId: "ebook-f7235",
    storageBucket: "ebook-f7235.firebasestorage.app",
    messagingSenderId: "770764085896",
    appId: "1:770764085896:web:841b65e7119eac1d8c5d3d",
    measurementId: "G-PXS6QMVM7X"
    };

    // 3) EMAILJS (https://www.emailjs.com): gửi email phản hồi về hộp thư của bạn
    //    và email xác nhận đơn hàng cho khách. Để trống nếu chưa dùng.
    emailjs: {
        publicKey: '',
        serviceId: '',
        feedbackTemplateId: '',   // Template gửi phản hồi về cho bạn
        orderTemplateId: ''       // (Tùy chọn) Template xác nhận đơn cho khách
    },

    // 3b) MÃ GIẢM GIÁ ƯU ĐÃI (hiển thị ở Trang chủ và dùng được trong giỏ hàng).
    //     code        : mã khách nhập (không phân biệt hoa/thường)
    //     type        : 'percent' (giảm theo %) hoặc 'amount' (giảm số tiền cố định, VNĐ)
    //     value       : 10 (nghĩa là 10%) hoặc 20000 (nghĩa là 20.000đ)
    //     minOrder    : giá trị đơn tối thiểu (VNĐ), 0 = không yêu cầu
    //     maxDiscount : (chỉ cho 'percent') mức giảm tối đa, bỏ trống = không giới hạn
    //     expires     : hạn dùng dạng 'YYYY-MM-DD' (hết ngày đó), bỏ trống = không hết hạn
    //     oncePerUser : true = mỗi tài khoản chỉ dùng 1 lần
    //     desc        : mô tả ngắn hiển thị cho khách
    //     LƯU Ý: web tĩnh nên mã nằm trong config.js, ai mở mã nguồn cũng thấy.
    //     Hãy chỉ đặt các mã công khai, và đối chiếu số tiền thực nhận khi xác nhận đơn.
    coupons: [
        { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 0, maxDiscount: 30000,
          expires: '2027-12-31', oncePerUser: true,
          desc: 'Chào bạn mới: giảm 10% cho đơn hàng (tối đa 30.000đ), mỗi tài khoản dùng 1 lần.' },
        { code: 'SACH20K', type: 'amount', value: 20000, minOrder: 100000,
          expires: '2027-12-31',
          desc: 'Giảm ngay 20.000đ cho đơn từ 100.000đ.' },
        { code: 'DOCSACH15', type: 'percent', value: 15, minOrder: 200000, maxDiscount: 50000,
          expires: '2027-06-30',
          desc: 'Giảm 15% cho đơn từ 200.000đ (tối đa 50.000đ).' }
    ],

    // 4) THANH TOÁN: nơi nhận tiền. Mã QR được tạo qua dịch vụ VietQR (img.vietqr.io).
    //    bankId: mã/tên ngân hàng theo VietQR, ví dụ: 'MB', 'VCB', 'TCB', 'ACB' hoặc mã BIN '970422'.
    payment: {
        bankId: '',
        accountNo: '',
        accountName: '',
        momoPhone: '',
        momoName: ''
    }
};

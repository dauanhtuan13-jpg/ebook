/* ===== E-Book: script.js =====
   Cấu hình (Firebase, EmailJS, ngân hàng) nằm trong config.js
   - Điền Firebase trong config.js  -> chạy thật (tài khoản, đơn hàng, kho sách dùng chung)
   - Để trống                        -> chế độ DEMO (dữ liệu chỉ lưu trong trình duyệt)
*/

const CFG = window.EBOOK_CONFIG || {};
const FIREBASE_SDK = '10.14.1';

const CATEGORIES = ["Tất cả", "Văn học", "Kinh điển", "Kỹ năng", "Sách thiếu nhi", "Sách giáo khoa giáo trình"];

const STATUS = {
    PENDING: 'Chờ thanh toán',
    PAID: 'Đã thanh toán',
    REFUND_REQ: 'Đang yêu cầu hoàn tiền',
    REFUNDED: 'Đã hoàn tiền',
    REFUND_REJECTED: 'Từ chối hoàn tiền'
};
// Các trạng thái đơn mà khách được quyền đọc sách đã mua
const OWNING_STATUSES = [STATUS.PAID, STATUS.REFUND_REQ, STATUS.REFUND_REJECTED];

const SAMPLE_BOOKS = [
    {
        id: '1', title: "Dế Mèn Phiêu Lưu Ký", author: "Tô Hoài", category: "Sách thiếu nhi",
        price: 59000, stock: 42, rating: 4.9, views: "125.4K",
        cover: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60",
        description: "Tác phẩm văn học thiếu nhi kinh điển của Việt Nam kể về những chuyến phiêu lưu mạo hiểm nhưng đầy ý nghĩa của chú Dế Mèn cùng bài học về tình bạn và lòng nhân ái.",
        chapters: [{
            title: "Chương 1: Tôi sống độc lập từ thuở bé",
            content: [
                "Bởi tôi ăn uống điều độ và làm việc có chừng mực nên tôi chóng lớn lắm. Chẳng bao bao lâu tôi đã trở thành một gã dế mèn cường tráng.",
                "Đôi càng tôi mẫm bóng. Những cái vuốt ở chân, ở khoeo cứ cứng dần và nhọn hoắt. Thỉnh thoảng, tôi ngứa chân lăm le, co cẳng lên, đạp phanh phách vào các ngọn cỏ."
            ]
        }]
    },
    {
        id: '2', title: "Hoàng Tử Bé", author: "Antoine de Saint-Exupéry", category: "Kinh điển",
        price: 75000, stock: 15, rating: 4.8, views: "98.2K",
        cover: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=60",
        description: "Cuốn sách mang thông điệp sâu sắc về tình yêu, sự kết nối và cách nhìn nhận thế giới qua đôi mắt trong trẻo của trẻ thơ.",
        chapters: [{
            title: "Chương 1: Bức tranh con trăn ngấu nghiến con thú",
            content: ["Năm tôi sáu tuổi, một lần tôi nhìn thấy một bức tranh lộng lẫy trong một cuốn sách về Rừng Già."]
        }]
    },
    {
        id: '3', title: "Giáo Trình Cơ Sở Dữ Liệu", author: "Đại Học Bách Khoa", category: "Sách giáo khoa giáo trình",
        price: 115000, stock: 30, rating: 4.7, views: "45.2K",
        cover: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=60",
        description: "Cung cấp kiến thức toàn diện về mô hình dữ liệu quan hệ, ngôn ngữ SQL, tối ưu hóa câu truy vấn và thiết kế cơ sở dữ liệu nâng cao.",
        chapters: [{
            title: "Chương 1: Tổng quan về hệ quản trị cơ sở dữ liệu",
            content: ["Cơ sở dữ liệu (Database) là một tập hợp các dữ liệu có liên quan logic với nhau..."]
        }]
    },
    {
        id: '4', title: "Số Đỏ", author: "Vũ Trọng Phụng", category: "Văn học",
        price: 68000, stock: 25, rating: 4.9, views: "180.0K",
        cover: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=500&auto=format&fit=crop&q=60",
        description: "Kiệt tác văn học trào phúng châm biếm sâu sắc xã hội thành thị Việt Nam thời kỳ âu hóa.",
        chapters: [{
            title: "Chương 1: Xung đột ở sân quần vợt",
            content: ["Xuân Tóc Đỏ từ chỗ nhặt bóng sân quần vợt đã bước vào hành trình thượng lưu bất ngờ..."]
        }]
    },
    {
        id: '5', title: "Nhà Giả Kim", author: "Paulo Coelho", category: "Kỹ năng",
        price: 89000, stock: 3, rating: 4.7, views: "210.5K",
        cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=60",
        description: "Hành trình theo đuổi vận mệnh của chàng chăn cừu Santiago, gửi gắm thông điệp: Khi bạn quyết tâm muốn điều gì, cả vũ trụ sẽ chung sức giúp bạn đạt được.",
        chapters: [{
            title: "Chương 1: Ước mơ của chàng chăn cừu",
            content: ["Tên cậu là Santiago. Hoàng hôn đang buông xuống khi cậu cùng đàn cừu đến một nhà thờ cổ..."]
        }]
    }
];

// --- HELPERS ---
function lsGet(key, def) {
    try { const v = localStorage.getItem(key); return v === null ? def : JSON.parse(v); }
    catch (e) { return def; }
}
function lsSet(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

// Chống chèn mã độc (XSS) khi hiển thị nội dung người dùng nhập
function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN'); }
function makeErr(code) { return Object.assign(new Error(code), { code }); }

// --- BẢO VỆ NỘI DUNG SÁCH ---
// Mỗi sách được tách làm 2 phần:
//   books/{id}         : thông tin công khai (tên, giá, bìa, mô tả, đoạn XEM THỬ) - không có nội dung chương
//   bookContents/{id}  : toàn bộ chương - chỉ admin và người đã mua mới đọc được (xem firestore.rules)
const PREVIEW_CHARS = 1500; // độ dài đoạn xem thử miễn phí (ký tự)

function splitBook(book) {
    const { chapters, ...rest } = book;
    const ch = Array.isArray(chapters) && chapters.length
        ? chapters
        : [{ title: 'Chương 1', content: ['Nội dung đang được cập nhật...'] }];
    const first = ch[0];
    const preview = [];
    let used = 0;
    for (const p of (first.content || [])) {
        if (used >= PREVIEW_CHARS) break;
        const room = PREVIEW_CHARS - used;
        preview.push(p.length > room ? p.slice(0, room).trimEnd() + '…' : p);
        used += p.length;
    }
    return {
        meta: { ...rest, chapterCount: ch.length, previewTitle: first.title || 'Chương 1', preview },
        chapters: ch
    };
}

function errMsg(e) {
    const c = (e && e.code) || '';
    const map = {
        'auth/email-already-in-use': 'Email này đã được đăng ký.',
        'auth/invalid-email': 'Email không hợp lệ.',
        'auth/weak-password': 'Mật khẩu quá yếu (tối thiểu 6 ký tự).',
        'auth/invalid-credential': 'Sai email hoặc mật khẩu.',
        'auth/wrong-password': 'Sai email hoặc mật khẩu.',
        'auth/user-not-found': 'Không tìm thấy tài khoản với email này.',
        'auth/too-many-requests': 'Bạn thử quá nhiều lần, vui lòng đợi một lát.',
        'auth/network-request-failed': 'Lỗi mạng, hãy kiểm tra kết nối internet.',
        'permission-denied': 'Không đủ quyền truy cập (hãy kiểm tra Firestore Rules).',
        'unavailable': 'Không kết nối được máy chủ dữ liệu.',
        'content/not-found': 'Nội dung sách chưa được tải lên kho bảo mật, vui lòng liên hệ quản trị viên.'
    };
    return map[c] || (e && e.message) || 'Đã xảy ra lỗi, vui lòng thử lại.';
}

// =====================================================================
//  BACKEND 1: CHẾ ĐỘ DEMO (localStorage) - dùng khi chưa điền Firebase
// =====================================================================
function createLocalBackend() {
    let authCb = null;

    const getUsers = () => {
        const u = lsGet('ebook_users', {});
        if (!u['admin@ebook.vn']) u['admin@ebook.vn'] = { name: 'Admin Root', password: '123456' };
        return u;
    };
    const getSession = () => lsGet('ebook_session', null);
    const setSession = (s) => {
        if (s) lsSet('ebook_session', s); else localStorage.removeItem('ebook_session');
        if (authCb) authCb(s);
    };
    const getContents = () => lsGet('ebook_contents', {});
    const getLibrary = () => lsGet('ebook_library', {});
    // Luôn đảm bảo sách trong kho chỉ chứa thông tin công khai; nội dung chương nằm ở 'ebook_contents'
    const getBooks = () => {
        let b = lsGet('ebook_books', null);
        let dirty = false;
        if (!Array.isArray(b) || b.length === 0) {
            b = SAMPLE_BOOKS.map((x, i) => ({ ...x, createdAt: Date.now() - i }));
            dirty = true;
        }
        const contents = getContents();
        b = b.map(x => {
            const id = String(x.id);
            if (Array.isArray(x.chapters)) {
                const sp = splitBook({ ...x, id });
                contents[id] = sp.chapters;
                dirty = true;
                return sp.meta;
            }
            return { ...x, id };
        });
        if (dirty) { lsSet('ebook_books', b); lsSet('ebook_contents', contents); }
        return b;
    };
    const applyAccess = (a) => {
        if (!a || !a.uid) return;
        const lib = getLibrary();
        const set = new Set(lib[a.uid] || []);
        (a.grant || []).forEach(i => set.add(String(i)));
        (a.revoke || []).forEach(i => set.delete(String(i)));
        lib[a.uid] = [...set];
        lsSet('ebook_library', lib);
    };
    const byNew = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);

    return {
        mode: 'local',
        onAuth(cb) { authCb = cb; cb(getSession()); },
        async signUp(name, email, password) {
            const users = getUsers();
            const key = email.toLowerCase();
            if (users[key]) throw makeErr('auth/email-already-in-use');
            if (password.length < 6) throw makeErr('auth/weak-password');
            users[key] = { name, password };
            lsSet('ebook_users', users);
            const s = { uid: key, name, email: key, emailVerified: true };
            setSession(s);
            return s;
        },
        async signIn(email, password) {
            const users = getUsers();
            const key = email.toLowerCase();
            const u = users[key];
            if (!u || u.password !== password) throw makeErr('auth/invalid-credential');
            const s = { uid: key, name: u.name, email: key, emailVerified: true };
            setSession(s);
            return s;
        },
        async signOut() { setSession(null); },
        async resetPassword() { throw new Error('Chế độ demo không hỗ trợ khôi phục mật khẩu qua email.'); },
        async resendVerification() { },
        async listBooks() { return getBooks().sort(byNew); },
        async saveBook(book) {
            const sp = splitBook({ ...book, id: String(book.id) });
            const b = getBooks().filter(x => x.id !== sp.meta.id);
            b.unshift(sp.meta);
            lsSet('ebook_books', b);
            const c = getContents();
            c[sp.meta.id] = sp.chapters;
            lsSet('ebook_contents', c);
        },
        async deleteBook(id) {
            lsSet('ebook_books', getBooks().filter(x => x.id !== id));
            const c = getContents();
            delete c[id];
            lsSet('ebook_contents', c);
        },
        // Nội dung đầy đủ: chỉ admin hoặc người đã mua (demo chỉ mô phỏng, KHÔNG bảo mật thật)
        async getContent(user, id) {
            if (!user) throw makeErr('permission-denied');
            const owned = (getLibrary()[user.uid] || []).includes(String(id));
            if (!isAdminUser(user) && !owned) throw makeErr('permission-denied');
            getBooks(); // đảm bảo đã chuẩn hóa
            const ch = getContents()[String(id)];
            if (!ch) throw makeErr('content/not-found');
            return ch;
        },
        async listLibrary(user) { return (getLibrary()[user.uid] || []).map(String); },
        async setAccess(uid, grant, revoke) { applyAccess({ uid, grant, revoke }); },
        async addStock(id, n) {
            const b = getBooks();
            const bk = b.find(x => x.id === id);
            if (bk) bk.stock = Math.max(0, (bk.stock || 0) + n);
            lsSet('ebook_books', b);
        },
        async seedBooks(list) {
            const contents = getContents();
            const metas = list.map((x, i) => {
                const sp = splitBook({ ...x, id: String(x.id), createdAt: Date.now() - i });
                contents[sp.meta.id] = sp.chapters;
                return sp.meta;
            });
            lsSet('ebook_books', metas);
            lsSet('ebook_contents', contents);
        },
        async createOrder(o) {
            const all = lsGet('ebook_orders_all', []);
            all.unshift(o);
            lsSet('ebook_orders_all', all);
        },
        async listOrders(user, all) {
            const list = lsGet('ebook_orders_all', []);
            return (all ? list : list.filter(o => o.uid === user.uid)).sort(byNew);
        },
        async applyOrderUpdate(id, patch, changes, access) {
            const list = lsGet('ebook_orders_all', []);
            const o = list.find(x => x.id === id);
            if (!o) throw new Error('Không tìm thấy đơn hàng.');
            Object.assign(o, patch);
            lsSet('ebook_orders_all', list);
            applyAccess(access);
            if (changes && changes.length) {
                const b = getBooks();
                changes.forEach(c => {
                    const bk = b.find(x => x.id === c.id);
                    if (bk) bk.stock = Math.max(0, (bk.stock || 0) + c.delta);
                });
                lsSet('ebook_books', b);
            }
        },
        async addFeedback(fb) {
            const f = lsGet('ebook_feedbacks_all', []);
            f.unshift(fb);
            lsSet('ebook_feedbacks_all', f);
        },
        async listFeedbacks() { return lsGet('ebook_feedbacks_all', []).sort(byNew); }
    };
}

// =====================================================================
//  BACKEND 2: FIREBASE (Auth + Firestore) - chạy thật trên GitHub Pages
// =====================================================================
async function createFirebaseBackend(cfg) {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK}/`;
    const [appM, A, F] = await Promise.all([
        import(base + 'firebase-app.js'),
        import(base + 'firebase-auth.js'),
        import(base + 'firebase-firestore.js')
    ]);

    const app = appM.initializeApp(cfg);
    const auth = A.getAuth(app);
    const db = F.getFirestore(app);
    let authCb = null;

    const toUser = (u) => u ? {
        uid: u.uid,
        name: u.displayName || (u.email || '').split('@')[0],
        email: u.email,
        emailVerified: u.emailVerified
    } : null;
    const col = (n) => F.collection(db, n);
    const byNew = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);
    const snap = async (q) => (await F.getDocs(q)).docs.map(d => ({ ...d.data(), id: d.id }));
    // Quyền đọc sách của khách: users/{uid}/library/{bookId} (chỉ admin ghi được)
    const accessOps = (b, a, orderId) => {
        if (!a || !a.uid) return;
        const ref = (id) => F.doc(db, 'users', a.uid, 'library', String(id));
        (a.grant || []).forEach(id => b.set(ref(id), { bookId: String(id), orderId: orderId || '', createdAt: Date.now() }));
        (a.revoke || []).forEach(id => b.delete(ref(id)));
    };

    return {
        mode: 'firebase',
        onAuth(cb) {
            authCb = cb;
            A.onAuthStateChanged(auth, async (u) => {
                if (u) {
                    try { await u.reload(); if (u.emailVerified) await u.getIdToken(true); } catch (e) { /* bỏ qua */ }
                }
                cb(toUser(auth.currentUser));
            });
        },
        async signUp(name, email, password) {
            const c = await A.createUserWithEmailAndPassword(auth, email, password);
            await A.updateProfile(c.user, { displayName: name });
            try { await A.sendEmailVerification(c.user); } catch (e) { console.warn('Không gửi được email xác nhận', e); }
            if (authCb) authCb(toUser(auth.currentUser));
            return toUser(auth.currentUser);
        },
        async signIn(email, password) {
            const c = await A.signInWithEmailAndPassword(auth, email, password);
            return toUser(c.user);
        },
        signOut: () => A.signOut(auth),
        resetPassword: (email) => A.sendPasswordResetEmail(auth, email),
        async resendVerification() {
            if (auth.currentUser) await A.sendEmailVerification(auth.currentUser);
        },
        async listBooks() { return (await snap(col('books'))).sort(byNew); },
        async saveBook(book) {
            const sp = splitBook({ ...book, id: String(book.id) });
            const b = F.writeBatch(db);
            b.set(F.doc(db, 'books', sp.meta.id), sp.meta);                       // công khai
            b.set(F.doc(db, 'bookContents', sp.meta.id), { chapters: sp.chapters }); // chỉ người mua / admin
            await b.commit();
        },
        async deleteBook(id) {
            const b = F.writeBatch(db);
            b.delete(F.doc(db, 'books', id));
            b.delete(F.doc(db, 'bookContents', id));
            await b.commit();
        },
        // Nội dung đầy đủ: Firestore Rules chỉ cho admin hoặc người có bản ghi trong users/{uid}/library
        async getContent(user, id) {
            const d = await F.getDoc(F.doc(db, 'bookContents', String(id)));
            if (!d.exists()) throw makeErr('content/not-found');
            return d.data().chapters || [];
        },
        async listLibrary(user) {
            const s = await F.getDocs(F.collection(db, 'users', user.uid, 'library'));
            return s.docs.map(d => d.id);
        },
        async setAccess(uid, grant, revoke, orderId) {
            const b = F.writeBatch(db);
            accessOps(b, { uid, grant, revoke }, orderId);
            await b.commit();
        },
        addStock: (id, n) => F.updateDoc(F.doc(db, 'books', id), { stock: F.increment(n) }),
        async seedBooks(list) {
            const b = F.writeBatch(db);
            list.forEach((x, i) => {
                const sp = splitBook({ ...x, id: String(x.id), createdAt: Date.now() - i });
                b.set(F.doc(db, 'books', sp.meta.id), sp.meta);
                b.set(F.doc(db, 'bookContents', sp.meta.id), { chapters: sp.chapters });
            });
            await b.commit();
        },
        createOrder: (o) => F.setDoc(F.doc(db, 'orders', o.id), o),
        async listOrders(user, all) {
            const q = all ? col('orders') : F.query(col('orders'), F.where('uid', '==', user.uid));
            return (await snap(q)).sort(byNew);
        },
        async applyOrderUpdate(id, patch, changes, access) {
            const b = F.writeBatch(db);
            b.update(F.doc(db, 'orders', id), patch);
            (changes || []).forEach(c => b.update(F.doc(db, 'books', c.id), { stock: F.increment(c.delta) }));
            if (access) accessOps(b, access, id); // cấp / thu hồi quyền đọc cùng lúc, cùng 1 giao dịch
            await b.commit();
        },
        addFeedback: (fb) => F.addDoc(col('feedbacks'), fb),
        async listFeedbacks() { return (await snap(col('feedbacks'))).sort(byNew); }
    };
}

let backend = null;

async function createBackend() {
    const fc = CFG.firebase || {};
    if (fc.apiKey) {
        try { return await createFirebaseBackend(fc); }
        catch (e) {
            console.error(e);
            showToast('Không kết nối được Firebase, đang chuyển sang chế độ DEMO.', 'error');
        }
    }
    return createLocalBackend();
}

// --- STATE MANAGEMENT ---
let BOOKS_DATA = [];
let booksLoaded = false;
let contentCache = {};   // bookId -> chapters (chỉ lưu những sách đã được phép đọc)

let state = {
    activeTab: 'home',
    currentCategory: 'Tất cả',
    currentUser: null,
    favorites: lsGet('ebook_favs', ['1', '3']).map(String),
    readingProgress: lsGet('ebook_progress', {}),
    cart: lsGet('ebook_cart', []).map(c => ({ ...c, id: String(c.id) })),
    couponCode: String(lsGet('ebook_coupon', '') || ''),
    orders: [],
    editingBookId: null,   // đang sửa sách nào trong form Admin (null = đang thêm sách mới)
    ownedIds: [],          // id các sách khách đã mua (lấy từ users/{uid}/library)
    readerChapters: [],    // các chương đang hiển thị trong trình đọc
    readerLocked: false,   // true = đang đọc bản xem thử
    allOrders: [],
    feedbacks: [],
    pendingOrder: null,
    currentBookId: null,
    currentChapterIndex: 0,
    fontSize: 18,
    fontFamily: 'font-serif',
    readerTheme: 'light',
    bookmarkedChapters: lsGet('ebook_bookmarks', []),
    isAuthRegister: false
};

function findBook(id) { return BOOKS_DATA.find(b => String(b.id) === String(id)); }

function isAdminUser(u) {
    if (!u || !u.email) return false;
    const list = (CFG.adminEmails || []).map(e => e.toLowerCase());
    const isLocal = backend && backend.mode === 'local';
    return list.includes(u.email.toLowerCase()) && (isLocal || u.emailVerified);
}

// --- EMAIL (EmailJS) ---
async function sendEmail(templateKey, params) {
    const c = CFG.emailjs || {};
    const tpl = c[templateKey];
    if (!(window.emailjs && c.publicKey && c.serviceId && tpl)) return false;
    await window.emailjs.send(c.serviceId, tpl, params, { publicKey: c.publicKey });
    return true;
}

// --- NAVIGATION & TABS ---
function switchTab(tabId) {
    if (tabId === 'admin' && !isAdminUser(state.currentUser)) {
        showToast('Bạn không có quyền truy cập trang quản trị.', 'error');
        tabId = 'home';
    }
    state.activeTab = tabId;

    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));

    const selectedTab = document.getElementById(`tab-${tabId}`);
    if (selectedTab) selectedTab.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('is-active');
    });

    const activeNavBtn = document.getElementById(`nav-${tabId}`);
    if (activeNavBtn) {
        activeNavBtn.classList.add('is-active');
    }

    if (tabId === 'home') renderHome();
    if (tabId === 'favorites') renderFavorites();
    if (tabId === 'stats') updateStats();
    if (tabId === 'orders') renderOrdersTable();
    if (tabId === 'admin') renderAdminDashboard();
}

// --- TRANG CHỦ ---
function parseViews(v) {
    const s = String(v || '0').trim().toUpperCase();
    const n = parseFloat(s) || 0;
    return s.endsWith('M') ? n * 1e6 : s.endsWith('K') ? n * 1e3 : n;
}

function goCategory(cat) {
    setCategory(cat);
    switchTab('library');
}

// Thẻ ưu đãi / mã giảm giá ở Trang chủ
function renderHomeCoupons() {
    const couponSec = document.getElementById('homeCouponSection');
    const couponGrid = document.getElementById('homeCouponGrid');
    if (!couponSec || !couponGrid) return;
    const active = getCoupons().filter(c => !couponExpired(c));
    couponSec.classList.toggle('hidden', active.length === 0);
    couponGrid.innerHTML = active.map(cp => `
        <div class="coupon-card">
            <div class="coupon-card__notch-left"></div>
            <div class="coupon-card__notch-right"></div>
            <div class="row-gap-3">
                <div class="coupon-card__icon"><i class="fa-solid fa-ticket"></i></div>
                <div class="coupon-card__info">
                    <p class="caption-xs">Mã ưu đãi</p>
                    <h3 class="coupon-card__code">${esc(cp.code)}</h3>
                </div>
                <span class="coupon-card__badge">${esc(couponBadge(cp))}</span>
            </div>
            <p class="coupon-card__desc">${esc(couponText(cp))}</p>
            <p class="caption-xs-muted">${cp.expires ? 'Hạn dùng: ' + esc(fmtDateVN(cp.expires)) : 'Không giới hạn thời gian'}</p>
            <div class="inline-row">
                <button onclick="copyCoupon('${esc(cp.code)}')" class="btn-copy"><i class="fa-regular fa-copy"></i> Sao chép</button>
                <button onclick="useCoupon('${esc(cp.code)}')" class="btn-use">Dùng ngay</button>
            </div>
        </div>`).join('');
}

function renderHome() {
    const featuredEl = document.getElementById('homeFeaturedGrid');
    const newEl = document.getElementById('homeNewGrid');
    const catEl = document.getElementById('homeCategoryGrid');
    if (!featuredEl || !newEl || !catEl) return;

    renderHomeCoupons();
    if (!booksLoaded) {
        const loading = `<div class="loading-box"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải...</div>`;
        featuredEl.innerHTML = loading;
        newEl.innerHTML = loading;
        return;
    }

    const books = BOOKS_DATA;
    const cats = CATEGORIES.filter(c => c !== 'Tất cả');

    // thống kê nhanh
    document.getElementById('homeStatBooks').textContent = books.length;
    document.getElementById('homeStatCategories').textContent = cats.filter(c => books.some(b => b.category === c)).length;
    const avg = books.length ? books.reduce((s, b) => s + (Number(b.rating) || 0), 0) / books.length : 0;
    document.getElementById('homeStatRating').textContent = avg ? avg.toFixed(1) + ' / 5' : '—';

    if (books.length === 0) {
        const empty = `<div class="loading-box">Thư viện hiện chưa có sách nào.</div>`;
        featuredEl.innerHTML = empty;
        newEl.innerHTML = empty;
    } else {
        const featured = [...books]
            .sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0) || parseViews(b.views) - parseViews(a.views))
            .slice(0, 4);
        const newest = [...books].reverse().slice(0, 4);
        featuredEl.innerHTML = featured.map(b => createBookCardHTML(b)).join('');
        newEl.innerHTML = newest.map(b => createBookCardHTML(b)).join('');
    }

    // thẻ thể loại
    const icons = {
        'Văn học': 'fa-feather-pointed',
        'Kinh điển': 'fa-landmark',
        'Kỹ năng': 'fa-lightbulb',
        'Sách thiếu nhi': 'fa-child-reaching',
        'Sách giáo khoa giáo trình': 'fa-graduation-cap'
    };
    catEl.innerHTML = cats.map(cat => {
        const count = books.filter(b => b.category === cat).length;
        return `
            <button onclick="goCategory('${esc(cat)}')" class="category-tile">
                <div class="category-tile__icon">
                    <i class="fa-solid ${icons[cat] || 'fa-book'}"></i>
                </div>
                <h3 class="category-tile__name">${esc(cat)}</h3>
                <p class="caption-mt">${count} đầu sách</p>
            </button>`;
    }).join('');
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    if (menu) menu.classList.toggle('hidden');
}

// --- CATEGORIES & BOOKS RENDER ---
function renderCategoryFilters() {
    const container = document.getElementById('categoriesContainer');
    if (!container) return;

    container.innerHTML = CATEGORIES.map(cat => `
        <button onclick="setCategory('${esc(cat)}')" class="category-chip ${state.currentCategory === cat ? 'is-active' : ''}">
            ${esc(cat)}
        </button>
    `).join('');
}

async function loadBooks() {
    try {
        BOOKS_DATA = await backend.listBooks();
        BOOKS_DATA = BOOKS_DATA.map(b => {
            // Sách cũ (chưa chuyển sang kho bảo mật) vẫn còn 'chapters' ngay trong document: giữ lại để chuyển đổi
            const { chapters, ...rest } = b;
            const legacy = Array.isArray(chapters) && chapters.length ? chapters : null;
            return {
                ...rest,
                _legacyChapters: legacy,
                chapterCount: rest.chapterCount || (legacy ? legacy.length : 1),
                previewTitle: rest.previewTitle || (legacy ? legacy[0].title : 'Chương 1'),
                preview: Array.isArray(rest.preview) && rest.preview.length
                    ? rest.preview
                    : (legacy ? splitBook(b).meta.preview : ['Nội dung đang được cập nhật...'])
            };
        });
    } catch (e) {
        console.error(e);
        BOOKS_DATA = [];
        showToast('Không tải được danh sách sách: ' + errMsg(e), 'error');
    }
    booksLoaded = true;
    filterAndRenderBooks();
    if (state.activeTab === 'home') renderHome();
    if (state.activeTab === 'favorites') renderFavorites();
}

function setCategory(category) {
    state.currentCategory = category;
    renderCategoryFilters();
    filterAndRenderBooks();
}

function handleSearch() {
    filterAndRenderBooks();
}

function handleSearchMobile() {
    const desktopInput = document.getElementById('searchInput');
    const mobileInput = document.getElementById('mobileSearchInput');
    if (desktopInput && mobileInput) {
        desktopInput.value = mobileInput.value;
    }
    filterAndRenderBooks();
}

function filterAndRenderBooks() {
    const searchVal = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    const grid = document.getElementById('booksGrid');
    if (!grid) return;

    if (!booksLoaded) {
        grid.innerHTML = `<div class="loading-box-lg"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải thư viện...</div>`;
        return;
    }
    if (BOOKS_DATA.length === 0) {
        grid.innerHTML = `<div class="loading-box-lg">Thư viện hiện chưa có sách nào.</div>`;
        return;
    }

    const filtered = BOOKS_DATA.filter(book => {
        const matchCategory = state.currentCategory === 'Tất cả' || book.category === state.currentCategory;
        const matchSearch = book.title.toLowerCase().includes(searchVal) || book.author.toLowerCase().includes(searchVal);
        return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="loading-box-lg">Không tìm thấy sách phù hợp.</div>`;
        return;
    }

    grid.innerHTML = filtered.map(book => createBookCardHTML(book)).join('');
}

function createBookCardHTML(book) {
    const isFav = state.favorites.includes(String(book.id));
    const isOutOfStock = book.stock <= 0;

    return `
        <div onclick="openBookDetail('${esc(book.id)}')" class="book-card">
            <button onclick="toggleFavorite(event, '${esc(book.id)}')" class="book-card__fav">
                <i class="fa-${isFav ? 'solid is-fav' : 'regular'} fa-heart heart-icon"></i>
            </button>

            <div>
                <div class="book-card__cover-wrap">
                    <img src="${esc(book.cover)}" alt="${esc(book.title)}" class="book-card__cover">
                    <span class="book-card__category">
                        ${esc(book.category)}
                    </span>
                </div>

                <h3 class="book-card__title">${esc(book.title)}</h3>
                <p class="caption-mt">${esc(book.author)}</p>
            </div>

            <div class="book-card__footer">
                <div>
                    <p class="caption-light">Giá bán</p>
                    <p class="book-card__price">${fmt(book.price)} VNĐ</p>
                </div>
                <div class="align-right">
                    <span class="stock-badge ${isOutOfStock ? 'is-out' : 'is-in'}">
                        Kho: ${book.stock}
                    </span>
                </div>
            </div>
        </div>
    `;
}

function openBookDetail(bookId) {
    const book = findBook(bookId);
    if (!book) return;

    document.getElementById('detailCover').src = book.cover;
    document.getElementById('detailTitle').textContent = book.title;
    document.getElementById('detailAuthor').textContent = `Tác giả: ${book.author}`;
    document.getElementById('detailCategory').textContent = book.category;
    document.getElementById('detailRating').textContent = book.rating;
    document.getElementById('detailChapters').textContent = `${chapterCountOf(book)} chương`;
    document.getElementById('detailViews').textContent = `${book.views} lượt đọc`;
    document.getElementById('detailDescription').textContent = book.description;

    const startBtn = document.getElementById('startReadingBtn');
    startBtn.innerHTML = isOwned(book.id)
        ? '<i class="fa-solid fa-book-open"></i> Đọc Ngay'
        : '<i class="fa-solid fa-book-open"></i> Đọc thử';
    startBtn.onclick = () => { closeBookDetail(); openReader(book.id); };

    const addToCartBtn = document.getElementById('addToCartBtn');
    addToCartBtn.onclick = () => addToCart(book.id);

    const favBtn = document.getElementById('favDetailBtn');
    const isFav = state.favorites.includes(String(book.id));
    favBtn.innerHTML = isFav
        ? `<i class="fa-solid fa-heart text-danger"></i> Đã thích`
        : `<i class="fa-regular fa-heart"></i> Yêu thích`;
    favBtn.onclick = (e) => {
        toggleFavorite(e, book.id);
        openBookDetail(book.id);
    };

    document.getElementById('bookDetailModal').classList.remove('hidden');
}

function closeBookDetail() {
    document.getElementById('bookDetailModal').classList.add('hidden');
}

function toggleFavorite(e, bookId) {
    e.stopPropagation();
    bookId = String(bookId);
    const idx = state.favorites.indexOf(bookId);
    if (idx > -1) {
        state.favorites.splice(idx, 1);
        showToast("Đã xóa khỏi danh sách yêu thích", "info");
    } else {
        state.favorites.push(bookId);
        showToast("Đã thêm vào danh sách yêu thích!", "success");
    }
    lsSet('ebook_favs', state.favorites);
    filterAndRenderBooks();
    if (state.activeTab === 'favorites') renderFavorites();
}

function renderFavorites() {
    const grid = document.getElementById('favoritesGrid');
    if (!grid) return;

    const favBooks = BOOKS_DATA.filter(b => state.favorites.includes(String(b.id)));

    if (favBooks.length === 0) {
        grid.innerHTML = `<div class="loading-box-lg">Bạn chưa thêm cuốn sách nào vào tủ sách yêu thích.</div>`;
        return;
    }

    grid.innerHTML = favBooks.map(book => createBookCardHTML(book)).join('');
}

// --- E-BOOK READER SYSTEM ---
function chapterCountOf(book) { return book.chapterCount || 1; }

function isOwned(bookId) {
    return isAdminUser(state.currentUser) || state.ownedIds.includes(String(bookId));
}

async function refreshLibrary() {
    if (!state.currentUser) { state.ownedIds = []; return; }
    try {
        state.ownedIds = (await backend.listLibrary(state.currentUser)).map(String);
    } catch (e) {
        console.warn('Không tải được thư viện sách đã mua', e);
    }
}

// Lấy toàn bộ chương của sách (chỉ thành công khi admin hoặc đã mua, do Firestore Rules quyết định)
async function getChapters(book) {
    const id = String(book.id);
    if (contentCache[id]) return contentCache[id];
    let ch;
    try {
        ch = await backend.getContent(state.currentUser, id);
    } catch (e) {
        // Sách cũ chưa chuyển sang kho bảo mật: tạm dùng nội dung còn nằm trong document sách
        if (e && e.code === 'content/not-found' && book._legacyChapters) ch = book._legacyChapters;
        else throw e;
    }
    contentCache[id] = ch;
    return ch;
}

async function openReader(bookId) {
    const book = findBook(bookId);
    if (!book) return;

    if (state.currentUser && !isOwned(book.id)) await refreshLibrary(); // vừa được admin xác nhận đơn?

    let chapters;
    let locked = !isOwned(book.id);
    if (locked) {
        chapters = [{ title: book.previewTitle || 'Chương 1', content: book.preview || [] }];
    } else {
        try {
            chapters = await getChapters(book);
        } catch (e) {
            console.error(e);
            showToast('Không tải được nội dung sách: ' + errMsg(e), 'error');
            return;
        }
    }

    state.currentBookId = String(book.id);
    state.readerChapters = chapters;
    state.readerLocked = locked;
    const savedProg = state.readingProgress[state.currentBookId];
    state.currentChapterIndex = !locked && savedProg && savedProg.chapterIndex < chapters.length ? savedProg.chapterIndex : 0;

    document.getElementById('readerBookTitle').textContent = book.title + (locked ? ' (Xem thử)' : '');
    renderReaderChapter();

    document.getElementById('readerModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

// Từ trình đọc bản xem thử -> đưa sách vào giỏ hàng
function buyFromReader() {
    const id = state.currentBookId;
    closeReader();
    if (!state.cart.some(c => c.id === String(id))) addToCart(id);
    if (state.cart.some(c => c.id === String(id))) toggleCartModal();
}

function closeReader() {
    document.getElementById('readerModal').classList.add('hidden');
    document.body.style.overflow = '';
    updateStats();
}

function renderReaderChapter() {
    const book = findBook(state.currentBookId);
    const chapters = state.readerChapters;
    if (!book || !chapters[state.currentChapterIndex]) return;

    const chapter = chapters[state.currentChapterIndex];
    const locked = state.readerLocked;

    document.getElementById('readerContentTitle').textContent = chapter.title;
    document.getElementById('readerContentAuthor').textContent = `Tác giả: ${book.author}`;

    const container = document.getElementById('readerTextContainer');
    container.innerHTML = chapter.content.map(p => `<p class="reader__paragraph">${esc(p)}</p>`).join('')
        + (locked ? `
            <div class="reader__locked">
                <i class="fa-solid fa-lock reader__locked-icon"></i>
                <h4 class="reader__locked-title">Bạn đang đọc bản xem thử</h4>
                <p class="reader__locked-text">Mua sách để mở khóa toàn bộ ${chapterCountOf(book)} chương.</p>
                <button onclick="buyFromReader()" class="reader__locked-btn"><i class="fa-solid fa-cart-plus"></i> Mua sách này</button>
            </div>` : '');

    const total = chapters.length;
    const current = state.currentChapterIndex + 1;
    document.getElementById('chapterProgressText').textContent = locked
        ? `Xem thử · Chương 1 / ${chapterCountOf(book)}`
        : `Chương ${current} / ${total}`;
    document.getElementById('progressBar').style.width = locked
        ? `${(1 / chapterCountOf(book)) * 100}%`
        : `${(current / total) * 100}%`;

    document.getElementById('prevChapterBtn').disabled = state.currentChapterIndex === 0;
    document.getElementById('prevChapterBtn').style.opacity = state.currentChapterIndex === 0 ? '0.5' : '1';

    document.getElementById('nextChapterBtn').disabled = state.currentChapterIndex === total - 1;
    document.getElementById('nextChapterBtn').style.opacity = state.currentChapterIndex === total - 1 ? '0.5' : '1';

    const bookmarkKey = `${state.currentBookId}_${state.currentChapterIndex}`;
    const bookmarkBtn = document.getElementById('bookmarkBtn');
    if (state.bookmarkedChapters.includes(bookmarkKey)) {
        bookmarkBtn.classList.add('is-on');
    } else {
        bookmarkBtn.classList.remove('is-on');
    }

    if (!locked) { // bản xem thử không tính vào tiến trình đọc
        state.readingProgress[state.currentBookId] = {
            chapterIndex: state.currentChapterIndex,
            lastRead: new Date().toISOString()
        };
        lsSet('ebook_progress', state.readingProgress);
    }

    document.getElementById('readerBody').scrollTop = 0;
}

function changeChapter(direction) {
    const book = findBook(state.currentBookId);
    if (!book) return;

    const newIdx = state.currentChapterIndex + direction;
    if (newIdx >= 0 && newIdx < state.readerChapters.length) {
        state.currentChapterIndex = newIdx;
        renderReaderChapter();
    }
}

function adjustFontSize(delta) {
    state.fontSize = Math.min(Math.max(14, state.fontSize + delta), 28);
    document.getElementById('fontSizeDisplay').textContent = `${state.fontSize}px`;
    document.getElementById('readerTextContainer').style.fontSize = `${state.fontSize}px`;
}

function setReaderTheme(theme) {
    state.readerTheme = theme;
    const modal = document.getElementById('readerModal');
    const header = document.getElementById('readerHeader');
    const footer = document.getElementById('readerFooter');

    modal.classList.remove('theme-sepia');

    if (theme === 'sepia') {
        modal.classList.add('theme-sepia');
        header.style.backgroundColor = '#f7e4bc';
        footer.style.backgroundColor = '#f7e4bc';
    } else {
        header.style.backgroundColor = '#ffffff';
        footer.style.backgroundColor = '#ffffff';
    }
}

function toggleBookmarkCurrentPage() {
    const bookmarkKey = `${state.currentBookId}_${state.currentChapterIndex}`;
    const idx = state.bookmarkedChapters.indexOf(bookmarkKey);

    if (idx > -1) {
        state.bookmarkedChapters.splice(idx, 1);
        showToast("Đã xóa đánh dấu trang", "info");
    } else {
        state.bookmarkedChapters.push(bookmarkKey);
        showToast("Đã đánh dấu trang thành công!", "success");
    }

    lsSet('ebook_bookmarks', state.bookmarkedChapters);
    renderReaderChapter();
}

// --- USER AUTHENTICATION & UI ---
function renderUserAuthUI() {
    const area = document.getElementById('userAuthArea');
    const adminTabBtn = document.getElementById('adminTabBtn');
    const mobileAdminBtn = document.getElementById('mobileAdminBtn');

    if (!area) return;

    if (state.currentUser) {
        const u = state.currentUser;
        const isAdmin = isAdminUser(u);
        if (adminTabBtn) adminTabBtn.classList.toggle('hidden', !isAdmin);
        if (mobileAdminBtn) mobileAdminBtn.classList.toggle('hidden', !isAdmin);

        const needVerify = backend && backend.mode === 'firebase' && !u.emailVerified;

        area.innerHTML = `
            <div class="user-auth">
                <div class="user-avatar">
                    ${esc((u.name || '?').charAt(0).toUpperCase())}
                </div>
                <span class="user-name">${esc(u.name)}</span>
                ${needVerify ? `<button onclick="resendVerification()" title="Email chưa xác minh - bấm để gửi lại" class="icon-btn-amber"><i class="fa-solid fa-envelope-circle-check"></i></button>` : ''}
                <button onclick="handleLogout()" title="Đăng xuất" class="icon-btn-red">
                    <i class="fa-solid fa-right-from-bracket"></i>
                </button>
            </div>
        `;

        const n = document.getElementById('contactName');
        const m = document.getElementById('contactEmail');
        if (n && !n.value) n.value = u.name || '';
        if (m && !m.value) m.value = u.email || '';
    } else {
        if (adminTabBtn) adminTabBtn.classList.add('hidden');
        if (mobileAdminBtn) mobileAdminBtn.classList.add('hidden');

        area.innerHTML = `
            <button onclick="openAuthModal()" class="btn-login">
                Đăng Nhập
            </button>
        `;
    }
}

function openAuthModal() {
    document.getElementById('authModal').classList.remove('hidden');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.add('hidden');
}

function toggleAuthMode() {
    state.isAuthRegister = !state.isAuthRegister;
    const title = document.getElementById('authTitle');
    const nameField = document.getElementById('nameField');
    const submitBtn = document.getElementById('authSubmitBtn');
    const toggleBtn = document.getElementById('authToggleBtn');
    const forgotBtn = document.getElementById('forgotBtn');

    if (state.isAuthRegister) {
        title.textContent = "Đăng Ký Tài Khoản";
        nameField.classList.remove('hidden');
        submitBtn.textContent = "Tạo Tài Khoản";
        toggleBtn.textContent = "Đã có tài khoản? Đăng nhập";
        if (forgotBtn) forgotBtn.classList.add('hidden');
    } else {
        title.textContent = "Đăng Nhập Tài Khoản";
        nameField.classList.add('hidden');
        submitBtn.textContent = "Đăng Nhập";
        toggleBtn.textContent = "Chưa có tài khoản? Đăng ký ngay";
        if (forgotBtn) forgotBtn.classList.remove('hidden');
    }
}

async function handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;
    const name = document.getElementById('authName').value.trim() || email.split('@')[0];
    const btn = document.getElementById('authSubmitBtn');
    const oldText = btn.textContent;

    btn.disabled = true;
    btn.textContent = 'Đang xử lý...';

    try {
        if (state.isAuthRegister) {
            await backend.signUp(name, email, password);
            if (backend.mode === 'firebase') {
                showToast(`Đăng ký thành công! Email xác nhận đã được gửi tới ${email}. Hãy kiểm tra cả mục Spam.`, 'success');
            } else {
                showToast('Đăng ký thành công! (Chế độ demo: không gửi email thật)', 'success');
            }
        } else {
            await backend.signIn(email, password);
            showToast('Đăng nhập thành công!', 'success');
        }
        document.getElementById('authPassword').value = '';
        closeAuthModal();
    } catch (err) {
        console.error(err);
        showToast(errMsg(err), 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = oldText;
    }
}

async function handleForgotPassword() {
    const email = document.getElementById('authEmail').value.trim();
    if (!email) {
        showToast('Hãy nhập email vào ô Email trước, rồi bấm "Quên mật khẩu".', 'info');
        return;
    }
    try {
        await backend.resetPassword(email);
        showToast(`Đã gửi email đặt lại mật khẩu tới ${email}.`, 'success');
    } catch (err) {
        showToast(errMsg(err), 'error');
    }
}

async function resendVerification() {
    try {
        await backend.resendVerification();
        showToast('Đã gửi lại email xác nhận. Sau khi bấm link, hãy đăng nhập lại.', 'success');
    } catch (err) {
        showToast(errMsg(err), 'error');
    }
}

async function handleLogout() {
    try { await backend.signOut(); } catch (e) { console.error(e); }
    showToast("Đã đăng xuất tài khoản", "info");
}

function onAuthChanged(user) {
    state.currentUser = user;
    contentCache = {};   // đổi tài khoản: bỏ nội dung đã tải của tài khoản trước
    state.ownedIds = [];
    refreshLibrary();
    renderUserAuthUI();
    if (!isAdminUser(user) && state.activeTab === 'admin') switchTab('library');
    if (state.activeTab === 'orders') renderOrdersTable();
    if (state.activeTab === 'admin') renderAdminDashboard();
}

// --- CART & CHECKOUT ---
// --- MÃ GIẢM GIÁ ---
function getCoupons() { return Array.isArray(CFG.coupons) ? CFG.coupons : []; }

function findCoupon(code) {
    const c = String(code || '').trim().toUpperCase();
    if (!c) return null;
    return getCoupons().find(x => String(x.code).trim().toUpperCase() === c) || null;
}

function couponExpired(cp) {
    if (!cp.expires) return false;
    const end = new Date(cp.expires + 'T23:59:59');
    return !isNaN(end) && Date.now() > end.getTime();
}

function couponDiscount(cp, subtotal) {
    let d = cp.type === 'amount'
        ? Number(cp.value) || 0
        : Math.floor(subtotal * (Number(cp.value) || 0) / 100);
    if (cp.type !== 'amount' && Number(cp.maxDiscount) > 0) d = Math.min(d, Number(cp.maxDiscount));
    return Math.max(0, Math.min(d, subtotal));
}

function couponBadge(cp) {
    return cp.type === 'amount' ? `-${fmt(cp.value)}đ` : `-${Number(cp.value) || 0}%`;
}

function couponText(cp) {
    if (cp.desc) return cp.desc;
    const parts = [cp.type === 'amount' ? `Giảm ${fmt(cp.value)}đ` : `Giảm ${Number(cp.value) || 0}%`];
    if (Number(cp.maxDiscount) > 0 && cp.type !== 'amount') parts.push(`tối đa ${fmt(cp.maxDiscount)}đ`);
    if (Number(cp.minOrder) > 0) parts.push(`cho đơn từ ${fmt(cp.minOrder)}đ`);
    return parts.join(' ');
}

function fmtDateVN(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

// Mã đã dùng trước đó chưa (chỉ kiểm tra với mã oncePerUser và khi đã đăng nhập)
async function couponUsedBefore(cp) {
    if (!cp.oncePerUser || !state.currentUser) return false;
    try {
        const mine = await backend.listOrders(state.currentUser, false);
        return mine.some(o => o.couponCode === cp.code && o.status !== STATUS.REFUNDED);
    } catch (e) {
        console.warn('Không kiểm tra được lịch sử dùng mã', e);
        return false;
    }
}

function setCouponMsg(text, type) {
    const el = document.getElementById('couponMsg');
    if (!el) return;
    if (!text) { el.classList.add('hidden'); el.textContent = ''; return; }
    el.textContent = text;
    el.className = 'coupon-msg ' + (type === 'error' ? 'is-error' : type === 'warn' ? 'is-warn' : 'is-ok');
}

async function applyCoupon(codeArg) {
    const input = document.getElementById('couponInput');
    const code = String(codeArg !== undefined ? codeArg : (input ? input.value : '')).trim().toUpperCase();
    if (!code) { setCouponMsg('Vui lòng nhập mã giảm giá.', 'error'); return false; }

    const cp = findCoupon(code);
    if (!cp) { setCouponMsg('Mã giảm giá không tồn tại.', 'error'); return false; }
    if (couponExpired(cp)) { setCouponMsg('Mã giảm giá đã hết hạn.', 'error'); return false; }
    if (await couponUsedBefore(cp)) { setCouponMsg('Bạn đã sử dụng mã này rồi.', 'error'); return false; }

    state.couponCode = cp.code;
    lsSet('ebook_coupon', cp.code);
    if (input) input.value = '';
    renderCartModal();
    showToast(`Đã áp dụng mã ${cp.code}`, 'success');
    return true;
}

function removeCoupon() {
    state.couponCode = '';
    lsSet('ebook_coupon', '');
    setCouponMsg('', '');
    renderCartModal();
}

// Tính lại và hiển thị tạm tính / giảm giá / tổng tiền trong giỏ hàng
function renderCartTotals(subtotal) {
    let cp = state.couponCode ? findCoupon(state.couponCode) : null;
    let discount = 0;
    let warn = '';

    if (state.couponCode && (!cp || couponExpired(cp))) {
        warn = 'Mã giảm giá không còn hiệu lực nên đã được gỡ.';
        state.couponCode = '';
        lsSet('ebook_coupon', '');
        cp = null;
    }
    if (cp) {
        const minOrder = Number(cp.minOrder) || 0;
        if (subtotal < minOrder) warn = `Mua thêm ${fmt(minOrder - subtotal)} VNĐ để dùng mã ${cp.code}.`;
        else discount = couponDiscount(cp, subtotal);
    }

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('cartSubtotal', `${fmt(subtotal)} VNĐ`);
    set('cartTotalPrice', `${fmt(subtotal - discount)} VNĐ`);
    set('cartDiscountLabel', cp ? `Giảm giá (${cp.code}):` : 'Giảm giá:');
    set('cartDiscountAmount', `-${fmt(discount)} VNĐ`);
    set('appliedCouponCode', cp ? cp.code : '');

    const row = document.getElementById('cartDiscountRow');
    if (row) row.classList.toggle('hidden', !(cp && discount > 0));
    const box = document.getElementById('appliedCouponBox');
    if (box) box.classList.toggle('hidden', !cp);
    if (warn) setCouponMsg(warn, 'warn');
    else if (cp) setCouponMsg('', '');

    // gợi ý các mã đang có hiệu lực
    const sug = document.getElementById('couponSuggestions');
    if (sug) {
        const active = getCoupons().filter(c => !couponExpired(c) && (!cp || c.code !== cp.code));
        sug.innerHTML = active.map(c =>
            `<button type="button" onclick="applyCoupon('${esc(c.code)}')" class="coupon-chip">${esc(c.code)} <span class="coupon-chip__value">${esc(couponBadge(c))}</span></button>`
        ).join('');
    }
    return { subtotal, discount, total: subtotal - discount, coupon: cp };
}

function copyCoupon(code) {
    const done = () => showToast(`Đã sao chép mã ${code}`, 'success');
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(() => fallbackCopy(code, done));
    } else {
        fallbackCopy(code, done);
    }
}

function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { showToast(`Mã của bạn: ${text}`, 'info'); }
    document.body.removeChild(ta);
}

async function useCoupon(code) {
    const ok = await applyCoupon(code);
    if (!ok) { showToast(document.getElementById('couponMsg')?.textContent || 'Không áp dụng được mã này.', 'error'); return; }
    if (state.cart.length === 0) {
        showToast('Mã đã được lưu. Hãy thêm sách vào giỏ để được giảm giá!', 'info');
        return;
    }
    const modal = document.getElementById('cartModal');
    if (modal && modal.classList.contains('hidden')) toggleCartModal();
}

// --- ĐIỀU HƯỚNG TỪ CHÂN TRANG ---
function goTab(tabId) {
    switchTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goPromo() {
    switchTab('home');
    setTimeout(() => {
        const el = document.getElementById('homeCouponSection');
        if (el && !el.classList.contains('hidden')) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
}

function addToCart(bookId) {
    const book = findBook(bookId);
    if (!book) return;

    if (book.stock <= 0) {
        showToast("Sách đã hết hàng trong kho!", "info");
        return;
    }

    const existing = state.cart.find(c => c.id === String(book.id));
    if (existing) {
        if (existing.qty >= book.stock) {
            showToast(`Kho chỉ còn ${book.stock} quyển "${book.title}".`, "info");
            return;
        }
        existing.qty += 1;
    } else {
        state.cart.push({ id: String(book.id), title: book.title, price: book.price, qty: 1, cover: book.cover });
    }

    saveCart();
    showToast(`Đã thêm "${book.title}" vào giỏ hàng!`, "success");
}

function saveCart() {
    lsSet('ebook_cart', state.cart);
    updateCartBadge();
    renderCartModal();
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    const totalQty = state.cart.reduce((acc, item) => acc + item.qty, 0);
    if (badge) {
        badge.textContent = totalQty;
        badge.classList.toggle('hidden', totalQty === 0);
    }
}

function toggleCartModal() {
    renderCartModal();
    document.getElementById('cartModal').classList.toggle('hidden');
}

function renderCartModal() {
    const list = document.getElementById('cartItemsList');
    const totalPriceEl = document.getElementById('cartTotalPrice');
    if (!list || !totalPriceEl) return;

    if (state.cart.length === 0) {
        list.innerHTML = `<p class="empty-note">Giỏ hàng đang trống.</p>`;
        renderCartTotals(0);
        return;
    }

    let total = 0;
    list.innerHTML = state.cart.map((item, idx) => {
        total += item.price * item.qty;
        return `
            <div class="cart-item">
                <div class="row-gap-3">
                    <img src="${esc(item.cover)}" class="cart-item__cover">
                    <div>
                        <h4 class="cart-item__title">${esc(item.title)}</h4>
                        <p class="caption-xs">${fmt(item.price)} VNĐ x ${item.qty}</p>
                    </div>
                </div>
                <button onclick="removeFromCart(${idx})" class="cart-item__remove">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    }).join('');

    renderCartTotals(total);
}

function removeFromCart(index) {
    state.cart.splice(index, 1);
    saveCart();
}

async function handleCheckout() {
    if (state.cart.length === 0) {
        showToast("Giỏ hàng đang trống!", "info");
        return;
    }
    if (!state.currentUser) {
        toggleCartModal();
        openAuthModal();
        showToast("Vui lòng đăng nhập để thanh toán.", "info");
        return;
    }

    const btn = document.getElementById('checkoutBtn');
    if (btn) btn.disabled = true;

    try {
        await loadBooks(); // lấy tồn kho và giá mới nhất

        const items = [];
        for (const c of state.cart) {
            const book = findBook(c.id);
            if (!book) { showToast(`Sách "${c.title}" không còn trong thư viện.`, 'error'); return; }
            if (book.stock < c.qty) { showToast(`"${book.title}" chỉ còn ${book.stock} quyển trong kho.`, 'error'); return; }
            items.push({ id: String(book.id), title: book.title, price: book.price, qty: c.qty });
        }

        const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
        let discount = 0;
        let couponCode = '';
        if (state.couponCode) {
            const cp = findCoupon(state.couponCode);
            let err = '';
            if (!cp) err = 'Mã giảm giá không còn hiệu lực.';
            else if (couponExpired(cp)) err = `Mã ${cp.code} đã hết hạn.`;
            else if (subtotal < (Number(cp.minOrder) || 0)) err = `Đơn hàng cần tối thiểu ${fmt(cp.minOrder)} VNĐ để dùng mã ${cp.code}.`;
            else if (await couponUsedBefore(cp)) err = `Bạn đã sử dụng mã ${cp.code} rồi.`;
            if (err) { showToast(err, 'error'); renderCartModal(); return; }
            discount = couponDiscount(cp, subtotal);
            couponCode = cp.code;
        }
        const total = subtotal - discount;
        const orderId = `EB-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 90)}`;
        const order = {
            id: orderId,
            uid: state.currentUser.uid,
            email: state.currentUser.email,
            customerName: state.currentUser.name,
            items,
            itemsText: items.map(i => `${i.title} x${i.qty}`).join(', '),
            subtotal,
            discount,
            couponCode,
            total,
            method: document.getElementById('paymentMethod').value,
            status: STATUS.PENDING,
            date: new Date().toISOString().split('T')[0],
            createdAt: Date.now()
        };

        await backend.createOrder(order);

        state.cart = [];
        state.couponCode = '';
        lsSet('ebook_coupon', '');
        saveCart();
        toggleCartModal();

        // Gửi email xác nhận đơn (nếu đã cấu hình EmailJS), không chặn luồng thanh toán
        sendEmail('orderTemplateId', {
            to_email: order.email, to_name: order.customerName, order_id: order.id,
            items: order.itemsText, total: fmt(order.total) + ' VNĐ', method: order.method, status: order.status,
            discount: fmt(order.discount) + ' VNĐ', coupon: order.couponCode || ''
        }).catch(err => console.warn('Không gửi được email đơn hàng', err));

        showToast(`Đã tạo đơn ${orderId}. Hãy thanh toán để hoàn tất!`, "success");
        showPayment(order.id, order);
    } catch (err) {
        console.error(err);
        showToast('Không thể tạo đơn hàng: ' + errMsg(err), 'error');
    } finally {
        if (btn) btn.disabled = false;
    }
}

// --- PAYMENT MODAL ---
function showPayment(orderId, orderObj) {
    const order = orderObj || state.orders.find(o => o.id === orderId);
    if (!order) return;
    state.pendingOrder = order;

    const p = CFG.payment || {};
    let html = '';

    if (order.method === 'momo') {
        html += p.momoPhone
            ? `<p class="body-sm">Chuyển tiền qua <b>MoMo</b> tới số: <b class="mono-accent-lg">${esc(p.momoPhone)}</b>${p.momoName ? ` (${esc(p.momoName)})` : ''}</p>`
            : `<p class="warn-text">Quản trị viên chưa cấu hình số MoMo. Vui lòng chọn VietQR hoặc liên hệ hỗ trợ.</p>`;
    } else if (p.bankId && p.accountNo) {
        const qr = `https://img.vietqr.io/image/${encodeURIComponent(p.bankId)}-${encodeURIComponent(p.accountNo)}-compact2.png?amount=${order.total}&addInfo=${encodeURIComponent(order.id)}&accountName=${encodeURIComponent(p.accountName || '')}`;
        html += `<img src="${qr}" alt="Mã VietQR" class="qr-image">
                 <p class="payment-bank">Ngân hàng <b>${esc(p.bankId)}</b> · STK <b class="mono">${esc(p.accountNo)}</b>${p.accountName ? ` · ${esc(p.accountName)}` : ''}</p>`;
    } else {
        html += `<p class="warn-text">Quản trị viên chưa cấu hình tài khoản ngân hàng nhận tiền (xem config.js).</p>`;
    }

    const discountLine = order.discount > 0
        ? `<p class="caption">Tạm tính ${fmt(order.subtotal)} VNĐ − giảm ${fmt(order.discount)} VNĐ (mã <b class="mono">${esc(order.couponCode)}</b>)</p>`
        : '';
    html += `<div class="payment-summary">
                ${discountLine}
                <p>Số tiền: <b class="icon-accent">${fmt(order.total)} VNĐ</b></p>
                <p>Nội dung chuyển khoản: <b class="mono">${esc(order.id)}</b></p>
             </div>
             <p class="payment-note">Đơn sẽ chuyển sang "Đã thanh toán" sau khi quản trị viên kiểm tra giao dịch của bạn.</p>`;

    document.getElementById('payOrderId').textContent = order.id;
    document.getElementById('payBody').innerHTML = html;
    document.getElementById('paymentModal').classList.remove('hidden');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.add('hidden');
}

function finishPayment() {
    closePaymentModal();
    showToast('Đã ghi nhận. Chúng tôi sẽ xác nhận đơn sau khi kiểm tra giao dịch.', 'info');
    switchTab('orders');
}

// --- ORDERS (LỊCH SỬ GIAO DỊCH & HOÀN TIỀN) ---
function statusBadge(status) {
    const cls = {
        [STATUS.PENDING]: 'status-pending',
        [STATUS.PAID]: 'status-paid',
        [STATUS.REFUND_REQ]: 'status-refund-req',
        [STATUS.REFUNDED]: 'status-refunded',
        [STATUS.REFUND_REJECTED]: 'status-rejected'
    }[status] || 'status-default';
    return `<span class="status-badge ${cls}">${esc(status)}</span>`;
}

async function renderOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    if (!state.currentUser) {
        tbody.innerHTML = `<tr><td colspan="6" class="table-empty">Vui lòng <button onclick="openAuthModal()" class="link-underline">đăng nhập</button> để xem lịch sử giao dịch.</td></tr>`;
        return;
    }

    tbody.innerHTML = `<tr><td colspan="6" class="table-empty"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải...</td></tr>`;

    try {
        state.orders = await backend.listOrders(state.currentUser, false);
    } catch (err) {
        console.error(err);
        tbody.innerHTML = `<tr><td colspan="6" class="table-error">${esc(errMsg(err))}</td></tr>`;
        return;
    }

    if (state.orders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="table-empty">Chưa có đơn hàng nào.</td></tr>`;
        return;
    }

    tbody.innerHTML = state.orders.map(order => `
        <tr class="table-row">
            <td class="cell-id">${esc(order.id)}</td>
            <td class="cell-items">${esc(order.itemsText)}</td>
            <td class="cell-sm">${esc(order.date)}</td>
            <td class="cell-total">${fmt(order.total)} VNĐ${order.discount > 0 ? `<div class="cell-coupon-note">Mã ${esc(order.couponCode)}: -${fmt(order.discount)}</div>` : ''}</td>
            <td class="th-cell">${statusBadge(order.status)}</td>
            <td class="th-cell-right">
                ${order.status === STATUS.PENDING
                    ? `<button onclick="showPayment('${esc(order.id)}')" class="action-link">Thanh toán / Xem mã QR</button>`
                    : order.status === STATUS.PAID
                        ? `<button onclick="requestRefund('${esc(order.id)}')" class="action-link-danger">Yêu cầu hoàn tiền</button>`
                        : '<span class="caption-light">N/A</span>'}
            </td>
        </tr>
    `).join('');
}

async function requestRefund(orderId) {
    if (!confirm(`Gửi yêu cầu hoàn tiền cho đơn ${orderId}?`)) return;
    try {
        await backend.applyOrderUpdate(orderId, { status: STATUS.REFUND_REQ }, []);
        showToast("Đã gửi yêu cầu hoàn tiền cho đơn hàng!", "info");
        renderOrdersTable();
    } catch (err) {
        console.error(err);
        showToast('Không gửi được yêu cầu: ' + errMsg(err), 'error');
    }
}

// --- FEEDBACK & CONTACT ---
async function handleSendFeedback(e) {
    e.preventDefault();
    const form = e.target;
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value;
    const message = document.getElementById('contactMessage').value.trim();
    const btn = form.querySelector('button[type="submit"]');

    if (btn) btn.disabled = true;
    try {
        await backend.addFeedback({
            name, email, subject, message,
            date: new Date().toISOString().split('T')[0],
            createdAt: Date.now()
        });

        let mailed = false;
        try {
            mailed = await sendEmail('feedbackTemplateId', { from_name: name, from_email: email, subject, message });
        } catch (mailErr) {
            console.warn('Gửi email thất bại', mailErr);
        }

        form.reset();
        renderUserAuthUI(); // điền lại tên/email nếu đang đăng nhập
        showToast(mailed
            ? "Đã gửi phản hồi và email tới ban quản trị!"
            : "Đã gửi phản hồi tới ban quản trị!", "success");
    } catch (err) {
        console.error(err);
        showToast('Không gửi được phản hồi: ' + errMsg(err), 'error');
    } finally {
        if (btn) btn.disabled = false;
    }
}

// --- ADMIN DASHBOARD ---
async function renderAdminDashboard() {
    if (!isAdminUser(state.currentUser)) return;

    try {
        [state.allOrders, state.feedbacks] = await Promise.all([
            backend.listOrders(state.currentUser, true),
            backend.listFeedbacks()
        ]);
    } catch (err) {
        console.error(err);
        showToast('Không tải được dữ liệu quản trị: ' + errMsg(err), 'error');
    }

    document.getElementById('adminTotalTitles').textContent = BOOKS_DATA.length;

    const totalStock = BOOKS_DATA.reduce((acc, b) => acc + (b.stock || 0), 0);
    document.getElementById('adminTotalStock').textContent = `${totalStock} quyển`;

    const lowStockCount = BOOKS_DATA.filter(b => b.stock < 5).length;
    document.getElementById('adminLowStock').textContent = `${lowStockCount} sách`;

    const refunds = state.allOrders.filter(o => o.status === STATUS.REFUND_REQ).length;
    document.getElementById('adminRefundRequests').textContent = `${refunds} đơn`;

    const seedArea = document.getElementById('adminSeedArea');
    if (seedArea) {
        const legacyCount = BOOKS_DATA.filter(b => b._legacyChapters).length;
        seedArea.innerHTML = (BOOKS_DATA.length === 0
            ? `<button onclick="seedSampleBooks()" class="btn-seed"><i class="fa-solid fa-cloud-arrow-up"></i> Nạp 5 sách mẫu vào thư viện</button>`
            : '')
            + (legacyCount > 0
                ? `<button onclick="migrateContent()" class="btn-seed"><i class="fa-solid fa-lock"></i> Bảo vệ nội dung ${legacyCount} sách (chỉ người mua mới đọc được)</button>`
                : '');
    }

    const tbody = document.getElementById('adminBookTableBody');
    if (tbody) {
        tbody.innerHTML = BOOKS_DATA.map(book => `
            <tr class="table-row">
                <td class="cell-book">
                    <img src="${esc(book.cover)}" class="admin-book__cover">
                    <div>
                        <h4 class="admin-book__title">${esc(book.title)}</h4>
                        <p class="caption-xs-muted">${esc(book.author)}</p>
                    </div>
                </td>
                <td class="cell-sm">${esc(book.category)}</td>
                <td class="cell-price">${fmt(book.price)} VNĐ</td>
                <td class="cell-price ${book.stock < 5 ? 'text-danger' : 'text-success'}">${book.stock}</td>
                <td class="cell-actions">
                    <button onclick="editBook('${esc(book.id)}')" class="action-link">Sửa</button>
                    <button onclick="addStock('${esc(book.id)}', 10)" class="btn-mini-indigo">+10 Kho</button>
                    <button onclick="deleteBook('${esc(book.id)}')" class="action-link-danger">Xóa</button>
                </td>
            </tr>
        `).join('');
    }

    const ordersBody = document.getElementById('adminOrdersTableBody');
    if (ordersBody) {
        if (state.allOrders.length === 0) {
            ordersBody.innerHTML = `<tr><td colspan="6" class="table-empty-sm">Chưa có đơn hàng nào.</td></tr>`;
        } else {
            ordersBody.innerHTML = state.allOrders.map(o => `
                <tr class="table-row">
                    <td class="cell-id-sm">${esc(o.id)}</td>
                    <td class="cell-text-sm">${esc(o.email)}</td>
                    <td class="cell-text-sm">${esc(o.itemsText)}</td>
                    <td class="cell-total-sm">${fmt(o.total)} VNĐ${o.discount > 0 ? `<div class="cell-coupon-note">Mã ${esc(o.couponCode)}: -${fmt(o.discount)}</div>` : ''}</td>
                    <td class="th-cell-sm">${statusBadge(o.status)}</td>
                    <td class="cell-actions-sm">
                        ${o.status === STATUS.PENDING ? `<button onclick="adminConfirmPayment('${esc(o.id)}')" class="btn-mini-green">Xác nhận đã thu tiền</button>` : ''}
                        ${o.status === STATUS.REFUND_REQ ? `
                            <button onclick="adminResolveRefund('${esc(o.id)}', true)" class="btn-mini-sky">Duyệt hoàn tiền</button>
                            <button onclick="adminResolveRefund('${esc(o.id)}', false)" class="action-link-danger">Từ chối</button>` : ''}
                    </td>
                </tr>
            `).join('');
        }
    }

    const feedbacksList = document.getElementById('adminFeedbacksList');
    if (feedbacksList) {
        if (state.feedbacks.length === 0) {
            feedbacksList.innerHTML = `<p class="caption-light">Chưa có phản hồi nào.</p>`;
        } else {
            feedbacksList.innerHTML = state.feedbacks.map(f => `
                <div class="feedback-item">
                    <div class="row-between-strong">
                        <span>${esc(f.name)} (${esc(f.email)})</span>
                        <span class="feedback-item__date">${esc(f.date)}</span>
                    </div>
                    <p class="feedback-item__subject">${esc(f.subject)}</p>
                    <p class="feedback-item__message">${esc(f.message)}</p>
                </div>
            `).join('');
        }
    }
}

async function adminConfirmPayment(orderId) {
    const order = state.allOrders.find(o => o.id === orderId);
    if (!order) return;
    if (!confirm(`Xác nhận đã nhận ${fmt(order.total)} VNĐ cho đơn ${orderId}? Kho sách sẽ được trừ tương ứng.`)) return;

    const changes = order.items.filter(i => findBook(i.id)).map(i => ({ id: String(i.id), delta: -i.qty }));
    // Cấp quyền đọc sách cho khách (cùng giao dịch với việc đổi trạng thái đơn)
    const access = { uid: order.uid, grant: order.items.map(i => String(i.id)) };
    try {
        await backend.applyOrderUpdate(orderId, { status: STATUS.PAID }, changes, access);
        showToast('Đã xác nhận thanh toán, trừ kho và mở quyền đọc cho khách.', 'success');
        await loadBooks();
        renderAdminDashboard();
    } catch (err) {
        console.error(err);
        showToast('Lỗi: ' + errMsg(err), 'error');
    }
}

async function adminResolveRefund(orderId, approve) {
    const order = state.allOrders.find(o => o.id === orderId);
    if (!order) return;
    const msg = approve
        ? `Duyệt hoàn tiền ${fmt(order.total)} VNĐ cho đơn ${orderId}? (Bạn cần tự chuyển trả tiền cho khách; kho sẽ được cộng lại.)`
        : `Từ chối yêu cầu hoàn tiền đơn ${orderId}?`;
    if (!confirm(msg)) return;

    const changes = approve ? order.items.filter(i => findBook(i.id)).map(i => ({ id: String(i.id), delta: i.qty })) : [];
    // Duyệt hoàn tiền -> thu hồi quyền đọc, trừ những sách khách còn sở hữu qua đơn khác
    let access = null;
    if (approve) {
        const stillOwned = new Set();
        state.allOrders
            .filter(o => o.id !== orderId && o.uid === order.uid && OWNING_STATUSES.includes(o.status))
            .forEach(o => (o.items || []).forEach(i => stillOwned.add(String(i.id))));
        access = { uid: order.uid, revoke: order.items.map(i => String(i.id)).filter(id => !stillOwned.has(id)) };
    }
    try {
        await backend.applyOrderUpdate(orderId, { status: approve ? STATUS.REFUNDED : STATUS.REFUND_REJECTED }, changes, access);
        showToast(approve ? 'Đã duyệt hoàn tiền và cộng lại kho.' : 'Đã từ chối yêu cầu hoàn tiền.', 'info');
        await loadBooks();
        renderAdminDashboard();
    } catch (err) {
        console.error(err);
        showToast('Lỗi: ' + errMsg(err), 'error');
    }
}

async function seedSampleBooks() {
    try {
        await backend.seedBooks(SAMPLE_BOOKS);
        showToast('Đã nạp sách mẫu vào thư viện!', 'success');
        await loadBooks();
        renderAdminDashboard();
    } catch (err) {
        console.error(err);
        showToast('Lỗi: ' + errMsg(err), 'error');
    }
}

// Chuyển sách cũ (nội dung nằm công khai trong document sách) sang kho bảo mật
// và cấp quyền đọc cho những khách đã có đơn "Đã thanh toán".
async function migrateContent() {
    if (!isAdminUser(state.currentUser)) return;
    const legacy = BOOKS_DATA.filter(b => b._legacyChapters);
    if (!legacy.length) { showToast('Không có sách nào cần chuyển đổi.', 'info'); return; }
    if (!confirm(`Chuyển nội dung ${legacy.length} sách sang kho bảo mật và cấp quyền đọc cho khách đã mua?\n(Hãy chắc chắn bạn đã dán Firestore Rules mới trước.)`)) return;

    try {
        for (const b of legacy) {
            const { _legacyChapters, ...rest } = b;
            await backend.saveBook({ ...rest, chapters: _legacyChapters });
        }

        const orders = await backend.listOrders(state.currentUser, true);
        const byUser = {};
        orders.filter(o => OWNING_STATUSES.includes(o.status)).forEach(o => {
            if (!byUser[o.uid]) byUser[o.uid] = new Set();
            (o.items || []).forEach(i => byUser[o.uid].add(String(i.id)));
        });
        for (const uid of Object.keys(byUser)) {
            await backend.setAccess(uid, [...byUser[uid]], [], 'migrate');
        }

        contentCache = {};
        await loadBooks();
        renderAdminDashboard();
        showToast(`Đã bảo vệ nội dung ${legacy.length} sách và cấp quyền cho ${Object.keys(byUser).length} khách.`, 'success');
    } catch (err) {
        console.error(err);
        showToast('Lỗi chuyển đổi: ' + errMsg(err), 'error');
    }
}

async function addStock(bookId, amount) {
    try {
        await backend.addStock(String(bookId), amount);
        await loadBooks();
        renderAdminDashboard();
        showToast(`Đã cộng thêm ${amount} quyển vào kho!`, "success");
    } catch (err) {
        console.error(err);
        showToast('Lỗi: ' + errMsg(err), 'error');
    }
}

async function deleteBook(bookId) {
    const book = findBook(bookId);
    if (!confirm(`Xóa sách "${book ? book.title : bookId}" khỏi hệ thống?`)) return;
    try {
        await backend.deleteBook(String(bookId));
        await loadBooks();
        renderAdminDashboard();
        showToast("Đã xóa sách khỏi hệ thống!", "info");
    } catch (err) {
        console.error(err);
        showToast('Lỗi: ' + errMsg(err), 'error');
    }
}

function openAddBookModal() {
    document.getElementById('addBookModal').classList.remove('hidden');
}

function closeAddBookModal() {
    document.getElementById('addBookModal').classList.add('hidden');
    if (state.editingBookId) { // thoát chế độ sửa: trả form về như lúc thêm sách mới
        state.editingBookId = null;
        document.querySelector('#addBookModal form').reset();
        setAddBookModalTexts(false);
    }
}

function setAddBookModalTexts(editing) {
    const title = document.querySelector('#addBookModal .modal-title-lg');
    const btn = document.querySelector('#addBookModal .btn-submit-md');
    if (title) title.textContent = editing ? 'Sửa Thông Tin Sách' : 'Thêm Sách Mới Vao Kho';
    if (btn) btn.textContent = editing ? 'Lưu Thay Đổi' : 'Lưu Vào Thư Viện';
}

// Mở form thêm sách với thông tin của sách đã có (giữ nguyên mã sách -> đơn hàng, giỏ hàng, quyền đọc không bị ảnh hưởng)
async function editBook(bookId) {
    if (!isAdminUser(state.currentUser)) return;
    const book = findBook(bookId);
    if (!book) return;
    let chapters;
    try {
        chapters = await getChapters(book);
    } catch (err) {
        console.error(err);
        showToast('Không tải được nội dung sách để sửa: ' + errMsg(err), 'error');
        return;
    }
    const set = (id, v) => { document.getElementById(id).value = v; };
    set('adminBookTitle', book.title || '');
    set('adminBookAuthor', book.author || '');
    set('adminBookCategory', book.category || 'Văn học');
    set('adminBookPrice', book.price != null ? book.price : 0);
    set('adminBookStock', book.stock != null ? book.stock : 0);
    set('adminBookCover', book.cover || '');
    set('adminBookDesc', book.description || '');
    // Mỗi chương bắt đầu bằng dòng "## Tên chương" (cùng định dạng khi thêm sách)
    set('adminBookContent', chapters.map(c => `## ${c.title}\n${(c.content || []).join('\n')}`).join('\n\n'));
    state.editingBookId = String(book.id);
    setAddBookModalTexts(true);
    document.getElementById('addBookModal').classList.remove('hidden');
}

// Tách nội dung ô "Nội dung" thành nhiều chương.
// Dòng bắt đầu bằng "##" là tên chương mới; các dòng bên dưới là các đoạn văn của chương đó.
// Phần chữ đứng trước dòng "##" đầu tiên (nếu có) thuộc "Chương 1: Mở đầu".
// Không có dòng "##" nào -> 1 chương như trước đây.
function parseChapters(text) {
    const PLACEHOLDER = 'Nội dung đang được cập nhật...';
    const chapters = [];
    let cur = null;
    const flush = () => {
        if (!cur) return;
        if (!cur.content.length) cur.content = [PLACEHOLDER];
        chapters.push(cur);
        cur = null;
    };
    String(text || '').split(/\r?\n/).forEach(raw => {
        const line = raw.trim();
        if (!line) return;
        const m = line.match(/^##(?!#)\s*(.*)$/);
        if (m) {
            flush();
            cur = { title: m[1].trim() || `Chương ${chapters.length + 1}`, content: [] };
        } else {
            if (!cur) cur = { title: 'Chương 1: Mở đầu', content: [] };
            cur.content.push(line);
        }
    });
    flush();
    return chapters.length ? chapters : [{ title: 'Chương 1: Mở đầu', content: [PLACEHOLDER] }];
}

async function handleSaveBook(e) {
    e.preventDefault();
    const form = e.target;
    const title = document.getElementById('adminBookTitle').value.trim();
    const author = document.getElementById('adminBookAuthor').value.trim();
    const category = document.getElementById('adminBookCategory').value;
    const price = parseInt(document.getElementById('adminBookPrice').value) || 0;
    const stock = parseInt(document.getElementById('adminBookStock').value) || 0;
    const cover = document.getElementById('adminBookCover').value.trim() || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60';
    const description = document.getElementById('adminBookDesc').value.trim() || 'Mô tả đang được cập nhật.';
    const chapters = parseChapters(document.getElementById('adminBookContent').value);

    // Mỗi document Firestore tối đa 1 MB: báo sớm thay vì để lưu thất bại
    if (new TextEncoder().encode(JSON.stringify(chapters)).length > 900000) {
        showToast('Nội dung quá dài (vượt khoảng 900 KB văn bản). Hãy rút bớt hoặc chia thành nhiều sách.', 'error');
        return;
    }

    // Đang sửa: giữ nguyên mã sách, điểm đánh giá, lượt xem, ngày tạo; chỉ cập nhật các trường trong form
    const existing = state.editingBookId ? findBook(state.editingBookId) : null;
    const isEdit = !!existing;
    const { _legacyChapters, ...base } = existing || {};
    const newBook = {
        ...base,
        id: isEdit ? String(existing.id) : String(Date.now()),
        title, author, category, price, stock,
        rating: isEdit && existing.rating != null ? existing.rating : 5.0,
        views: isEdit && existing.views != null ? existing.views : "1.0K",
        cover, description,
        createdAt: isEdit && existing.createdAt ? existing.createdAt : Date.now(),
        chapters
    };

    try {
        await backend.saveBook(newBook);
        delete contentCache[String(newBook.id)]; // lần đọc sau tải lại nội dung mới
        form.reset();
        closeAddBookModal();
        await loadBooks();
        renderAdminDashboard();
        showToast(isEdit ? "Đã cập nhật sách thành công!"
            : chapters.length > 1 ? `Đã thêm sách mới (${chapters.length} chương) thành công!` : "Đã thêm sách mới thành công!", "success");
    } catch (err) {
        console.error(err);
        showToast('Không lưu được sách: ' + errMsg(err), 'error');
    }
}

// --- STATS SYSTEM ---
function updateStats() {
    const readBooksCount = Object.keys(state.readingProgress).length;
    document.getElementById('statReading').textContent = `${readBooksCount} cuốn`;

    let finishedCount = 0;
    Object.keys(state.readingProgress).forEach(bookId => {
        const book = findBook(bookId);
        if (book && state.readingProgress[bookId].chapterIndex === chapterCountOf(book) - 1) {
            finishedCount++;
        }
    });
    document.getElementById('statFinished').textContent = `${finishedCount} cuốn`;
    document.getElementById('statTime').textContent = `${(readBooksCount * 0.5).toFixed(1)} giờ`;

    const container = document.getElementById('continueReadingList');
    const readingBookIds = Object.keys(state.readingProgress);

    if (readingBookIds.length === 0) {
        container.innerHTML = `<p class="empty-italic">Chưa có tiến trình đọc nào.</p>`;
        return;
    }

    container.innerHTML = readingBookIds.map(id => {
        const book = findBook(id);
        if (!book) return '';
        const prog = state.readingProgress[id];
        const chapterTitle = (contentCache[String(id)] && contentCache[String(id)][prog.chapterIndex]?.title) || `Chương ${prog.chapterIndex + 1}`;

        return `
            <div class="continue-item">
                <div class="row-spaced">
                    <img src="${esc(book.cover)}" class="continue-item__cover">
                    <div>
                        <h4 class="continue-item__title">${esc(book.title)}</h4>
                        <p class="caption">Đang đọc: ${esc(chapterTitle)}</p>
                    </div>
                </div>
                <button onclick="openReader('${esc(book.id)}')" class="btn-continue">
                    Đọc tiếp
                </button>
            </div>
        `;
    }).join('');
}

// --- TOAST NOTIFICATIONS ---
let toastTimer = null;
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const msgEl = document.getElementById('toastMessage');
    const iconEl = document.getElementById('toastIcon');
    if (!toast) return;

    msgEl.textContent = message;

    if (type === 'success') {
        iconEl.className = 'fa-solid fa-circle-check toast-icon toast-icon--success';
    } else if (type === 'error') {
        iconEl.className = 'fa-solid fa-circle-exclamation toast-icon toast-icon--error';
    } else {
        iconEl.className = 'fa-solid fa-circle-info toast-icon toast-icon--info';
    }

    toast.classList.remove('hidden');
    toast.classList.add('is-visible');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
        setTimeout(() => toast.classList.add('hidden'), 300);
    }, 4500);
}

// --- INITIALIZATION ---
window.addEventListener('DOMContentLoaded', async () => {
    renderCategoryFilters();
    renderUserAuthUI();
    updateCartBadge();
    const fy = document.getElementById('footerYear');
    if (fy) fy.textContent = new Date().getFullYear();
    filterAndRenderBooks(); // hiển thị "Đang tải..."
    switchTab('home');

    backend = await createBackend();

    backend.onAuth(onAuthChanged);
    await loadBooks();
});

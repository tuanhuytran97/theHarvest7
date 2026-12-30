/**
 * pending_images.js — Gắn Ảnh → AI Bóc Tách Đơn Hàng → Đối Chiếu Chỉnh Sửa → Duyệt & Lưu Google Sheet
 * Lưu ảnh + dữ liệu đơn AI bóc tách trong IndexedDB.
 * Cho phép gắn ảnh trực tiếp (Chọn file / Kéo thả / Ctrl+V), AI tự động bóc tách thành đơn,
 * xem song song ảnh gốc & bảng mặt hàng để chỉnh sửa, rồi bấm Duyệt để lưu thẳng vào Sheet qua FIFO Queue.
 */

(function () {
    'use strict';

    const DB_NAME = 'theHarvest7_PendingImages';
    const DB_VERSION = 1;
    const STORE_NAME = 'pending';

    let currentView = 'list'; // 'list' | 'detail'
    let activeRecordId = null;
    let activeRotation = 0;

    // ─── IndexedDB helpers ───────────────────────────────────────────────────

    function openDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    store.createIndex('savedAt', 'savedAt', { unique: false });
                }
            };
            req.onsuccess = (e) => resolve(e.target.result);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    function dbPut(db, record) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(record);
            tx.oncomplete = () => resolve();
            tx.onerror = (e) => reject(e.target.error);
        });
    }

    function dbGet(db, id) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).get(id);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    function dbGetAll(db) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    function dbDelete(db, id) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = (e) => reject(e.target.error);
        });
    }

    function dbClear(db) {
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).clear();
            tx.oncomplete = () => resolve();
            tx.onerror = (e) => reject(e.target.error);
        });
    }

    // ─── Utilities ───────────────────────────────────────────────────────────

    function escHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtVND(num) {
        const n = Number(num) || 0;
        return new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' ₫';
    }

    function getTodayIso() {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    function isoToVNDate(isoStr) {
        if (!isoStr || !String(isoStr).includes('-')) {
            const now = new Date();
            return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
        }
        const [y, m, d] = String(isoStr).split('-');
        return `${d}/${m}/${y}`;
    }

    function normalizePrice(rawPrice) {
        let p = parseFloat(String(rawPrice || '0').replace(/[^\d.]/g, '')) || 0;
        if (p > 0 && p < 100) p = p * 100; // "x 18" -> 1800, "x 25" -> 2500
        else if (p >= 100 && p < 500) p = p * 100; // hiếm gặp
        return Math.round(p);
    }

    function appendStamp(note) {
        if (typeof window.appendEntryTimestamp === 'function') {
            return window.appendEntryTimestamp(note);
        }
        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        const stamp = `[Nhập lúc ${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}]`;
        const clean = String(note || '').trim();
        if (!clean) return stamp;
        return clean.includes('[Nhập lúc ') ? clean : `${clean} ${stamp}`;
    }

    function notifyToast(msg, type = 'success') {
        if (typeof window.showToast === 'function') {
            window.showToast(msg, type);
            return;
        }
        let toast = document.getElementById('pi-autosave-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'pi-autosave-toast';
            toast.style.cssText = `
                position:fixed; bottom:80px; right:20px; z-index:999999;
                background:linear-gradient(135deg,#10b981,#059669);
                color:white; padding:10px 16px; border-radius:12px;
                font-size:0.84rem; font-weight:700; box-shadow:0 4px 16px rgba(16,185,129,0.4);
                display:none; align-items:center; gap:8px; max-width:340px;
                transition:opacity 0.3s;
            `;
            document.body.appendChild(toast);
        }
        toast.style.background = type === 'error'
            ? 'linear-gradient(135deg,#ef4444,#dc2626)'
            : (type === 'info' ? 'linear-gradient(135deg,#6366f1,#4f46e5)' : 'linear-gradient(135deg,#10b981,#059669)');
        toast.innerHTML = msg;
        toast.style.display = 'flex';
        toast.style.opacity = '1';
        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => { toast.style.display = 'none'; }, 300);
        }, 3000);
    }

    // ─── AI Extraction (Gemini OCR) ──────────────────────────────────────────

    async function extractOrderFromImageAI(base64Data, mimeType) {
        if (typeof window.callGeminiAPI !== 'function') {
            throw new Error('Không tìm thấy hàm callGeminiAPI trong config.js!');
        }
        const currentYear = new Date().getFullYear();
        const prompt = `Bạn là trợ lý kế toán chuyên bóc tách hóa đơn / sổ tay viết tay bán hoa tươi Việt Nam.
Hãy phân tích hình ảnh đính kèm và trả về JSON chính xác theo cấu trúc sau:
{
  "buyer": "Tên khách hàng (nếu có ghi trên đầu giấy, nếu không thấy thì để chuỗi rỗng)",
  "date": "YYYY-MM-DD (nếu ảnh ghi ngày/tháng như 30/12 thì chuyển thành ${currentYear}-12-30, nếu không có ngày thì để chuỗi rỗng)",
  "orderType": "Farm",
  "note": "Ghi chú thêm nếu có trên giấy (nếu không thì để rỗng)",
  "items": [
    {
      "type": "Tên loại hoa chuẩn hóa",
      "qty": 100,
      "price": 2000
    }
  ]
}

QUY TẮC NHẬN DIỆN QUAN TRỌNG:
1. Tên loại hoa chuẩn hóa:
   - "pháp", "phap" -> "Pháp"
   - "Vitto", "vitto", "Vit to", "Vit", "Vito", "Vijo", "Vịto" -> "Vitto" (KHÔNG nhận diện thành "Vịt")
   - "Lạc", "Lạc Thần", "Lac", "Lac T", "Lae", "Lại" -> "Lạc Thần"
   - "Quốc Vương", "QV", "qv" -> "Quốc Vương"
   - "Trắng", "Trắng ủ", "Trắm", "Trang", "Trảy" -> "Trắng ủ"
   - "Hỷ", "Hý", "Hỷ s", "Hỷ Trứng", "Hy" -> "Hỷ Trứng"
   - "Ô Đỏ", "Xô Đỏ", "ô do", "o do" -> "Xô Đỏ"
   - "Keo", "kẹo" -> "Keo"
   - "Capu", "Caipu" -> "Capu"
   - "Ecu", "Equ", "Ecou" -> "Ecuador"
   - "HL", "HLan", "Hlam", "Hà Lan", "Vàng Hà Lan" -> "Vàng Hà Lan"
   - "Kem" -> "Kem"
   - "Simô", "Simo", "Simmo", "Sin" -> "Simmo"
   - "Ô Hồng", "ohg", "ôhg", "ô hg", "ôhy", "ôh" -> "Ô Hồng"
   - "Xô", "Xô ngoại", "xo" -> "Xô ngoại"
   - "Xô nội" -> "Xô nội"
   - "Victor Vàng" -> "Victor Vàng"

2. Quy tắc giá & ngoặc nhọn gộp nhiều loại hoa cùng giá:
   - Đơn giá ghi sau dấu "x" thường viết tắt theo đơn vị trăm đồng:
     * "x 20" -> 2000, "x 18" -> 1800, "x 15" -> 1500, "x 11" -> 1100, "x 25" -> 2500, "x 32" -> 3200.
     * Nếu ghi đầy đủ "x 2.500" hoặc "x 2500" -> 2500.
   - RẤT QUAN TRỌNG: Sổ tay hay dùng dấu ngoặc nhọn "}" gộp nhiều loại hoa chung 1 đơn giá. Ví dụ:
     Lạc 100 }
     QV   50 } 400 x 20 = 800
     Vito 250 }
     Phải tách thành 3 dòng riêng cùng đơn giá 2000:
     [{"type":"Lạc Thần","qty":100,"price":2000}, {"type":"Quốc Vương","qty":50,"price":2000}, {"type":"Vitto","qty":250,"price":2000}]
   - Không đưa dòng tiêu đề tên khách hay dòng tổng cộng vào mảng items.

Chỉ trả về JSON thuần túy, không kèm markdown.`;

        const payload = {
            contents: [{
                parts: [
                    { text: prompt },
                    { inline_data: { mime_type: mimeType || 'image/png', data: base64Data } }
                ]
            }],
            generationConfig: { responseMimeType: 'application/json' }
        };

        const result = await window.callGeminiAPI(payload);
        const parts = result?.candidates?.[0]?.content?.parts || [];
        const textPart = parts.find(p => !p.thought && p.text) || parts[0];
        let text = (textPart && textPart.text) ? textPart.text.trim() : '';
        text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch (_) {
            const objMatch = text.match(/\{[\s\S]*\}/);
            if (objMatch) parsed = JSON.parse(objMatch[0]);
            else throw new Error('AI không trả về JSON hợp lệ.');
        }

        const rawItems = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.items) ? parsed.items : []);
        const items = rawItems
            .map(it => {
                const qty = parseFloat(String(it.qty || '0').replace(/[^\d.]/g, '')) || 0;
                const price = normalizePrice(it.price);
                return {
                    type: String(it.type || 'Bông').trim(),
                    qty,
                    price,
                    total: Math.round(qty * price)
                };
            })
            .filter(it => it.qty > 0 || it.type);

        return {
            buyer: String(parsed.buyer || '').trim(),
            date: (parsed.date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)) ? parsed.date : getTodayIso(),
            orderType: (String(parsed.orderType || '').toLowerCase().includes('vựa') || String(parsed.orderType || '').toLowerCase().includes('vua')) ? 'Vựa' : 'Farm',
            status: '',
            note: String(parsed.note || '').trim(),
            items: items.length > 0 ? items : [{ type: '', qty: 0, price: 0, total: 0 }]
        };
    }

    // ─── Core: Attach & Auto-extract Image ───────────────────────────────────

    async function attachAndExtractImage(imgObj, autoOpenDetail = false) {
        try {
            const db = await openDB();
            const record = {
                id: imgObj.id || ('img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)),
                name: imgObj.name || 'HoaDon.png',
                mimeType: imgObj.mimeType || 'image/png',
                base64Data: imgObj.base64Data,
                previewUrl: imgObj.previewUrl,
                savedAt: new Date().toISOString(),
                reviewed: false,
                aiStatus: 'extracting', // 'extracting' | 'ready' | 'error'
                aiError: '',
                extracted: null
            };
            await dbPut(db, record);
            db.close();
            await refreshBadge();

            if (autoOpenDetail) {
                activeRecordId = record.id;
                activeRotation = 0;
                currentView = 'detail';
            }
            await renderCurrentModalView();

            // Gọi AI bóc tách ngay lập tức
            runAIExtractionForRecord(record.id);
        } catch (err) {
            console.warn('[PendingImages] attachAndExtractImage error:', err);
        }
    }

    async function runAIExtractionForRecord(id) {
        try {
            const db1 = await openDB();
            const rec = await dbGet(db1, id);
            if (!rec) { db1.close(); return; }
            rec.aiStatus = 'extracting';
            rec.aiError = '';
            await dbPut(db1, rec);
            db1.close();
            await renderCurrentModalView();

            const extracted = await extractOrderFromImageAI(rec.base64Data, rec.mimeType);

            const db2 = await openDB();
            const fresh = await dbGet(db2, id);
            if (fresh) {
                fresh.aiStatus = 'ready';
                fresh.aiError = '';
                fresh.extracted = extracted;
                await dbPut(db2, fresh);
            }
            db2.close();
            await refreshBadge();
            await renderCurrentModalView();
            notifyToast(`🤖 AI đã bóc tách xong <b>${extracted.items.length} mặt hàng</b> — hãy xem lại & duyệt!`, 'success');
        } catch (err) {
            console.error('[PendingImages] AI extraction error:', err);
            const dbErr = await openDB();
            const fresh = await dbGet(dbErr, id);
            if (fresh) {
                fresh.aiStatus = 'error';
                fresh.aiError = err.message || 'Lỗi kết nối Gemini AI';
                if (!fresh.extracted) {
                    fresh.extracted = {
                        buyer: '',
                        date: getTodayIso(),
                        orderType: 'Farm',
                        status: '',
                        note: '',
                        items: [{ type: '', qty: 0, price: 0, total: 0 }]
                    };
                }
                await dbPut(dbErr, fresh);
            }
            dbErr.close();
            await renderCurrentModalView();
            notifyToast(`⚠️ AI bóc tách lỗi: ${err.message}`, 'error');
        }
    }

    // Backwards-compatible global hook
    window.autoSavePendingImage = (imgObj) => attachAndExtractImage(imgObj, false);

    // ─── Badge counter ───────────────────────────────────────────────────────

    async function refreshBadge() {
        try {
            const db = await openDB();
            const all = await dbGetAll(db);
            db.close();
            const count = all.filter(r => !r.reviewed).length;
            const badge = document.getElementById('pending-images-badge');
            const btn = document.getElementById('btn-pending-images-review');
            if (badge) {
                badge.textContent = count;
                badge.style.display = count > 0 ? 'flex' : 'none';
            }
            if (btn) {
                btn.style.display = 'flex'; // Luôn hiển thị để người dùng gắn ảnh bất cứ lúc nào
            }
        } catch (err) {
            console.warn('[PendingImages] refreshBadge error:', err);
        }
    }

    // ─── Modal Builder ───────────────────────────────────────────────────────

    function buildReviewModal() {
        if (document.getElementById('pi-review-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'pi-review-modal';
        modal.className = 'modal-overlay';
        modal.style.cssText = `
            display:none; position:fixed; inset:0; background:rgba(15,23,42,0.62);
            backdrop-filter:blur(6px); z-index:99998;
            align-items:center; justify-content:center; padding:12px; box-sizing:border-box;
        `;
        modal.innerHTML = `
            <div style="background:#ffffff; border-radius:22px; width:min(98vw,1120px);
                        max-height:92vh; display:flex; flex-direction:column;
                        box-shadow:0 25px 60px rgba(15,23,42,0.35); overflow:hidden; border:1px solid #e2e8f0;">
                <!-- Header -->
                <div style="display:flex; align-items:center; justify-content:space-between;
                            padding:15px 22px; border-bottom:1px solid #e2e8f0;
                            background:linear-gradient(135deg,#4f46e5 0%,#3730a3 100%); color:white; flex-shrink:0; gap:12px; flex-wrap:wrap;">
                    <div style="display:flex; align-items:center; gap:11px;">
                        <div style="width:40px; height:40px; border-radius:12px; background:rgba(255,255,255,0.18); display:flex; align-items:center; justify-content:center; font-size:1.25rem;">🤖</div>
                        <div>
                            <div id="pi-modal-title" style="font-size:1.08rem; font-weight:800;">Gắn Ảnh &amp; Duyệt Đơn Bằng AI</div>
                            <div id="pi-review-subtitle" style="font-size:0.78rem; opacity:0.88; font-weight:500;">Gắn ảnh hóa đơn / sổ tay → AI tự bóc tách thành đơn → Xem sửa &amp; Duyệt lưu vào Sheet</div>
                        </div>
                    </div>
                    <div style="display:flex; gap:8px; align-items:center;">
                        <button id="pi-btn-back-list" onclick="window._piBackToList()" style="display:none; font-size:0.8rem; padding:7px 14px; border-radius:9px; border:1px solid rgba(255,255,255,0.35); background:rgba(255,255,255,0.14); color:white; font-weight:700; cursor:pointer;">
                            ← Danh sách ảnh
                        </button>
                        <button id="pi-btn-delete-all" onclick="window._piDeleteAll()"
                            style="font-size:0.78rem; padding:7px 13px; border-radius:9px; border:none;
                                   background:rgba(239,68,68,0.24); color:#fecaca; font-weight:700; cursor:pointer;">
                            🗑️ Xoá tất cả
                        </button>
                        <button onclick="window._piCloseReview()"
                            style="background:rgba(255,255,255,0.16); border:none; color:white; width:34px; height:34px;
                                   border-radius:50%; cursor:pointer; font-size:1.05rem; display:flex; align-items:center; justify-content:center;">
                            ✕
                        </button>
                    </div>
                </div>

                <!-- Dynamic Body -->
                <div id="pi-modal-body" style="flex:1; overflow-y:auto; padding:18px 22px; background:#f8fafc;"></div>

                <!-- Hidden File Input -->
                <input type="file" id="pi-direct-file-input" accept="image/*" multiple style="display:none;" />
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) window._piCloseReview();
        });

        const fileInput = modal.querySelector('#pi-direct-file-input');
        fileInput.addEventListener('change', (e) => {
            handleDirectImageFiles(e.target.files);
            fileInput.value = '';
        });
    }

    function handleDirectImageFiles(fileList) {
        if (!fileList || fileList.length === 0) return;
        const files = Array.from(fileList).filter(f => f.type && f.type.startsWith('image/'));
        if (files.length === 0) return;
        const autoOpen = files.length === 1;

        files.forEach((file, idx) => {
            const id = 'img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7) + '_' + idx;
            const reader = new FileReader();
            reader.onload = async (ev) => {
                const previewUrl = ev.target.result;
                const base64Data = previewUrl.split(',')[1];
                await attachAndExtractImage({
                    id,
                    name: file.name || `HoaDon_${id}.png`,
                    mimeType: file.type || 'image/png',
                    base64Data,
                    previewUrl
                }, autoOpen);
            };
            reader.readAsDataURL(file);
        });
    }

    // ─── View Rendering ──────────────────────────────────────────────────────

    async function renderCurrentModalView() {
        const modal = document.getElementById('pi-review-modal');
        if (!modal || modal.style.display === 'none') return;
        if (currentView === 'detail' && activeRecordId) {
            await renderDetailReviewView(activeRecordId);
        } else {
            await renderListView();
        }
    }

    async function renderListView() {
        const body = document.getElementById('pi-modal-body');
        const subtitle = document.getElementById('pi-review-subtitle');
        const btnBack = document.getElementById('pi-btn-back-list');
        const btnDelAll = document.getElementById('pi-btn-delete-all');
        if (!body) return;
        if (btnBack) btnBack.style.display = 'none';
        if (btnDelAll) btnDelAll.style.display = 'inline-block';

        const db = await openDB();
        const all = await dbGetAll(db);
        db.close();

        const pending = all.filter(r => !r.reviewed).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
        const reviewed = all.filter(r => r.reviewed).sort((a, b) => b.savedAt.localeCompare(a.savedAt));

        if (subtitle) {
            subtitle.textContent = `${pending.length} đơn chờ duyệt · ${reviewed.length} đã duyệt & lưu Sheet — Dán (Ctrl+V) hoặc thả ảnh bất kỳ vào đây`;
        }

        const uploadZoneHtml = `
            <div id="pi-dropzone"
                onclick="document.getElementById('pi-direct-file-input').click()"
                ondragover="event.preventDefault(); this.style.borderColor='#4f46e5'; this.style.background='#eef2ff';"
                ondragleave="this.style.borderColor='#a5b4fc'; this.style.background='#ffffff';"
                ondrop="event.preventDefault(); this.style.borderColor='#a5b4fc'; this.style.background='#ffffff'; window._piHandleDrop(event);"
                style="border:2px dashed #a5b4fc; border-radius:16px; background:#ffffff; padding:20px 18px;
                       text-align:center; cursor:pointer; transition:all 0.2s; margin-bottom:18px;
                       display:flex; align-items:center; justify-content:center; gap:16px; flex-wrap:wrap;">
                <div style="width:52px; height:52px; border-radius:14px; background:linear-gradient(135deg,#eef2ff,#e0e7ff); color:#4f46e5; display:flex; align-items:center; justify-content:center; font-size:1.5rem; flex-shrink:0;">
                    <i class="fa-solid fa-cloud-arrow-up"></i>
                </div>
                <div style="text-align:left; min-width:220px;">
                    <div style="font-weight:800; font-size:0.95rem; color:#1e293b;">Gắn ảnh sổ tay / hóa đơn vào đây để AI tự bóc tách đơn</div>
                    <div style="font-size:0.8rem; color:#64748b; margin-top:2px;">Bấm để chọn ảnh, kéo thả nhiều ảnh, hoặc nhấn <b>Ctrl + V</b> để dán ảnh trực tiếp</div>
                </div>
                <button type="button" style="padding:9px 18px; border-radius:10px; border:none; background:linear-gradient(135deg,#4f46e5,#6366f1); color:white; font-weight:800; font-size:0.84rem; cursor:pointer; box-shadow:0 4px 12px rgba(79,70,229,0.25);">
                    + Chọn Ảnh
                </button>
            </div>
        `;

        const renderCard = (rec) => {
            const isDone = !!rec.reviewed;
            const ext = rec.extracted;
            const itemCount = ext && Array.isArray(ext.items) ? ext.items.filter(it => it.qty > 0 || it.type).length : 0;
            const totalAmt = ext && Array.isArray(ext.items) ? ext.items.reduce((s, it) => s + ((Number(it.qty) || 0) * (Number(it.price) || 0)), 0) : 0;
            const buyerLabel = (ext && ext.buyer) ? ext.buyer : 'Chưa rõ tên khách';
            const dateLabel = (ext && ext.date) ? isoToVNDate(ext.date) : '';

            let statusPill = '';
            if (isDone) {
                statusPill = `<span style="background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:999px; font-size:0.7rem; font-weight:800;">✅ Đã duyệt &amp; Lưu Sheet</span>`;
            } else if (rec.aiStatus === 'extracting') {
                statusPill = `<span style="background:#fef3c7; color:#b45309; padding:2px 8px; border-radius:999px; font-size:0.7rem; font-weight:800;"><i class="fa-solid fa-spinner fa-spin"></i> AI đang bóc tách...</span>`;
            } else if (rec.aiStatus === 'error') {
                statusPill = `<span style="background:#fee2e2; color:#b91c1c; padding:2px 8px; border-radius:999px; font-size:0.7rem; font-weight:800;">⚠️ Lỗi AI — bấm thử lại</span>`;
            } else if (ext) {
                statusPill = `<span style="background:#eef2ff; color:#4338ca; padding:2px 8px; border-radius:999px; font-size:0.7rem; font-weight:800;">⏳ Sẵn sàng duyệt</span>`;
            } else {
                statusPill = `<span style="background:#f1f5f9; color:#475569; padding:2px 8px; border-radius:999px; font-size:0.7rem; font-weight:800;">📷 Chưa bóc tách AI</span>`;
            }

            return `
                <div style="background:${isDone ? '#f0fdf4' : '#ffffff'}; border:1.5px solid ${isDone ? '#bbf7d0' : '#e2e8f0'};
                            border-radius:16px; overflow:hidden; display:flex; flex-direction:column;
                            box-shadow:0 2px 10px rgba(15,23,42,0.05); transition:all 0.2s;">
                    <div style="position:relative; height:148px; background:#e2e8f0; cursor:pointer; overflow:hidden;"
                         onclick="window._piOpenDetail('${rec.id}')">
                        <img src="${rec.previewUrl}" alt="${escHtml(rec.name)}" style="width:100%; height:100%; object-fit:cover;" loading="lazy" />
                        <div style="position:absolute; top:8px; left:8px;">${statusPill}</div>
                    </div>
                    <div style="padding:11px 13px; flex:1; display:flex; flex-direction:column; gap:4px;">
                        <div style="font-weight:800; font-size:0.9rem; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                            👤 ${escHtml(buyerLabel)} ${dateLabel ? `<span style="font-size:0.74rem; color:#64748b; font-weight:600;">· ${dateLabel}</span>` : ''}
                        </div>
                        <div style="font-size:0.78rem; color:#475569; font-weight:600;">
                            ${ext ? `📦 ${itemCount} mặt hàng · <b style="color:#4f46e5;">${fmtVND(totalAmt)}</b>` : (rec.aiStatus === 'extracting' ? 'Đang nhận diện chữ viết tay...' : 'Bấm Xem & Bóc tách để tạo đơn')}
                        </div>
                    </div>
                    <div style="padding:9px 12px; border-top:1px solid #f1f5f9; display:flex; gap:6px;">
                        <button type="button" onclick="window._piOpenDetail('${rec.id}')"
                            style="flex:1; padding:8px 10px; border-radius:9px; border:none;
                                   background:${isDone ? '#e2e8f0' : 'linear-gradient(135deg,#10b981,#059669)'};
                                   color:${isDone ? '#334155' : 'white'}; font-weight:800; font-size:0.79rem; cursor:pointer;">
                            ${isDone ? '👁️ Xem lại đơn' : '👁️ Xem, Sửa & Duyệt'}
                        </button>
                        ${!isDone ? `
                        <button type="button" onclick="window._piReExtract('${rec.id}')" title="Chạy AI bóc tách lại"
                            style="padding:8px 10px; border-radius:9px; border:1px solid #cbd5e1; background:white; color:#4f46e5; font-weight:700; font-size:0.8rem; cursor:pointer;">
                            <i class="fa-solid fa-wand-magic-sparkles"></i>
                        </button>` : ''}
                        <button type="button" onclick="window._piDelete('${rec.id}')" title="Xoá ảnh này"
                            style="padding:8px 10px; border-radius:9px; border:none; background:#fef2f2; color:#ef4444; font-weight:700; font-size:0.8rem; cursor:pointer;">
                            🗑️
                        </button>
                    </div>
                </div>
            `;
        };

        let contentHtml = uploadZoneHtml;
        if (all.length === 0) {
            contentHtml += `
                <div style="text-align:center; padding:34px 16px; color:#94a3b8;">
                    <div style="font-size:2.4rem; margin-bottom:8px;">📄</div>
                    <div style="font-weight:700; color:#64748b;">Chưa có ảnh nào trong hàng chờ</div>
                    <div style="font-size:0.8rem; margin-top:4px;">Gắn ảnh ở khung phía trên để AI bóc tách thành đơn cho bạn duyệt</div>
                </div>`;
        } else {
            if (pending.length > 0) {
                contentHtml += `<div style="font-size:0.84rem; font-weight:800; color:#4f46e5; margin-bottom:10px;">⏳ Đơn chờ xem xét &amp; duyệt (${pending.length})</div>`;
                contentHtml += `<div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:14px; margin-bottom:18px;">${pending.map(renderCard).join('')}</div>`;
            }
            if (reviewed.length > 0) {
                contentHtml += `<div style="font-size:0.84rem; font-weight:800; color:#059669; margin-bottom:10px;">✅ Đã duyệt &amp; lưu vào Sheet (${reviewed.length})</div>`;
                contentHtml += `<div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:14px;">${reviewed.map(renderCard).join('')}</div>`;
            }
        }
        body.innerHTML = contentHtml;
    }

    async function renderDetailReviewView(id) {
        const body = document.getElementById('pi-modal-body');
        const subtitle = document.getElementById('pi-review-subtitle');
        const btnBack = document.getElementById('pi-btn-back-list');
        const btnDelAll = document.getElementById('pi-btn-delete-all');
        if (!body) return;

        const db = await openDB();
        const rec = await dbGet(db, id);
        db.close();
        if (!rec) {
            currentView = 'list';
            activeRecordId = null;
            return renderListView();
        }

        if (btnBack) btnBack.style.display = 'inline-block';
        if (btnDelAll) btnDelAll.style.display = 'none';
        if (subtitle) {
            subtitle.textContent = rec.reviewed
                ? 'Đơn này đã được duyệt & lưu vào Google Sheet'
                : 'Đối chiếu ảnh gốc bên trái, chỉnh sửa trực tiếp bảng đơn bên phải rồi bấm Duyệt & Lưu';
        }

        // Nếu ảnh cũ từ bản trước chưa từng bóc tách AI -> tự chạy AI luôn!
        if (!rec.extracted && rec.aiStatus !== 'extracting' && rec.aiStatus !== 'error') {
            runAIExtractionForRecord(rec.id);
            return;
        }

        const ext = rec.extracted || { buyer: '', date: getTodayIso(), orderType: 'Farm', status: '', note: '', items: [] };
        const items = Array.isArray(ext.items) ? ext.items : [];
        const totalQty = items.reduce((s, it) => s + (Number(it.qty) || 0), 0);
        const totalAmt = items.reduce((s, it) => s + Math.round((Number(it.qty) || 0) * (Number(it.price) || 0)), 0);

        // Build buyer suggestions from farmData
        const buyerSet = new Set();
        if (Array.isArray(window.farmData)) {
            window.farmData.forEach(r => {
                const b = String(r['Người Mua'] || '').trim();
                if (b && b !== 'Khách Lẻ') buyerSet.add(b);
            });
        }
        const buyerOptionsHtml = Array.from(buyerSet).sort().map(b => `<option value="${escHtml(b)}">`).join('');

        const rowsHtml = items.map((it, idx) => {
            const lineTotal = Math.round((Number(it.qty) || 0) * (Number(it.price) || 0));
            return `
                <tr style="border-bottom:1px solid #f1f5f9;">
                    <td style="padding:6px;">
                        <input type="text" value="${escHtml(it.type)}" placeholder="Loại hoa..."
                            oninput="window._piEditItem(${idx}, 'type', this.value)"
                            style="width:100%; padding:7px 9px; border:1.5px solid #e2e8f0; border-radius:8px; font-size:0.84rem; font-weight:700; box-sizing:border-box;">
                    </td>
                    <td style="padding:6px; width:82px;">
                        <input type="number" value="${it.qty || ''}" min="0" step="1"
                            oninput="window._piEditItem(${idx}, 'qty', this.value)"
                            style="width:100%; padding:7px 8px; border:1.5px solid #e2e8f0; border-radius:8px; font-size:0.84rem; font-weight:700; text-align:right; box-sizing:border-box;">
                    </td>
                    <td style="padding:6px; width:105px;">
                        <input type="number" value="${it.price || ''}" min="0" step="100"
                            oninput="window._piEditItem(${idx}, 'price', this.value)"
                            style="width:100%; padding:7px 8px; border:1.5px solid #e2e8f0; border-radius:8px; font-size:0.84rem; font-weight:700; text-align:right; box-sizing:border-box;">
                    </td>
                    <td id="pi-line-total-${idx}" style="padding:6px 8px; text-align:right; font-weight:800; color:#4f46e5; font-size:0.84rem; white-space:nowrap;">
                        ${fmtVND(lineTotal)}
                    </td>
                    <td style="padding:6px; text-align:center; width:38px;">
                        <button type="button" onclick="window._piRemoveItem(${idx})" title="Xóa dòng"
                            style="background:#fef2f2; color:#ef4444; border:none; border-radius:7px; width:28px; height:28px; cursor:pointer; font-weight:800;">✕</button>
                    </td>
                </tr>`;
        }).join('');

        const extractingOverlay = rec.aiStatus === 'extracting' ? `
            <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:14px; padding:26px 18px; text-align:center; color:#3730a3;">
                <div style="font-size:2rem; margin-bottom:8px;"><i class="fa-solid fa-wand-magic-sparkles fa-beat"></i></div>
                <div style="font-weight:800; font-size:0.95rem;">Gemini AI đang đọc chữ viết tay &amp; bóc tách đơn hàng...</div>
                <div style="font-size:0.8rem; color:#6366f1; margin-top:4px;">Vui lòng chờ khoảng 3–6 giây</div>
            </div>` : '';

        const errorBanner = rec.aiStatus === 'error' ? `
            <div style="background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; border-radius:10px; padding:9px 12px; font-size:0.8rem; font-weight:700; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span>⚠️ Lỗi AI: ${escHtml(rec.aiError)}</span>
                <button type="button" onclick="window._piReExtract('${rec.id}')" style="background:#ef4444; color:white; border:none; border-radius:7px; padding:5px 10px; font-size:0.76rem; font-weight:800; cursor:pointer;">Thử lại</button>
            </div>` : '';

        body.innerHTML = `
            <datalist id="pi-buyer-suggestions">${buyerOptionsHtml}</datalist>
            <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:18px; align-items:start;">
                <!-- LEFT: Original Image -->
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:12px; display:flex; flex-direction:column; gap:10px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                        <span style="font-size:0.8rem; font-weight:800; color:#334155;">🖼️ Ảnh hóa đơn gốc</span>
                        <div style="display:flex; gap:6px;">
                            <button type="button" onclick="window._piRotateImage()" style="padding:4px 10px; border-radius:8px; border:1px solid #cbd5e1; background:#f8fafc; font-size:0.75rem; font-weight:700; cursor:pointer;">🔄 Xoay 90°</button>
                            <button type="button" onclick="window._piZoomSrc('${rec.id}')" style="padding:4px 10px; border-radius:8px; border:1px solid #cbd5e1; background:#f8fafc; font-size:0.75rem; font-weight:700; cursor:pointer;">🔍 Phóng to</button>
                        </div>
                    </div>
                    <div style="background:#0f172a; border-radius:12px; overflow:hidden; display:flex; align-items:center; justify-content:center; min-height:260px; max-height:460px; cursor:zoom-in;"
                         onclick="window._piZoomSrc('${rec.id}')">
                        <img id="pi-detail-img" src="${rec.previewUrl}" alt="${escHtml(rec.name)}"
                             style="max-width:100%; max-height:460px; object-fit:contain; transform:rotate(${activeRotation}deg); transition:transform 0.2s;" />
                    </div>
                    <button type="button" onclick="window._piReExtract('${rec.id}')"
                        style="width:100%; padding:9px; border-radius:10px; border:1.5px solid #c7d2fe; background:#eef2ff; color:#4338ca; font-weight:800; font-size:0.82rem; cursor:pointer;">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> AI Bóc tách lại từ ảnh này
                    </button>
                </div>

                <!-- RIGHT: Editable Extracted Order -->
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:14px 16px; display:flex; flex-direction:column; gap:12px;">
                    ${errorBanner}
                    ${rec.aiStatus === 'extracting' ? extractingOverlay : `
                    <!-- Order Header Fields -->
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                        <div>
                            <label style="display:block; font-size:0.72rem; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:4px;">👤 Tên khách hàng *</label>
                            <input type="text" id="pi-field-buyer" list="pi-buyer-suggestions" value="${escHtml(ext.buyer)}" placeholder="Nhập hoặc chọn khách..."
                                oninput="window._piEditHeader('buyer', this.value)"
                                style="width:100%; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.86rem; font-weight:700; box-sizing:border-box;">
                        </div>
                        <div>
                            <label style="display:block; font-size:0.72rem; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:4px;">📅 Ngày giao *</label>
                            <input type="date" id="pi-field-date" value="${escHtml(ext.date || getTodayIso())}"
                                onchange="window._piEditHeader('date', this.value)"
                                style="width:100%; padding:7px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.86rem; font-weight:700; box-sizing:border-box;">
                        </div>
                        <div>
                            <label style="display:block; font-size:0.72rem; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:4px;">🏷️ Loại đơn</label>
                            <select id="pi-field-orderType" onchange="window._piEditHeader('orderType', this.value)"
                                style="width:100%; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.85rem; font-weight:700; background:white; box-sizing:border-box;">
                                <option value="Farm" ${ext.orderType !== 'Vựa' ? 'selected' : ''}>🌿 Đơn Farm</option>
                                <option value="Vựa" ${ext.orderType === 'Vựa' ? 'selected' : ''}>🚚 Đơn Vựa</option>
                            </select>
                        </div>
                        <div>
                            <label style="display:block; font-size:0.72rem; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:4px;">💰 Trạng thái thu</label>
                            <select id="pi-field-status" onchange="window._piEditHeader('status', this.value)"
                                style="width:100%; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.85rem; font-weight:700; background:white; box-sizing:border-box;">
                                <option value="" ${ext.status !== 'Xong' ? 'selected' : ''}>⏳ Chưa thu tiền</option>
                                <option value="Xong" ${ext.status === 'Xong' ? 'selected' : ''}>✅ Đã thu (Xong)</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style="display:block; font-size:0.72rem; font-weight:800; color:#64748b; text-transform:uppercase; margin-bottom:4px;">📝 Ghi chú (tự động gắn thời gian nhập)</label>
                        <input type="text" id="pi-field-note" value="${escHtml(ext.note || '')}" placeholder="Ghi chú thêm nếu có..."
                            oninput="window._piEditHeader('note', this.value)"
                            style="width:100%; padding:7px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-size:0.84rem; font-weight:600; box-sizing:border-box;">
                    </div>

                    <!-- Items Table -->
                    <div style="border:1px solid #e2e8f0; border-radius:12px; overflow:hidden;">
                        <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 12px; background:#f8fafc; border-bottom:1px solid #e2e8f0;">
                            <span style="font-size:0.78rem; font-weight:800; color:#334155;">📋 Danh sách mặt hàng AI bóc tách (${items.length} dòng)</span>
                            <button type="button" onclick="window._piAddItem()"
                                style="padding:4px 10px; border-radius:7px; border:1px solid #bae6fd; background:#e0f2fe; color:#0369a1; font-size:0.76rem; font-weight:800; cursor:pointer;">
                                + Thêm dòng
                            </button>
                        </div>
                        <div style="overflow-x:auto; max-height:240px; overflow-y:auto;">
                            <table style="width:100%; border-collapse:collapse;">
                                <thead>
                                    <tr style="background:#f1f5f9; font-size:0.72rem; color:#64748b; text-transform:uppercase;">
                                        <th style="padding:7px 8px; text-align:left;">Loại hoa</th>
                                        <th style="padding:7px 6px; text-align:right;">SL</th>
                                        <th style="padding:7px 6px; text-align:right;">Đơn giá</th>
                                        <th style="padding:7px 8px; text-align:right;">Thành tiền</th>
                                        <th style="padding:7px 4px;"></th>
                                    </tr>
                                </thead>
                                <tbody>${rowsHtml}</tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Live Totals -->
                    <div style="display:flex; justify-content:space-between; align-items:center; background:linear-gradient(90deg,#eef2ff,#e0e7ff); border:1px solid #c7d2fe; border-radius:12px; padding:10px 14px; flex-wrap:wrap; gap:8px;">
                        <span style="font-size:0.84rem; font-weight:700; color:#312e81;">📦 Tổng sản lượng: <b id="pi-detail-total-qty">${new Intl.NumberFormat('vi-VN').format(totalQty)} bông</b></span>
                        <span style="font-size:1.05rem; font-weight:900; color:#4f46e5;">💰 Tổng tiền: <span id="pi-detail-total-amt">${fmtVND(totalAmt)}</span></span>
                    </div>

                    <!-- Approve / Delete Buttons -->
                    <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:2px;">
                        <button type="button" onclick="window._piApproveAndSave('${rec.id}')"
                            style="flex:2; min-width:200px; padding:12px 16px; border-radius:12px; border:none;
                                   background:linear-gradient(135deg,#10b981,#059669); color:white;
                                   font-weight:800; font-size:0.92rem; cursor:pointer; box-shadow:0 4px 14px rgba(16,185,129,0.3);">
                            ${rec.reviewed ? '✅ Duyệt & Lưu Lại Vào Sheet' : '✅ Duyệt & Lưu Đơn Vào Sheet'}
                        </button>
                        <button type="button" onclick="window._piDelete('${rec.id}')"
                            style="flex:1; min-width:110px; padding:12px 14px; border-radius:12px; border:1px solid #fecaca;
                                   background:#fef2f2; color:#dc2626; font-weight:800; font-size:0.86rem; cursor:pointer;">
                            🗑️ Xóa ảnh
                        </button>
                    </div>
                    `}
                </div>
            </div>
        `;
    }

    // ─── Inline Edit Persistence (IndexedDB draft) ───────────────────────────

    let _draftSaveTimer = null;
    async function mutateActiveExtracted(mutatorFn, rerenderFull = false) {
        if (!activeRecordId) return;
        const db = await openDB();
        const rec = await dbGet(db, activeRecordId);
        if (!rec) { db.close(); return; }
        if (!rec.extracted) {
            rec.extracted = { buyer: '', date: getTodayIso(), orderType: 'Farm', status: '', note: '', items: [] };
        }
        mutatorFn(rec.extracted);
        await dbPut(db, rec);
        db.close();

        if (rerenderFull) {
            await renderDetailReviewView(activeRecordId);
        } else {
            // Update totals live without losing input focus
            const items = rec.extracted.items || [];
            const tq = items.reduce((s, it) => s + (Number(it.qty) || 0), 0);
            const ta = items.reduce((s, it) => s + Math.round((Number(it.qty) || 0) * (Number(it.price) || 0)), 0);
            const qEl = document.getElementById('pi-detail-total-qty');
            const aEl = document.getElementById('pi-detail-total-amt');
            if (qEl) qEl.textContent = new Intl.NumberFormat('vi-VN').format(tq) + ' bông';
            if (aEl) aEl.textContent = fmtVND(ta);
            items.forEach((it, idx) => {
                const ltEl = document.getElementById(`pi-line-total-${idx}`);
                if (ltEl) ltEl.textContent = fmtVND(Math.round((Number(it.qty) || 0) * (Number(it.price) || 0)));
            });
        }
    }

    // ─── Window Action Handlers ──────────────────────────────────────────────

    window._piHandleDrop = function (ev) {
        if (ev && ev.dataTransfer && ev.dataTransfer.files) {
            handleDirectImageFiles(ev.dataTransfer.files);
        }
    };

    window._piOpenDetail = async function (id) {
        activeRecordId = id;
        activeRotation = 0;
        currentView = 'detail';
        await renderDetailReviewView(id);
    };

    window._piBackToList = async function () {
        currentView = 'list';
        activeRecordId = null;
        await renderListView();
    };

    window._piReExtract = function (id) {
        runAIExtractionForRecord(id);
    };

    window._piRotateImage = function () {
        activeRotation = (activeRotation + 90) % 360;
        const img = document.getElementById('pi-detail-img');
        if (img) img.style.transform = `rotate(${activeRotation}deg)`;
    };

    window._piEditHeader = function (field, value) {
        clearTimeout(_draftSaveTimer);
        _draftSaveTimer = setTimeout(() => {
            mutateActiveExtracted(ext => { ext[field] = value; }, false);
        }, 120);
    };

    window._piEditItem = function (idx, field, value) {
        mutateActiveExtracted(ext => {
            if (!ext.items || !ext.items[idx]) return;
            if (field === 'qty' || field === 'price') {
                ext.items[idx][field] = parseFloat(value) || 0;
                ext.items[idx].total = Math.round((ext.items[idx].qty || 0) * (ext.items[idx].price || 0));
            } else {
                ext.items[idx][field] = value;
            }
        }, false);
    };

    window._piAddItem = function () {
        mutateActiveExtracted(ext => {
            if (!Array.isArray(ext.items)) ext.items = [];
            ext.items.push({ type: '', qty: 0, price: 0, total: 0 });
        }, true);
    };

    window._piRemoveItem = function (idx) {
        mutateActiveExtracted(ext => {
            if (Array.isArray(ext.items)) ext.items.splice(idx, 1);
        }, true);
    };

    window._piApproveAndSave = async function (id) {
        const db = await openDB();
        const rec = await dbGet(db, id);
        db.close();
        if (!rec || !rec.extracted) {
            alert('Chưa có dữ liệu đơn để duyệt!');
            return;
        }

        // Read latest DOM values in case user didn't blur input yet
        const buyer = (document.getElementById('pi-field-buyer')?.value ?? rec.extracted.buyer ?? '').trim();
        const dateIso = (document.getElementById('pi-field-date')?.value ?? rec.extracted.date ?? getTodayIso()).trim();
        const orderType = (document.getElementById('pi-field-orderType')?.value ?? rec.extracted.orderType ?? 'Farm').trim();
        const status = (document.getElementById('pi-field-status')?.value ?? rec.extracted.status ?? '').trim();
        const rawNote = (document.getElementById('pi-field-note')?.value ?? rec.extracted.note ?? '').trim();

        const validItems = (rec.extracted.items || []).filter(it => String(it.type || '').trim() && (Number(it.qty) || 0) > 0);

        if (!buyer) {
            alert('Vui lòng nhập Tên khách hàng trước khi duyệt!');
            document.getElementById('pi-field-buyer')?.focus();
            return;
        }
        if (validItems.length === 0) {
            alert('Đơn hàng phải có ít nhất 1 mặt hàng hợp lệ (có tên hoa và số lượng > 0)!');
            return;
        }

        const dateVN = isoToVNDate(dateIso);
        const [yy, mm, dd] = dateIso.split('-').map(Number);
        const dateObj = new Date(yy, mm - 1, dd);
        const stampedNote = appendStamp(rawNote || 'Duyệt từ ảnh AI');
        const timestampId = 'AIIMG_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        const totalOrderAmount = validItems.reduce((s, it) => s + Math.round((Number(it.qty) || 0) * (Number(it.price) || 0)), 0);
        const isVua = orderType === 'Vựa';
        const vuaOrderId = isVua ? ('vua_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)) : '';

        const batchItems = [];
        validItems.forEach((it, idx) => {
            const isFirst = idx === 0;
            const lineTotal = Math.round((Number(it.qty) || 0) * (Number(it.price) || 0));
            const rowData = {
                'Ngày': dateVN,
                'Người Mua': buyer,
                'Phân Loại Bông': String(it.type).trim(),
                'Số lượng': Number(it.qty),
                'Giá': Number(it.price) || 0,
                'Doanh Thu Bông': lineTotal,
                'Status': status || '',
                'Ghi Chú': stampedNote,
                'Đã Thu': status === 'Xong' ? (isVua ? (isFirst ? totalOrderAmount : '') : lineTotal) : '',
                'Tiền Phải Thu': isVua ? (isFirst ? totalOrderAmount : '') : '',
                'Ghi Chú thu': isVua ? vuaOrderId : (status === 'Xong' ? ('Đã thu tiền ngày ' + dateVN) : ''),
                'Doanh Thu Khác': '',
                'Loại DT': orderType,
                'Chi Phí': '',
                'Loại CP': '',
                'Ghi Chú Chi Phí': ''
            };
            batchItems.push({ action: 'add', data: rowData });

            // Optimistic UI insert (0ms)
            if (Array.isArray(window.farmData)) {
                window.farmData.unshift({
                    _sheetRowNumber: `${timestampId}_${idx}`,
                    ...rowData,
                    'Đã Thu': status === 'Xong' ? (isVua ? (isFirst ? totalOrderAmount : 0) : lineTotal) : 0,
                    'Tiền Phải Thu': isVua ? (isFirst ? totalOrderAmount : 0) : 0,
                    'Doanh Thu Khác': 0,
                    'Chi Phí': 0,
                    'Khoản Thu Chi Bất Thường': 0,
                    parsedDate: dateObj
                });
            }
        });

        // Push 1 atomic item into unified FIFO Queue
        const queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
        if (batchItems.length >= 2) {
            queue.push({ action: 'batchAdd', payload: { action: 'batchAdd', items: batchItems }, clientId: timestampId });
        } else {
            queue.push({ action: 'add', payload: { action: 'add', data: batchItems[0].data }, clientId: timestampId + '_0' });
        }
        localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));

        // Mark record as reviewed & save final edits
        rec.extracted = { buyer, date: dateIso, orderType, status, note: rawNote, items: validItems };
        rec.reviewed = true;
        rec.approvedAt = new Date().toISOString();
        const dbSave = await openDB();
        await dbPut(dbSave, rec);
        const allRecs = await dbGetAll(dbSave);
        dbSave.close();

        // Trigger instant UI refresh + background sync
        if (typeof window.applyFiltersAndRender === 'function') window.applyFiltersAndRender();
        if (typeof window.updateCashInHand === 'function') window.updateCashInHand();
        if (typeof window.processSyncQueue === 'function') window.processSyncQueue();
        await refreshBadge();

        notifyToast(`✅ Đã duyệt đơn <b>${escHtml(buyer)}</b> (${validItems.length} dòng · ${fmtVND(totalOrderAmount)}) — Đang lưu lên Sheet!`, 'success');

        // Tự động chuyển sang ảnh chờ duyệt tiếp theo (nếu còn), hoặc về danh sách
        const nextPending = allRecs.filter(r => !r.reviewed).sort((a, b) => b.savedAt.localeCompare(a.savedAt))[0];
        if (nextPending) {
            activeRecordId = nextPending.id;
            activeRotation = 0;
            currentView = 'detail';
            await renderDetailReviewView(nextPending.id);
        } else {
            currentView = 'list';
            activeRecordId = null;
            await renderListView();
        }
    };

    window._piDelete = async function (id) {
        if (!confirm('Xóa ảnh này khỏi danh sách?')) return;
        const db = await openDB();
        await dbDelete(db, id);
        db.close();
        if (activeRecordId === id) {
            activeRecordId = null;
            currentView = 'list';
        }
        await refreshBadge();
        await renderCurrentModalView();
    };

    window._piDeleteAll = async function () {
        if (!confirm('Xoá tất cả ảnh trong danh sách?')) return;
        const db = await openDB();
        await dbClear(db);
        db.close();
        activeRecordId = null;
        currentView = 'list';
        await refreshBadge();
        await renderListView();
    };

    window._piCloseReview = function () {
        const modal = document.getElementById('pi-review-modal');
        if (modal) modal.style.display = 'none';
    };

    window._piZoomSrc = async function (id) {
        const db = await openDB();
        const rec = await dbGet(db, id);
        db.close();
        if (!rec) return;
        let lb = document.getElementById('pi-lightbox');
        if (!lb) {
            lb = document.createElement('div');
            lb.id = 'pi-lightbox';
            lb.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:999999;
                display:none;align-items:center;justify-content:center;cursor:zoom-out;`;
            lb.innerHTML = `<img id="pi-lightbox-img" style="max-width:95vw;max-height:92vh;border-radius:12px;box-shadow:0 0 60px rgba(0,0,0,0.5);" />`;
            lb.addEventListener('click', () => { lb.style.display = 'none'; });
            document.body.appendChild(lb);
        }
        const lbImg = document.getElementById('pi-lightbox-img');
        lbImg.src = rec.previewUrl;
        lbImg.style.transform = `rotate(${activeRotation}deg)`;
        lb.style.display = 'flex';
    };

    async function openReviewPanel() {
        buildReviewModal();
        currentView = 'list';
        activeRecordId = null;
        const modal = document.getElementById('pi-review-modal');
        if (modal) modal.style.display = 'flex';
        await renderListView();
    }
    window.openPendingImagesReview = openReviewPanel;

    // ─── Floating Review Button (always visible) ─────────────────────────────

    function injectReviewButton() {
        if (document.getElementById('btn-pending-images-review')) return;

        const btn = document.createElement('button');
        btn.id = 'btn-pending-images-review';
        btn.title = 'Gắn ảnh hóa đơn để AI bóc tách thành đơn và duyệt';
        btn.style.cssText = `
            position:fixed; bottom:20px; right:20px; z-index:9990;
            background:linear-gradient(135deg,#6366f1,#4f46e5);
            color:white; border:none; border-radius:50px;
            padding:12px 18px; font-size:0.85rem; font-weight:800;
            cursor:pointer; display:flex; align-items:center; gap:8px;
            box-shadow:0 4px 20px rgba(99,102,241,0.45);
            transition:transform 0.15s, box-shadow 0.15s;
        `;
        btn.innerHTML = `
            📷 Gắn ảnh &amp; Duyệt đơn AI
            <span id="pending-images-badge" style="
                display:none; background:#ef4444; color:white;
                border-radius:50%; min-width:20px; height:20px; padding:0 5px; font-size:0.7rem;
                align-items:center; justify-content:center; font-weight:900;
            ">0</span>`;
        btn.addEventListener('click', openReviewPanel);
        btn.addEventListener('mouseenter', () => { btn.style.transform = 'scale(1.04)'; btn.style.boxShadow = '0 6px 24px rgba(99,102,241,0.55)'; });
        btn.addEventListener('mouseleave', () => { btn.style.transform = ''; btn.style.boxShadow = '0 4px 20px rgba(99,102,241,0.45)'; });
        document.body.appendChild(btn);
    }

    // ─── Paste directly into Review Modal (Ctrl+V) ───────────────────────────

    function hookModalPaste() {
        document.addEventListener('paste', (e) => {
            const modal = document.getElementById('pi-review-modal');
            if (!modal || modal.style.display !== 'flex') return;
            const items = (e.clipboardData || e.originalEvent?.clipboardData)?.items;
            if (!items) return;
            const imageFiles = [];
            for (let i = 0; i < items.length; i++) {
                if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
                    const blob = items[i].getAsFile();
                    if (blob) imageFiles.push(blob);
                }
            }
            if (imageFiles.length > 0) {
                e.preventDefault();
                handleDirectImageFiles(imageFiles);
            }
        });
    }

    // ─── Init ────────────────────────────────────────────────────────────────

    async function init() {
        injectReviewButton();
        await refreshBadge();
        hookModalPaste();
        console.log('[PendingImages] ✅ AI Image-to-Order Review workflow initialized');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

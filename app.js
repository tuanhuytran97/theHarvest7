// CONFIGURATION UTILITIES
var getRole = () => sessionStorage.getItem("user-role") || sessionStorage.getItem("m_role") || localStorage.getItem("mobile_saved_role");
var getUserName = () => sessionStorage.getItem("user-name") || sessionStorage.getItem("m_name") || localStorage.getItem("mobile_saved_name");
var getToken = () => sessionStorage.getItem("user-token") || sessionStorage.getItem("m_token") || localStorage.getItem("mobile_saved_token");
var isConfigured = () => {
    return typeof CONFIG !== 'undefined' && CONFIG.WEB_APP_URL && CONFIG.WEB_APP_URL !== "" && CONFIG.WEB_APP_URL !== "YOUR_WEB_APP_URL_HERE" && CONFIG.WEB_APP_URL !== "NOT_CONFIGURED";
};
var isAdmin = () => {
    const r = (getRole() || sessionStorage.getItem('m_role') || localStorage.getItem('mobile_saved_role') || '').toUpperCase();
    return r === 'ADMIN';
};
window.isAdmin = isAdmin;

function isDateToday(rowDateVal) {
    if (!rowDateVal) return true;
    const now = new Date();
    if (rowDateVal instanceof Date) {
        return rowDateVal.getDate() === now.getDate() &&
            rowDateVal.getMonth() === now.getMonth() &&
            rowDateVal.getFullYear() === now.getFullYear();
    }
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const todayVN = `${dd}/${mm}/${yyyy}`;
    const todayISO = `${yyyy}-${mm}-${dd}`;
    const s = String(rowDateVal).trim();
    return s === todayVN || s === todayISO;
}
window.isDateToday = isDateToday;

window.notifyAdminToEdit = function () {
    alert("Vui lòng thông báo huytran97 để edit");
};
window.notifyAdminToEntry = function () {
    alert("Vui lòng thông báo huytran97");
};

function getTodayStr() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
}

function appendEntryTimestamp(note) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mi = String(now.getMinutes()).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const stamp = `[Nhập lúc ${hh}:${mi} ${dd}/${mo}/${yyyy}]`;
    const clean = String(note || '').trim();
    if (!clean) return stamp;
    if (clean.includes('[Nhập lúc ')) return clean;
    return `${clean} ${stamp}`;
}
window.appendEntryTimestamp = appendEntryTimestamp;

function formatNumber(num) {
    if (!num) return "0";
    return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(num);
}

function formatCurrency(number) {
    if (!number && number !== 0) return "0 ₫";
    if (number < 0) {
        return `(-${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Math.abs(number))})`;
    }
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
}

function escapeAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}
window.escapeAttr = escapeAttr;

function parseMoney(val) {
    if (!val) return 0;
    return parseFloat(String(val).replace(/[^\d]/g, '')) || 0;
}

function parseSignedMoney(val) {
    if (!val) return 0;
    // Xoá tất cả trừ số và dấu trừ
    const clean = String(val).replace(/[^\d-]/g, '');
    const n = parseFloat(clean);
    return isNaN(n) ? 0 : n;
}

function formatMoneyStr(num) {
    if (num === 0) return "0";
    if (!num && num !== 0) return "";
    return new Intl.NumberFormat('vi-VN').format(num);
}

function formatSignedMoneyStr(num) {
    if (num === 0) return "0 ₫";
    const sign = num > 0 ? "+" : "";
    return sign + new Intl.NumberFormat('vi-VN').format(num) + " ₫";
}

// --- ACCUMULATION TARGET EDITING GLOBALS ---
window.openEditTargetModal = function () {
    const modal = document.getElementById('modal-edit-accumulation-target');
    const input = document.getElementById('input-acc-target-amount');
    if (!modal || !input) return;

    const savedTarget = localStorage.getItem('accumulation_target_vnd') || "10000000000";
    input.value = savedTarget;
    window.onAccTargetInput(savedTarget);

    modal.style.display = 'flex';
    setTimeout(() => {
        if (input) input.focus();
    }, 100);
};

window.closeEditTargetModal = function () {
    const modal = document.getElementById('modal-edit-accumulation-target');
    if (modal) modal.style.display = 'none';
};

window.onAccTargetInput = function (val) {
    const preview = document.getElementById('acc-target-preview');
    if (!preview) return;

    const cleanNumStr = String(val || "").replace(/[^0-9]/g, '');
    if (!cleanNumStr) {
        preview.innerText = "0 ₫";
        preview.style.color = "#f87171";
        return;
    }

    const num = Number(cleanNumStr);
    preview.style.color = "#34d399";

    let helperText = "";
    if (num >= 1000000000) {
        const ty = num / 1000000000;
        helperText = ` (${ty.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} Tỷ)`;
    } else if (num >= 1000000) {
        const trieu = num / 1000000;
        helperText = ` (${trieu.toLocaleString('vi-VN', { maximumFractionDigits: 0 })} Triệu)`;
    }

    preview.innerText = `${formatCurrency(num)}${helperText}`;
};

window.setAccTargetPreset = function (presetVal) {
    const input = document.getElementById('input-acc-target-amount');
    if (input) {
        input.value = presetVal;
        window.onAccTargetInput(presetVal);
    }
};

window.saveAccumulationTarget = function (e) {
    if (e) e.preventDefault();
    const input = document.getElementById('input-acc-target-amount');
    if (!input) return;

    const cleanNumStr = String(input.value || "").replace(/[^0-9]/g, '');
    const num = Number(cleanNumStr);

    if (isNaN(num) || num <= 0) {
        if (window.showToast) window.showToast("Vui lòng nhập số tiền mục tiêu hợp lệ (> 0)", "error");
        else alert("Vui lòng nhập số tiền mục tiêu hợp lệ (> 0)");
        return;
    }

    localStorage.setItem('accumulation_target_vnd', num.toString());
    window.closeEditTargetModal();

    if (window.showToast) window.showToast(`Đã cập nhật mục tiêu mới: ${formatCurrency(num)}`, "success");

    if (window.lastAccumulationArgs && typeof updateAccumulationJourney === 'function') {
        updateAccumulationJourney(
            window.lastAccumulationArgs.years,
            window.lastAccumulationArgs.equityRow,
            window.lastAccumulationArgs.values
        );
    }
};

function formatShorthandCurrency(num, isSigned = false) {
    if (num === 0) return "0đ";
    const absNum = Math.round(Math.abs(num));
    let formatted = "";

    if (absNum >= 1000000) {
        const tr = Math.floor(absNum / 1000000);
        const k = Math.floor((absNum % 1000000) / 1000);
        formatted = k > 0 ? `${tr}tr${k}k` : `${tr}tr`;
    } else if (absNum >= 1000) {
        formatted = Math.floor(absNum / 1000) + "k";
    } else {
        return isSigned ? formatSignedMoneyStr(num) : formatCurrency(num);
    }

    if (isSigned) {
        return (num > 0 ? "+" : "-") + formatted;
    } else if (num < 0) {
        return "-" + formatted;
    }
    return formatted;
}

// Global expose
window.getRole = getRole;
window.getToken = getToken;
window.getTodayStr = getTodayStr;
window.formatCurrency = formatCurrency;
window.formatNumber = formatNumber;
window.parseMoney = parseMoney;
window.formatSignedMoneyStr = formatSignedMoneyStr;
window.formatShorthandCurrency = formatShorthandCurrency;

document.addEventListener("DOMContentLoaded", () => {
    // 0. Internal Access Control (Server-side validation)
    const loginOverlay = document.getElementById("login-overlay");
    const loginForm = document.getElementById("login-form");
    const appContainer = document.querySelector(".app-container");
    const usernameInput = document.getElementById("admin-username");
    const passwordInput = document.getElementById("admin-password");
    const loginError = document.getElementById("login-error");
    const togglePasswordBtn = document.getElementById("toggle-password-btn");
    const chatbotContainer = document.getElementById("chatbot-container");

    // Toggle password visibility
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();

            const isPassword = passwordInput.type === "password";
            passwordInput.type = isPassword ? "text" : "password";

            // Switch icon and state
            const icon = togglePasswordBtn.querySelector("i");
            if (isPassword) {
                icon.classList.remove("fa-eye-slash");
                icon.classList.add("fa-eye");
                togglePasswordBtn.classList.add("active");
                togglePasswordBtn.title = "Ẩn mật khẩu";
            } else {
                icon.classList.remove("fa-eye");
                icon.classList.add("fa-eye-slash");
                togglePasswordBtn.classList.remove("active");
                togglePasswordBtn.title = "Hiện mật khẩu";
            }
        });
    }

    // Safety check for CONFIG
    if (typeof CONFIG === 'undefined') {
        console.error("CRITICAL: config.js is missing or failed to load!");
        window.CONFIG = { WEB_APP_URL: "NOT_CONFIGURED", USERS: {} };
    }

    // Utilities moved to global scope above
    const updateUserProfile = () => {
        const name = getUserName() || "Người dùng";
        const role = getRole();
        const displayNameEl = document.getElementById("user-display-name");
        const avatarEl = document.getElementById("user-avatar");
        const roleBadgeEl = document.getElementById("user-role-badge");

        if (displayNameEl) displayNameEl.innerText = name;
        if (avatarEl) avatarEl.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&bold=true`;

        if (roleBadgeEl) {
            roleBadgeEl.className = 'role-badge'; // reset
            if (role === 'ADMIN') {
                roleBadgeEl.innerText = 'ADMIN';
                roleBadgeEl.classList.add('admin');
                roleBadgeEl.style.background = 'rgba(99, 102, 241, 0.1)';
                roleBadgeEl.style.color = '#6366f1';
            } else if (role === 'EMP_LV1') {
                roleBadgeEl.innerText = 'Bậc 1';
                roleBadgeEl.classList.add('emp1');
                roleBadgeEl.style.background = 'rgba(16, 185, 129, 0.1)';
                roleBadgeEl.style.color = '#10b981';
            } else if (role === 'EMP_LV2') {
                roleBadgeEl.innerText = 'Bậc 2';
                roleBadgeEl.classList.add('emp2');
                roleBadgeEl.style.background = 'rgba(245, 158, 11, 0.1)';
                roleBadgeEl.style.color = '#f59e0b';
            } else {
                roleBadgeEl.innerText = 'Guest';
                roleBadgeEl.style.background = 'rgba(148, 163, 184, 0.1)';
                roleBadgeEl.style.color = '#64748b';
            }
        }
    };

    // Auto-update on load
    updateUserProfile();

    // User Profile Dropdown Logic
    const userTrigger = document.getElementById("user-avatar-trigger");
    const userDropdown = document.getElementById("user-dropdown");
    if (userTrigger && userDropdown) {
        userTrigger.addEventListener("click", (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle("active");

            const notifDropdown = document.getElementById("admin-notifications-dropdown");
            if (notifDropdown) notifDropdown.style.display = "none";
        });

        document.addEventListener("click", () => {
            userDropdown.classList.remove("active");
        });
    }

    // ── STACKED NOTIFICATIONS PANEL ────────────────────────────────
    const notifBtn = document.getElementById("admin-notifications-btn");
    const notifDropdown = document.getElementById("admin-notifications-dropdown");
    const refreshBtn = document.getElementById("btn-refresh-requests");
    const markAllBtn = document.getElementById("btn-notif-mark-all");

    // In-memory notification store  { id, category, icon, label, text, time, unread }
    let notificationsStore = [];
    let activeTab = "all";

    // ── Toggle panel open/close ──
    if (notifBtn && notifDropdown) {
        notifBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = notifDropdown.style.display === "flex";
            notifDropdown.style.display = isOpen ? "none" : "flex";
            notifDropdown.style.flexDirection = "column";
            if (!isOpen) loadAllNotifications();
            if (userDropdown) userDropdown.classList.remove("active");
        });

        document.addEventListener("click", (e) => {
            if (!notifDropdown.contains(e.target) && e.target !== notifBtn && !notifBtn.contains(e.target)) {
                notifDropdown.style.display = "none";
            }
        });
    }

    if (refreshBtn) {
        refreshBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            loadAllNotifications();
        });
    }

    if (markAllBtn) {
        markAllBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            notificationsStore.forEach(n => n.unread = false);
            renderNotifications();
            updateNotifBadges();
        });
    }

    // ── Tab switching ──
    const notifTabBtns = document.querySelectorAll(".notif-tab-btn");
    notifTabBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            activeTab = btn.dataset.tab;
            notifTabBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            renderNotifications();
        });
    });

    // ── Load all notifications (pending users + placeholder system notifs) ──
    async function loadAllNotifications() {
        const list = document.getElementById("admin-requests-list");
        if (list) list.innerHTML = `<div class="notif-empty-state"><i class="fa-solid fa-spinner fa-spin"></i><p>Đang tải...</p></div>`;

        // Reset store but keep any previously synthesized non-task notifs
        notificationsStore = notificationsStore.filter(n => n.category !== "task");

        // --- Load pending user requests → task category ---
        if (!isConfigured()) {
            const customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
            const pending = [];
            for (let k in customUsers) {
                if (customUsers[k] && customUsers[k].status === "PENDING") pending.push(customUsers[k]);
            }
            injectTaskNotifications(pending);
        } else {
            try {
                const response = await fetch(CONFIG.WEB_APP_URL, {
                    method: "POST",
                    body: JSON.stringify({ action: "get_pending_users", token: getToken() }),
                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                });
                const result = await response.json();
                if (result.status === "success" && result.pending) {
                    injectTaskNotifications(result.pending);
                }
            } catch (e) {
                console.warn("Failed to load pending users for notifications:", e);
            }
        }

        renderNotifications();
        updateNotifBadges();
    }

    // ── Build task-category notifications from BOTH pending users AND todo reminders ──
    function injectTaskNotifications(pendingUsers) {
        const existingIds = new Set(notificationsStore.filter(n => n.category === "task").map(n => n.id));

        // 1. Pending account-approval cards (for ADMIN)
        pendingUsers.forEach(req => {
            const id = "task_user_" + req.username;
            if (!existingIds.has(id)) {
                notificationsStore.push({
                    id,
                    category: "task",
                    icon: "fa-solid fa-user-clock",
                    label: "Phê duyệt tài khoản",
                    text: `Yêu cầu đăng ký của <strong>${req.username}</strong> (${req.name}) đang chờ phê duyệt.`,
                    time: "Vừa xong",
                    unread: true,
                    username: req.username
                });
            }
        });

        // 2. Pull from todoCache (the global from todo_v2.js)
        if (typeof todoCache === "undefined" || !Array.isArray(todoCache)) return;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const priorityIcon = {
            "Khẩn cấp": "fa-solid fa-fire",
            "Cao": "fa-solid fa-circle-exclamation",
            "Trung bình": "fa-solid fa-circle-dot",
            "Thấp": "fa-regular fa-circle"
        };
        const priorityLabel = {
            "Khẩn cấp": "🔴 Khẩn cấp",
            "Cao": "🟠 Ưu tiên cao",
            "Trung bình": "🟡 Trung bình",
            "Thấp": "⚪ Thấp"
        };

        function parseDate(d) {
            if (!d) return null;
            if (d instanceof Date) return d;
            const p = String(d).split(/[-/]/);
            if (p.length === 3) {
                const y = parseInt(p[0]), m = parseInt(p[1]) - 1, day = parseInt(p[2]);
                if (!isNaN(y) && !isNaN(m) && !isNaN(day)) return new Date(y, m, day);
            }
            return new Date(d);
        }

        function daysDiff(dl) {
            return Math.round((dl.getTime() - today.getTime()) / 86400000);
        }

        // Priority sort weight
        const pw = { "Khẩn cấp": 1, "Cao": 2, "Trung bình": 3, "Thấp": 4 };

        // Gather tasks by urgency bucket
        const overdueList = [];
        const todayList = [];
        const upcomingList = []; // 1–3 days
        const inProgressList = [];

        todoCache.forEach(t => {
            const isDone = t.status === "Hoàn thành" || t.status === "Hủy bỏ";
            if (isDone) return;

            const dl = parseDate(t.deadlineDate || t.deadline);
            const diff = dl ? daysDiff(dl) : null;

            if (dl && diff < 0) overdueList.push({ ...t, _diff: diff });
            else if (dl && diff === 0) todayList.push({ ...t, _diff: 0 });
            else if (dl && diff > 0 && diff <= 3) upcomingList.push({ ...t, _diff: diff });

            if (t.status === "Đang thực hiện") inProgressList.push({ ...t, _diff: diff });
        });

        // Sort each list by priority then deadline
        const sortTasks = arr => arr.sort((a, b) =>
            (pw[a.priority] || 9) - (pw[b.priority] || 9) || (a._diff ?? 99) - (b._diff ?? 99)
        );

        // ── Overdue tasks ──
        sortTasks(overdueList).forEach(t => {
            const id = "task_overdue_" + t.id;
            if (existingIds.has(id)) return;
            const days = Math.abs(t._diff);
            notificationsStore.push({
                id, category: "task",
                icon: "fa-solid fa-triangle-exclamation",
                label: `Trễ hạn — ${priorityLabel[t.priority] || t.priority}`,
                text: `<strong>${t.task}</strong> đã quá hạn <strong>${days} ngày</strong>${t.category ? ` · ${t.category}` : ""}.`,
                time: `Hạn: ${t.deadline || "?"}`,
                unread: true, priority: t.priority
            });
        });

        // ── Today's tasks ──
        sortTasks(todayList).forEach(t => {
            const id = "task_today_" + t.id;
            if (existingIds.has(id)) return;
            notificationsStore.push({
                id, category: "task",
                icon: priorityIcon[t.priority] || "fa-solid fa-calendar-day",
                label: `Hôm nay — ${priorityLabel[t.priority] || t.priority}`,
                text: `<strong>${t.task}</strong> đến hạn hôm nay${t.note ? `<br><span style="color:#94a3b8;font-size:0.75rem">${t.note}</span>` : ""}.`,
                time: `Trạng thái: ${t.status}`,
                unread: true, priority: t.priority
            });
        });

        // ── Upcoming 1–3 days ──
        sortTasks(upcomingList).forEach(t => {
            const id = "task_upcoming_" + t.id;
            if (existingIds.has(id)) return;
            // Skip if already listed as today
            if (todayList.some(x => x.id === t.id)) return;
            notificationsStore.push({
                id, category: "task",
                icon: "fa-solid fa-clock",
                label: `Sắp đến hạn — ${priorityLabel[t.priority] || t.priority}`,
                text: `<strong>${t.task}</strong> còn <strong>${t._diff} ngày</strong> nữa đến hạn${t.category ? ` · ${t.category}` : ""}.`,
                time: `Hạn: ${t.deadline}`,
                unread: t.priority === "Khẩn cấp" || t.priority === "Cao",
                priority: t.priority
            });
        });

        // ── In-progress (not yet captured above) ──
        sortTasks(inProgressList).slice(0, 5).forEach(t => {
            // only inject if not already covered by today/overdue/upcoming
            const alreadyCovered =
                overdueList.some(x => x.id === t.id) ||
                todayList.some(x => x.id === t.id) ||
                upcomingList.some(x => x.id === t.id);
            if (alreadyCovered) return;
            const id = "task_inprogress_" + t.id;
            if (existingIds.has(id)) return;
            notificationsStore.push({
                id, category: "task",
                icon: "fa-solid fa-spinner",
                label: "Đang thực hiện",
                text: `<strong>${t.task}</strong>${t.category ? ` · ${t.category}` : ""}${t._diff !== null && t._diff !== undefined ? ` · còn ${t._diff} ngày` : ""}.`,
                time: t.deadline ? `Hạn: ${t.deadline}` : "Không có hạn",
                unread: false, priority: t.priority
            });
        });
    }


    // ── Render cards for current active tab ──
    function renderNotifications() {
        const list = document.getElementById("admin-requests-list");
        if (!list) return;

        const filtered = activeTab === "all"
            ? notificationsStore
            : notificationsStore.filter(n => n.category === activeTab);

        if (filtered.length === 0) {
            const labels = { all: "thông báo", payment: "thanh toán", entry: "nhập đơn", task: "công việc" };
            list.innerHTML = `
                <div class="notif-empty-state">
                    <i class="fa-regular fa-bell-slash"></i>
                    <p>Không có ${labels[activeTab] || "thông báo"} nào.</p>
                </div>`;
            return;
        }

        const categoryMeta = {
            payment: { icon: "fa-solid fa-money-bill-transfer", label: "Thanh toán" },
            entry: { icon: "fa-solid fa-file-circle-plus", label: "Nhập đơn" },
            task: { icon: "fa-solid fa-list-check", label: "Công việc" }
        };

        // Urgency subtype derived from notification id prefix
        function getTaskSubtype(id) {
            if (id.startsWith("task_overdue_")) return "overdue";
            if (id.startsWith("task_today_")) return "today";
            if (id.startsWith("task_upcoming_")) return "upcoming";
            if (id.startsWith("task_inprogress_")) return "inprogress";
            if (id.startsWith("task_user_")) return "approval";
            return "";
        }

        // Helper: extract todo task id from notification id
        function extractTaskId(notifId) {
            const prefixes = ["task_overdue_", "task_today_", "task_upcoming_", "task_inprogress_"];
            for (const p of prefixes) {
                if (notifId.startsWith(p)) return notifId.slice(p.length);
            }
            return null;
        }

        list.innerHTML = filtered.map(n => {
            const meta = categoryMeta[n.category] || {};
            const unreadClass = n.unread ? "unread" : "";
            const subtype = n.category === "task" ? getTaskSubtype(n.id) : "";
            const subtypeClass = subtype ? `task-${subtype}` : "";
            const taskId = n.category === "task" ? extractTaskId(n.id) : null;
            // clickable class for cursor + hover-lift if it has a linked task
            const clickableClass = taskId ? "notif-card-clickable" : "";

            const actionBtns = (n.category === "task" && n.username) ? `
                <div class="notif-card-actions">
                    <button class="btn-notif-approve" onclick="event.stopPropagation(); approveUser('${n.username}'); this.closest('.notif-card').remove(); updateNotifBadgesGlobal();">
                        <i class="fa-solid fa-check"></i> Duyệt
                    </button>
                    <button class="btn-notif-reject" onclick="event.stopPropagation(); rejectUser('${n.username}'); this.closest('.notif-card').remove(); updateNotifBadgesGlobal();">
                        <i class="fa-solid fa-xmark"></i> Từ chối
                    </button>
                </div>` : "";

            const openHint = taskId
                ? `<span class="notif-open-hint"><i class="fa-solid fa-arrow-up-right-from-square"></i> Nhấn để mở</span>`
                : "";

            return `
                <div class="notif-card ${n.category} ${subtypeClass} ${unreadClass} ${clickableClass}" data-id="${n.id}" data-task-id="${taskId || ""}">
                    <div class="notif-card-icon">
                        <i class="${n.icon || meta.icon}"></i>
                    </div>
                    <div class="notif-card-body">
                        <div class="notif-card-label">
                            <i class="${n.icon || meta.icon}"></i> ${n.label || meta.label}
                        </div>
                        <p class="notif-card-text">${n.text}</p>
                        <span class="notif-card-time">${n.time}</span>
                        ${openHint}
                        ${actionBtns}
                    </div>
                </div>`;
        }).join("");

        // Click handler: mark as read + navigate to task if applicable
        list.querySelectorAll(".notif-card").forEach(card => {
            card.addEventListener("click", () => {
                const notifId = card.dataset.id;
                const taskId = card.dataset.taskId;

                // Mark as read
                const notif = notificationsStore.find(n => n.id === notifId);
                if (notif) notif.unread = false;
                card.classList.remove("unread");
                updateNotifBadges();

                // Navigate to todo view and open edit modal
                if (taskId) {
                    // Close the notification dropdown
                    if (notifDropdown) notifDropdown.style.display = "none";

                    // Switch to todo view (calls renderFocus internally)
                    if (typeof window.switchView === "function") {
                        window.switchView("todo");
                    } else {
                        // Fallback: click menu-todo
                        const menuTodoBtn = document.getElementById("menu-todo");
                        if (menuTodoBtn) menuTodoBtn.click();
                    }

                    // Open edit modal after view transition settles
                    setTimeout(() => {
                        if (typeof window.editTask === "function") {
                            window.editTask(taskId);
                        }
                    }, 250);
                }
            });
        });

    }

    // ── Update all tab badge counts + main bell badge ──
    function updateNotifBadges() {
        const countEl = document.getElementById("admin-notifications-count");
        const counts = { all: 0, payment: 0, entry: 0, task: 0 };

        notificationsStore.forEach(n => {
            if (n.unread) {
                counts.all++;
                if (counts[n.category] !== undefined) counts[n.category]++;
            }
        });

        ["all", "payment", "entry", "task"].forEach(cat => {
            const badge = document.getElementById("badge-" + cat);
            if (badge) badge.textContent = counts[cat];
        });

        if (countEl) {
            if (counts.all > 0) {
                countEl.textContent = counts.all;
                countEl.style.display = "flex";
            } else {
                countEl.style.display = "none";
            }
        }
    }

    // Expose globally so inline onclick handlers can call it
    window.updateNotifBadgesGlobal = () => {
        notificationsStore = notificationsStore.filter(n => {
            // re-check if removed via approve/reject
            return document.querySelector(`[data-id="${n.id}"]`) !== null || true;
        });
        updateNotifBadges();
        renderNotifications();
    };

    async function fetchSystemConfig() {

        if (!isConfigured()) return;
        try {
            const response = await fetch(CONFIG.WEB_APP_URL, {
                method: "POST",
                body: JSON.stringify({ action: "get_config", token: getToken() }),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            });
            const result = await response.json();
            if (result.status === "success" && result.config) {
                sessionStorage.setItem("system-config", JSON.stringify(result.config));
                Object.assign(CONFIG, result.config);
                const role = getRole();
                if (role) applyRolePermissions(role);
            }
        } catch (e) {
            console.warn("Failed to fetch dynamic configuration:", e);
        }
    }

    function hasPermission(permissionName) {
        const role = getRole();
        if (!role) return false;
        if (role === 'ADMIN') return true;

        if (CONFIG.role_permissions) {
            try {
                const perms = typeof CONFIG.role_permissions === 'string'
                    ? JSON.parse(CONFIG.role_permissions)
                    : CONFIG.role_permissions;

                if (perms[role]) {
                    if (perms[role] === '*') return true;
                    if (Array.isArray(perms[role])) {
                        return perms[role].includes(permissionName);
                    }
                }
            } catch (e) {
                console.error("Error parsing role_permissions config:", e);
            }
        }

        // Fallback default permissions
        if (role === 'EMP_LV1') {
            return ['sync', 'entry', 'delete', 'debt', 'chatbot', 'formulas'].includes(permissionName);
        }
        if (role === 'EMP_LV2') {
            return ['sync', 'chatbot', 'formulas'].includes(permissionName);
        }
        return false;
    }
    window.hasPermission = hasPermission;


    async function approveUser(username) {
        if (!confirm(`Bạn có chắc chắn muốn DUYỆT tài khoản "${username}" không?`)) return;

        if (!isConfigured()) {
            let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
            if (customUsers[username]) {
                customUsers[username].status = "ACTIVE";
                localStorage.setItem("custom_users", JSON.stringify(customUsers));
                showToast(`Đã duyệt tài khoản "${username}" thành công!`, "success");
                loadAllNotifications();
            }
            return;
        }

        try {
            const response = await fetch(CONFIG.WEB_APP_URL, {
                method: "POST",
                body: JSON.stringify({ action: "approve_user", username: username, approve: true, token: getToken() }),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            });
            const result = await response.json();
            if (result.status === "success") {
                showToast(`Đã duyệt tài khoản "${username}" thành công!`, "success");
                loadAllNotifications();
            } else {
                alert(result.message || "Lỗi phê duyệt tài khoản");
            }
        } catch (e) {
            alert("Lỗi kết nối máy chủ");
        }
    }

    async function rejectUser(username) {
        if (!confirm(`Bạn có chắc chắn muốn TỪ CHỐI/XÓA yêu cầu của "${username}" không?`)) return;

        if (!isConfigured()) {
            let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
            if (customUsers[username]) {
                delete customUsers[username];
                localStorage.setItem("custom_users", JSON.stringify(customUsers));
                showToast(`Đã từ chối/xóa tài khoản "${username}"!`, "warning");
                loadAllNotifications();
            }
            return;
        }

        try {
            const response = await fetch(CONFIG.WEB_APP_URL, {
                method: "POST",
                body: JSON.stringify({ action: "approve_user", username: username, approve: false, token: getToken() }),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            });
            const result = await response.json();
            if (result.status === "success") {
                showToast(`Đã từ chối yêu cầu của "${username}"!`, "warning");
                loadAllNotifications();
            } else {
                alert(result.message || "Lỗi từ chối tài khoản");
            }
        } catch (e) {
            alert("Lỗi kết nối máy chủ");
        }
    }

    window.approveUser = approveUser;
    window.rejectUser = rejectUser;

    const checkAuth = () => {
        const role = getRole();
        if (role) {
            const roleUpper = role.trim().toUpperCase();
            if (roleUpper !== "ADMIN") {
                // Tài khoản role emp tự động chuyển hướng sang trang mobile entry
                window.location.href = "mobile_entry.html";
                return false;
            }

            // Sync from localStorage into sessionStorage so all legacy references work seamlessly
            const token = getToken();
            const name = getUserName();
            if (token && !sessionStorage.getItem("user-token")) {
                sessionStorage.setItem("user-token", token);
                sessionStorage.setItem("m_token", token);
            }
            if (name && !sessionStorage.getItem("user-name")) {
                sessionStorage.setItem("user-name", name);
                sessionStorage.setItem("m_name", name);
            }
            if (role && !sessionStorage.getItem("user-role")) {
                sessionStorage.setItem("user-role", role);
                sessionStorage.setItem("m_role", role);
            }

            loginOverlay.style.display = "none";
            appContainer.style.display = "flex";
            if (chatbotContainer) chatbotContainer.style.display = "flex";

            try {
                const cachedConfig = sessionStorage.getItem("system-config");
                if (cachedConfig) {
                    Object.assign(CONFIG, JSON.parse(cachedConfig));
                }
            } catch (e) { }

            applyRolePermissions(role);
            updateUserProfile();
            fetchSystemConfig();

            const notifWrapper = document.getElementById("admin-notifications-wrapper");
            if (notifWrapper) {
                // Show bell for all roles — todos show for everyone, pending approvals only come back for ADMIN
                notifWrapper.style.display = "flex";
                // Delay so todoCache has time to load from localStorage
                setTimeout(() => loadAllNotifications(), 800);
            }
            return true;
        }
        return false;
    };

    function applyRolePermissions(role) {
        const syncBtn = document.getElementById('sync-gsheet-btn');
        const entryCard = document.querySelector('.card:has(#dataEntryForm)');
        const bulkDeleteBtn = document.getElementById('bulk-delete-btn');
        const debtActionBox = document.querySelector('.invoice-footer-actions');
        const btnAddInv = document.getElementById('btn-add-investment');
        const menuInvestment = document.getElementById('menu-investment');
        const mobileInvestment = document.querySelector('.mobile-nav-item[data-view="investment"]');

        if (syncBtn) syncBtn.style.display = hasPermission('sync') ? '' : 'none';
        if (entryCard) entryCard.style.display = hasPermission('entry') ? '' : 'none';
        // Không tự hiện bulk-delete-btn ở đây — updateBulkDeleteUI quản lý việc hiện/ẩn
        // Chỉ ẩn hẳn nếu không có quyền delete
        if (bulkDeleteBtn) {
            if (!hasPermission('delete')) {
                bulkDeleteBtn.style.display = 'none';
                bulkDeleteBtn.dataset.noPermission = 'true';
            } else {
                bulkDeleteBtn.dataset.noPermission = 'false';
                // Giữ ẩn — updateBulkDeleteUI sẽ hiện khi có hàng được chọn
            }
        }
        if (debtActionBox) debtActionBox.style.display = hasPermission('debt') ? '' : 'none';
        if (menuInvestment) menuInvestment.style.display = hasPermission('investment') ? '' : 'none';
        if (mobileInvestment) mobileInvestment.style.display = hasPermission('investment') ? '' : 'none';

        const dateInput = document.getElementById('date-input');
        if (dateInput) {
            if (role !== 'ADMIN') {
                const todayStr = formatDateInput(new Date());
                dateInput.min = todayStr;
                dateInput.max = todayStr;
            } else {
                dateInput.removeAttribute('min');
                dateInput.removeAttribute('max');
            }
        }
    }

    const canMutate = () => {
        return hasPermission('entry');
    };

    const isAuthorizedForSync = () => hasPermission('sync');
    const isAuthorizedForEntry = () => hasPermission('entry');
    const isAuthorizedForDebt = () => hasPermission('debt');

    // AUTO-SYNC DATA ON STARTUP
    if (checkAuth()) {
        setTimeout(() => {
            if (typeof syncData === 'function') {
                console.log("Startup: Auto-fetching farm data...");
                syncData();
            }
            if (typeof renderFocusView === 'function') {
                renderFocusView();
            }
        }, 1000);
    }

    // CHECK LOGIN LOCK
    const checkLoginBlock = () => {
        const blockUntil = localStorage.getItem("login-block-until");
        if (blockUntil) {
            const remaining = parseInt(blockUntil) - Date.now();
            if (remaining > 0) {
                const submitBtn = loginForm.querySelector('button[type="submit"]');
                if (submitBtn) submitBtn.disabled = true;
                if (usernameInput) usernameInput.disabled = true;
                if (passwordInput) passwordInput.disabled = true;
                if (loginError) {
                    loginError.style.display = "block";
                    const minutes = Math.floor(remaining / 60000);
                    const seconds = Math.ceil((remaining % 60000) / 1000);
                    loginError.innerText = `Bạn đã nhập sai quá 5 lần. Thiết bị tạm khóa. Thử lại sau ${minutes} phút ${seconds} giây.`;
                }
                setTimeout(checkLoginBlock, 1000);
                return true;
            } else {
                localStorage.removeItem("login-block-until");
                localStorage.setItem("failed-login-attempts", "0");
                if (usernameInput) usernameInput.disabled = false;
                if (passwordInput) passwordInput.disabled = false;
                const submitBtn = loginForm.querySelector('button[type="submit"]');
                if (submitBtn) submitBtn.disabled = false;
                if (loginError) {
                    loginError.style.display = "none";
                    loginError.innerText = "";
                }
            }
        }
        return false;
    };

    // Registration Toggle Logic
    const loginCard = document.getElementById("login-card");
    const registerCard = document.getElementById("register-card");
    const goToRegisterBtn = document.getElementById("go-to-register");
    const goToLoginBtn = document.getElementById("go-to-login");
    const registerForm = document.getElementById("register-form");
    const registerErrorMsg = document.getElementById("register-error");
    const registerSuccessMsg = document.getElementById("register-success");

    if (goToRegisterBtn && loginCard && registerCard) {
        goToRegisterBtn.addEventListener("click", (e) => {
            e.preventDefault();
            loginCard.style.display = "none";
            registerCard.style.display = "block";
            if (registerErrorMsg) registerErrorMsg.style.display = "none";
            if (registerSuccessMsg) registerSuccessMsg.style.display = "none";
        });
    }

    if (goToLoginBtn && loginCard && registerCard) {
        goToLoginBtn.addEventListener("click", (e) => {
            e.preventDefault();
            registerCard.style.display = "none";
            loginCard.style.display = "block";
        });
    }

    if (registerForm) {
        registerForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const username = document.getElementById("register-username").value.trim();
            const name = document.getElementById("register-name").value.trim();
            const password = document.getElementById("register-password").value;
            const role = document.getElementById("register-role").value;

            const submitBtn = registerForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';
            submitBtn.disabled = true;

            if (registerErrorMsg) registerErrorMsg.style.display = "none";
            if (registerSuccessMsg) registerSuccessMsg.style.display = "none";

            if (!isConfigured()) {
                try {
                    let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                    if (customUsers[username]) {
                        throw new Error("Tài khoản đã tồn tại ngoại tuyến!");
                    }
                    customUsers[username] = {
                        name: name,
                        role: role,
                        username: username,
                        password: password,
                        status: "PENDING"
                    };
                    localStorage.setItem("custom_users", JSON.stringify(customUsers));
                    if (registerSuccessMsg) {
                        registerSuccessMsg.innerText = "Đã gửi yêu cầu đăng ký (Ngoại tuyến). Vui lòng đợi Admin phê duyệt!";
                        registerSuccessMsg.style.display = "block";
                        registerForm.reset();
                    }
                } catch (err) {
                    if (registerErrorMsg) {
                        registerErrorMsg.innerText = err.message;
                        registerErrorMsg.style.display = "block";
                    }
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.innerText = originalText;
                }
                return;
            }

            try {
                const response = await fetch(CONFIG.WEB_APP_URL, {
                    method: "POST",
                    body: JSON.stringify({
                        action: "register",
                        username: username,
                        name: name,
                        password: password,
                        role: role
                    }),
                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                });

                const result = await response.json();
                if (result.status === "success") {
                    if (registerSuccessMsg) {
                        registerSuccessMsg.innerText = result.message || "Đăng ký thành công!";
                        registerSuccessMsg.style.display = "block";
                        registerForm.reset();
                    }
                } else {
                    if (registerErrorMsg) {
                        registerErrorMsg.innerText = result.message || "Đã xảy ra lỗi!";
                        registerErrorMsg.style.display = "block";
                    }
                }
            } catch (err) {
                if (registerErrorMsg) {
                    registerErrorMsg.innerText = "Lỗi kết nối server!";
                    registerErrorMsg.style.display = "block";
                }
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerText = originalText;
            }
        });
    }

    if (!checkAuth()) {
        checkLoginBlock();

        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (checkLoginBlock()) return;

            const user = usernameInput ? usernameInput.value.trim() : "";
            const pw = passwordInput.value;
            if (!user || !pw) return;

            const submitBtn = loginForm.querySelector('button[type="submit"]');
            if (!submitBtn) return;
            const originalText = submitBtn.innerText;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xác thực...';
            submitBtn.disabled = true;

            // Offline/Local Auth Fallback if WEB_APP_URL is not configured
            if (!isConfigured()) {
                const customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                const defaultUsers = (typeof CONFIG !== 'undefined' && CONFIG.USERS && Object.keys(CONFIG.USERS).length > 0) ? CONFIG.USERS : {
                    "admin": { name: "Huy Trần", role: "ADMIN", password: "huytran97" },
                    "emp1": { name: "Nhân viên 1", role: "EMP_LV1", password: "nth66" },
                    "emp2": { name: "Nhân viên 2", role: "EMP_LV2", password: "haitran63" }
                };

                let userConfig = null;

                // 1. Check in customUsers by username (dynamic offline users)
                if (customUsers[user] && customUsers[user].password === pw) {
                    userConfig = customUsers[user];
                }

                // 2. Check in defaultUsers (config.js users)
                if (!userConfig) {
                    const defaultUser = defaultUsers[user];
                    if (defaultUser && defaultUser.password === pw) {
                        userConfig = {
                            role: defaultUser.role,
                            name: defaultUser.name,
                            username: user,
                            password: pw
                        };
                    }
                }

                // 3. Fallback check by matching username within customUsers (legacy compatibility)
                if (!userConfig) {
                    for (const key in customUsers) {
                        const uObj = customUsers[key];
                        if (uObj && uObj.username === user && uObj.password === pw) {
                            userConfig = uObj;
                            break;
                        }
                    }
                }

                if (userConfig) {
                    localStorage.setItem("failed-login-attempts", "0");
                    localStorage.removeItem("login-block-until");
                    const userRole = userConfig.role || "EMP_LV1";
                    const userName = userConfig.name || "Người dùng";
                    const userToken = userConfig.username + ":" + userConfig.password;

                    sessionStorage.setItem("user-role", userRole);
                    sessionStorage.setItem("user-name", userName);
                    sessionStorage.setItem("user-token", userToken);
                    sessionStorage.setItem("m_role", userRole);
                    sessionStorage.setItem("m_name", userName);
                    sessionStorage.setItem("m_token", userToken);
                    localStorage.setItem("mobile_saved_token", userToken);
                    localStorage.setItem("mobile_saved_name", userName);
                    localStorage.setItem("mobile_saved_role", userRole);

                    const roleUpper = userRole.trim().toUpperCase();
                    if (roleUpper !== "ADMIN") {
                        // Tài khoản role emp tự động vào trang mobile entry
                        window.location.href = "mobile_entry.html";
                        return;
                    }

                    loginOverlay.style.display = "none";
                    appContainer.style.display = "flex";
                    if (chatbotContainer) chatbotContainer.style.display = "flex";
                    applyRolePermissions(userConfig.role);
                    updateUserProfile();
                    if (typeof initDashboard === "function") initDashboard();
                    setTimeout(() => location.reload(), 500);
                    return;
                } else {
                    submitBtn.innerText = originalText;
                    submitBtn.disabled = false;
                    let attempts = parseInt(localStorage.getItem("failed-login-attempts") || "0") + 1;
                    localStorage.setItem("failed-login-attempts", attempts);
                    if (attempts >= 5) {
                        const blockTime = Date.now() + 15 * 60 * 1000;
                        localStorage.setItem("login-block-until", blockTime.toString());
                        checkLoginBlock();
                    } else {
                        loginError.style.display = "block";
                        loginError.innerText = `Tên đăng nhập hoặc mật khẩu không đúng! (Còn ${5 - attempts} lần thử)`;
                        passwordInput.value = "";
                        passwordInput.focus();
                    }
                    return;
                }
            }

            try {
                // Gửi mật khẩu lên Apps Script để kiểm tra
                const response = await fetch(CONFIG.WEB_APP_URL, {
                    method: "POST",
                    body: JSON.stringify({ action: "login", username: user, password: pw }),
                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                });
                const result = await response.json();

                if (result.status === "success") {
                    localStorage.setItem("failed-login-attempts", "0");
                    localStorage.removeItem("login-block-until");

                    const userName = result.userName || "Người dùng";
                    const userRole = result.role || "EMP_LV1";
                    const userToken = (result.userLogin || user) + ":" + pw;

                    sessionStorage.setItem("user-role", userRole);
                    sessionStorage.setItem("user-name", userName);
                    sessionStorage.setItem("user-token", userToken);
                    sessionStorage.setItem("m_role", userRole);
                    sessionStorage.setItem("m_name", userName);
                    sessionStorage.setItem("m_token", userToken);
                    localStorage.setItem("mobile_saved_token", userToken);
                    localStorage.setItem("mobile_saved_name", userName);
                    localStorage.setItem("mobile_saved_role", userRole);

                    // Cache credentials in local storage for offline fallback use
                    try {
                        const customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                        customUsers[result.userLogin || user] = {
                            name: userName,
                            role: userRole,
                            username: result.userLogin || user,
                            password: pw
                        };
                        localStorage.setItem("custom_users", JSON.stringify(customUsers));
                    } catch (e) {
                        console.error("Failed to cache credentials for offline use:", e);
                    }

                    const roleUpper = userRole.trim().toUpperCase();
                    if (roleUpper !== "ADMIN") {
                        // Tài khoản role emp tự động vào trang mobile entry
                        window.location.href = "mobile_entry.html";
                        return;
                    }

                    loginOverlay.style.display = "none";
                    appContainer.style.display = "flex";
                    if (chatbotContainer) chatbotContainer.style.display = "flex";
                    applyRolePermissions(result.role);
                    updateUserProfile();

                    if (typeof initDashboard === "function") initDashboard();

                    // Thông báo thành công mượt mà
                    setTimeout(() => location.reload(), 500);
                } else {
                    submitBtn.innerText = originalText;
                    submitBtn.disabled = false;

                    let attempts = parseInt(localStorage.getItem("failed-login-attempts") || "0") + 1;
                    localStorage.setItem("failed-login-attempts", attempts);

                    if (attempts >= 5) {
                        const blockTime = Date.now() + 15 * 60 * 1000; // block for 15 minutes
                        localStorage.setItem("login-block-until", blockTime.toString());
                        checkLoginBlock();
                    } else {
                        loginError.style.display = "block";
                        loginError.innerText = (result.message || "Tên đăng nhập hoặc mật khẩu không đúng!") + ` (Còn ${5 - attempts} lần thử)`;
                        passwordInput.value = "";
                        passwordInput.focus();
                    }
                }
            } catch (err) {
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
                console.warn("[Login] Không kết nối được server, thử xác thực ngoại tuyến...", err);

                // Fallback: local auth (cached credentials or default users)
                const customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                const defaultUsers = (typeof CONFIG !== 'undefined' && CONFIG.USERS && Object.keys(CONFIG.USERS).length > 0) ? CONFIG.USERS : {
                    "admin": { name: "Huy Trần", role: "ADMIN", password: "huytran97" },
                    "emp1": { name: "Nhân viên 1", role: "EMP_LV1", password: "nth66" },
                    "emp2": { name: "Nhân viên 2", role: "EMP_LV2", password: "haitran63" }
                };

                let offlineUser = null;
                // Check cached (previously logged in) custom users
                if (customUsers[user] && customUsers[user].password === pw) {
                    offlineUser = customUsers[user];
                }
                // Check default users from config
                if (!offlineUser) {
                    const du = defaultUsers[user];
                    if (du && du.password === pw) {
                        offlineUser = { role: du.role, name: du.name, username: user, password: pw };
                    }
                }
                // Check by username field in customUsers
                if (!offlineUser) {
                    for (const k in customUsers) {
                        const u2 = customUsers[k];
                        if (u2 && u2.username === user && u2.password === pw) { offlineUser = u2; break; }
                    }
                }

                if (offlineUser) {
                    localStorage.setItem("failed-login-attempts", "0");
                    localStorage.removeItem("login-block-until");
                    const userRole = offlineUser.role || "EMP_LV1";
                    const userName = offlineUser.name || "Người dùng";
                    const userToken = (offlineUser.username || user) + ":" + pw;

                    sessionStorage.setItem("user-role", userRole);
                    sessionStorage.setItem("user-name", userName);
                    sessionStorage.setItem("user-token", userToken);
                    sessionStorage.setItem("m_role", userRole);
                    sessionStorage.setItem("m_name", userName);
                    sessionStorage.setItem("m_token", userToken);
                    localStorage.setItem("mobile_saved_token", userToken);
                    localStorage.setItem("mobile_saved_name", userName);
                    localStorage.setItem("mobile_saved_role", userRole);

                    const roleUpper = userRole.trim().toUpperCase();
                    if (roleUpper !== "ADMIN") {
                        window.location.href = "mobile_entry.html";
                        return;
                    }
                    loginOverlay.style.display = "none";
                    appContainer.style.display = "flex";
                    if (chatbotContainer) chatbotContainer.style.display = "flex";
                    applyRolePermissions(userRole);
                    updateUserProfile();
                    if (typeof initDashboard === "function") initDashboard();
                    setTimeout(() => location.reload(), 500);
                } else {
                    let attempts = parseInt(localStorage.getItem("failed-login-attempts") || "0") + 1;
                    localStorage.setItem("failed-login-attempts", attempts);
                    if (attempts >= 5) {
                        const blockTime = Date.now() + 15 * 60 * 1000;
                        localStorage.setItem("login-block-until", blockTime.toString());
                        checkLoginBlock();
                    } else {
                        loginError.style.display = "block";
                        loginError.innerText = `Không kết nối được server. Tên đăng nhập hoặc mật khẩu không đúng! (Còn ${5 - attempts} lần thử)`;
                        passwordInput.value = "";
                        passwordInput.focus();
                    }
                }
            } finally {
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            sessionStorage.removeItem("user-role");
            sessionStorage.removeItem("user-name");
            sessionStorage.removeItem("user-token");
            sessionStorage.removeItem("m_role");
            sessionStorage.removeItem("m_name");
            sessionStorage.removeItem("m_token");
            sessionStorage.removeItem("system-config");
            localStorage.removeItem("mobile_saved_token");
            localStorage.removeItem("mobile_saved_name");
            localStorage.removeItem("mobile_saved_role");
            location.reload();
        });
    }

    // 1. Data Initialization & Utility Functions
    let farmData = window.farmData || [];
    window.getFarmData = () => farmData;
    let sortState = { column: 'Ngày', direction: 'desc' };
    let currentTableTab = 'today';
    let currentLimit = 20;
    let dataToRenderRef = []; // module-level ref for deleteRowByIndex
    let annualQtyChartInstance = null;
    let annualRevProfitChartInstance = null;
    let annualExpenseChartInstance = null;
    let yearlyChartsCache = { labels: [], data: [], year: null };
    let currentAnnualQtyChartMode = 'bar'; // 'bar' | 'line'
    let currentAnnualRevProfitChartMode = 'bar'; // 'bar' | 'combo' | 'line'
    let currentAnnualExpenseChartMode = 'bar'; // 'bar' | 'line'
    let monthlyCombinedChartInstance = null;
    let financialGrowthChartInstance = null;
    let vcshGrowthChartData = { years: [], equityData: [], goalData: [] };
    let currentVcshGrowthChartMode = 'combo';
    let financialAssetDebtChartInstance = null;
    let assetDebtChartData = { years: [], assetData: [], debtData: [] };
    let currentAssetDebtChartMode = 'bar';
    let capitalAllocationChartInstance = null;
    let expenseDistributionChartInstance = null;
    let cashflowExpenseChartInstance = null;
    let currentCashflowStatement = null;
    let currentEditRowData = null; // Track row being edited
    let activeTypeInput = null; // Track currently focused flower type input

    // Convert Excel Serial Date to JS Date Object
    function excelToJsDate(serial) {
        if (!serial) return new Date();
        const epoch = new Date(1899, 11, 30);
        const days = serial;
        return new Date(epoch.getTime() + days * 86400000);
    }

    // Convert JS Date to DD/MM/YYYY format
    function formatDateVietnamese(dateObj) {
        if (!dateObj || isNaN(dateObj.getTime())) return "";
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yyyy = dateObj.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    }

    // Convert JS Date to YYYY-MM-DD for HTML inputs
    function formatDateInput(dateObj) {
        if (!dateObj || isNaN(dateObj.getTime())) return "";
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yyyy = dateObj.getFullYear();
        return `${yyyy}-${mm}-${dd}`; // Phải để YYYY-MM-DD cho ô Input
    }

    function formatDateVN(dateObj) {
        if (!dateObj || isNaN(dateObj.getTime())) return "";
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const yyyy = dateObj.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    }

    function getTodayStr() {
        return formatDateVN(new Date());
    }

    // Utilities moved to global scope above
    function updateBuyerSuggestions(data) {
        if (!data || !Array.isArray(data) || data.length === 0) return;

        // Cố gắng tìm tên khách hàng từ tất cả các biến thể tên cột có thể có
        const buyers = data
            .map(row => {
                // Kiểm tra tất cả các kiểu đặt tên phổ biến (bao gồm cả Người Mua viết hoa)
                const name = row["Người Mua"] || row["Người mua"] || row["Khách Hàng"] || row["Khách hàng"] || row["Khách"];
                return name ? String(name).trim() : null;
            })
            .filter(name => name && name !== "" && name !== "Nông Trại" && name !== "undefined" && name !== "null")
            .reverse();

        // Lấy 10 tên khách hàng duy nhất (tăng lên 10 để bạn có nhiều lựa chọn hơn)
        const uniqueRecentBuyers = [];
        for (const name of buyers) {
            if (!uniqueRecentBuyers.includes(name)) {
                uniqueRecentBuyers.push(name);
            }
            if (uniqueRecentBuyers.length >= 10) break;
        }

        const datalist = document.getElementById('buyer-suggestions');
        if (datalist) {
            datalist.innerHTML = uniqueRecentBuyers
                .map(name => `<option value="${name}"></option>`)
                .join('');
        }
    }

    // Process initial data: normalize dates
    farmData = farmData.map(item => {
        return {
            ...item,
            parsedDate: excelToJsDate(item["Ngày"]),
            "Status": (item["Status"] && item["Status"].trim() !== "") ? item["Status"].trim() : "Chưa Xong"
        };
    });

    updateBuyerSuggestions(farmData); // Call on startup

    // 2. DOM Elements
    const tableBody = document.getElementById('table-body');
    const searchBuyerInput = document.getElementById('search-buyer');
    const filterStatusSelect = document.getElementById('transaction-filter-status');
    const headers = document.querySelectorAll('th[data-sort]');

    const form = document.getElementById('dataEntryForm');
    const qtyInput = document.getElementById('qty-input');
    const priceInput = document.getElementById('price-input');
    const revenueInput = document.getElementById('revenue-input');

    // Vua UI Elements
    const entryTypeSelect = document.getElementById('entry-type');
    const farmFields = document.getElementById('farm-fields');
    const vuaFields = document.getElementById('vua-fields');
    const labelBuyerInput = document.getElementById('label-buyer-input');
    const addFlowerBtn = document.getElementById('add-flower-btn');
    const flowerItemsContainer = document.getElementById('flower-items-container');
    const vuaShipCostInput = document.getElementById('vua-shipping-cost');
    const vuaVattuCostInput = document.getElementById('vua-vattu-cost');
    const vuaPackCostInput = document.getElementById('vua-packing-cost');
    const vuaTotalCostInput = document.getElementById('vua-total-cost');
    const vuaTotalCollectInput = document.getElementById('vua-total-collect');
    const vuaOutsideFlowerCostInput = document.getElementById('vua-outside-flower-cost');
    const vuaOutsideFlowerNoteInput = document.getElementById('vua-outside-flower-note');

    // Vua Collect Lock Elements
    const btnLockVuaCollect = document.getElementById('btn-lock-vua-collect');
    const btnLockVuaCollectMark = document.getElementById('btn-lock-vua-collect-mark');
    const badgeLockVuaCollect = document.getElementById('badge-lock-vua-collect');
    const iconLockVuaCollect = document.getElementById('icon-lock-vua-collect');
    const textLockVuaCollect = document.getElementById('text-lock-vua-collect');
    const iconLockMark = document.getElementById('icon-lock-mark');
    const textLockMark = document.getElementById('text-lock-mark');
    let isVuaCollectLocked = false;

    function setVuaCollectLock(locked) {
        isVuaCollectLocked = !!locked;
        if (isVuaCollectLocked) {
            // Đảm bảo có số tiền được khóa (nếu đang trống hoặc 0 thì tính trước khi khóa)
            if (vuaTotalCollectInput && (!vuaTotalCollectInput.value || parseMoney(vuaTotalCollectInput.value) === 0)) {
                let totalCost = 0;
                if (flowerItemsContainer) {
                    flowerItemsContainer.querySelectorAll('.flower-item').forEach(item => {
                        const q = parseFloat(item.querySelector('.fw-qty').value) || 0;
                        const p = parseMoney(item.querySelector('.fw-price').value);
                        totalCost += (q * p);
                    });
                }
                const shipping = parseMoney(vuaShipCostInput ? vuaShipCostInput.value : "0");
                const vattu = parseMoney(vuaVattuCostInput ? vuaVattuCostInput.value : "0");
                const packing = parseMoney(vuaPackCostInput ? vuaPackCostInput.value : "0");
                const outsideFlowerCost = parseMoney(vuaOutsideFlowerCostInput ? vuaOutsideFlowerCostInput.value : "0");
                const calcTotal = totalCost + shipping + vattu + outsideFlowerCost + packing;
                vuaTotalCollectInput.value = formatMoneyStr(calcTotal);
            }

            if (vuaTotalCollectInput) {
                vuaTotalCollectInput.readOnly = true;
                vuaTotalCollectInput.classList.add('is-locked');
                vuaTotalCollectInput.title = "Tiền phải thu đang KHÓA. Khi giá vốn hoặc chi phí thay đổi, lợi nhuận sẽ tự động tính lại theo số tiền này.";
            }
            if (vuaPackCostInput) {
                vuaPackCostInput.title = "Lợi nhuận đang tự động tính theo Tiền phải thu đã khóa.";
            }
            if (btnLockVuaCollect) {
                btnLockVuaCollect.classList.add('is-locked');
                if (iconLockVuaCollect) iconLockVuaCollect.className = "fa-solid fa-lock";
                if (textLockVuaCollect) textLockVuaCollect.textContent = "Mở khóa";
            }
            if (badgeLockVuaCollect) {
                badgeLockVuaCollect.style.display = "inline-flex";
            }
            if (btnLockVuaCollectMark) {
                btnLockVuaCollectMark.classList.add('is-locked');
                btnLockVuaCollectMark.title = "Đang KHÓA - Bấm để Mở khóa";
                if (iconLockMark) iconLockMark.className = "fa-solid fa-lock";
                if (textLockMark) textLockMark.textContent = "ĐÃ KHÓA";
            }
            calculateVuaTotals();
        } else {
            if (vuaTotalCollectInput) {
                vuaTotalCollectInput.readOnly = false;
                vuaTotalCollectInput.classList.remove('is-locked');
                vuaTotalCollectInput.removeAttribute('title');
            }
            if (vuaPackCostInput) {
                vuaPackCostInput.removeAttribute('title');
            }
            if (btnLockVuaCollect) {
                btnLockVuaCollect.classList.remove('is-locked');
                if (iconLockVuaCollect) iconLockVuaCollect.className = "fa-solid fa-lock-open";
                if (textLockVuaCollect) textLockVuaCollect.textContent = "Khóa số tiền";
            }
            if (badgeLockVuaCollect) {
                badgeLockVuaCollect.style.display = "none";
            }
            if (btnLockVuaCollectMark) {
                btnLockVuaCollectMark.classList.remove('is-locked');
                btnLockVuaCollectMark.title = "Bấm để Khóa tiền phải thu";
                if (iconLockMark) iconLockMark.className = "fa-solid fa-lock-open";
                if (textLockMark) textLockMark.textContent = "Khóa";
            }
            calculateVuaTotals();
        }
    }

    const expenseFields = document.getElementById('expense-fields');
    const addExpenseBtn = document.getElementById('add-expense-btn');
    const expenseItemsContainer = document.getElementById('expense-items-container');


    // --- UTILS FOR MONEY INPUTS ---
    document.addEventListener('input', (e) => {
        if (e.target.classList.contains('money-input')) {
            const input = e.target;
            const originalValue = input.value;
            const selectionStart = input.selectionStart;

            // Đếm số lượng chữ số nằm trước con trỏ trước khi format
            const valBeforeCursor = originalValue.substring(0, selectionStart);
            const digitsBeforeCursor = valBeforeCursor.replace(/[^\d]/g, '').length;

            const val = parseMoney(originalValue);
            const formatted = val === 0 ? "0" : formatMoneyStr(val);

            input.value = formatted;

            // Định vị lại con trỏ chuột dựa vào số lượng chữ số đã đếm
            try {
                if (input.setSelectionRange) {
                    let newCursorPosition = 0;
                    let digitCount = 0;
                    for (let i = 0; i < formatted.length; i++) {
                        if (/\d/.test(formatted[i])) {
                            digitCount++;
                        }
                        newCursorPosition = i + 1;
                        if (digitCount === digitsBeforeCursor) {
                            break;
                        }
                    }
                    if (digitsBeforeCursor === 0) {
                        newCursorPosition = formatted.startsWith('0') ? 1 : 0;
                    }
                    input.setSelectionRange(newCursorPosition, newCursorPosition);
                }
            } catch (err) {
                console.warn("setSelectionRange error:", err);
            }
        }

        if (e.target.classList.contains('money-input-signed')) {
            const input = e.target;
            const originalValue = input.value.trim();
            const selectionStart = input.selectionStart;

            // Đếm chữ số và ký tự dấu (+/-) trước con trỏ
            const valBeforeCursor = originalValue.substring(0, selectionStart);
            const digitsBeforeCursor = valBeforeCursor.replace(/[^\d]/g, '').length;
            const hasSignBeforeCursor = valBeforeCursor.startsWith('+') || valBeforeCursor.startsWith('-');

            let sign = "";
            if (originalValue.startsWith('+')) sign = "+";
            else if (originalValue.startsWith('-')) sign = "-";

            const numStr = originalValue.replace(/[^\d]/g, '');
            const num = parseFloat(numStr) || 0;

            let formatted = "";
            if (numStr === "" && sign !== "") {
                formatted = sign;
            } else if (numStr === "" && sign === "") {
                formatted = "";
            } else {
                formatted = sign + new Intl.NumberFormat('vi-VN').format(num);
            }

            input.value = formatted;

            // Định vị lại con trỏ chuột
            try {
                if (input.setSelectionRange) {
                    let newCursorPosition = 0;
                    let digitCount = 0;
                    for (let i = 0; i < formatted.length; i++) {
                        if (/\d/.test(formatted[i])) {
                            digitCount++;
                        }
                        newCursorPosition = i + 1;
                        if (digitCount === digitsBeforeCursor) {
                            break;
                        }
                    }
                    if (hasSignBeforeCursor && newCursorPosition === 0) {
                        newCursorPosition = 1;
                    }
                    input.setSelectionRange(newCursorPosition, newCursorPosition);
                }
            } catch (err) {
                console.warn("setSelectionRange error:", err);
            }
        }
    });

    // --- GLOBAL KEYBOARD LISTENERS ---
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.keyCode === 27) {
            const isVisible = (el) => {
                if (!el) return false;
                const style = window.getComputedStyle(el);
                return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0' && (el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0);
            };

            // 1. Gather all open modal overlays/popups
            const modalSelectors = [
                '.modal-overlay',
                '.cash-modal-overlay',
                '.modal-backdrop',
                '#import-text-modal',
                '#desktop-entry-confirm-modal',
                '#modal-edit-accumulation-target',
                '#receipt-modal',
                '#modal-adjust-cash',
                '#modal-partial-pay',
                '#modal-edit-line',
                '#modal-edit-vua-order',
                '#modal-edit-expense',
                '#modal-edit-cashflow',
                '#modal-invest-checklist',
                '#modal-invest-transaction',
                '#modal-inv-admin-auth',
                '#modal-quick-price-update',
                '#modal-edit-investment',
                '#todo-modal',
                '#export-text-modal',
                '#queue-manager-modal',
                '#profile-modal',
                '#password-modal',
                '#scientific-docs-modal',
                '#book-detail-modal',
                '#book-form-modal',
                '#category-summary-modal'
            ];

            const openModals = Array.from(document.querySelectorAll(modalSelectors.join(', ')))
                .filter(isVisible);

            if (openModals.length > 0) {
                // Sort to find the topmost modal (highest z-index, then last in DOM)
                openModals.sort((a, b) => {
                    const za = parseInt(window.getComputedStyle(a).zIndex) || 0;
                    const zb = parseInt(window.getComputedStyle(b).zIndex) || 0;
                    if (zb !== za) return zb - za;
                    return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING) ? -1 : 1;
                });

                const topModal = openModals[0];

                // Specific close logic
                if (topModal.id === 'import-text-modal') {
                    if (typeof window.closeImportModal === 'function') window.closeImportModal();
                    else {
                        const btn = document.getElementById('close-import-modal-btn') || document.getElementById('close-import-modal-btn2');
                        if (btn) btn.click();
                        else topModal.style.display = 'none';
                    }
                    return;
                }

                if (topModal.id === 'desktop-entry-confirm-modal') {
                    if (typeof window.closeDesktopConfirmModal === 'function') window.closeDesktopConfirmModal();
                    else topModal.style.display = 'none';
                    return;
                }

                if (topModal.id === 'modal-edit-accumulation-target') {
                    if (typeof window.closeEditTargetModal === 'function') window.closeEditTargetModal();
                    else topModal.style.display = 'none';
                    return;
                }

                if (topModal.id === 'receipt-modal') {
                    if (typeof window.closeReceipt === 'function') window.closeReceipt();
                    else topModal.style.display = 'none';
                    return;
                }

                if (topModal.id === 'category-summary-modal') {
                    if (typeof window.closeCategorySummaryModal === 'function') window.closeCategorySummaryModal();
                    else topModal.style.display = 'none';
                    return;
                }

                if (topModal.id === 'book-form-modal') {
                    if (typeof window.closeBookForm === 'function') window.closeBookForm();
                    else topModal.style.display = 'none';
                    return;
                }

                if (topModal.id === 'modal-inv-admin-auth') {
                    if (typeof window.closeInvAdminAuthModal === 'function') window.closeInvAdminAuthModal();
                    else topModal.style.display = 'none';
                    return;
                }

                if (topModal.id === 'modal-edit-cashflow') {
                    if (typeof window.closeEditCashflow === 'function') window.closeEditCashflow();
                    else topModal.style.display = 'none';
                    return;
                }

                // Check for cancel / close button inside topModal
                const closeBtn = topModal.querySelector(
                    '#close-modal, .btn-close-receipt, .btn-cancel-premium, .modal-btn.cancel, .action-btn.cancel, [id*="close"], button[onclick*="close"], button[onclick*="none"], .fa-xmark'
                );

                if (closeBtn) {
                    const targetBtn = closeBtn.tagName.toLowerCase() === 'button' ? closeBtn : (closeBtn.closest('button') || closeBtn);
                    targetBtn.click();
                    return;
                }

                topModal.style.display = 'none';
                return;
            }

            // 2. Back from Debt Detail View to Master List
            const detailView = document.getElementById('debt-detail-view');
            if (detailView && isVisible(detailView)) {
                const btnBack = document.getElementById('btn-back-to-master');
                if (btnBack) btnBack.click();
            }
        }
    });

    // --- FORM UI LOGIC ---
    if (entryTypeSelect) {
        entryTypeSelect.addEventListener('change', (e) => {
            const type = e.target.value;
            if (form) {
                form.dataset.theme = type;
            }
            const buyerInput = document.getElementById('buyer-input');
            const statusInput = document.getElementById('status-input');
            const statusGroup = statusInput ? statusInput.closest('.form-group') : null;
            const buyerGroup = buyerInput ? buyerInput.closest('.form-group') : null;

            const flowerContainerBlock = document.querySelector('.span-full:has(#add-flower-btn)');
            const flowerListBlock = document.getElementById('flower-items-container');
            const flowerDivider = flowerListBlock ? flowerListBlock.nextElementSibling : null;
            const flowerPillsContainer = document.getElementById('flower-pills-container');

            const entryCard = document.querySelector('.entry-card');
            const entryTitle = entryCard ? entryCard.querySelector('h2') : null;
            const submitBtn = form ? form.querySelector('button[type="submit"]') : null;

            const toggleFlowerReq = (isReq) => {
                if (flowerListBlock) {
                    flowerListBlock.querySelectorAll('input').forEach(i => i.required = isReq);
                }
            };
            const toggleExpenseReq = (isReq) => {
                if (expenseItemsContainer) {
                    expenseItemsContainer.querySelectorAll('input').forEach(i => i.required = isReq);
                }
            };

            const summaryBar = document.getElementById('flower-summary-bar');
            if (type === "farm") {
                if (vuaFields) vuaFields.style.display = "none";
                if (expenseFields) expenseFields.style.display = "none";
                if (statusGroup) statusGroup.style.display = "block";
                if (buyerGroup) buyerGroup.style.display = "block";
                if (flowerContainerBlock) flowerContainerBlock.style.display = "flex";
                if (flowerListBlock) flowerListBlock.style.display = "flex";
                if (flowerDivider) flowerDivider.style.display = "block";
                if (flowerPillsContainer) flowerPillsContainer.style.display = "flex";
                if (summaryBar) summaryBar.style.display = "flex";
                if (labelBuyerInput) labelBuyerInput.innerText = "Khách Hàng (Tên Khách)";
                const importTextBtn = document.getElementById('import-text-btn');
                if (importTextBtn) importTextBtn.style.display = "flex";
                if (buyerInput) { buyerInput.value = ""; buyerInput.required = true; }
                if (vuaTotalCollectInput) vuaTotalCollectInput.required = false;
                toggleFlowerReq(true);
                toggleExpenseReq(false);

                // Premium visual styling
                if (entryCard) {
                    entryCard.style.borderTop = "6px solid #10b981";
                    entryCard.style.boxShadow = "0 20px 40px -15px rgba(16, 185, 129, 0.15), 0 1px 3px rgba(0, 0, 0, 0.05)";
                    entryCard.style.transition = "all 0.4s ease";
                }
                if (entryTitle) {
                    entryTitle.innerHTML = `<i class="fa-solid fa-seedling" style="color: #10b981; margin-right: 8px;"></i> Nhập Liệu Nhanh — Bán Buôn (Farm)`;
                }
                if (submitBtn) {
                    submitBtn.innerHTML = `<i class="fa-solid fa-leaf" style="margin-right: 6px;"></i> Lưu Dữ Liệu Farm`;
                    submitBtn.style.background = "linear-gradient(135deg, #10b981 0%, #059669 100%)";
                    submitBtn.style.color = "#ffffff";
                    submitBtn.style.border = "none";
                    submitBtn.style.boxShadow = "0 4px 12px rgba(16, 185, 129, 0.25)";
                    submitBtn.style.transition = "all 0.3s ease";
                }
                if (entryTypeSelect) {
                    entryTypeSelect.style.background = "rgba(16, 185, 129, 0.15)";
                    entryTypeSelect.style.border = "1px solid #10b981";
                    entryTypeSelect.style.color = "#047857";
                    entryTypeSelect.style.transition = "all 0.3s ease";
                }
            } else if (type === "vua") {
                if (vuaFields) vuaFields.style.display = "grid";
                if (expenseFields) expenseFields.style.display = "none";
                if (statusGroup) statusGroup.style.display = "block";
                if (buyerGroup) buyerGroup.style.display = "block";
                if (flowerContainerBlock) flowerContainerBlock.style.display = "flex";
                if (flowerListBlock) flowerListBlock.style.display = "flex";
                if (flowerDivider) flowerDivider.style.display = "block";
                if (flowerPillsContainer) flowerPillsContainer.style.display = "flex";
                if (summaryBar) summaryBar.style.display = "flex";
                if (labelBuyerInput) labelBuyerInput.innerText = "Đối Soát Vựa (Tên Vựa)";
                const importTextBtn = document.getElementById('import-text-btn');
                if (importTextBtn) importTextBtn.style.display = "none";
                if (buyerInput) { buyerInput.value = "Đoan CR"; buyerInput.required = true; }
                if (vuaTotalCollectInput) vuaTotalCollectInput.required = true;
                toggleFlowerReq(true);
                toggleExpenseReq(false);
                setVuaCollectLock(false);
                calculateVuaTotals();

                // Premium visual styling
                if (entryCard) {
                    entryCard.style.borderTop = "6px solid #3b82f6";
                    entryCard.style.boxShadow = "0 20px 40px -15px rgba(59, 130, 246, 0.15), 0 1px 3px rgba(0, 0, 0, 0.05)";
                    entryCard.style.transition = "all 0.4s ease";
                }
                if (entryTitle) {
                    entryTitle.innerHTML = `<i class="fa-solid fa-truck" style="color: #3b82f6; margin-right: 8px;"></i> Nhập Liệu Nhanh — Đối Soát Vựa`;
                }
                if (submitBtn) {
                    submitBtn.innerHTML = `<i class="fa-solid fa-calculator" style="margin-right: 6px;"></i> Nhập Lợi Nhuận Vựa`;
                    submitBtn.style.background = "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)";
                    submitBtn.style.color = "#ffffff";
                    submitBtn.style.border = "none";
                    submitBtn.style.boxShadow = "0 4px 12px rgba(59, 130, 246, 0.25)";
                    submitBtn.style.transition = "all 0.3s ease";
                }
                if (entryTypeSelect) {
                    entryTypeSelect.style.background = "rgba(59, 130, 246, 0.15)";
                    entryTypeSelect.style.border = "1px solid #3b82f6";
                    entryTypeSelect.style.color = "#1d4ed8";
                    entryTypeSelect.style.transition = "all 0.3s ease";
                }
            } else if (type === "expense") {
                if (vuaFields) vuaFields.style.display = "none";
                if (expenseFields) expenseFields.style.display = "flex";
                if (statusGroup) statusGroup.style.display = "none";
                if (buyerGroup) buyerGroup.style.display = "none";
                if (flowerContainerBlock) flowerContainerBlock.style.display = "none";
                if (flowerListBlock) flowerListBlock.style.display = "none";
                if (flowerDivider) flowerDivider.style.display = "none";
                if (flowerPillsContainer) flowerPillsContainer.style.display = "none";
                if (summaryBar) summaryBar.style.display = "none";
                if (buyerInput) { buyerInput.value = ""; buyerInput.required = false; }
                if (vuaTotalCollectInput) vuaTotalCollectInput.required = false;
                toggleFlowerReq(false);
                toggleExpenseReq(true);

                // Premium visual styling
                if (entryCard) {
                    entryCard.style.borderTop = "6px solid #ef4444";
                    entryCard.style.boxShadow = "0 20px 40px -15px rgba(239, 68, 68, 0.15), 0 1px 3px rgba(0, 0, 0, 0.05)";
                    entryCard.style.transition = "all 0.4s ease";
                }
                if (entryTitle) {
                    entryTitle.innerHTML = `<i class="fa-solid fa-receipt" style="color: #ef4444; margin-right: 8px;"></i> Nhập Liệu Nhanh — Ghi Nhận Chi Phí`;
                }
                if (submitBtn) {
                    submitBtn.innerHTML = `<i class="fa-solid fa-save" style="margin-right: 6px;"></i> Ghi Nhận Chi Phí`;
                    submitBtn.style.background = "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)";
                    submitBtn.style.color = "#ffffff";
                    submitBtn.style.border = "none";
                    submitBtn.style.boxShadow = "0 4px 12px rgba(239, 68, 68, 0.25)";
                    submitBtn.style.transition = "all 0.3s ease";
                }
                if (entryTypeSelect) {
                    entryTypeSelect.style.background = "rgba(239, 68, 68, 0.15)";
                    entryTypeSelect.style.border = "1px solid #ef4444";
                    entryTypeSelect.style.color = "#b91c1c";
                    entryTypeSelect.style.transition = "all 0.3s ease";
                }
            }

            // Auto-switch disabled to respect user's "Today" default tab
        });
    }

    function calculateVuaTotals() {
        let totalCost = 0;
        let totalSL = 0;
        let flowerNames = [];

        if (flowerItemsContainer) {
            flowerItemsContainer.querySelectorAll('.flower-item').forEach(item => {
                const q = parseFloat(item.querySelector('.fw-qty').value) || 0;
                const p = parseMoney(item.querySelector('.fw-price').value);
                const type = item.querySelector('.fw-type').value;

                totalCost += (q * p);
                totalSL += q;
                if (q > 0 && !flowerNames.includes(type)) flowerNames.push(type);
            });
        }

        // Update Dynamic Label for Giá vốn
        const labelTotalCost = document.getElementById('label-vua-total-cost');
        if (labelTotalCost) {
            const nameDisplay = flowerNames.length > 0 ? flowerNames.join(', ') : 'Bông';
            labelTotalCost.textContent = `💰 Giá vốn (${totalSL.toLocaleString('vi-VN')} ${nameDisplay})`;
        }

        if (vuaTotalCostInput) vuaTotalCostInput.value = formatCurrency(totalCost);

        const shipping = parseMoney(vuaShipCostInput ? vuaShipCostInput.value : "0");
        const vattu = parseMoney(vuaVattuCostInput ? vuaVattuCostInput.value : "0");
        const outsideFlowerCost = parseMoney(vuaOutsideFlowerCostInput ? vuaOutsideFlowerCostInput.value : "0");

        if (isVuaCollectLocked) {
            // Khi Tiền Phải Thu bị khóa: Giữ nguyên số tiền vuaTotalCollectInput đã khóa
            const lockedCollect = parseMoney(vuaTotalCollectInput ? vuaTotalCollectInput.value : "0");

            // Giá vốn thay đổi -> Lợi nhuận tự tính toán lại: Lợi nhuận = Tiền phải thu (đã khóa) - (Giá vốn + Chi phí)
            const newProfit = lockedCollect - (totalCost + shipping + vattu + outsideFlowerCost);
            if (vuaPackCostInput && document.activeElement !== vuaPackCostInput) {
                vuaPackCostInput.value = formatMoneyStr(newProfit);
            }

            if (vuaTotalCollectInput) {
                calculateBundlesAndPrice(vuaTotalCollectInput.value);
            }
        } else {
            const packing = parseSignedMoney(vuaPackCostInput ? vuaPackCostInput.value : "0");
            let totalCollect = totalCost + shipping + vattu + outsideFlowerCost + packing;

            if (vuaTotalCollectInput) {
                vuaTotalCollectInput.value = formatMoneyStr(totalCollect);
                calculateBundlesAndPrice(vuaTotalCollectInput.value);
            }
        }
    }

    function calculateBundlesAndPrice(totalCollectStr) {
        let totalQty = 0;
        let sumCost = 0; // Cost of flowers
        if (flowerItemsContainer) {
            flowerItemsContainer.querySelectorAll('.flower-item').forEach(item => {
                const q = parseFloat(item.querySelector('.fw-qty').value) || 0;
                totalQty += q;
                const p = parseMoney(item.querySelector('.fw-price').value);
                sumCost += (q * p);
            });
        }

        const totalBundles = totalQty / 50;
        const vuaTotalBundlesEl = document.getElementById('vua-total-bundles');
        if (vuaTotalBundlesEl) {
            vuaTotalBundlesEl.value = totalBundles > 0 ? parseFloat(totalBundles.toFixed(1)) : "0";
        }

        const vuaPricePerBundleEl = document.getElementById('vua-price-per-bundle');
        const suggestBox = document.getElementById('packing-suggest-box');
        const suggestBtn = document.getElementById('btn-apply-suggest');

        if (vuaPricePerBundleEl && totalBundles > 0) {
            const actualCollect = parseMoney(totalCollectStr);
            const pricePerBundle = actualCollect / totalBundles;
            vuaPricePerBundleEl.value = formatCurrency(pricePerBundle);

            // Suggest rounding to nearest 5000 (VND 5k) - e.g. 62->60, 63->65
            const roundedPrice = Math.round(pricePerBundle / 5000) * 5000;

            // Check if locked or already perfectly rounded
            if (isVuaCollectLocked) {
                if (suggestBox) suggestBox.style.display = 'none';
            } else if (Math.abs(roundedPrice - pricePerBundle) < 100) {
                if (suggestBox) suggestBox.style.display = 'none';
            } else {
                const targetCollect = roundedPrice * totalBundles;
                const shipping = parseMoney(vuaShipCostInput ? vuaShipCostInput.value : "0");
                const vattu = parseMoney(vuaVattuCostInput ? vuaVattuCostInput.value : "0");
                const outsideFlowerCost = parseMoney(vuaOutsideFlowerCostInput ? vuaOutsideFlowerCostInput.value : "0");
                const newPacking = targetCollect - (sumCost + shipping + vattu + outsideFlowerCost);

                if (suggestBox && suggestBtn && newPacking >= 0) {
                    suggestBox.style.display = 'block';
                    suggestBtn.innerHTML = `💡 Gợi ý Lợi nhuận: ${formatCurrency(newPacking)} => Giá bó chẵn: ${formatCurrency(roundedPrice)}`;
                    suggestBtn.onclick = () => {
                        if (vuaPackCostInput) {
                            vuaPackCostInput.value = formatMoneyStr(newPacking);
                            calculateVuaTotals();
                        }
                    };
                } else if (suggestBox) {
                    suggestBox.style.display = 'none';
                }
            }
        } else {
            if (vuaPricePerBundleEl) vuaPricePerBundleEl.value = "0 ₫";
            if (suggestBox) suggestBox.style.display = 'none';
        }
    }

    function updateFlowerSummaryTotals() {
        let totalQty = 0;
        let totalAmount = 0;
        if (flowerItemsContainer) {
            flowerItemsContainer.querySelectorAll('.flower-item').forEach(item => {
                const qInput = item.querySelector('.fw-qty');
                const pInput = item.querySelector('.fw-price');
                const q = parseFloat(qInput ? qInput.value : 0) || 0;
                const p = parseMoney(pInput ? pInput.value : "0");
                totalQty += q;
                totalAmount += (q * p);
            });
        }
        const summaryQtyEl = document.getElementById('summary-total-qty');
        const summaryAmountEl = document.getElementById('summary-total-amount');
        if (summaryQtyEl) {
            summaryQtyEl.value = totalQty.toLocaleString('vi-VN');
        }
        if (summaryAmountEl) {
            summaryAmountEl.value = formatCurrency(totalAmount);
        }
    }

    function createFlowerRowAfter(targetRow = null) {
        if (!flowerItemsContainer) return null;
        const item = document.createElement('div');
        item.className = 'flower-item';
        item.innerHTML = `
            <div class="form-group" style="margin: 0;">
                <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Loại mặt hàng</label>
                <input type="text" class="fw-type" list="flower-types" placeholder="Tên hoa..." required
                    style="width: 100%; border: 1px solid var(--border-color); border-radius: 4px; padding: 6px;">
            </div>
            <div class="form-group" style="margin: 0;">
                <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">SL</label>
                <input type="number" placeholder="0" class="fw-qty" min="0" required>
            </div>
            <div class="form-group" style="margin: 0;">
                <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Đơn Giá</label>
                <input type="text" placeholder="0" class="fw-price money-input" required>
            </div>
            <div class="form-group" style="margin: 0;">
                <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Thành tiền</label>
                <input type="text" placeholder="0" class="fw-total" readonly style="background: #f1f5f9; color: #0f172a; font-weight: 800; border: 1.5px solid #cbd5e1 !important;">
            </div>
            <div class="flower-row-actions">
                <button type="button" class="add-flower-row-btn" title="Thêm bông"><i class="fa-solid fa-plus"></i></button>
                <button type="button" class="del-flower-btn" title="Xoá"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        `;
        if (targetRow && targetRow.nextSibling) {
            flowerItemsContainer.insertBefore(item, targetRow.nextSibling);
        } else {
            flowerItemsContainer.appendChild(item);
        }
        attachFlowerRowEvents(item);
        calculateVuaTotals();
        updateFlowerSummaryTotals();

        const newType = item.querySelector('.fw-type');
        if (newType) {
            setTimeout(() => newType.focus(), 30);
        }
        return item;
    }

    function attachFlowerRowEvents(row) {
        const addRowBtn = row.querySelector('.add-flower-row-btn');
        const delBtn = row.querySelector('.del-flower-btn');
        const qtyInput = row.querySelector('.fw-qty');
        const typeInput = row.querySelector('.fw-type');
        const pInput = row.querySelector('.fw-price');
        const totalInput = row.querySelector('.fw-total');

        const updateRowTotal = () => {
            const qty = parseFloat(qtyInput.value) || 0;
            const price = parseMoney(pInput.value);
            const total = qty * price;
            if (totalInput) totalInput.value = formatCurrency(total);
            calculateVuaTotals();
            updateFlowerSummaryTotals();
        };

        if (addRowBtn) {
            addRowBtn.addEventListener('click', () => {
                createFlowerRowAfter(row);
            });
        }

        if (delBtn) {
            delBtn.addEventListener('click', () => {
                if (flowerItemsContainer.querySelectorAll('.flower-item').length > 1) {
                    row.remove();
                    calculateVuaTotals();
                    updateFlowerSummaryTotals();
                } else {
                    alert('Phải có ít nhất 1 dòng Bông!');
                }
            });
        }

        if (qtyInput) qtyInput.addEventListener('input', updateRowTotal);
        if (pInput) pInput.addEventListener('input', updateRowTotal);

        // Keyboard navigation listeners: Loại mặt hàng -> SL -> Đơn giá -> Dòng mới
        if (typeInput) {
            typeInput.addEventListener('focus', () => {
                activeTypeInput = typeInput;
            });
            typeInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (qtyInput) qtyInput.focus();
                }
            });
        }

        if (qtyInput) {
            qtyInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (pInput) pInput.focus();
                }
            });
        }

        if (pInput) {
            pInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const nextRow = row.nextElementSibling;
                    if (nextRow && nextRow.classList.contains('flower-item')) {
                        const nextType = nextRow.querySelector('.fw-type');
                        if (nextType) nextType.focus();
                    } else {
                        createFlowerRowAfter(row);
                    }
                }
            });
        }
    }

    if (flowerItemsContainer) {
        const initialRow = flowerItemsContainer.querySelector('.flower-item');
        if (initialRow) {
            attachFlowerRowEvents(initialRow);
        }
        updateFlowerSummaryTotals();
    }

    if (addFlowerBtn) {
        addFlowerBtn.addEventListener('click', () => {
            createFlowerRowAfter();
        });
    }

    // Flower pills quick select click handler
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('flower-pill-btn')) {
            e.preventDefault();
            const val = e.target.dataset.value;
            let targetInput = activeTypeInput;
            if (!targetInput || !document.body.contains(targetInput)) {
                const inputs = flowerItemsContainer ? flowerItemsContainer.querySelectorAll('.fw-type') : [];
                if (inputs.length > 0) {
                    targetInput = inputs[inputs.length - 1];
                }
            }
            if (targetInput) {
                targetInput.value = val;
                targetInput.dispatchEvent(new Event('input', { bubbles: true }));

                // Auto focus nearest empty input in the same row (SL or Đơn giá)
                const row = targetInput.closest('.flower-item');
                if (row) {
                    const qtyInput = row.querySelector('.fw-qty');
                    const priceInput = row.querySelector('.fw-price');
                    if (qtyInput && (!qtyInput.value || qtyInput.value.trim() === '')) {
                        qtyInput.focus();
                    } else if (priceInput) {
                        priceInput.focus();
                    }
                }
            }
        }
    });

    // --- VUA COLLECT LOCK LISTENERS ---
    if (btnLockVuaCollect) {
        btnLockVuaCollect.addEventListener('click', (e) => {
            e.preventDefault();
            setVuaCollectLock(!isVuaCollectLocked);
        });
    }

    if (btnLockVuaCollectMark) {
        btnLockVuaCollectMark.addEventListener('click', (e) => {
            e.preventDefault();
            setVuaCollectLock(!isVuaCollectLocked);
        });
    }

    if (vuaTotalCollectInput) {
        vuaTotalCollectInput.addEventListener('click', () => {
            if (isVuaCollectLocked) {
                if (typeof showToast === 'function') {
                    showToast('🔒 Tiền phải thu đang khóa. Bấm nút Khóa để mở nếu muốn sửa số tiền.', 'info');
                }
            }
        });
    }

    if (vuaShipCostInput) vuaShipCostInput.addEventListener('input', calculateVuaTotals);
    if (vuaVattuCostInput) vuaVattuCostInput.addEventListener('input', calculateVuaTotals);
    if (vuaPackCostInput) vuaPackCostInput.addEventListener('input', calculateVuaTotals);
    if (vuaOutsideFlowerCostInput) vuaOutsideFlowerCostInput.addEventListener('input', calculateVuaTotals);
    if (vuaTotalCollectInput) vuaTotalCollectInput.addEventListener('input', () => {
        if (isVuaCollectLocked) return;
        const userCollect = parseMoney(vuaTotalCollectInput.value);
        let sumCost = 0;
        flowerItemsContainer.querySelectorAll('.flower-item').forEach(item => {
            const q = parseFloat(item.querySelector('.fw-qty').value) || 0;
            const p = parseMoney(item.querySelector('.fw-price').value);
            sumCost += (q * p);
        });

        const shipping = parseMoney(vuaShipCostInput ? vuaShipCostInput.value : "0");
        const vattu = parseMoney(vuaVattuCostInput ? vuaVattuCostInput.value : "0");
        const outsideFlowerCost = parseMoney(vuaOutsideFlowerCostInput ? vuaOutsideFlowerCostInput.value : "0");

        // Auto update Packing Cost based on Total Collect changes
        const newPacking = userCollect - (sumCost + shipping + vattu + outsideFlowerCost);
        if (vuaPackCostInput) vuaPackCostInput.value = formatMoneyStr(Math.max(0, newPacking));

        calculateBundlesAndPrice(vuaTotalCollectInput.value);
    });


    // 3. Table Rendering Logic
    function renderTable(dataToRender) {
        dataToRenderRef = dataToRender; // expose to delete handler
        if (!tableBody) return;
        tableBody.innerHTML = '';

        // Cập nhật Header tiêu đề cột dựa trên Tab
        const thead = document.querySelector('#farm-data-table thead tr');
        if (thead) {
            if (currentTableTab === 'expense') {
                thead.innerHTML = `
                    <th><input type="checkbox" id="select-all-checkbox"></th>
                    <th data-sort="Ngày">Ngày <i class="fa-solid fa-sort"></i></th>
                    <th>Phân Loại CP</th>
                    <th>Ghi Chú Chi Phí</th>
                    <th>Số tiền</th>
                    <th>Thao Tác</th>
                `;
            } else if (currentTableTab === 'vua') {
                thead.innerHTML = `
                    <th><input type="checkbox" id="select-all-checkbox"></th>
                    <th data-sort="Ngày">Ngày <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Người Mua">Tên Vựa <i class="fa-solid fa-sort"></i></th>
                    <th>Phân Loại</th>
                    <th data-sort="Số lượng">SL <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Giá">Giá <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Chi Phí">Chi Phí <i class="fa-solid fa-sort"></i></th>
                    <th>Loại CP</th>
                    <th data-sort="Tiền Phải Thu">Phải Thu <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Doanh Thu Khác">Doanh Thu <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Đã Thu">Đã Thu <i class="fa-solid fa-sort"></i></th>
                    <th>Status</th>
                    <th>Ghi Chú</th>
                    <th>Thao Tác</th>
                `;
            } else if (currentTableTab === 'adjustment') {
                thead.innerHTML = `
                    <th><input type="checkbox" id="select-all-checkbox"></th>
                    <th data-sort="Ngày">Ngày <i class="fa-solid fa-sort"></i></th>
                    <th>Số Tiền</th>
                    <th>Ghi Chú</th>
                    <th>Thao Tác</th>
                `;
            } else {
                thead.innerHTML = `
                    <th><input type="checkbox" id="select-all-checkbox"></th>
                    <th data-sort="Ngày">Ngày <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Người Mua">Người Mua <i class="fa-solid fa-sort"></i></th>
                    <th>Phân Loại</th>
                    <th data-sort="Số lượng">Số Lượng <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Giá">Giá <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Doanh Thu Bông">Doanh Thu Bông <i class="fa-solid fa-sort"></i></th>
                    <th data-sort="Đã Thu">Đã Thu <i class="fa-solid fa-sort"></i></th>
                    <th>Trạng Thái</th>
                    <th>Ghi Chú</th>
                    <th>Thao Tác</th>
                `;
            }

            // Re-attach select-all listener
            const newSelectAll = document.getElementById('select-all-checkbox');
            if (newSelectAll) {
                newSelectAll.addEventListener('change', (e) => {
                    const isChecked = e.target.checked;
                    tableBody.querySelectorAll('.row-checkbox:not(:disabled)').forEach(cb => {
                        cb.checked = isChecked;
                    });
                    updateBulkDeleteUI();
                });
            }
        }

        if (dataToRender.length === 0) {
            let colCount = 11;
            if (currentTableTab === 'expense') colCount = 6;
            else if (currentTableTab === 'vua') colCount = 14;
            else if (currentTableTab === 'adjustment') colCount = 5;
            tableBody.innerHTML = `<tr><td colspan="${colCount}" style="text-align:center;color:var(--text-light)">Không tìm thấy giao dịch nào.</td></tr>`;
            return;
        }

        const todayStr = formatDateInput(new Date());

        dataToRender.forEach((row, index) => {
            const tr = document.createElement('tr');
            const isDone = row["Status"] === "Xong";
            if (isDone) {
                tr.classList.add('row-done');
            }
            const statusClass = isDone ? "status-badge status-done" : "status-badge status-pending";

            const rowDateStr = formatDateInput(row.parsedDate);
            const isToday = rowDateStr === todayStr;
            const rowIndex = index; // use array index as stable reference
            const rowJson = JSON.stringify(row).replace(/'/g, "&apos;").replace(/"/g, "&quot;"); // kept for checkbox value only

            if (currentTableTab === 'expense') {
                const amount = parseFloat(String(row["Chi Phí"] || "0").replace(/,/g, ''));
                const isVuaShipping = (row["Loại CP"] === "Vận Chuyển");
                if (isVuaShipping) {
                    tr.style.opacity = '0.5';
                }

                tr.innerHTML = `
                    <td data-label="Chọn" style="text-align: center;">
                        ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) && !isVuaShipping ? `<input type="checkbox" class="row-checkbox" data-row-index="${rowIndex}" style="cursor:pointer;">` : `<input type="checkbox" disabled>`}
                    </td>
                    <td data-label="Ngày">${formatDateVietnamese(row.parsedDate)}</td>
                    <td data-label="Loại CP" style="font-weight:600;">${row["Loại CP"] || 'Chi phí'}</td>
                    <td data-label="Ghi chú" title="${row["Ghi Chú Chi Phí"] || row["Ghi Chú"] || ''}">${(row["Ghi Chú Chi Phí"] || row["Ghi Chú"] || '').substring(0, 30)}</td>
                    <td data-label="Số tiền" style="color:#ef4444; font-weight:700;">${formatCurrency(amount)}</td>
                    <td data-label="Thao tác">
                        <div style="display: flex; gap: 8px; justify-content: center; ${isVuaShipping ? 'filter: grayscale(1); opacity: 0.5;' : ''}">
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" ${isVuaShipping ? 'disabled' : `onclick="editSingleExpense(dataToRenderRef[${rowIndex}]._sheetRowNumber)"`} title="${isVuaShipping ? 'Sửa trong tab Vựa' : 'Sửa'}" style="color:var(--primary-color); ${isVuaShipping ? 'cursor: not-allowed;' : ''}">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-lock"></i>
                            </button>
                            ` : '')}
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" ${isVuaShipping ? 'disabled' : 'onclick="deleteRowByIndex(this)"'} title="${isVuaShipping ? 'Xóa trong tab Vựa' : 'Xoá'}" style="${isVuaShipping ? 'cursor: not-allowed;' : ''}">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() === 'EMP_LV2' ? '-' : `<span style="color:var(--text-light);font-size:12px">${isToday ? '' : 'Khóa'}</span>`))}
                        </div>
                    </td>
                `;
            } else if (currentTableTab === 'vua') {
                const pt = parseFloat(String(row["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0;
                const dt = parseFloat(String(row["Doanh Thu Khác"] || "0").replace(/[^\d]/g, '')) || 0;
                const cp = parseFloat(String(row["Chi Phí"] || "0").replace(/[^\d]/g, '')) || 0;
                tr.innerHTML = `
                    <td data-label="Chọn" style="text-align: center;">
                        ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `<input type="checkbox" class="row-checkbox" data-row-index="${rowIndex}" style="cursor:pointer;">` : `<input type="checkbox" disabled>`}
                    </td>
                    <td data-label="Ngày">${formatDateVietnamese(row.parsedDate)}</td>
                    <td data-label="Tên Vựa" style="font-weight:600;">${row["Người Mua"] || ''}</td>
                    <td data-label="Loại Bông">${row["Phân Loại Bông"] || ''}</td>
                    <td data-label="SL">${row["Số lượng"] ? row["Số lượng"].toLocaleString('vi-VN') : 0}</td>
                    <td data-label="Giá">${formatCurrency(row["Giá"])}</td>
                    <td data-label="Chi Phí" style="color:#ef4444; font-weight:600;">${formatCurrency(cp)}</td>
                    <td data-label="Loại CP">${row["Loại CP"] || ''}</td>
                    <td data-label="Phải Thu" style="color:var(--primary-color); font-weight:600;">${formatCurrency(pt)}</td>
                    <td data-label="Doanh Thu" style="color:#ec4899; font-weight:700;">${formatCurrency(dt)}</td>
                    <td data-label="Đã Thu" style="color:#10b981; font-weight:700;">${formatCurrency(parseFloat(String(row["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0)}</td>
                    <td data-label="Status">${row["Status"] ? `<span class="${statusClass}">${row["Status"]}</span>` : ''}</td>
                    <td data-label="Ghi chú" title="${row["Ghi Chú"] || ''}">${(row["Ghi Chú"] || '').substring(0, 15)}${(row["Ghi Chú"] || '').length > 15 ? '...' : ''}</td>
                    <td data-label="Thao tác">
                        <div style="display: flex; gap: 8px; justify-content: center;">
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" onclick="switchToInlineEdit(this)" title="Sửa" style="color:var(--primary-color);">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-lock"></i>
                            </button>
                            ` : '')}
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" onclick="deleteRowByIndex(this)" title="Xoá">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() === 'EMP_LV2' ? '-' : `<span style="color:var(--text-light);font-size:12px">${isToday ? '' : 'Khóa'}</span>`))}
                        </div>
                    </td>
                `;
            } else if (currentTableTab === 'adjustment') {
                const adjVal = parseSignedMoney(row["Khoản Thu Chi Bất Thường"]);
                tr.innerHTML = `
                    <td data-label="Chọn" style="text-align: center;">
                        ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `<input type="checkbox" class="row-checkbox" data-row-index="${rowIndex}" style="cursor:pointer;">` : `<input type="checkbox" disabled>`}
                    </td>
                    <td data-label="Ngày">${formatDateVietnamese(row.parsedDate)}</td>
                    <td data-label="Số tiền" style="color:#f59e0b; font-weight:700;">${formatCurrency(adjVal)}</td>
                    <td data-label="Ghi chú" title="${row["Ghi Chú Thu Chi Bất Thường"] || row["Ghi Chú"] || ''}">${(row["Ghi Chú Thu Chi Bất Thường"] || row["Ghi Chú"] || '').substring(0, 30)}</td>
                    <td data-label="Thao tác">
                        <div style="display: flex; gap: 8px; justify-content: center;">
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" onclick="switchToInlineEdit(this)" title="Sửa" style="color:var(--primary-color);">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-lock"></i>
                            </button>
                            ` : '')}
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" onclick="deleteRowByIndex(this)" title="Xoá">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() === 'EMP_LV2' ? '-' : `<span style="color:var(--text-light);font-size:12px">${isToday ? '' : 'Khóa'}</span>`))}
                        </div>
                    </td>
                `;
            } else {
                tr.innerHTML = `
                    <td data-label="Chọn" style="text-align: center;">
                        ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `<input type="checkbox" class="row-checkbox" data-row-index="${rowIndex}" style="cursor:pointer;">` : `<input type="checkbox" disabled>`}
                    </td>
                    <td data-label="Ngày">${formatDateVietnamese(row.parsedDate)}</td>
                    <td data-label="Người Mua" style="font-weight:600;">${row["Người Mua"] || ''}</td>
                    <td data-label="Loại Bông">${row["Phân Loại Bông"] || ''}</td>
                    <td data-label="Số Lượng">${row["Số lượng"] ? row["Số lượng"].toLocaleString('vi-VN') : 0}</td>
                    <td data-label="Giá">${formatCurrency(row["Giá"])}</td>
                    <td data-label="Doanh Thu" style="color:var(--secondary-color); font-weight:600;">
                        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 2px;">
                            ${(row["Doanh Thu Bông"] && row["Doanh Thu Bông"] != 0) ? `<span>${formatCurrency(row["Doanh Thu Bông"])}</span>` : ''}
                            ${(row["Khoản Thu Chi Bất Thường"] && row["Khoản Thu Chi Bất Thường"] != 0) ? `<span style="color:#f59e0b; font-size: 0.85rem;" title="Thu Chi Bất Thường">⚖ ${formatCurrency(row["Khoản Thu Chi Bất Thường"])}</span>` : ''}
                            ${(!row["Doanh Thu Bông"] && !row["Khoản Thu Chi Bất Thường"]) ? '0 ₫' : ''}
                        </div>
                    </td>
                    <td data-label="Đã Thu" style="color:#10b981; font-weight:700;">${formatCurrency(parseFloat(String(row["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0)}</td>

                    <td data-label="Status">${row["Status"] ? `<span class="status-badge ${statusClass}">${row["Status"]}</span>` : ''}</td>
                    <td data-label="Ghi chú" title="${row["Ghi Chú"] || row["Ghi Chú Thu Chi Bất Thường"] || ''}">${(row["Ghi Chú"] || row["Ghi Chú Thu Chi Bất Thường"] || '').substring(0, 20)}${(row["Ghi Chú"] || row["Ghi Chú Thu Chi Bất Thường"] || '').length > 20 ? '...' : ''}</td>

                    <td data-label="Thao tác">
                        <div style="display: flex; gap: 8px; justify-content: center;">
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" onclick="switchToInlineEdit(this)" title="Sửa" style="color:var(--primary-color);">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-lock"></i>
                            </button>
                            ` : '')}
                            ${(getRole() === 'ADMIN' || (getRole() === 'EMP_LV1' && isToday)) ? `
                            <button class="action-btn" data-row-index="${rowIndex}" onclick="deleteRowByIndex(this)" title="Xoá">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() !== 'ADMIN' && !isToday ? `
                            <button class="action-btn" onclick="notifyAdminToEdit()" title="Vui lòng thông báo huytran97 để edit" style="color:var(--text-light); opacity: 0.7;">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                            ` : (getRole() === 'EMP_LV2' ? '-' : `<span style="color:var(--text-light);font-size:12px">${isToday ? '' : 'Khóa'}</span>`))}
                        </div>
                `;
            }
            tableBody.appendChild(tr);
        });

        // THÊM DÒNG TỔNG DOANH THU (Chỉ hiện khi có dữ liệu)
        if (dataToRender.length > 0) {
            let totalRevenue = 0;
            let totalPaid = 0;
            dataToRender.forEach(row => {
                const dtBong = parseFloat(String(row["Doanh Thu Bông"] || "0").replace(/[^\d]/g, '')) || 0;
                const dtKhac = parseFloat(String(row["Doanh Thu Khác"] || "0").replace(/[^\d]/g, '')) || 0;
                const daThu = parseFloat(String(row["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0;
                const adjVal = parseSignedMoney(row["Khoản Thu Chi Bất Thường"]);
                totalRevenue += (dtBong + dtKhac + adjVal);
                totalPaid += daThu;
            });

            const totalTr = document.createElement('tr');
            totalTr.className = 'total-row';
            totalTr.style.cssText = 'background: rgba(16, 185, 129, 0.05); border-top: 2px dashed var(--success); font-weight: 800;';

            let colCount = 11;
            if (currentTableTab === 'expense') colCount = 6;
            else if (currentTableTab === 'vua') colCount = 14;
            else if (currentTableTab === 'adjustment') colCount = 5;

            let cellsHtml = '';
            for (let i = 0; i < colCount; i++) {
                if (currentTableTab === 'adjustment') {
                    if (i === 1) {
                        cellsHtml += `<td style="text-align: right; color: var(--text-dark);">TỔNG CỘNG:</td>`;
                    } else if (i === 2) {
                        let totalAdj = 0;
                        dataToRender.forEach(r => {
                            totalAdj += parseSignedMoney(r["Khoản Thu Chi Bất Thường"]);
                        });
                        cellsHtml += `<td style="color: ${totalAdj < 0 ? '#ef4444' : '#f59e0b'}; font-size: 1.1rem;">${formatCurrency(totalAdj)}</td>`;
                    } else {
                        cellsHtml += `<td></td>`;
                    }
                } else {
                    if (i === 4) { // Cột Phân Loại / Số Lượng
                        cellsHtml += `<td style="text-align: right; color: var(--text-dark);">TỔNG CỘNG:</td>`;
                    } else if (i === 6 && currentTableTab === 'vua') { // Cột Chi Phí trong tab Vựa
                        let totalCP = 0;
                        dataToRender.forEach(r => totalCP += (parseFloat(String(r["Chi Phí"] || "0").replace(/[^\d]/g, '')) || 0));
                        cellsHtml += `<td style="color: #ef4444; font-size: 1.1rem;">${formatCurrency(totalCP)}</td>`;
                    } else if (i === 8 && currentTableTab === 'vua') { // Cột Phải Thu trong tab Vựa
                        let totalPT = 0;
                        dataToRender.forEach(r => totalPT += (parseFloat(String(r["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0));
                        cellsHtml += `<td style="color: var(--primary-color); font-size: 1.1rem;">${formatCurrency(totalPT)}</td>`;
                    } else if (i === 9 && currentTableTab === 'vua') { // Cột Doanh Thu trong tab Vựa
                        let totalDT = 0;
                        dataToRender.forEach(r => totalDT += (parseFloat(String(r["Doanh Thu Khác"] || "0").replace(/[^\d]/g, '')) || 0));
                        cellsHtml += `<td style="color: #ec4899; font-size: 1.1rem;">${formatCurrency(totalDT)}</td>`;
                    } else if (i === 10 && currentTableTab === 'vua') { // Cột Đã Thu trong tab Vựa
                        let totalPaid = 0;
                        dataToRender.forEach(r => totalPaid += (parseFloat(String(r["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0));
                        cellsHtml += `<td style="color: var(--success); font-size: 1.1rem;">${formatCurrency(totalPaid)}</td>`;
                    } else if (i === 6 && currentTableTab !== 'vua') { // Cột Doanh Thu (Farm)
                        cellsHtml += `<td style="color: var(--secondary-color); font-size: 1.1rem;">${formatCurrency(totalRevenue)}</td>`;
                    } else if (i === 7 && currentTableTab !== 'vua') { // Cột Đã Thu (Farm)
                        cellsHtml += `<td style="color: var(--success); font-size: 1.1rem;">${formatCurrency(totalPaid)}</td>`;
                    } else {
                        cellsHtml += `<td></td>`;
                    }
                }
            }
            totalTr.innerHTML = cellsHtml;
            tableBody.appendChild(totalTr);
        }

        if (typeof updateBulkDeleteUI === 'function') updateBulkDeleteUI();
    }

    // Strip client-side fields before sending to Apps Script for deletion
    // Apps Script uses getDisplayValues() so "Ngày" must be "DD/MM/YYYY" format
    function cleanRowForDelete(row) {
        const cleaned = { ...row };

        // Convert "Ngày" to DD/MM/YYYY — Apps Script reads display values from Sheet
        if (cleaned.parsedDate && !isNaN(cleaned.parsedDate.getTime())) {
            const d = cleaned.parsedDate;
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const yyyy = d.getFullYear();
            cleaned["Ngày"] = `${dd}/${mm}/${yyyy}`;
        }

        delete cleaned.parsedDate; // remove JS Date object — not in Sheet

        // Convert numeric fields back to String (Sheet stores as strings)
        const numFields = ["Số lượng", "Giá", "Doanh Thu Bông", "Chi Phí", "Tiền Phải Thu", "Doanh Thu Khác", "Đã Thu"];
        numFields.forEach(f => {
            if (cleaned[f] !== undefined && cleaned[f] !== "") {
                cleaned[f] = String(cleaned[f]);
            }
        });
        return cleaned;
    }

    // deleteRowByIndex: look up real object from dataToRender by index

    window.deleteRowByIndex = async function (btn) {
        if (!canMutate()) {
            alert("Bạn không có quyền xóa dữ liệu!");
            return;
        }
        const idx = parseInt(btn.getAttribute('data-row-index'));
        const rowData = dataToRenderRef[idx];
        if (!rowData) {
            alert("Không tìm thấy dữ liệu để xóa!");
            return;
        }

        const rowDateStr = formatDateInput(rowData.parsedDate);
        const todayStr = formatDateInput(new Date());
        const isToday = rowDateStr === todayStr;
        if (getRole() !== 'ADMIN' && !isToday) {
            notifyAdminToEdit();
            return;
        }
        const sheetRow = rowData._sheetRowNumber;
        if (!sheetRow) {
            alert("Dòng này chưa có số thứ tự Sheet — hãy đồng bộ lại dữ liệu từ Google Sheets.");
            return;
        }

        // Determine context based on current tab
        const context = currentTableTab === 'adjustment' ? 'adjustment' :
            (currentTableTab === 'expense' ? 'expense' : 'all');

        // Handle offline-added rows deletion
        if (typeof sheetRow === 'string' && sheetRow.startsWith('OFFLINE_')) {
            if (confirm("Xóa dòng lưu tạm offline này?")) {
                farmData.splice(farmData.indexOf(rowData), 1);
                let queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
                queue = queue.filter(item => item.clientId !== sheetRow);
                localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));
                applyFiltersAndRender();
                if (typeof updateConnectionStatus === 'function') updateConnectionStatus();
                showToast("Đã xóa dòng lưu tạm!", "success");
            }
            return;
        }

        if (!confirm(`Xóa dòng ${sheetRow} trên Google Sheets?`)) return;

        let isSavedOffline = !navigator.onLine;

        try {
            if (isSavedOffline) {
                // Queue the deletion offline
                let queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
                queue.push({ action: 'delete', rowNumber: sheetRow, context: context, clientId: sheetRow });
                localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));

                farmData.splice(farmData.indexOf(rowData), 1);
                applyFiltersAndRender();
                if (typeof updateConnectionStatus === 'function') updateConnectionStatus();
                showToast("Đã xếp hàng yêu cầu xóa offline!", "success");
                return;
            }

            if (!isConfigured()) {
                farmData.splice(farmData.indexOf(rowData), 1);
                applyFiltersAndRender();
                return;
            }
            document.body.style.cursor = 'wait';

            const response = await fetch(CONFIG.WEB_APP_URL, {
                method: "POST",
                body: JSON.stringify({ action: "deleteByRow", rowNumber: sheetRow, context: context, token: getToken() }),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            });
            const result = await response.json();
            if (result.status === "success") {
                showToast("Xóa thành công!", "success");
                const syncBtn = document.getElementById('sync-gsheet-btn');
                if (syncBtn) syncBtn.click();
            } else {
                alert("Lỗi khi xóa: " + result.message);
            }
        } catch (e) {
            console.error(e);
            alert("Lỗi kết nối khi xóa.");
        } finally {
            document.body.style.cursor = 'default';
        }
    };

    window.deleteRow = async function () {
        alert("Phiên bản xóa cũ không còn được hỗ trợ. Vui lòng tải lại trang.");
    };

    window.switchToInlineEdit = function (btn) {
        const idx = parseInt(btn.getAttribute('data-row-index'));
        const rowData = dataToRenderRef[idx];
        const tr = btn.closest('tr');
        if (!rowData || !tr) return;

        const rowDateStr = formatDateInput(rowData.parsedDate);
        const todayStr = formatDateInput(new Date());
        const isToday = rowDateStr === todayStr;
        if (getRole() !== 'ADMIN' && !isToday) {
            notifyAdminToEdit();
            return;
        }

        // Save original HTML for cancel
        tr.dataset.originalHtml = tr.innerHTML;
        tr.dataset.rowIndex = idx;
        tr.classList.add('editing-row');

        if (currentTableTab === 'expense') {
            const amount = parseFloat(String(rowData["Chi Phí"] || "0").replace(/[^\d]/g, ''));
            tr.innerHTML = `
                <td></td>
                <td>${formatDateVietnamese(rowData.parsedDate)}</td>
                <td>
                    <select class="inline-edit-input" id="edit-exp-type">
                        <option value="${rowData["Loại CP"]}">${rowData["Loại CP"]}</option>
                        <option value="Chi Phí Khác">Chi Phí Khác</option>
                        <option value="Thuốc">Thuốc</option>
                        <option value="Phân">Phân</option>
                        <option value="Lãi">Lãi</option>
                        <option value="Công">Công</option>
                        <option value="Mua Bông">Mua Bông</option>
                        <option value="Vật Tư KD">Vật Tư KD</option>
                        <option value="Vận Chuyển">Vận Chuyển</option>
                        <option value="Expensed">Expensed</option>
                    </select>
                </td>
                <td><input type="text" class="inline-edit-input" id="edit-exp-note" value="${rowData["Ghi Chú"] || rowData["Ghi Chú Chi Phí"] || ""}"></td>
                <td><input type="text" class="inline-edit-input money-input" id="edit-exp-amount" value="${formatMoneyStr(amount)}"></td>
                <td>
                    <div style="display:flex; gap:5px;">
                        <button onclick="saveInlineEdit(${idx}, this)" class="btn-primary" style="padding:4px 8px; font-size:12px; background:var(--success); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-check"></i></button>
                        <button onclick="cancelInlineEdit(this)" class="btn-primary" style="padding:4px 8px; font-size:12px; background:var(--danger); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                </td>
            `;
        } else if (currentTableTab === 'vua') {
            tr.innerHTML = `
                <td></td>
                <td data-label="Ngày">${formatDateVietnamese(rowData.parsedDate)}</td>
                <td data-label="Tên Vựa"><input type="text" class="inline-edit-input" id="edit-buyer" value="${rowData["Người Mua"] || ""}"></td>
                <td data-label="Loại Bông"><input type="text" class="inline-edit-input" id="edit-flower-type" value="${rowData["Phân Loại Bông"] || ""}"></td>
                <td data-label="SL"><input type="number" class="inline-edit-input" id="edit-qty" oninput="updateVuaInline('cost')" value="${rowData["Số lượng"] || 0}"></td>
                <td data-label="Giá"><input type="text" class="inline-edit-input money-input" id="edit-price" oninput="updateVuaInline('cost')" value="${formatMoneyStr(rowData["Giá"] || 0)}"></td>
                <td data-label="Chi Phí"><input type="text" class="inline-edit-input money-input" id="edit-chi-phi" oninput="updateVuaInline('cost')" value="${formatMoneyStr(rowData["Chi Phí"] || 0)}" style="color:#ef4444; font-weight:700;"></td>
                <td data-label="Loại CP">
                    <input type="text" class="inline-edit-input" id="edit-loai-cp" list="expense-types-list" value="${rowData["Loại CP"] || ""}">
                    <datalist id="expense-types-list">
                        <option value="Vận Chuyển">
                        <option value="Vật Tư KD">
                        <option value="Công">
                        <option value="Mua Bông">
                        <option value="Bốc xếp">
                        <option value="Chi Phí Khác">
                    </datalist>
                </td>
                <td data-label="Phải Thu"><input type="text" class="inline-edit-input money-input" id="edit-phai-thu" oninput="updateVuaInline('phai-thu')" value="${formatMoneyStr(rowData["Tiền Phải Thu"] || 0)}" style="color:var(--primary-color); font-weight:700;"></td>
                <td data-label="Doanh Thu"><input type="text" class="inline-edit-input money-input" id="edit-doanh-thu" oninput="updateVuaInline('doanh-thu')" value="${formatMoneyStr(rowData["Doanh Thu Khác"] || 0)}" style="color:#ec4899; font-weight:700;"></td>
                <td data-label="Đã Thu"><input type="text" class="inline-edit-input money-input" id="edit-da-thu" value="${formatMoneyStr(rowData["Đã Thu"] || 0)}" style="color:#10b981; font-weight:700;"></td>
                <td data-label="Status">
                    <select class="inline-edit-input" id="edit-status">
                        <option value="Chưa Xong" ${rowData["Status"] === "Chưa Xong" ? "selected" : ""}>Chưa Xong</option>
                        <option value="Xong" ${rowData["Status"] === "Xong" ? "selected" : ""}>Xong</option>
                    </select>
                </td>
                <td data-label="Ghi chú"><input type="text" class="inline-edit-input" id="edit-note" value="${rowData["Ghi Chú"] || ""}"></td>
                <td>
                    <div style="display:flex; gap:5px;">
                        <button onclick="saveInlineEdit(${idx}, this)" class="btn-primary" style="padding:5px; background:var(--success); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-check"></i></button>
                        <button onclick="cancelInlineEdit(this)" class="btn-primary" style="padding:5px; background:var(--danger); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                </td>
            `;
            // Store original values and derive hidden costs (Vật Tư)
            const pt = parseMoney(rowData["Tiền Phải Thu"]);
            const dt = parseMoney(rowData["Doanh Thu Khác"]);
            const cp = parseMoney(rowData["Chi Phí"]);
            const fc = parseMoney(rowData["Doanh Thu Bông"]);

            // Vật Tư = Phải Thu - (FlowerCost + Chi Phí + Doanh Thu)
            // This captures any fixed material costs or discrepancies
            const derivedVattu = pt - (fc + cp + dt);

            tr.dataset.flowerCost = fc;
            tr.dataset.vattu = derivedVattu;
            tr.dataset.originalChiPhi = cp;
        } else if (currentTableTab === 'adjustment') {
            const adjVal = parseSignedMoney(rowData["Khoản Thu Chi Bất Thường"]);
            tr.innerHTML = `
                <td></td>
                <td>${formatDateVietnamese(rowData.parsedDate)}</td>
                <td><input type="text" class="inline-edit-input money-input-signed" id="edit-adj-amount" value="${formatMoneyStr(adjVal)}"></td>
                <td><input type="text" class="inline-edit-input" id="edit-adj-note" value="${rowData["Ghi Chú Thu Chi Bất Thường"] || rowData["Ghi Chú"] || ""}"></td>
                <td>
                    <div style="display:flex; gap:5px;">
                        <button onclick="saveInlineEdit(${idx}, this)" class="btn-primary" style="padding:5px; background:var(--success); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-check"></i></button>
                        <button onclick="cancelInlineEdit(this)" class="btn-primary" style="padding:5px; background:var(--danger); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                </td>
            `;
        } else {
            // Farm Mode
            tr.innerHTML = `
                <td></td>
                <td>${formatDateVietnamese(rowData.parsedDate)}</td>
                <td><input type="text" class="inline-edit-input" id="edit-buyer" value="${rowData["Người Mua"] || ""}"></td>
                <td><input type="text" class="inline-edit-input" id="edit-flower-type" value="${rowData["Phân Loại Bông"] || ""}"></td>
                <td><input type="number" class="inline-edit-input" id="edit-qty" oninput="updateInlineRevenue()" value="${rowData["Số lượng"] || 0}"></td>
                <td><input type="text" class="inline-edit-input money-input" id="edit-price" oninput="updateInlineRevenue()" value="${formatMoneyStr(rowData["Giá"] || 0)}"></td>
                <td id="edit-revenue-display">${formatCurrency(parseFloat(rowData["Số lượng"] || 0) * (parseFloat(rowData["Giá"]) || 0))}</td>
                <td>
                    <select class="inline-edit-input" id="edit-status">
                        <option value="Chưa Xong" ${rowData["Status"] === "Chưa Xong" ? "selected" : ""}>Chưa Xong</option>
                        <option value="Xong" ${rowData["Status"] === "Xong" ? "selected" : ""}>Xong</option>
                    </select>
                </td>
                <td><input type="text" class="inline-edit-input" id="edit-note" value="${rowData["Ghi Chú"] || ""}"></td>
                <td>
                    <div style="display:flex; gap:5px;">
                        <button onclick="saveInlineEdit(${idx}, this)" class="btn-primary" style="padding:5px; background:var(--success); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-check"></i></button>
                        <button onclick="cancelInlineEdit(this)" class="btn-primary" style="padding:5px; background:var(--danger); color:white; border:none; cursor:pointer;"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                </td>
            `;
        }
        // Initialize revenue display if in Farm mode
        if (currentTableTab === 'farm') {
            window.updateInlineRevenue();
        }
    };

    window.updateVuaInline = function (source) {
        const qtyEl = document.getElementById('edit-qty');
        const priceEl = document.getElementById('edit-price');
        const ptEl = document.getElementById('edit-phai-thu');
        const dtEl = document.getElementById('edit-doanh-thu');
        const cpEl = document.getElementById('edit-chi-phi');
        if (!qtyEl || !priceEl || !ptEl || !dtEl || !cpEl) return;

        const tr = qtyEl.closest('tr');
        const qty = parseFloat(qtyEl.value) || 0;
        const price = parseMoney(priceEl.value);
        const shipping = parseMoney(cpEl.value);
        const vattu = parseFloat(tr.dataset.vattu) || 0;

        // Recalculate flower cost only if qty or price has changed from original
        // This prevents rounding differences in the sheet from causing jumps in profit
        let flowerCost = parseFloat(tr.dataset.flowerCost) || 0;
        const rowIndex = parseInt(tr.dataset.rowIndex);
        const originalData = dataToRenderRef[rowIndex];

        if (source === 'cost') {
            // If we are here because of SL or Giá input, we should update flowerCost
            // But if we are here because of Chi Phí, and SL/Giá are same as original, keep flowerCost
            if (qty !== parseFloat(originalData["Số lượng"]) || price !== parseMoney(originalData["Giá"])) {
                flowerCost = qty * price;
            }
        } else {
            // For other sources, always use current inputs
            flowerCost = qty * price;
        }

        const baseCost = flowerCost + shipping + vattu;

        if (source === 'cost') {
            // Update Profit (Doanh Thu) based on fixed Total (Phải Thu)
            const pt = parseMoney(ptEl.value);
            dtEl.value = formatMoneyStr(Math.max(0, pt - baseCost));
        } else if (source === 'phai-thu') {
            // Update Profit (Doanh Thu)
            const pt = parseMoney(ptEl.value);
            dtEl.value = formatMoneyStr(Math.max(0, pt - baseCost));
        } else if (source === 'doanh-thu') {
            // Update Total (Phải Thu)
            const dt = parseMoney(dtEl.value);
            ptEl.value = formatMoneyStr(baseCost + dt);
        }
    };

    window.updateInlineRevenue = function () {
        const qtyInput = document.getElementById('edit-qty');
        const priceInput = document.getElementById('edit-price');
        const display = document.getElementById('edit-revenue-display');
        if (!qtyInput || !priceInput || !display) return;

        const qty = parseFloat(qtyInput.value) || 0;
        const price = parseMoney(priceInput.value);
        const revenue = qty * price;
        display.innerText = formatCurrency(revenue);
    };

    window.cancelInlineEdit = function (btn) {
        const tr = btn.closest('tr');
        if (tr && tr.dataset.originalHtml) {
            tr.innerHTML = tr.dataset.originalHtml;
            tr.classList.remove('editing-row');
        }
    };

    window.saveInlineEdit = async function (idx, btn) {
        const tr = btn.closest('tr');
        const originalData = dataToRenderRef[idx];
        if (!originalData || !tr) return;

        const rowDateStr = formatDateInput(originalData.parsedDate);
        const todayStr = formatDateInput(new Date());
        const isToday = rowDateStr === todayStr;
        if (getRole() !== 'ADMIN' && !isToday) {
            notifyAdminToEdit();
            return;
        }

        if (!isConfigured()) {
            alert("Chưa cấu hình Server URL. Không thể cập nhật dòng dữ liệu.");
            return;
        }

        if (!confirm("Xác nhận cập nhật dòng dữ liệu này?")) return;

        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

        try {
            // 1. Collect Data
            const updates = {};

            // Preserve original Loại DT if it exists
            if (originalData["Loại DT"]) {
                updates["Loại DT"] = originalData["Loại DT"];
            } else if (currentTableTab === 'vua') {
                updates["Loại DT"] = "Vựa";
            } else if (currentTableTab === 'farm') {
                updates["Loại DT"] = "Farm";
            }

            if (currentTableTab === 'expense') {
                updates["Loại CP"] = document.getElementById('edit-exp-type').value;
                updates["Ghi Chú Chi Phí"] = document.getElementById('edit-exp-note').value;
                updates["Chi Phí"] = parseMoney(document.getElementById('edit-exp-amount').value).toString();
            } else if (currentTableTab === 'adjustment') {
                updates["Khoản Thu Chi Bất Thường"] = parseSignedMoney(document.getElementById('edit-adj-amount').value).toString();
                updates["Ghi Chú Thu Chi Bất Thường"] = document.getElementById('edit-adj-note').value;
                // Preserve original classification
                if (originalData["Loại CP"]) updates["Loại CP"] = originalData["Loại CP"];
                if (originalData["Phân Loại Bông"]) updates["Phân Loại Bông"] = originalData["Phân Loại Bông"];
            } else if (currentTableTab === 'vua') {
                const buyerInput = document.getElementById('edit-buyer');
                const flowerTypeInput = document.getElementById('edit-flower-type');
                const qtyInput = document.getElementById('edit-qty');
                const priceInput = document.getElementById('edit-price');
                const cpInput = document.getElementById('edit-chi-phi');
                const loaiCPInput = document.getElementById('edit-loai-cp');
                const ptInput = document.getElementById('edit-phai-thu');
                const dtInput = document.getElementById('edit-doanh-thu');
                const daThuInput = document.getElementById('edit-da-thu');
                const statusInput = document.getElementById('edit-status');
                const noteInput = document.getElementById('edit-note');

                if (buyerInput) updates["Người Mua"] = buyerInput.value;
                if (flowerTypeInput) updates["Phân Loại Bông"] = flowerTypeInput.value;
                if (qtyInput) updates["Số lượng"] = qtyInput.value;
                if (priceInput) updates["Giá"] = parseMoney(priceInput.value).toString();
                if (cpInput) updates["Chi Phí"] = parseMoney(cpInput.value).toString();
                if (loaiCPInput) updates["Loại CP"] = loaiCPInput.value;
                if (ptInput) updates["Tiền Phải Thu"] = parseMoney(ptInput.value).toString();
                if (dtInput) updates["Doanh Thu Khác"] = parseMoney(dtInput.value).toString();
                if (daThuInput) {
                    const daThuVal = parseMoney(daThuInput.value);
                    // Only update "Đã Thu" if it's not zero to prevent accidental overwriting of existing payments
                    if (daThuVal !== 0) {
                        updates["Đã Thu"] = daThuVal.toString();
                    }
                }
                if (statusInput) updates["Status"] = statusInput.value;
                if (noteInput) {
                    updates["Ghi Chú"] = noteInput.value;
                    updates["Ghi Chú Chi Phí"] = noteInput.value;
                }

                // Auto-calculate flower revenue for completeness
                if (qtyInput && priceInput) {
                    updates["Doanh Thu Bông"] = (parseFloat(qtyInput.value || 0) * parseMoney(priceInput.value)).toString();
                }
                if (!updates["Loại DT"]) updates["Loại DT"] = "Vựa";
            } else {
                // Farm Mode
                const buyerInput = document.getElementById('edit-buyer');
                const flowerTypeInput = document.getElementById('edit-flower-type');
                const qtyInput = document.getElementById('edit-qty');
                const priceInput = document.getElementById('edit-price');
                const statusInput = document.getElementById('edit-status');
                const noteInput = document.getElementById('edit-note');

                if (buyerInput) updates["Người Mua"] = buyerInput.value;
                if (flowerTypeInput) updates["Phân Loại Bông"] = flowerTypeInput.value;
                if (qtyInput) updates["Số lượng"] = qtyInput.value;
                if (statusInput) updates["Status"] = statusInput.value;
                if (noteInput) updates["Ghi Chú"] = noteInput.value;

                if (priceInput) {
                    const price = parseMoney(priceInput.value);
                    updates["Giá"] = price.toString();
                    updates["Doanh Thu Bông"] = (parseFloat(updates["Số lượng"] || 0) * price).toString();
                }
                if (!updates["Loại DT"]) updates["Loại DT"] = "Farm";
            }

            // 2. Send IN-PLACE Update
            const sheetRow = originalData._sheetRowNumber;
            if (!sheetRow) throw new Error("Không xác định được số dòng trên Google Sheets. Hãy tải lại dữ liệu.");

            const response = await fetch(CONFIG.WEB_APP_URL, {
                method: "POST",
                body: JSON.stringify({
                    action: "update",
                    rowNumber: sheetRow,
                    updates: updates,
                    token: getToken()
                }),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            });

            const result = await response.json();
            if (result.status !== "success") throw new Error("Lỗi cập nhật: " + result.message);

            showToast("Cập nhật thành công!", "success");

            // Reload data to show updated state
            const syncBtn = document.getElementById('sync-gsheet-btn');
            if (syncBtn) syncBtn.click();
        } catch (e) {
            alert(e.message);
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-check"></i>';
        }
    };

    // Menu Routing
    const menuTodo = document.getElementById('menu-todo'); // NEW
    const menuData = document.getElementById('menu-data');
    const menuReport = document.getElementById('menu-report');
    const menuDebt = document.getElementById('menu-debt');
    const menuCashFlow = document.getElementById('menu-cashflow'); // NEW
    const menuFinancial = document.getElementById('menu-financial');
    const menuInvestment = document.getElementById('menu-investment');
    const menuMultiYear = document.getElementById('menu-multiyear');
    const menuFormulas = document.getElementById('menu-formulas'); // NEW
    const menuBooks = document.getElementById('menu-books');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');

    const viewTodo = document.getElementById('view-todo'); // NEW
    const viewData = document.getElementById('view-data');
    const viewReport = document.getElementById('view-report');
    const viewDebt = document.getElementById('view-debt');
    const viewCashFlow = document.getElementById('view-cashflow'); // NEW
    const viewFinancial = document.getElementById('view-financial');
    const viewInvestment = document.getElementById('view-investment');
    const viewMultiYear = document.getElementById('view-multiyear');
    const viewFormulas = document.getElementById('view-formulas'); // NEW
    const viewBooks = document.getElementById('view-books');

    function hideAllViews() {
        if (menuTodo) menuTodo.classList.remove('active');
        if (menuData) menuData.classList.remove('active');
        if (menuReport) menuReport.classList.remove('active');
        if (menuDebt) menuDebt.classList.remove('active');
        if (menuCashFlow) menuCashFlow.classList.remove('active');
        if (menuFinancial) menuFinancial.classList.remove('active');
        if (menuInvestment) menuInvestment.classList.remove('active');
        if (menuMultiYear) menuMultiYear.classList.remove('active');
        if (menuFormulas) menuFormulas.classList.remove('active');
        if (menuBooks) menuBooks.classList.remove('active');

        mobileNavItems.forEach(i => i.classList.remove('active'));

        if (viewTodo) viewTodo.style.display = 'none';
        if (viewData) viewData.style.display = 'none';
        if (viewReport) viewReport.style.display = 'none';
        if (viewDebt) viewDebt.style.display = 'none';
        if (viewCashFlow) viewCashFlow.style.display = 'none';
        if (viewFinancial) viewFinancial.style.display = 'none';
        if (viewInvestment) viewInvestment.style.display = 'none';
        if (viewMultiYear) viewMultiYear.style.display = 'none';
        if (viewFormulas) viewFormulas.style.display = 'none';
        if (viewBooks) viewBooks.style.display = 'none';
    }

    function syncMobileNav(viewId) {
        mobileNavItems.forEach(item => {
            if (item.dataset.view === viewId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    function switchView(viewId) {
        if (viewId === 'investment' && getRole() === 'EMP_LV2') {
            if (window.showToast) window.showToast("Tài khoản bậc 2 không có quyền truy cập mục Đầu Tư.", "error");
            else alert("Tài khoản bậc 2 không có quyền truy cập mục Đầu Tư.");
            switchView('todo');
            return;
        }
        hideAllViews();
        localStorage.setItem("active_app_view", viewId);

        if (viewId === 'todo') {
            if (menuTodo) menuTodo.classList.add('active');
            syncMobileNav('todo');
            if (viewTodo) viewTodo.style.display = 'block';
            if (typeof renderFocus === 'function') renderFocus(); // Refresh todo
        } else if (viewId === 'data') {
            if (menuData) menuData.classList.add('active');
            syncMobileNav('data');
            if (viewData) viewData.style.display = 'block';
            applyFiltersAndRender();
        } else if (viewId === 'report') {
            if (menuReport) menuReport.classList.add('active');
            syncMobileNav('report');
            if (viewReport) viewReport.style.display = 'block';
            updateDashboard();
        } else if (viewId === 'debt') {
            if (menuDebt) menuDebt.classList.add('active');
            syncMobileNav('debt');
            if (viewDebt) viewDebt.style.display = 'block';
            renderDebtTable();
        } else if (viewId === 'cashflow') {
            if (menuCashFlow) menuCashFlow.classList.add('active');
            syncMobileNav('cashflow');
            if (viewCashFlow) viewCashFlow.style.display = 'block';
            updateCashInHand();
            updateCashFlowReport();
        } else if (viewId === 'financial') {
            if (menuFinancial) menuFinancial.classList.add('active');
            syncMobileNav('financial');
            if (viewFinancial) viewFinancial.style.display = 'block';
            fetchFinancialReport();
        } else if (viewId === 'investment') {
            if (menuInvestment) menuInvestment.classList.add('active');
            syncMobileNav('investment');
            if (viewInvestment) viewInvestment.style.display = 'block';
            if (typeof fetchInvestmentData === 'function') fetchInvestmentData();
            if (typeof updateInvestmentDemoUI === 'function') updateInvestmentDemoUI();
        } else if (viewId === 'multiyear') {
            if (menuMultiYear) menuMultiYear.classList.add('active');
            syncMobileNav('multiyear');
            if (viewMultiYear) viewMultiYear.style.display = 'block';
            if (typeof initMultiYearPlanner === 'function') initMultiYearPlanner();
        } else if (viewId === 'formulas') {
            if (menuFormulas) menuFormulas.classList.add('active');
            syncMobileNav('formulas');
            if (viewFormulas) viewFormulas.style.display = 'block';
            if (typeof initFormulasTab === 'function') initFormulasTab();
        } else if (viewId === 'books') {
            if (menuBooks) menuBooks.classList.add('active');
            syncMobileNav('books');
            if (viewBooks) viewBooks.style.display = 'block';
            if (typeof initBooksTab === 'function') initBooksTab();
        }
    }
    window.switchView = switchView;

    window.gotoAddRevenue = function () {
        if (typeof window.switchView === 'function') {
            window.switchView('data');
        } else {
            const menuData = document.getElementById('menu-data');
            if (menuData) menuData.click();
        }
        setTimeout(() => {
            const entryTypeSelect = document.getElementById('entry-type');
            if (entryTypeSelect) {
                entryTypeSelect.value = 'farm';
                entryTypeSelect.dispatchEvent(new Event('change'));
            }
            const reportDate = document.getElementById('report-date');
            const dateInput = document.getElementById('date-input');
            if (reportDate && dateInput && reportDate.value) {
                if (getRole() === 'ADMIN' || reportDate.value === formatDateInput(new Date())) {
                    dateInput.value = reportDate.value;
                } else {
                    dateInput.value = formatDateInput(new Date());
                }
            }
            const entryCard = document.querySelector('.entry-card');
            if (entryCard) {
                entryCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 50);
    };

    window.gotoAddExpense = function () {
        if (typeof window.switchView === 'function') {
            window.switchView('data');
        } else {
            const menuData = document.getElementById('menu-data');
            if (menuData) menuData.click();
        }
        setTimeout(() => {
            const entryTypeSelect = document.getElementById('entry-type');
            if (entryTypeSelect) {
                entryTypeSelect.value = 'expense';
                entryTypeSelect.dispatchEvent(new Event('change'));
            }
            const reportDate = document.getElementById('report-date');
            const dateInput = document.getElementById('date-input');
            if (reportDate && dateInput && reportDate.value) {
                if (getRole() === 'ADMIN' || reportDate.value === formatDateInput(new Date())) {
                    dateInput.value = reportDate.value;
                } else {
                    dateInput.value = formatDateInput(new Date());
                }
            }
            const entryCard = document.querySelector('.entry-card');
            if (entryCard) {
                entryCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 50);
    };

    if (menuTodo) {
        menuTodo.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('todo');
        });
    }

    if (menuData) {
        menuData.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('data');
        });
    }

    if (menuReport) {
        menuReport.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('report');
        });
    }

    if (menuDebt) {
        menuDebt.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('debt');
        });
    }

    if (menuInvestment) {
        menuInvestment.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('investment');
        });
    }

    if (menuCashFlow) {
        menuCashFlow.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('cashflow');
        });
    }

    if (menuFinancial) {
        menuFinancial.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('financial');
        });
    }

    if (menuMultiYear) {
        menuMultiYear.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('multiyear');
        });
    }

    if (menuFormulas) {
        menuFormulas.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('formulas');
        });
    }

    if (menuBooks) {
        menuBooks.addEventListener('click', (e) => {
            e.preventDefault();
            switchView('books');
        });
    }

    // Mobile Nav Click Listener
    mobileNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchView(view);
        });
    });

    // Debt Filter Listener
    const debtFilter = document.getElementById('debt-filter');
    if (debtFilter) {
        debtFilter.addEventListener('change', renderDebtTable);
    }

    // Debt Table Rendering Logic
    let currentSelectedBuyer = null;

    function escapeHtmlAttr(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function computeDebtBuyersSnapshot() {
        const debtData = farmData.filter(row => (row["Status"] || "").toLowerCase() !== "xong");

        // 1. Group items by Date + Buyer to get unique daily transactions
        const transactions = {};
        debtData.forEach(row => {
            if (!row.parsedDate || isNaN(row.parsedDate.getTime())) return;
            const dateStr = formatDateVietnamese(row.parsedDate);
            const buyer = (row["Người Mua"] || "Khách Lẻ").trim();
            const isVua = (row["Loại DT"] || "") === "Vựa";
            const key = `${dateStr}_${buyer}`;

            if (!transactions[key]) {
                transactions[key] = {
                    key: key,
                    dateStr: dateStr,
                    rawDate: row.parsedDate.getTime(),
                    buyer: buyer,
                    lines: [],
                    totalExpected: 0,
                    vuaExpectedAdded: false,
                    paid: 0,
                    totalQty: 0,
                    isVua: isVua
                };
            }

            const t = transactions[key];
            const qty = parseFloat(row["Số lượng"]) || 0;
            const priceStr = row["Giá"];
            const price = priceStr ? parseFloat(String(priceStr).replace(/[^\d]/g, '')) || 0 : 0;
            const dtBongStr = row["Doanh Thu Bông"];
            const dtBong = dtBongStr ? parseFloat(String(dtBongStr).replace(/[^\d]/g, '')) || 0 : 0;

            const flowerType = row["Phân Loại Bông"] || "Bông";
            const ptStr = row["Tiền Phải Thu"];
            const tPhaiThu = ptStr ? parseFloat(String(ptStr).replace(/[^\d]/g, '')) || 0 : 0;
            const daThuStr = row["Đã Thu"];
            const actualPaid = daThuStr ? parseFloat(String(daThuStr).replace(/[^\d]/g, '')) || 0 : 0;
            const rowNote = String(row["Ghi Chú"] || "").trim();

            const isAdvance = String(flowerType || '').trim().toLowerCase() === 'ứng tiền' || (!isVua && dtBong === 0 && tPhaiThu > 0 && qty === 0);
            t.lines.push({ qty, price, flowerType, dtBong, tPhaiThu, actualPaid, note: rowNote, rawRow: row, isVua, isAdvance });
            t.totalQty += qty;
            t.paid += actualPaid;
            if (actualPaid > 0) {
                if (!t.paymentItems) t.paymentItems = [];
                t.paymentItems.push({
                    amount: actualPaid,
                    note: rowNote,
                    rowNumber: row._sheetRowNumber
                });
            }
            if (isAdvance && tPhaiThu > 0) {
                if (!t.advanceItems) t.advanceItems = [];
                t.advanceItems.push({
                    amount: tPhaiThu,
                    note: rowNote || 'Khách ứng tiền',
                    rowNumber: row._sheetRowNumber
                });
            }

            if (isVua) {
                if (tPhaiThu > 0) {
                    t.totalExpected += tPhaiThu;
                }
            } else {
                t.totalExpected += (dtBong > 0 ? dtBong : (tPhaiThu > 0 ? tPhaiThu : 0));
            }
        });

        // 2. Group transactions by Buyer
        const buyers = {};
        Object.values(transactions).forEach(t => {
            if (!buyers[t.buyer]) {
                buyers[t.buyer] = { name: t.buyer, totalDebt: 0, orderCount: 0, transactions: [], isVua: false };
            }
            if (t.lines.length > 0 && t.lines[0].isVua) {
                buyers[t.buyer].isVua = true;
            }
            buyers[t.buyer].totalDebt += (t.totalExpected - t.paid);
            buyers[t.buyer].orderCount += 1;
            buyers[t.buyer].transactions.push(t);
        });

        const activeBuyers = Object.values(buyers).filter(b => b.totalDebt > 0);
        const sortedBuyers = activeBuyers.sort((a, b) => b.totalDebt - a.totalDebt);
        return { buyers, sortedBuyers };
    }

    function renderDebtTable() {
        const masterView = document.getElementById('debt-master-view');
        const detailView = document.getElementById('debt-detail-view');

        if (masterView) masterView.style.display = 'grid';
        if (detailView) detailView.style.display = 'none';

        const { buyers, sortedBuyers } = computeDebtBuyersSnapshot();

        // 3. Render Master List
        const farmListContainer = document.getElementById('debt-farm-list');
        const vuaListContainer = document.getElementById('debt-vua-list');
        const masterTotalEl = document.getElementById('master-total-debt');
        const farmTotalEl = document.getElementById('farm-total-debt');
        const vuaTotalEl = document.getElementById('vua-total-debt');

        if (!farmListContainer || !vuaListContainer) return;

        farmListContainer.innerHTML = '';
        vuaListContainer.innerHTML = '';

        let globalDebt = 0;
        let farmDebt = 0;
        let vuaDebt = 0;

        let farmCount = 0;
        let vuaCount = 0;

        sortedBuyers.forEach(b => {
            globalDebt += b.totalDebt;
            const btn = document.createElement('button');
            btn.className = 'customer-debt-btn';
            if (b.isVua) btn.classList.add('vua-flavor');

            let debtFormatted = formatShorthandCurrency(b.totalDebt);

            btn.innerHTML = `
                 <span class="buyer-name-part">👤 <span>${b.name}</span></span>
                 <span class="debt-amount-part">🔴 ${debtFormatted} <span class="order-count-tag">(${b.orderCount} toa)</span></span>
             `;

            btn.onclick = () => showDebtDetail(b);

            if (b.isVua) {
                vuaListContainer.appendChild(btn);
                vuaDebt += b.totalDebt;
                vuaCount++;
            } else {
                farmListContainer.appendChild(btn);
                farmDebt += b.totalDebt;
                farmCount++;
            }
        });

        if (farmCount === 0) {
            farmListContainer.innerHTML = `<div style="text-align: center; color: var(--text-dark); padding: 10px; background: white; border-radius: 8px;">Hoan hô! Không có khoản phải thu.</div>`;
        }
        if (vuaCount === 0) {
            vuaListContainer.innerHTML = `<div style="text-align: center; color: var(--text-dark); padding: 10px; background: white; border-radius: 8px;">Hoan hô! Không có khoản phải thu.</div>`;
        }

        if (masterTotalEl) masterTotalEl.innerText = formatCurrency(globalDebt);
        if (farmTotalEl) farmTotalEl.innerText = formatCurrency(farmDebt);
        if (vuaTotalEl) vuaTotalEl.innerText = formatCurrency(vuaDebt);

        // Keep detail view open if it was already open and buyer still has debt
        if (currentDebtSubTab === 'audit') {
            if (masterView) masterView.style.display = 'none';
            if (detailView) detailView.style.display = 'none';
            renderDebtAudit();
        } else if (currentSelectedBuyer && buyers[currentSelectedBuyer.name]) {
            showDebtDetail(buyers[currentSelectedBuyer.name]);
        } else {
            currentSelectedBuyer = null;
            if (masterView) masterView.style.display = 'grid';
            if (detailView) detailView.style.display = 'none';
        }
    }

    // ═══════════════════════════════════════════════════════════════════
    //  XUẤT TẤT CẢ HÓA ĐƠN CÔNG NỢ (BÀN GIAO KẾ TOÁN ĐI THU NỢ)
    // ═══════════════════════════════════════════════════════════════════
    let bulkDebtTypeFilter = 'all'; // 'all' | 'farm' | 'vua'
    let bulkDebtUncheckedSet = new Set();
    let lastFilteredBulkEntries = [];

    function parseBulkIsoDateToTs(val, endOfDay) {
        if (!val) return null;
        const parts = String(val).split('-');
        if (parts.length !== 3) return null;
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
        return endOfDay
            ? new Date(y, m, d, 23, 59, 59, 999).getTime()
            : new Date(y, m, d, 0, 0, 0, 0).getTime();
    }

    function formatShortDateYY(dateStr) {
        if (!dateStr) return '';
        const parts = String(dateStr).split('/');
        if (parts.length === 3 && parts[2].length === 4) {
            return `${parts[0]}/${parts[1]}/${parts[2].slice(-2)}`;
        }
        return dateStr;
    }

    function buildBulkBuyerEntry(buyer, fromTs, toTs) {
        const sortedAll = [...(buyer.transactions || [])].sort((a, b) => a.rawDate - b.rawDate);
        let oldDebt = 0;
        if (fromTs !== null) {
            sortedAll.forEach(t => {
                if (t.rawDate < fromTs) {
                    oldDebt += ((t.totalExpected || 0) - (t.paid || 0));
                }
            });
        }

        const filteredTx = sortedAll.filter(t => {
            if (fromTs !== null && t.rawDate < fromTs) return false;
            if (toTs !== null && t.rawDate > toTs) return false;
            return true;
        });

        let periodQty = 0;
        let periodExpected = 0;
        let periodPaid = 0;
        filteredTx.forEach(t => {
            periodQty += (t.totalQty || 0);
            periodExpected += (t.totalExpected || 0);
            periodPaid += (t.paid || 0);
        });

        const remainingDebt = oldDebt + periodExpected - periodPaid;
        const firstDateStr = filteredTx.length > 0
            ? formatShortDateYY(filteredTx[0].dateStr)
            : (sortedAll.length > 0 ? formatShortDateYY(sortedAll[0].dateStr) : '');
        const lastDateStr = filteredTx.length > 0
            ? formatShortDateYY(filteredTx[filteredTx.length - 1].dateStr)
            : (sortedAll.length > 0 ? formatShortDateYY(sortedAll[sortedAll.length - 1].dateStr) : '');

        return {
            buyer,
            name: buyer.name,
            isVua: !!buyer.isVua,
            typeLabel: buyer.isVua ? 'Vựa' : 'Farm',
            oldDebt,
            filteredTx,
            txCount: filteredTx.length,
            periodQty,
            periodExpected,
            periodPaid,
            remainingDebt,
            firstDateStr,
            lastDateStr
        };
    }

    function updateBulkDebtTypeButtonsUI(allEntries) {
        let allCount = 0, allSum = 0;
        let farmCount = 0, farmSum = 0;
        let vuaCount = 0, vuaSum = 0;

        allEntries.forEach(e => {
            allCount++;
            allSum += e.remainingDebt;
            if (e.isVua) {
                vuaCount++;
                vuaSum += e.remainingDebt;
            } else {
                farmCount++;
                farmSum += e.remainingDebt;
            }
        });

        const metaAll = document.getElementById('bulk-debt-meta-all');
        const metaFarm = document.getElementById('bulk-debt-meta-farm');
        const metaVua = document.getElementById('bulk-debt-meta-vua');
        if (metaAll) metaAll.textContent = `${allCount} khách · ${formatCurrency(allSum)}`;
        if (metaFarm) metaFarm.textContent = `${farmCount} khách · ${formatCurrency(farmSum)}`;
        if (metaVua) metaVua.textContent = `${vuaCount} khách · ${formatCurrency(vuaSum)}`;

        const configs = [
            { id: 'bulk-debt-type-all', key: 'all', border: '#4f46e5', bg: '#eef2ff', text: '#312e81' },
            { id: 'bulk-debt-type-farm', key: 'farm', border: '#16a34a', bg: '#f0fdf4', text: '#14532d' },
            { id: 'bulk-debt-type-vua', key: 'vua', border: '#0284c7', bg: '#f0f9ff', text: '#0c4a6e' }
        ];
        configs.forEach(cfg => {
            const btn = document.getElementById(cfg.id);
            if (!btn) return;
            const active = bulkDebtTypeFilter === cfg.key;
            btn.style.borderColor = active ? cfg.border : '#e2e8f0';
            btn.style.background = active ? cfg.bg : '#ffffff';
            btn.style.color = active ? cfg.text : '#1e293b';
            btn.style.boxShadow = active ? `0 4px 12px ${cfg.border}22` : 'none';
        });
    }

    function computeFilteredBulkEntries() {
        const { sortedBuyers } = computeDebtBuyersSnapshot();
        const fromVal = document.getElementById('bulk-debt-date-from')?.value || '';
        const toVal = document.getElementById('bulk-debt-date-to')?.value || '';
        const fromTs = parseBulkIsoDateToTs(fromVal, false);
        const toTs = parseBulkIsoDateToTs(toVal, true);
        const searchNorm = normalizeSearchText(document.getElementById('bulk-debt-search')?.value || '');
        const minDebt = parseFloat(document.getElementById('bulk-debt-min-amount')?.value || '0') || 0;

        // Base entries matching date filter & positive debt (used for the 3 top counters)
        const baseEntries = sortedBuyers
            .map(b => buildBulkBuyerEntry(b, fromTs, toTs))
            .filter(e => {
                if (e.remainingDebt <= 0) return false;
                if ((fromTs !== null || toTs !== null) && e.txCount === 0) return false;
                return true;
            })
            .sort((a, b) => b.remainingDebt - a.remainingDebt);

        updateBulkDebtTypeButtonsUI(baseEntries);

        const filtered = baseEntries.filter(e => {
            if (bulkDebtTypeFilter === 'farm' && e.isVua) return false;
            if (bulkDebtTypeFilter === 'vua' && !e.isVua) return false;
            if (minDebt > 0 && e.remainingDebt < minDebt) return false;
            if (searchNorm && !normalizeSearchText(e.name).includes(searchNorm)) return false;
            return true;
        });

        lastFilteredBulkEntries = filtered;
        return filtered;
    }

    function updateBulkDebtSelectionSummary() {
        const selected = lastFilteredBulkEntries.filter(e => !bulkDebtUncheckedSet.has(e.name));
        const totalTx = selected.reduce((s, e) => s + e.txCount, 0);
        const totalDebt = selected.reduce((s, e) => s + e.remainingDebt, 0);

        const summaryEl = document.getElementById('bulk-debt-selected-summary');
        const totalEl = document.getElementById('bulk-debt-selected-total');
        const chkAll = document.getElementById('bulk-debt-check-all');

        if (summaryEl) {
            summaryEl.innerHTML = `Đang chọn: <b style="color:#0f172a;">${selected.length}/${lastFilteredBulkEntries.length}</b> khách · <b style="color:#0f172a;">${totalTx}</b> toa`;
        }
        if (totalEl) {
            totalEl.textContent = formatCurrency(totalDebt);
        }
        if (chkAll) {
            chkAll.checked = lastFilteredBulkEntries.length > 0 && selected.length === lastFilteredBulkEntries.length;
            chkAll.indeterminate = selected.length > 0 && selected.length < lastFilteredBulkEntries.length;
        }
    }

    function renderBulkDebtModalList() {
        const listEl = document.getElementById('bulk-debt-buyer-list');
        if (!listEl) return;

        const entries = computeFilteredBulkEntries();

        if (entries.length === 0) {
            listEl.innerHTML = `
                <div style="padding: 2.2rem 1rem; text-align: center; color: #64748b; font-weight: 600; font-size: 0.9rem;">
                    <i class="fa-regular fa-circle-check" style="font-size: 1.8rem; color: #10b981; display: block; margin-bottom: 8px;"></i>
                    Không có khách nợ nào khớp với bộ lọc hiện tại.
                </div>`;
            updateBulkDebtSelectionSummary();
            return;
        }

        listEl.innerHTML = entries.map((e, idx) => {
            const checked = !bulkDebtUncheckedSet.has(e.name);
            const badgeStyle = e.isVua
                ? 'background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd;'
                : 'background:#dcfce7; color:#15803d; border:1px solid #bbf7d0;';
            const badgeIcon = e.isVua ? '🚚 Vựa' : '🌿 Farm';
            const rangeText = e.firstDateStr && e.lastDateStr
                ? (e.firstDateStr === e.lastDateStr ? e.firstDateStr : `${e.firstDateStr} → ${e.lastDateStr}`)
                : '—';
            const safeNameHtml = escapeHtmlAttr(e.name);

            return `
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-bottom: 1px solid #f1f5f9; background: ${checked ? '#ffffff' : '#f8fafc'}; opacity: ${checked ? '1' : '0.62'}; transition: background 0.15s;">
                    <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; flex: 1; min-width: 0; margin: 0;">
                        <input type="checkbox" data-buyer="${safeNameHtml}" ${checked ? 'checked' : ''}
                            onchange="toggleBulkDebtBuyer(this.getAttribute('data-buyer'), this.checked)"
                            style="width: 17px; height: 17px; accent-color: #e11d48; cursor: pointer; flex-shrink: 0;">
                        <span style="font-size: 0.75rem; font-weight: 800; color: #94a3b8; width: 24px; flex-shrink: 0;">#${idx + 1}</span>
                        <div style="min-width: 0; display: flex; flex-direction: column; gap: 2px;">
                            <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                                <span style="font-weight: 800; font-size: 0.9rem; color: #0f172a;">${safeNameHtml}</span>
                                <span style="font-size: 0.68rem; font-weight: 800; padding: 1px 8px; border-radius: 999px; ${badgeStyle}">${badgeIcon}</span>
                            </div>
                            <div style="font-size: 0.75rem; color: #64748b; font-weight: 600;">
                                ${e.txCount} toa · Kỳ nợ: ${rangeText}${e.periodPaid > 0 ? ` · <span style="color:#059669;">Đã trả ${formatCurrency(e.periodPaid)}</span>` : ''}${e.oldDebt > 0 ? ` · <span style="color:#d97706;">Nợ cũ ${formatCurrency(e.oldDebt)}</span>` : ''}
                            </div>
                        </div>
                    </label>
                    <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0;">
                        <span style="font-weight: 900; font-size: 0.95rem; color: #e11d48; white-space: nowrap;">${formatCurrency(e.remainingDebt)}</span>
                        <button type="button" data-buyer="${safeNameHtml}" onclick="previewSingleBulkBuyerReceipt(this.getAttribute('data-buyer'))"
                            style="background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; border-radius: 8px; padding: 4px 9px; font-size: 0.74rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;"
                            title="Xem trước hóa đơn lẻ của khách này">
                            <i class="fa-regular fa-eye"></i> Xem lẻ
                        </button>
                    </div>
                </div>`;
        }).join('');

        updateBulkDebtSelectionSummary();
    }

    window.openBulkDebtExportModal = function (initialType) {
        bulkDebtTypeFilter = (initialType === 'farm' || initialType === 'vua') ? initialType : 'all';
        bulkDebtUncheckedSet.clear();
        const modal = document.getElementById('bulk-debt-export-modal');
        if (!modal) return;
        if (!modal._backdropBound) {
            modal.addEventListener('click', (ev) => {
                if (ev.target === modal) window.closeBulkDebtExportModal();
            });
            modal._backdropBound = true;
        }
        renderBulkDebtModalList();
        modal.style.display = 'flex';
    };

    window.closeBulkDebtExportModal = function () {
        const modal = document.getElementById('bulk-debt-export-modal');
        if (modal) modal.style.display = 'none';
    };

    window.setBulkDebtTypeFilter = function (type) {
        bulkDebtTypeFilter = (type === 'farm' || type === 'vua') ? type : 'all';
        renderBulkDebtModalList();
    };

    window.onBulkDebtFilterChange = function () {
        renderBulkDebtModalList();
    };

    window.toggleBulkDebtBuyer = function (buyerName, isChecked) {
        if (!buyerName) return;
        if (isChecked) bulkDebtUncheckedSet.delete(buyerName);
        else bulkDebtUncheckedSet.add(buyerName);
        renderBulkDebtModalList();
    };

    window.toggleBulkDebtSelectAll = function (isChecked) {
        if (isChecked) {
            lastFilteredBulkEntries.forEach(e => bulkDebtUncheckedSet.delete(e.name));
        } else {
            lastFilteredBulkEntries.forEach(e => bulkDebtUncheckedSet.add(e.name));
        }
        renderBulkDebtModalList();
    };

    window.previewSingleBulkBuyerReceipt = function (buyerName) {
        const { buyers } = computeDebtBuyersSnapshot();
        const targetBuyer = buyers[buyerName];
        if (!targetBuyer) return;

        const prevBuyer = currentSelectedBuyer;
        const fromEl = document.getElementById('invoice-date-from');
        const toEl = document.getElementById('invoice-date-to');
        const prevFrom = fromEl ? fromEl.value : '';
        const prevTo = toEl ? toEl.value : '';

        const bulkFrom = document.getElementById('bulk-debt-date-from')?.value || '';
        const bulkTo = document.getElementById('bulk-debt-date-to')?.value || '';
        if (fromEl) fromEl.value = bulkFrom;
        if (toEl) toEl.value = bulkTo;

        currentSelectedBuyer = targetBuyer;
        const receiptModal = document.getElementById('receipt-modal');
        if (receiptModal) receiptModal.style.zIndex = '10005';
        if (typeof window.showReceipt === 'function') {
            window.showReceipt();
        }

        if (receiptModal) {
            const obs = new MutationObserver(() => {
                if (receiptModal.style.display === 'none') {
                    obs.disconnect();
                    currentSelectedBuyer = prevBuyer;
                    if (fromEl) fromEl.value = prevFrom;
                    if (toEl) toEl.value = prevTo;
                }
            });
            obs.observe(receiptModal, { attributes: true, attributeFilter: ['style'] });
        }
    };

    function getSelectedBulkDebtEntriesOrWarn() {
        computeFilteredBulkEntries();
        const selected = lastFilteredBulkEntries.filter(e => !bulkDebtUncheckedSet.has(e.name));
        if (selected.length === 0) {
            if (typeof showToast === 'function') {
                showToast('Vui lòng chọn ít nhất 1 khách hàng còn nợ để xuất!', 'warning');
            } else {
                alert('Vui lòng chọn ít nhất 1 khách hàng còn nợ để xuất!');
            }
            return null;
        }
        return selected;
    }

    function getBulkDebtFilterTitleMeta() {
        const typeTitleMap = {
            all: 'TẤT CẢ KHÁCH NỢ (FARM & VỰA)',
            farm: 'KHỐI KHÁCH HÀNG FARM',
            vua: 'KHỐI KHÁCH HÀNG VỰA'
        };
        const typeSlugMap = {
            all: 'Farm_Va_Vua',
            farm: 'Farm',
            vua: 'Vua'
        };
        const fromVal = document.getElementById('bulk-debt-date-from')?.value || '';
        const toVal = document.getElementById('bulk-debt-date-to')?.value || '';
        let dateRangeLabel = 'Toàn bộ các toa chưa tất toán';
        if (fromVal && toVal) {
            const f = fromVal.split('-').reverse().join('/');
            const t = toVal.split('-').reverse().join('/');
            dateRangeLabel = f === t ? `Ngày ${f}` : `Từ ${f} đến ${t}`;
        } else if (fromVal) {
            dateRangeLabel = `Từ ngày ${fromVal.split('-').reverse().join('/')} đến nay`;
        } else if (toVal) {
            dateRangeLabel = `Tính đến ngày ${toVal.split('-').reverse().join('/')}`;
        }
        return {
            typeTitle: typeTitleMap[bulkDebtTypeFilter] || typeTitleMap.all,
            typeSlug: typeSlugMap[bulkDebtTypeFilter] || 'TatCa',
            dateRangeLabel,
            fromVal,
            toVal
        };
    }

    function formatTransactionSummaryForBulk(t, isVua) {
        const flowerParts = (t.lines || [])
            .filter(l => l.qty > 0)
            .map(l => {
                if (isVua) return `${l.qty} ${l.flowerType}`;
                const shortPrice = l.price >= 1000
                    ? (l.price / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'k'
                    : l.price;
                return `${l.qty} ${l.flowerType} x ${shortPrice}`;
            });
        const advParts = (t.advanceItems || []).map(a => `💸 ${a.note || 'Khách ứng tiền'} (${formatCurrency(a.amount)})`);
        return [...flowerParts, ...advParts].join(', ');
    }

    // 1. IN / XUẤT PDF TOÀN BỘ HÓA ĐƠN CHUẨN A4 (BẢNG TỔNG HỢP + TỪNG PHIẾU KHÁCH)
    window.exportBulkDebtPrintPDF = function () {
        const selected = getSelectedBulkDebtEntriesOrWarn();
        if (!selected) return;

        const includeDetails = document.getElementById('bulk-debt-include-details')?.checked !== false;
        const pageBreakEach = document.getElementById('bulk-debt-page-break')?.checked !== false;
        const meta = getBulkDebtFilterTitleMeta();

        const now = new Date();
        const exportTimeStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const docCode = `CN-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;

        let sumTx = 0, sumQty = 0, sumOldDebt = 0, sumExpected = 0, sumPaid = 0, sumRemaining = 0;
        selected.forEach(e => {
            sumTx += e.txCount;
            sumQty += e.periodQty;
            sumOldDebt += e.oldDebt;
            sumExpected += e.periodExpected;
            sumPaid += e.periodPaid;
            sumRemaining += e.remainingDebt;
        });

        const summaryRowsHtml = selected.map((e, i) => {
            const rangeStr = e.firstDateStr && e.lastDateStr
                ? (e.firstDateStr === e.lastDateStr ? e.firstDateStr : `${e.firstDateStr} → ${e.lastDateStr}`)
                : '—';
            const totalBilled = e.oldDebt + e.periodExpected;
            const tagClass = e.isVua ? 'tag-vua' : 'tag-farm';
            return `
                <tr>
                    <td class="tc">${i + 1}</td>
                    <td><strong>${escapeHtmlAttr(e.name)}</strong></td>
                    <td class="tc"><span class="type-pill ${tagClass}">${e.typeLabel}</span></td>
                    <td class="tc">${e.txCount}</td>
                    <td class="tc muted">${rangeStr}</td>
                    <td class="tr">${formatCurrency(totalBilled)}</td>
                    <td class="tr paid">${e.periodPaid > 0 ? formatCurrency(e.periodPaid) : '0 ₫'}</td>
                    <td class="tr debt">${formatCurrency(e.remainingDebt)}</td>
                    <td class="collect-col"></td>
                </tr>`;
        }).join('');

        let detailPagesHtml = '';
        if (includeDetails) {
            detailPagesHtml = selected.map((e, idx) => {
                let runningTotal = e.oldDebt;
                let runningPaid = 0;

                let txRowsHtml = '';
                if (e.oldDebt !== 0) {
                    txRowsHtml += `
                        <tr class="old-debt-row">
                            <td class="tc muted">Kỳ trước</td>
                            <td><strong>Nợ cũ chuyển sang</strong></td>
                            <td class="tr"><strong>${formatCurrency(e.oldDebt)}</strong></td>
                        </tr>`;
                }

                e.filteredTx.forEach(t => {
                    runningTotal += (t.totalExpected || 0);
                    runningPaid += (t.paid || 0);

                    const shortDate = formatShortDateYY(t.dateStr);
                    const summaryText = escapeHtmlAttr(formatTransactionSummaryForBulk(t, e.isVua));
                    const paymentItems = t.paymentItems || [];
                    const payHtml = paymentItems.length > 0
                        ? paymentItems.map(p => {
                            const reason = escapeHtmlAttr(p.note || 'Thanh toán');
                            return `<div class="pay-note">✅ Đã thu: <b>${formatCurrency(p.amount)}</b> — ${reason}</div>`;
                        }).join('')
                        : (t.paid > 0 ? `<div class="pay-note">✅ Đã thu: <b>${formatCurrency(t.paid)}</b></div>` : '');

                    const fallbackDesc = paymentItems.length > 0
                        ? '<span class="muted-italic">Thu tiền / Cấn trừ công nợ</span>'
                        : '<span class="muted-italic">Giao dịch thanh toán</span>';

                    txRowsHtml += `
                        <tr>
                            <td class="tc date-cell">${escapeHtmlAttr(shortDate)}</td>
                            <td>
                                <div>${summaryText || fallbackDesc}</div>
                                ${payHtml}
                            </td>
                            <td class="tr"><strong>${formatCurrency(t.totalExpected)}</strong></td>
                        </tr>`;

                    if (t.paid > 0) {
                        const runningDebt = runningTotal - runningPaid;
                        txRowsHtml += `
                            <tr class="subtotal-row">
                                <td colspan="3">
                                    <div class="subtotal-bar">
                                        <span>📌 Cộng dồn đến ${escapeHtmlAttr(shortDate)}: <b>${formatCurrency(runningTotal)}</b></span>
                                        <span class="paid">Đã thu: ${formatCurrency(runningPaid)}</span>
                                        <span class="debt">Còn nợ: ${formatCurrency(runningDebt)}</span>
                                    </div>
                                </td>
                            </tr>`;
                    }
                });

                const rangeStr = e.firstDateStr && e.lastDateStr
                    ? (e.firstDateStr === e.lastDateStr ? e.firstDateStr : `${e.firstDateStr} → ${e.lastDateStr}`)
                    : '—';

                return `
                    <section class="invoice-card ${pageBreakEach ? 'force-page-break' : 'compact-break'}">
                        <div class="inv-top">
                            <div class="brand-block">
                                <div class="brand-mark">🌿</div>
                                <div>
                                    <div class="brand-name">THEHARVEST7</div>
                                    <div class="brand-sub">Nông trại hoa cao cấp &amp; Cung cấp vựa</div>
                                </div>
                            </div>
                            <div class="inv-code-block">
                                <div class="inv-title">PHIẾU ĐỐI CHIẾU &amp; THU HỒI CÔNG NỢ</div>
                                <div class="inv-meta">Phiếu số: <b>#${String(idx + 1).padStart(2, '0')}/${String(selected.length).padStart(2, '0')}</b> · Mã đợt: ${docCode} · Ngày in: ${exportTimeStr}</div>
                            </div>
                        </div>

                        <div class="customer-banner">
                            <div>
                                <div class="cust-label">KHÁCH HÀNG</div>
                                <div class="cust-name">${escapeHtmlAttr(e.name)} <span class="type-pill ${e.isVua ? 'tag-vua' : 'tag-farm'}">${e.isVua ? 'Khách Vựa' : 'Khách Farm'}</span></div>
                            </div>
                            <div style="text-align: right;">
                                <div class="cust-label">KỲ ĐỐI CHIẾU</div>
                                <div class="cust-period">${e.txCount} toa (${rangeStr})</div>
                            </div>
                        </div>

                        <table class="inv-table">
                            <thead>
                                <tr>
                                    <th style="width: 78px; text-align: center;">Ngày</th>
                                    <th>Chi tiết mặt hàng &amp; Lịch sử thanh toán</th>
                                    <th style="width: 130px; text-align: right;">Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${txRowsHtml}
                            </tbody>
                        </table>

                        <div class="inv-summary-grid">
                            <div class="inv-collect-note">
                                <div style="font-weight: 800; color: #334155; margin-bottom: 6px; font-size: 0.78rem; text-transform: uppercase;">Phần xác nhận thu tiền (Dành cho kế toán)</div>
                                <div class="dotted-line">Ngày thu: ....../....../202.... &nbsp;&nbsp; Hình thức: ☐ Tiền mặt &nbsp; ☐ Chuyển khoản</div>
                                <div class="dotted-line">Số tiền thực thu: ....................................................................................</div>
                                <div class="dotted-line">Ghi chú / Chữ ký khách hàng: ..................................................................</div>
                            </div>
                            <div class="inv-totals-box">
                                <div class="tot-row"><span>Sản lượng trong kỳ:</span><strong>${formatNumber(e.periodQty)} bông</strong></div>
                                ${e.oldDebt !== 0 ? `<div class="tot-row"><span>Nợ cũ kỳ trước:</span><strong>${formatCurrency(e.oldDebt)}</strong></div>` : ''}
                                <div class="tot-row"><span>Tổng tiền đơn:</span><strong>${formatCurrency(e.periodExpected)}</strong></div>
                                <div class="tot-row paid"><span>Đã thanh toán:</span><strong>${formatCurrency(e.periodPaid)}</strong></div>
                                <div class="tot-row grand-debt">
                                    <span>CÒN PHẢI THU:</span>
                                    <strong>${formatCurrency(e.remainingDebt)}</strong>
                                </div>
                            </div>
                        </div>
                    </section>`;
            }).join('');
        }

        const fullHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<title>HoSoCongNo_${meta.typeSlug}_${docCode}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>
    * { box-sizing: border-box; }
    body {
        margin: 0;
        padding: 0;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: #0f172a;
        background: #e2e8f0;
        font-size: 12.5px;
        line-height: 1.45;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }
    .toolbar {
        position: sticky;
        top: 0;
        z-index: 100;
        background: #0f172a;
        color: white;
        padding: 12px 24px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        flex-wrap: wrap;
        box-shadow: 0 4px 16px rgba(0,0,0,0.2);
    }
    .toolbar-btn {
        border: none;
        padding: 9px 18px;
        border-radius: 10px;
        font-weight: 800;
        font-size: 13px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 7px;
    }
    .btn-print { background: #4f46e5; color: white; }
    .btn-print:hover { background: #4338ca; }
    .btn-close { background: #334155; color: #e2e8f0; }
    .page-wrap {
        max-width: 210mm;
        margin: 20px auto 40px auto;
        display: flex;
        flex-direction: column;
        gap: 22px;
    }
    .summary-sheet, .invoice-card {
        background: white;
        padding: 14mm 13mm;
        border-radius: 12px;
        box-shadow: 0 6px 24px rgba(15, 23, 42, 0.08);
    }
    .doc-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #0f172a;
        padding-bottom: 10px;
        margin-bottom: 14px;
    }
    .brand-block { display: flex; align-items: center; gap: 10px; }
    .brand-mark {
        width: 38px; height: 38px; border-radius: 10px;
        background: #ecfdf5; border: 1.5px solid #10b981;
        display: flex; align-items: center; justify-content: center; font-size: 18px;
    }
    .brand-name { font-size: 16px; font-weight: 900; letter-spacing: 0.5px; color: #0f172a; }
    .brand-sub { font-size: 11px; color: #64748b; font-weight: 600; }
    .center-title { text-align: center; margin: 10px 0 14px 0; }
    .center-title h1 { margin: 0; font-size: 19px; font-weight: 900; color: #0f172a; letter-spacing: 0.3px; }
    .center-title .sub-badge {
        display: inline-block; margin-top: 5px; padding: 3px 12px; border-radius: 999px;
        background: #eef2ff; color: #3730a3; font-weight: 800; font-size: 11.5px;
    }
    .kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 10px;
        margin-bottom: 14px;
    }
    .kpi-box {
        border: 1px solid #cbd5e1;
        border-radius: 9px;
        padding: 8px 10px;
        background: #f8fafc;
    }
    .kpi-box.highlight {
        background: #fff1f2;
        border-color: #fda4af;
    }
    .kpi-label { font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; }
    .kpi-val { font-size: 14.5px; font-weight: 900; color: #0f172a; margin-top: 2px; }
    .kpi-box.highlight .kpi-val { color: #e11d48; font-size: 15.5px; }
    table { width: 100%; border-collapse: collapse; }
    .sum-table th, .inv-table th {
        background: #f1f5f9;
        color: #1e293b;
        font-weight: 800;
        font-size: 11px;
        text-transform: uppercase;
        padding: 7px 8px;
        border: 1px solid #cbd5e1;
        text-align: left;
    }
    .sum-table td, .inv-table td {
        padding: 6.5px 8px;
        border: 1px solid #cbd5e1;
        vertical-align: top;
        font-size: 12px;
    }
    .sum-table tfoot td {
        background: #f8fafc;
        font-weight: 900;
        font-size: 12.5px;
        border-top: 2px solid #0f172a;
    }
    .tc { text-align: center !important; }
    .tr { text-align: right !important; white-space: nowrap; }
    .muted { color: #64748b; font-size: 11px; }
    .muted-italic { color: #64748b; font-style: italic; }
    .paid { color: #059669; font-weight: 700; }
    .debt { color: #e11d48; font-weight: 800; }
    .collect-col { width: 130px; }
    .type-pill {
        display: inline-block;
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
    }
    .tag-farm { background: #dcfce7; color: #15803d; }
    .tag-vua { background: #e0f2fe; color: #0369a1; }
    .sign-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin-top: 22px;
        text-align: center;
        page-break-inside: avoid;
    }
    .sign-title { font-weight: 800; font-size: 12px; text-transform: uppercase; }
    .sign-sub { font-size: 11px; color: #64748b; font-style: italic; margin-bottom: 58px; }
    .inv-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 2px solid #334155;
        padding-bottom: 9px;
        margin-bottom: 10px;
    }
    .inv-code-block { text-align: right; }
    .inv-title { font-size: 14.5px; font-weight: 900; color: #0f172a; }
    .inv-meta { font-size: 11px; color: #64748b; }
    .customer-banner {
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        padding: 8px 12px;
        margin-bottom: 10px;
    }
    .cust-label { font-size: 10px; font-weight: 800; color: #64748b; letter-spacing: 0.4px; }
    .cust-name { font-size: 15.5px; font-weight: 900; color: #0f172a; display: flex; align-items: center; gap: 8px; margin-top: 1px; }
    .cust-period { font-size: 12.5px; font-weight: 700; color: #334155; margin-top: 2px; }
    .date-cell { color: #475569; font-weight: 600; white-space: nowrap; }
    .pay-note { font-size: 11px; color: #059669; margin-top: 2px; font-weight: 600; }
    .old-debt-row td { background: #fffbeb; }
    .subtotal-row td { background: #eef2ff; padding: 5px 8px; }
    .subtotal-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 11.2px; font-weight: 700; color: #312e81; }
    .inv-summary-grid {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 12px;
        margin-top: 12px;
        page-break-inside: avoid;
    }
    .inv-collect-note {
        border: 1px dashed #94a3b8;
        border-radius: 8px;
        padding: 9px 11px;
        background: #fcfcfd;
        font-size: 11.2px;
        color: #475569;
    }
    .dotted-line { margin-top: 6px; }
    .inv-totals-box {
        border: 1.5px solid #6366f1;
        border-radius: 8px;
        padding: 9px 12px;
        background: #f5f7ff;
        display: flex;
        flex-direction: column;
        gap: 5px;
    }
    .tot-row { display: flex; justify-content: space-between; font-size: 12px; color: #334155; }
    .tot-row.grand-debt {
        border-top: 1.5px solid #6366f1;
        padding-top: 6px;
        margin-top: 2px;
        font-size: 14px;
        font-weight: 900;
        color: #e11d48;
    }
    @page { size: A4 portrait; margin: 10mm; }
    @media print {
        body { background: white; }
        .no-print { display: none !important; }
        .page-wrap { max-width: 100%; margin: 0; gap: 0; display: block; }
        .summary-sheet, .invoice-card {
            box-shadow: none;
            border-radius: 0;
            padding: 2mm 1mm;
        }
        .force-page-break {
            break-before: page;
            page-break-before: always;
        }
        .compact-break {
            margin-top: 10mm;
            padding-top: 6mm;
            border-top: 2px dashed #94a3b8;
            break-inside: avoid;
        }
        tr { page-break-inside: avoid; }
    }
</style>
</head>
<body>
    <div class="toolbar no-print">
        <div>
            <div style="font-weight: 800; font-size: 14.5px;">📄 Hồ Sơ Bàn Giao Công Nợ Kế Toán — ${selected.length} khách hàng · Tổng cần thu: <span style="color:#fda4af;">${formatCurrency(sumRemaining)}</span></div>
            <div style="font-size: 12px; color: #94a3b8;">Mẹo: Bấm nút bên phải rồi chọn máy in hoặc chọn <b>"Save as PDF / Lưu dưới dạng PDF"</b> để tải về 1 file PDF đầy đủ.</div>
        </div>
        <div style="display: flex; gap: 10px;">
            <button class="toolbar-btn btn-print" onclick="window.print()">🖨️ In ngay / Lưu File PDF</button>
            <button class="toolbar-btn btn-close" onclick="window.close()">✕ Đóng</button>
        </div>
    </div>

    <div class="page-wrap">
        <!-- TRANG 1: BẢNG TỔNG HỢP BÀN GIAO KẾ TOÁN -->
        <section class="summary-sheet">
            <div class="doc-header">
                <div class="brand-block">
                    <div class="brand-mark">🌿</div>
                    <div>
                        <div class="brand-name">THEHARVEST7</div>
                        <div class="brand-sub">Nông trại hoa cao cấp &amp; Cung cấp vựa</div>
                    </div>
                </div>
                <div style="text-align: right; font-size: 11.5px; color: #475569;">
                    <div><strong>Mã hồ sơ:</strong> ${docCode}</div>
                    <div><strong>Ngày xuất:</strong> ${exportTimeStr}</div>
                </div>
            </div>

            <div class="center-title">
                <h1>BẢNG TỔNG HỢP CÔNG NỢ PHẢI THU (BÀN GIAO KẾ TOÁN)</h1>
                <div class="sub-badge">${meta.typeTitle} · ${escapeHtmlAttr(meta.dateRangeLabel)}</div>
            </div>

            <div class="kpi-grid">
                <div class="kpi-box">
                    <div class="kpi-label">Số khách còn nợ</div>
                    <div class="kpi-val">${selected.length} khách hàng</div>
                </div>
                <div class="kpi-box">
                    <div class="kpi-label">Tổng số toa nợ</div>
                    <div class="kpi-val">${sumTx} toa (${formatNumber(sumQty)} bông)</div>
                </div>
                <div class="kpi-box">
                    <div class="kpi-label">Tổng đơn / Đã thu</div>
                    <div class="kpi-val">${formatCurrency(sumOldDebt + sumExpected)} <span style="font-size:11px; color:#059669;">(-${formatCurrency(sumPaid)})</span></div>
                </div>
                <div class="kpi-box highlight">
                    <div class="kpi-label">Tổng còn phải thu</div>
                    <div class="kpi-val">${formatCurrency(sumRemaining)}</div>
                </div>
            </div>

            <table class="sum-table">
                <thead>
                    <tr>
                        <th class="tc" style="width: 36px;">STT</th>
                        <th>Khách hàng</th>
                        <th class="tc" style="width: 58px;">Nhóm</th>
                        <th class="tc" style="width: 52px;">Số toa</th>
                        <th class="tc" style="width: 118px;">Kỳ nợ</th>
                        <th class="tr" style="width: 105px;">Tổng tiền</th>
                        <th class="tr" style="width: 95px;">Đã thu</th>
                        <th class="tr" style="width: 112px;">Còn phải thu</th>
                        <th class="collect-col">Thực thu / Ghi chú</th>
                    </tr>
                </thead>
                <tbody>
                    ${summaryRowsHtml}
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="3" class="tc">TỔNG CỘNG (${selected.length} KHÁCH)</td>
                        <td class="tc">${sumTx}</td>
                        <td></td>
                        <td class="tr">${formatCurrency(sumOldDebt + sumExpected)}</td>
                        <td class="tr paid">${formatCurrency(sumPaid)}</td>
                        <td class="tr debt">${formatCurrency(sumRemaining)}</td>
                        <td></td>
                    </tr>
                </tfoot>
            </table>

            <div class="sign-grid">
                <div>
                    <div class="sign-title">Người lập &amp; Bàn giao</div>
                    <div class="sign-sub">(Ký, ghi rõ họ tên)</div>
                </div>
                <div>
                    <div class="sign-title">Kế toán nhận thu hồi nợ</div>
                    <div class="sign-sub">(Ký, ghi rõ họ tên)</div>
                </div>
            </div>
        </section>

        ${detailPagesHtml}
    </div>
</body>
</html>`;

        const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
        const blobUrl = URL.createObjectURL(blob);
        const printWin = window.open(blobUrl, '_blank');
        if (!printWin) {
            alert('Trình duyệt đang chặn cửa sổ bật lên (Popup). Vui lòng cho phép mở Popup cho trang này để xem và in bộ hóa đơn A4.');
            URL.revokeObjectURL(blobUrl);
        }
    };

    // 2. XUẤT FILE EXCEL KẾ TOÁN (.XLSX 2 SHEET: TỔNG HỢP + CHI TIẾT, FALLBACK .CSV UTF-8)
    let sheetJsLoadPromise = null;
    function ensureSheetJsLoaded() {
        if (window.XLSX) return Promise.resolve(window.XLSX);
        if (sheetJsLoadPromise) return sheetJsLoadPromise;
        sheetJsLoadPromise = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
            s.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error('XLSX missing'));
            s.onerror = () => {
                sheetJsLoadPromise = null;
                reject(new Error('Failed to load SheetJS'));
            };
            document.head.appendChild(s);
        });
        return sheetJsLoadPromise;
    }

    window.exportBulkDebtExcel = async function () {
        const selected = getSelectedBulkDebtEntriesOrWarn();
        if (!selected) return;

        const meta = getBulkDebtFilterTitleMeta();
        const now = new Date();
        const dateSlug = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;

        const summaryAoA = [
            ['BẢNG TỔNG HỢP CÔNG NỢ PHẢI THU (BÀN GIAO KẾ TOÁN) - THEHARVEST7'],
            [`Đối tượng: ${meta.typeTitle}`, '', '', `Kỳ lọc: ${meta.dateRangeLabel}`, '', '', `Ngày xuất: ${dateSlug}`],
            [],
            ['STT', 'Khách Hàng', 'Phân Loại', 'Số Toa Nợ', 'Từ Ngày', 'Đến Ngày', 'Sản Lượng (Bông)', 'Nợ Cũ (VNĐ)', 'Tổng Tiền Đơn (VNĐ)', 'Đã Thanh Toán (VNĐ)', 'Còn Phải Thu (VNĐ)', 'Thực Thu (Kế Toán Điền)', 'Ghi Chú Kế Toán']
        ];

        let sumTx = 0, sumQty = 0, sumOld = 0, sumExp = 0, sumPaid = 0, sumRem = 0;
        selected.forEach((e, idx) => {
            sumTx += e.txCount;
            sumQty += e.periodQty;
            sumOld += e.oldDebt;
            sumExp += e.periodExpected;
            sumPaid += e.periodPaid;
            sumRem += e.remainingDebt;
            summaryAoA.push([
                idx + 1,
                e.name,
                e.typeLabel,
                e.txCount,
                e.firstDateStr || '',
                e.lastDateStr || '',
                e.periodQty,
                e.oldDebt,
                e.periodExpected,
                e.periodPaid,
                e.remainingDebt,
                '',
                ''
            ]);
        });

        summaryAoA.push([
            '',
            `TỔNG CỘNG (${selected.length} KHÁCH)`,
            '',
            sumTx,
            '',
            '',
            sumQty,
            sumOld,
            sumExp,
            sumPaid,
            sumRem,
            '',
            ''
        ]);

        const detailAoA = [
            ['CHI TIẾT TỪNG HÓA ĐƠN CÔNG NỢ - THEHARVEST7'],
            [`Đối tượng: ${meta.typeTitle} · Ngày xuất: ${dateSlug}`],
            [],
            ['STT Khách', 'Khách Hàng', 'Phân Loại', 'Ngày Giao Dịch', 'Chi Tiết Mặt Hàng', 'Sản Lượng (Bông)', 'Thành Tiền Ngày (VNĐ)', 'Đã Thu Trong Ngày (VNĐ)', 'Ghi Chú / Lý Do Thu', 'Còn Nợ Ngày (VNĐ)']
        ];

        selected.forEach((e, idx) => {
            if (e.oldDebt !== 0) {
                detailAoA.push([idx + 1, e.name, e.typeLabel, 'Kỳ trước', 'Nợ cũ chuyển sang', 0, e.oldDebt, 0, '', e.oldDebt]);
            }
            e.filteredTx.forEach(t => {
                const desc = formatTransactionSummaryForBulk(t, e.isVua) || 'Thu tiền / Cấn trừ công nợ';
                const payNotes = (t.paymentItems || []).map(p => p.note).filter(Boolean).join('; ');
                const dayNet = (t.totalExpected || 0) - (t.paid || 0);
                detailAoA.push([
                    idx + 1,
                    e.name,
                    e.typeLabel,
                    t.dateStr,
                    desc,
                    t.totalQty || 0,
                    t.totalExpected || 0,
                    t.paid || 0,
                    payNotes,
                    dayNet
                ]);
            });
        });

        try {
            const XLSX = await ensureSheetJsLoaded();
            const wb = XLSX.utils.book_new();

            const wsSummary = XLSX.utils.aoa_to_sheet(summaryAoA);
            wsSummary['!cols'] = [
                { wch: 6 }, { wch: 24 }, { wch: 11 }, { wch: 11 }, { wch: 12 }, { wch: 12 },
                { wch: 16 }, { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 20 }, { wch: 24 }
            ];
            XLSX.utils.book_append_sheet(wb, wsSummary, 'Tong_Hop_Cong_No');

            const wsDetail = XLSX.utils.aoa_to_sheet(detailAoA);
            wsDetail['!cols'] = [
                { wch: 10 }, { wch: 24 }, { wch: 11 }, { wch: 14 }, { wch: 42 },
                { wch: 16 }, { wch: 18 }, { wch: 18 }, { wch: 26 }, { wch: 18 }
            ];
            XLSX.utils.book_append_sheet(wb, wsDetail, 'Chi_Tiet_Tung_Toa');

            XLSX.writeFile(wb, `CongNo_KeToan_${meta.typeSlug}_${dateSlug}.xlsx`);
            if (typeof showToast === 'function') {
                showToast(`Đã tải file Excel công nợ (${selected.length} khách)!`, 'success');
            }
        } catch (err) {
            console.warn('SheetJS offline fallback to CSV:', err);
            const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const allRows = [...summaryAoA, [], ['========================================'], [], ...detailAoA];
            const csvContent = '\uFEFF' + allRows.map(r => r.map(csvEscape).join(',')).join('\r\n');
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `CongNo_KeToan_${meta.typeSlug}_${dateSlug}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };

    // 3. COPY TEXT TỔNG HỢP HOẶC CHI TIẾT TẤT CẢ TOA GỬI ZALO CHO KẾ TOÁN
    window.exportBulkDebtZalo = function (mode) {
        const selected = getSelectedBulkDebtEntriesOrWarn();
        if (!selected) return;

        const meta = getBulkDebtFilterTitleMeta();
        const todayVN = getTodayStr();
        const totalTx = selected.reduce((s, e) => s + e.txCount, 0);
        const totalRemaining = selected.reduce((s, e) => s + e.remainingDebt, 0);

        const out = [];
        if (mode === 'summary') {
            out.push('📋 BẢNG TỔNG HỢP CÔNG NỢ BÀN GIAO KẾ TOÁN');
            out.push(`🏷️ Đối tượng: ${meta.typeTitle}`);
            out.push(`🗓️ Ngày lập: ${todayVN} (${meta.dateRangeLabel})`);
            out.push('──────────────────────────');
            selected.forEach((e, idx) => {
                const rangeStr = e.firstDateStr && e.lastDateStr
                    ? (e.firstDateStr === e.lastDateStr ? e.firstDateStr : `${e.firstDateStr}→${e.lastDateStr}`)
                    : '';
                out.push(`${idx + 1}. ${e.name} [${e.typeLabel}]: ${formatCurrency(e.remainingDebt)} (${e.txCount} toa${rangeStr ? ' · ' + rangeStr : ''})`);
            });
            out.push('──────────────────────────');
            out.push(`👥 Tổng số khách: ${selected.length} khách (${totalTx} toa)`);
            out.push(`💰 TỔNG CẦN THU: ${formatCurrency(totalRemaining)}`);
        } else {
            out.push('📑 CHI TIẾT TOÀN BỘ HÓA ĐƠN CÔNG NỢ (GỬI KẾ TOÁN)');
            out.push(`🏷️ Đối tượng: ${meta.typeTitle} · ${selected.length} khách · Tổng nợ: ${formatCurrency(totalRemaining)}`);
            out.push(`🗓️ Ngày xuất: ${todayVN}`);
            out.push('══════════════════════════\n');

            selected.forEach((e, idx) => {
                const divider = '--------------------------';
                out.push(`[${idx + 1}/${selected.length}] 👤 ${e.name} (${e.typeLabel})`);
                out.push(divider);
                if (e.oldDebt !== 0) {
                    out.push(`📌 Nợ cũ kỳ trước: ${formatCurrency(e.oldDebt)}`);
                }
                e.filteredTx.forEach(t => {
                    const shortDate = formatShortDateYY(t.dateStr);
                    const paymentItems = t.paymentItems || [];
                    const formatPaidLines = () => {
                        if (paymentItems.length > 0) {
                            return paymentItems.map(p => {
                                const reason = (p.note || '').trim();
                                return reason
                                    ? `✅ Đã thu: ${formatCurrency(p.amount)} (${reason})`
                                    : `✅ Đã thu: ${formatCurrency(p.amount)}`;
                            });
                        }
                        if (t.paid > 0) return [`✅ Đã thu: ${formatCurrency(t.paid)}`];
                        return [];
                    };

                    out.push(`🗓️ Ngày ${shortDate}:`);
                    const lines = (t.lines || []).filter(l => l.qty > 0);
                    if (lines.length > 0) {
                        lines.forEach(l => {
                            if (e.isVua) {
                                out.push(`  - ${l.qty} ${l.flowerType}`);
                            } else {
                                const priceVal = l.price || 0;
                                const shortPrice = priceVal >= 1000
                                    ? (priceVal / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'k'
                                    : priceVal + ' ₫';
                                const lineTotal = l.dtBong || (l.qty * priceVal);
                                out.push(`  - ${l.qty} ${l.flowerType} x ${shortPrice} = ${formatCurrency(lineTotal)}`);
                            }
                        });
                        out.push(`Tổng ngày ${shortDate}: ${formatCurrency(t.totalExpected)}`);
                    }
                    formatPaidLines().forEach(pl => out.push(pl));
                    out.push('');
                });
                out.push(divider);
                out.push(`Tổng tiền đơn: ${formatCurrency(e.periodExpected)}`);
                if (e.periodPaid > 0) out.push(`Đã thanh toán: ${formatCurrency(e.periodPaid)}`);
                out.push(`🔴 CÒN NỢ (${e.name}): ${formatCurrency(e.remainingDebt)}`);
                out.push('══════════════════════════\n');
            });

            out.push(`💰 TỔNG CỘNG CẦN THU (${selected.length} KHÁCH): ${formatCurrency(totalRemaining)}`);
        }

        const textModal = document.getElementById('export-text-modal');
        if (!textModal) return;
        const titleEl = document.getElementById('export-text-title');
        const descEl = document.getElementById('export-text-desc');
        const contentEl = document.getElementById('export-text-content');

        if (titleEl) {
            titleEl.innerText = mode === 'summary'
                ? 'Bảng Tổng Hợp Công Nợ (Gửi Zalo Kế Toán)'
                : 'Chi Tiết Toàn Bộ Hóa Đơn Nợ (Gửi Zalo)';
        }
        if (descEl) {
            descEl.innerHTML = mode === 'summary'
                ? `Danh sách tổng hợp <b>${selected.length} khách nợ</b> (${meta.typeTitle}) với tổng số tiền cần thu <b>${formatCurrency(totalRemaining)}</b>. Bấm <b>Sao chép</b> để gửi nhanh qua Zalo cho kế toán:`
                : `Chi tiết từng toa của toàn bộ <b>${selected.length} khách nợ</b> (${totalTx} toa). Kế toán có thể dùng bản này để đối chiếu hoặc tách gửi Zalo cho từng khách:`;
        }
        if (contentEl) {
            contentEl.value = out.join('\n');
        }
        textModal.style.display = 'flex';
    };

    // ═══════════════════════════════════════════
    //  AUDIT LỊCH SỬ ĐÃ THU (CÁC KHOẢN PHẢI THU)
    // ═══════════════════════════════════════════
    let currentDebtSubTab = 'list'; // 'list' | 'audit'
    let debtAuditLimit = 50;

    function normalizeSearchText(str) {
        return String(str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .trim();
    }

    function switchDebtSubTab(tab) {
        currentDebtSubTab = (tab === 'audit') ? 'audit' : 'list';
        const btnList = document.getElementById('btn-debt-tab-list');
        const btnAudit = document.getElementById('btn-debt-tab-audit');
        const masterView = document.getElementById('debt-master-view');
        const detailView = document.getElementById('debt-detail-view');
        const auditView = document.getElementById('debt-audit-view');

        if (btnList && btnAudit) {
            if (currentDebtSubTab === 'list') {
                btnList.style.background = '#4f46e5';
                btnList.style.color = 'white';
                btnList.style.borderColor = '#4f46e5';
                btnList.style.fontWeight = '800';
                btnList.style.boxShadow = '0 4px 12px rgba(79,70,229,0.22)';
                btnAudit.style.background = 'white';
                btnAudit.style.color = '#475569';
                btnAudit.style.borderColor = '#cbd5e1';
                btnAudit.style.fontWeight = '700';
                btnAudit.style.boxShadow = 'none';
            } else {
                btnAudit.style.background = '#4f46e5';
                btnAudit.style.color = 'white';
                btnAudit.style.borderColor = '#4f46e5';
                btnAudit.style.fontWeight = '800';
                btnAudit.style.boxShadow = '0 4px 12px rgba(79,70,229,0.22)';
                btnList.style.background = 'white';
                btnList.style.color = '#475569';
                btnList.style.borderColor = '#cbd5e1';
                btnList.style.fontWeight = '700';
                btnList.style.boxShadow = 'none';
            }
        }

        if (currentDebtSubTab === 'audit') {
            if (masterView) masterView.style.display = 'none';
            if (detailView) detailView.style.display = 'none';
            if (auditView) auditView.style.display = 'block';
            debtAuditLimit = 50;
            renderDebtAudit();
        } else {
            if (auditView) auditView.style.display = 'none';
            renderDebtTable();
        }
    }
    window.switchDebtSubTab = switchDebtSubTab;

    let lastFilteredAuditRecords = [];

    function resetDebtAuditFilters() {
        const nameEl = document.getElementById('audit-search-name');
        const fromEl = document.getElementById('audit-date-from');
        const toEl = document.getElementById('audit-date-to');
        const amtEl = document.getElementById('audit-search-amount');
        const typeEl = document.getElementById('audit-filter-type');
        if (nameEl) nameEl.value = '';
        if (fromEl) fromEl.value = '';
        if (toEl) toEl.value = '';
        if (amtEl) amtEl.value = '';
        if (typeEl) typeEl.value = 'all';
        debtAuditLimit = 50;
        renderDebtAudit();
    }
    window.resetDebtAuditFilters = resetDebtAuditFilters;

    function formatAuditVND(amount) {
        return new Intl.NumberFormat('vi-VN').format(Math.round(amount || 0)) + ' VNĐ';
    }

    function toLocalISODate(d) {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    function isoToVNDateStr(iso) {
        if (!iso) return '';
        const [y, m, d] = iso.split('-');
        return (y && m && d) ? `${d}/${m}/${y}` : iso;
    }

    function onAuditAmountInput(input) {
        const digits = String(input.value || '').replace(/[^\d]/g, '');
        if (!digits) {
            input.value = '';
        } else {
            input.value = new Intl.NumberFormat('vi-VN').format(parseInt(digits, 10));
        }
        renderDebtAudit();
    }
    window.onAuditAmountInput = onAuditAmountInput;

    function setAuditQuickFilter(mode) {
        const now = new Date();
        const todayIso = toLocalISODate(now);
        const fromEl = document.getElementById('audit-date-from');
        const toEl = document.getElementById('audit-date-to');

        if (mode === 'today') {
            if (fromEl) fromEl.value = todayIso;
            if (toEl) toEl.value = todayIso;
        } else if (mode === '2days') {
            const d = new Date(now);
            d.setDate(d.getDate() - 1);
            if (fromEl) fromEl.value = toLocalISODate(d);
            if (toEl) toEl.value = todayIso;
        } else if (mode === '3days') {
            const d = new Date(now);
            d.setDate(d.getDate() - 2);
            if (fromEl) fromEl.value = toLocalISODate(d);
            if (toEl) toEl.value = todayIso;
        } else if (mode === 'week') {
            const d = new Date(now);
            const day = d.getDay(); // 0=Sun, 1=Mon
            const diffToMon = (day === 0 ? 6 : day - 1);
            d.setDate(d.getDate() - diffToMon);
            if (fromEl) fromEl.value = toLocalISODate(d);
            if (toEl) toEl.value = todayIso;
        } else if (mode === '7days') {
            const d = new Date(now);
            d.setDate(d.getDate() - 6);
            if (fromEl) fromEl.value = toLocalISODate(d);
            if (toEl) toEl.value = todayIso;
        } else if (mode === 'month') {
            const d = new Date(now.getFullYear(), now.getMonth(), 1);
            if (fromEl) fromEl.value = toLocalISODate(d);
            if (toEl) toEl.value = todayIso;
        } else if (mode === 'settlement') {
            const typeEl = document.getElementById('audit-filter-type');
            if (typeEl) typeEl.value = 'settlement';
        }
        debtAuditLimit = 50;
        renderDebtAudit();
    }
    window.setAuditQuickFilter = setAuditQuickFilter;

    function generateAuditZaloText() {
        const records = lastFilteredAuditRecords || [];
        const nameRaw = (document.getElementById('audit-search-name')?.value || '').trim();
        const dateFrom = document.getElementById('audit-date-from')?.value || '';
        const dateTo = document.getElementById('audit-date-to')?.value || '';
        const amtRaw = (document.getElementById('audit-search-amount')?.value || '').trim();
        const typeFilter = document.getElementById('audit-filter-type')?.value || 'all';

        let periodLabel = 'Tất cả thời gian';
        if (dateFrom && dateTo) {
            periodLabel = dateFrom === dateTo ? `Ngày ${isoToVNDateStr(dateFrom)}` : `Từ ${isoToVNDateStr(dateFrom)} → ${isoToVNDateStr(dateTo)}`;
        } else if (dateFrom) {
            periodLabel = `Từ ${isoToVNDateStr(dateFrom)} trở đi`;
        } else if (dateTo) {
            periodLabel = `Đến ${isoToVNDateStr(dateTo)}`;
        }

        const typeLabels = {
            all: 'Tất cả khoản đã thu',
            settlement: 'Chỉ Thu nợ / Chốt toa',
            farm: 'Khách Farm',
            vua: 'Khách Vựa'
        };

        const lines = [];
        lines.push('📋 BÁO CÁO AUDIT ĐÃ THU');
        lines.push(`🗓️ Thời gian: ${periodLabel}`);
        if (nameRaw) lines.push(`👤 Lọc tên/ghi chú: ${nameRaw}`);
        if (amtRaw) lines.push(`💰 Lọc số tiền: ${amtRaw} VNĐ`);
        if (typeFilter !== 'all') lines.push(`🏷️ Phân loại: ${typeLabels[typeFilter] || typeFilter}`);
        lines.push('────────────────────────');

        if (records.length === 0) {
            lines.push('(Không có giao dịch nào khớp bộ lọc)');
        } else {
            // Nhóm theo ngày để đồng nghiệp dễ đối chiếu trên Zalo
            const byDate = {};
            const dateOrder = [];
            records.forEach(item => {
                if (!byDate[item.dateStr]) {
                    byDate[item.dateStr] = [];
                    dateOrder.push(item.dateStr);
                }
                byDate[item.dateStr].push(item);
            });

            dateOrder.forEach(dStr => {
                const dayItems = byDate[dStr];
                const dayTotal = dayItems.reduce((s, x) => s + x.amount, 0);
                lines.push(`📌 ${dStr} (${dayItems.length} GD · ${formatAuditVND(dayTotal)})`);
                dayItems.forEach((item, idx) => {
                    const srcTag = item.isVua ? 'Vựa' : 'Farm';
                    const catTag = item.category === 'settlement' ? 'Thu nợ' : 'Thu trực tiếp';
                    const detail = [item.note, item.flowerDesc].filter(Boolean).join(' · ');
                    lines.push(`  ${idx + 1}. ${item.buyer} [${srcTag} · ${catTag}]: +${formatAuditVND(item.amount)}`);
                    if (detail) {
                        lines.push(`     ↳ ${detail}`);
                    }
                });
            });
        }

        const totalSum = records.reduce((s, r) => s + r.amount, 0);
        const settlementSum = records.filter(r => r.category === 'settlement').reduce((s, r) => s + r.amount, 0);
        lines.push('────────────────────────');
        lines.push(`✅ Tổng số lần thu: ${records.length} giao dịch`);
        lines.push(`💰 Tổng tiền đã thu: ${formatAuditVND(totalSum)}`);
        if (settlementSum > 0 && settlementSum !== totalSum) {
            lines.push(`🧾 Thu nợ / Chốt toa: ${formatAuditVND(settlementSum)}`);
        }
        return lines.join('\n');
    }

    function openExportAuditModal() {
        renderDebtAudit();
        const modal = document.getElementById('export-text-modal');
        if (!modal) return;

        const titleEl = document.getElementById('export-text-title');
        const descEl = document.getElementById('export-text-desc');
        const contentTextarea = document.getElementById('export-text-content');

        if (titleEl) titleEl.innerText = 'Xuất Lịch Sử Audit Gửi Zalo';
        if (descEl) {
            descEl.innerHTML = `Dưới đây là báo cáo <b>${lastFilteredAuditRecords.length} giao dịch đã thu</b> theo bộ lọc hiện tại. Bấm <b>Sao chép</b> rồi dán vào nhóm Zalo để đồng nghiệp cùng kiểm tra (audit):`;
        }
        if (contentTextarea) {
            contentTextarea.value = generateAuditZaloText();
        }
        modal.style.display = 'flex';
    }
    window.openExportAuditModal = openExportAuditModal;

    function showMoreDebtAudit() {
        debtAuditLimit += 50;
        renderDebtAudit();
    }
    window.showMoreDebtAudit = showMoreDebtAudit;

    function renderDebtAudit() {
        const listEl = document.getElementById('debt-audit-list');
        if (!listEl) return;

        const nameQuery = normalizeSearchText(document.getElementById('audit-search-name')?.value);
        const dateFrom = document.getElementById('audit-date-from')?.value || '';
        const dateTo = document.getElementById('audit-date-to')?.value || '';
        const amountDigits = String(document.getElementById('audit-search-amount')?.value || '').replace(/[^\d]/g, '');
        const typeFilter = document.getElementById('audit-filter-type')?.value || 'all';

        const records = [];
        (farmData || []).forEach(row => {
            if (!row.parsedDate || isNaN(row.parsedDate.getTime())) return;

            const daThu = parseFloat(String(row["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0;
            const dtBong = parseFloat(String(row["Doanh Thu Bông"] || "0").replace(/[^\d]/g, '')) || 0;
            const pt = parseFloat(String(row["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0;
            const q = parseFloat(row["Số lượng"]) || 0;
            const statusStr = String(row["Status"] || "").trim().toLowerCase();
            const note = String(row["Ghi Chú"] || "").trim();
            const noteThu = String(row["Ghi Chú thu"] || row["Ghi Chú Thu"] || "").trim();
            const noteLower = note.toLowerCase();
            const combinedNoteLower = `${note} ${noteThu}`.toLowerCase();
            const loaiDT = String(row["Loại DT"] || "").trim();
            const isVua = loaiDT.toLowerCase().includes("vựa") || loaiDT.toLowerCase().includes("vua");
            const buyer = String(row["Người Mua"] || "Khách Lẻ").trim();
            const flower = String(row["Phân Loại Bông"] || "").trim();

            const isSettlementNote = noteLower.includes("thanh toán") || noteLower.includes("gạch nợ") || noteLower.includes("thu nợ") || noteLower.includes("thu tiền") || noteLower.includes("chốt thanh toán") || noteLower.includes("trừ nợ") || noteLower.includes("cấn trừ") || noteLower.includes("mua ");
            const isSettlementRow = daThu > 0 && (isSettlementNote || (q <= 0 && dtBong <= 0 && pt <= 0));

            let collectedAmount = 0;
            let category = 'direct';

            if (isSettlementRow) {
                collectedAmount = daThu;
                category = 'settlement';
            } else if (daThu > 0) {
                collectedAmount = daThu;
                category = 'direct';
            } else if (daThu === 0 && statusStr === "xong" && !isVua && dtBong > 0 && !combinedNoteLower.includes("[chốt thanh toán") && !combinedNoteLower.includes("[đã chốt thanh toán") && !combinedNoteLower.includes("[gạch toa")) {
                collectedAmount = dtBong;
                category = 'direct';
            }

            if (collectedAmount <= 0) return;

            const dateStr = formatDateVietnamese(row.parsedDate);
            const dateIso = toLocalISODate(row.parsedDate);
            const flowerDesc = (flower && flower !== '—' && q > 0) ? `${flower} (${new Intl.NumberFormat('vi-VN').format(q)} bông)` : '';

            records.push({
                dateStr,
                dateIso,
                dateMs: row.parsedDate.getTime(),
                rowNum: parseInt(row._sheetRowNumber) || 0,
                sheetRowKey: row._sheetRowNumber,
                buyer,
                isVua,
                category,
                amount: collectedAmount,
                note,
                flowerDesc,
                hasOrderData: (q > 0 || dtBong > 0 || pt > 0)
            });
        });

        // Mới nhất lên đầu
        records.sort((a, b) => {
            if (b.dateMs !== a.dateMs) return b.dateMs - a.dateMs;
            return b.rowNum - a.rowNum;
        });

        // Áp dụng bộ lọc
        const filtered = records.filter(item => {
            if (typeFilter === 'settlement' && item.category !== 'settlement') return false;
            if (typeFilter === 'farm' && item.isVua) return false;
            if (typeFilter === 'vua' && !item.isVua) return false;

            if (dateFrom && item.dateIso < dateFrom) return false;
            if (dateTo && item.dateIso > dateTo) return false;

            if (amountDigits && !String(item.amount).includes(amountDigits)) return false;

            if (nameQuery) {
                const hay = normalizeSearchText(`${item.buyer} ${item.note} ${item.flowerDesc} ${item.dateStr}`);
                if (!hay.includes(nameQuery)) return false;
            }
            return true;
        });
        lastFilteredAuditRecords = filtered;

        // Cập nhật thống kê
        const totalSum = filtered.reduce((s, r) => s + r.amount, 0);
        const settlementSum = filtered.filter(r => r.category === 'settlement').reduce((s, r) => s + r.amount, 0);
        const countEl = document.getElementById('audit-stat-count');
        const totalEl = document.getElementById('audit-stat-total');
        const settEl = document.getElementById('audit-stat-settlement');
        if (countEl) countEl.textContent = `${filtered.length} giao dịch`;
        if (totalEl) totalEl.textContent = formatAuditVND(totalSum);
        if (settEl) settEl.textContent = formatAuditVND(settlementSum);

        // Render danh sách
        if (filtered.length === 0) {
            listEl.innerHTML = `<div style="text-align:center; padding:38px 16px; color:#64748b; font-weight:600;">
                <i class="fa-solid fa-folder-open" style="font-size:2.2rem; color:#cbd5e1; display:block; margin-bottom:10px;"></i>
                Không tìm thấy giao dịch đã thu nào khớp với bộ lọc.
            </div>`;
            const moreWrap = document.getElementById('audit-show-more-wrap');
            if (moreWrap) moreWrap.style.display = 'none';
            return;
        }

        const visible = filtered.slice(0, debtAuditLimit);
        listEl.innerHTML = visible.map(item => {
            const isSett = item.category === 'settlement';
            const leftAccent = isSett ? '#7c3aed' : '#10b981';
            const iconBg = item.isVua ? '#e0f2fe' : '#dcfce7';
            const iconColor = item.isVua ? '#0284c7' : '#16a34a';
            const iconClass = item.isVua ? 'fa-truck' : 'fa-seedling';

            const typeBadge = item.isVua
                ? `<span style="background:#e0f2fe; color:#0369a1; padding:2px 8px; border-radius:7px; font-size:0.72rem; font-weight:800;">🚚 Vựa</span>`
                : `<span style="background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:7px; font-size:0.72rem; font-weight:800;">🌱 Farm</span>`;

            const catBadge = isSett
                ? `<span style="background:#f3e8ff; color:#6d28d9; border:1px solid #e9d5ff; padding:2px 8px; border-radius:7px; font-size:0.72rem; font-weight:800;">🧾 Thu nợ / Chốt toa</span>`
                : `<span style="background:#f1f5f9; color:#475569; padding:2px 8px; border-radius:7px; font-size:0.72rem; font-weight:700;">✅ Thu trực tiếp</span>`;

            const detailLine = [item.note, item.flowerDesc].filter(Boolean).join(' · ') || 'Đã thu tiền đơn hàng';
            const canUndo = item.rowNum >= 2;
            const isPendingSyncRow = !canUndo && String(item.sheetRowKey || '').startsWith('BG_');
            const undoBtnHtml = canUndo ? `
                <button type="button" onclick="undoDebtAuditItem(${item.rowNum})"
                    title="Hoàn tác (Undo) khoản đã thu này về lại trạng thái chưa thu"
                    style="background:#fff1f2; border:1px solid #fecdd3; color:#e11d48; padding:6px 11px; border-radius:10px; font-size:0.78rem; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px; transition:all 0.15s; white-space:nowrap;"
                    onmouseover="this.style.background='#ffe4e6'; this.style.borderColor='#fda4af';"
                    onmouseout="this.style.background='#fff1f2'; this.style.borderColor='#fecdd3';">
                    <i class="fa-solid fa-rotate-left"></i> Undo
                </button>
            ` : (isPendingSyncRow ? `
                <span style="background:#fef3c7; border:1px solid #fde68a; color:#b45309; padding:5px 10px; border-radius:10px; font-size:0.75rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; white-space:nowrap;">
                    <i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...
                </span>
            ` : '');

            return `
                <div style="display:flex; align-items:center; justify-content:space-between; gap:14px; padding:14px 16px; border:1px solid #e2e8f0; border-left:4px solid ${leftAccent}; border-radius:14px; background:#ffffff; flex-wrap:wrap; box-shadow:0 2px 8px rgba(15,23,42,0.03); transition:transform 0.15s, box-shadow 0.15s;"
                     onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 16px rgba(15,23,42,0.07)';"
                     onmouseout="this.style.transform='none'; this.style.boxShadow='0 2px 8px rgba(15,23,42,0.03)';">
                    <div style="display:flex; align-items:center; gap:12px; min-width:240px; flex:1;">
                        <div style="width:40px; height:40px; border-radius:12px; background:${iconBg}; color:${iconColor}; display:flex; align-items:center; justify-content:center; font-size:1rem; flex-shrink:0;">
                            <i class="fa-solid ${iconClass}"></i>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:5px; min-width:0; flex:1;">
                            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                                <span style="font-size:0.75rem; font-weight:800; color:#4338ca; background:#eef2ff; padding:2px 8px; border-radius:7px;">📅 ${item.dateStr}</span>
                                <span style="font-weight:800; color:#0f172a; font-size:0.96rem;">${item.buyer}</span>
                                ${typeBadge}
                                ${catBadge}
                            </div>
                            <div style="font-size:0.8rem; color:#64748b; font-weight:600; word-break:break-word;">
                                ${detailLine}
                            </div>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <div style="background:#ecfdf5; border:1px solid #a7f3d0; padding:6px 12px; border-radius:10px; font-size:1rem; font-weight:900; color:#059669; white-space:nowrap;">
                            +${formatAuditVND(item.amount)}
                        </div>
                        ${undoBtnHtml}
                    </div>
                </div>
            `;
        }).join('');

        const moreWrap = document.getElementById('audit-show-more-wrap');
        if (moreWrap) {
            moreWrap.style.display = filtered.length > debtAuditLimit ? 'block' : 'none';
        }
    }
    window.renderDebtAudit = renderDebtAudit;

    function stripSettlementTags(noteText, settleDateStr) {
        let s = String(noteText || '');
        if (settleDateStr) {
            const escDate = settleDateStr.replace(/\//g, '\\/');
            const reDated = new RegExp(`\\s*\\|?\\s*\\[(?:Chốt thanh toán|Đã chốt thanh toán|Gạch toa lũy kế)\\s+ngày\\s+${escDate}\\]`, 'gi');
            s = s.replace(reDated, '');
        } else {
            s = s.replace(/\s*\|?\s*\[(?:Chốt thanh toán|Đã chốt thanh toán|Gạch toa lũy kế)\s+ngày\s+[^\]]+\]/gi, '');
        }
        return s.replace(/^\s*\|\s*|\s*\|\s*$/g, '').trim();
    }

    function enqueueDebtBgAction(action, payload) {
        const clientId = 'BG_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
        const queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
        queue.push({ action, payload, clientId });
        localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));
        if (typeof updateConnectionStatus === 'function') updateConnectionStatus();
        if (typeof processSyncQueue === 'function') {
            setTimeout(() => processSyncQueue(), 0);
        }
        return clientId;
    }

    function appendTagToThuNote(oldNote, tag) {
        const clean = String(oldNote || '').trim();
        if (!clean) return tag;
        if (clean.includes(tag)) return clean;
        return clean + ' | ' + tag;
    }

    function refreshAllDebtViewsInstant() {
        if (typeof renderDebtTable === 'function') renderDebtTable();
        if (currentDebtSubTab === 'audit' && typeof renderDebtAudit === 'function') renderDebtAudit();
        if (typeof updateCashInHand === 'function') updateCashInHand();
        if (typeof applyFiltersAndRender === 'function') applyFiltersAndRender();
    }

    async function undoDebtAuditItem(rowNumber) {
        if (!isAuthorizedForDebt()) {
            alert("Bạn không có quyền thực hiện hoàn tác (Undo) khoản thu!");
            return;
        }
        if (!isConfigured()) {
            alert("Vui lòng cấu hình WEB_APP_URL!");
            return;
        }

        const item = (lastFilteredAuditRecords || []).find(r => r.rowNum === Number(rowNumber));
        const targetRow = (farmData || []).find(r => Number(r._sheetRowNumber) === Number(rowNumber));
        if (!item || !targetRow) {
            alert("Không tìm thấy giao dịch cần hoàn tác. Vui lòng đồng bộ lại dữ liệu!");
            return;
        }

        const buyer = item.buyer;
        const settleDateStr = item.dateStr;
        const note = item.note || '';
        const noteLower = note.toLowerCase();

        // Tìm các dòng đơn hàng cũ đã được đánh dấu "Xong" trong cùng đợt chốt toa / gạch nợ này
        let linkedSettledRows = [];
        if (item.category === 'settlement' && !item.hasOrderData) {
            const isBulkOrCumulative =
                noteLower.includes('thanh toán hết') ||
                noteLower.includes('thanh toán cho ngày') ||
                noteLower.includes('thu tiền ngày') ||
                noteLower.includes('gạch nợ lũy kế');

            if (isBulkOrCumulative) {
                // Kiểm tra xem có phải "Thanh toán cho ngày dd/MM, dd/MM" cụ thể không
                let specificShortDates = null;
                const matchSpecific = note.match(/Thanh toán cho ngày\s+(.+)/i);
                if (matchSpecific && matchSpecific[1]) {
                    specificShortDates = matchSpecific[1].split(',').map(s => s.trim()).filter(Boolean);
                }

                const candidates = (farmData || []).filter(r => {
                    if (Number(r._sheetRowNumber) === Number(rowNumber)) return false;
                    const rBuyer = String(r["Người Mua"] || "Khách Lẻ").trim();
                    if (rBuyer !== buyer) return false;
                    const rStatus = String(r["Status"] || "").trim().toLowerCase();
                    if (rStatus !== "xong") return false;
                    const rNote = `${String(r["Ghi Chú"] || "")} ${String(r["Ghi Chú thu"] || r["Ghi Chú Thu"] || "")}`;
                    const hasSameDateTag =
                        rNote.includes(`[Chốt thanh toán ngày ${settleDateStr}]`) ||
                        rNote.includes(`[Đã chốt thanh toán ngày ${settleDateStr}]`) ||
                        rNote.includes(`[Gạch toa lũy kế ngày ${settleDateStr}]`);
                    if (!hasSameDateTag) return false;

                    if (specificShortDates && specificShortDates.length > 0 && r.parsedDate) {
                        const rDateStr = formatDateVietnamese(r.parsedDate);
                        const parts = rDateStr.split('/');
                        const shortD = parts.length >= 2 ? `${parts[0]}/${parts[1]}` : rDateStr;
                        if (!specificShortDates.includes(shortD) && !specificShortDates.includes(rDateStr)) {
                            return false;
                        }
                    }
                    return true;
                });

                // Khớp tổ hợp các dòng có tổng nợ đúng bằng item.amount (hoặc toàn bộ nếu khớp tất cả)
                const getRowRemainingBeforeSettle = (r) => {
                    const rLoai = String(r["Loại DT"] || "").trim().toLowerCase();
                    const isRVua = rLoai.includes("vựa") || rLoai.includes("vua");
                    const rev = isRVua
                        ? (parseFloat(String(r["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0)
                        : ((parseFloat(String(r["Doanh Thu Bông"] || "0").replace(/[^\d]/g, '')) || 0) || (parseFloat(String(r["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0));
                    const paid = parseFloat(String(r["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0;
                    return Math.max(0, rev - paid);
                };

                const sumAll = candidates.reduce((s, r) => s + getRowRemainingBeforeSettle(r), 0);
                if (candidates.length > 0) {
                    if (Math.abs(sumAll - item.amount) <= 1000 || noteLower.includes('gạch nợ lũy kế')) {
                        linkedSettledRows = candidates;
                    } else {
                        // Nếu trong cùng 1 ngày có nhiều lần chốt riêng lẻ, ưu tiên chọn các dòng gần dòng thanh toán nhất có tổng khớp item.amount
                        let acc = 0;
                        const picked = [];
                        const sortedCand = [...candidates].sort((a, b) => (Number(b._sheetRowNumber) || 0) - (Number(a._sheetRowNumber) || 0));
                        for (const c of sortedCand) {
                            const val = getRowRemainingBeforeSettle(c);
                            if (acc + val <= item.amount + 1000) {
                                picked.push(c);
                                acc += val;
                            }
                        }
                        linkedSettledRows = Math.abs(acc - item.amount) <= 1000 ? picked : candidates;
                    }
                }
            }
        }

        let confirmMsg = `Xác nhận HOÀN TÁC (Undo) khoản đã thu:\n` +
            `• Khách hàng: ${buyer}\n` +
            `• Ngày ghi nhận: ${settleDateStr}\n` +
            `• Số tiền: +${formatAuditVND(item.amount)}\n` +
            `• Nội dung: ${note || item.flowerDesc || 'Thu trực tiếp'}\n\n`;

        if (!item.hasOrderData) {
            confirmMsg += `👉 Hệ thống sẽ xóa dòng ghi nhận thu tiền này`;
            if (linkedSettledRows.length > 0) {
                confirmMsg += ` và mở lại trạng thái "Chưa thu" cho ${linkedSettledRows.length} dòng đơn hàng đã chốt.`;
            } else {
                confirmMsg += ` (công nợ của khách sẽ tăng trở lại tương ứng).`;
            }
        } else {
            confirmMsg += `👉 Đơn hàng này sẽ được giữ nguyên mặt hàng, chỉ chuyển về trạng thái "Chưa thu" và đặt Đã Thu = 0.`;
        }

        if (!confirm(confirmMsg)) return;

        // 1. Cập nhật ngay lập tức trên giao diện (Optimistic UI - 0ms)
        const restorePayload = linkedSettledRows.map(r => ({
            rowNumber: Number(r._sheetRowNumber),
            updates: {
                "Status": "",
                "Ghi Chú": stripSettlementTags(r["Ghi Chú"] || "", settleDateStr),
                "Ghi Chú thu": stripSettlementTags(r["Ghi Chú thu"] || r["Ghi Chú Thu"] || "", settleDateStr)
            }
        }));
        const directCleanedNote = item.hasOrderData ? stripSettlementTags(targetRow["Ghi Chú"] || "", "") : "";
        const directCleanedNoteThu = item.hasOrderData ? stripSettlementTags(targetRow["Ghi Chú thu"] || targetRow["Ghi Chú Thu"] || "", "") : "";

        linkedSettledRows.forEach((r, idx) => {
            r["Status"] = "";
            r["Ghi Chú"] = restorePayload[idx].updates["Ghi Chú"];
            r["Ghi Chú thu"] = restorePayload[idx].updates["Ghi Chú thu"];
        });
        if (!item.hasOrderData) {
            const idx = farmData.findIndex(r => Number(r._sheetRowNumber) === Number(rowNumber));
            if (idx > -1) farmData.splice(idx, 1);
        } else {
            targetRow["Status"] = "";
            targetRow["Đã Thu"] = "";
            targetRow["Ghi Chú"] = directCleanedNote;
            targetRow["Ghi Chú thu"] = directCleanedNoteThu;
        }

        // 2. Đẩy vào Queue đồng bộ ngầm lên Google Sheet
        enqueueDebtBgAction('batchUndo', {
            action: 'batchUndo',
            restoreRows: restorePayload,
            deleteRowNumber: !item.hasOrderData ? Number(rowNumber) : 0,
            resetRow: item.hasOrderData ? {
                rowNumber: Number(rowNumber),
                updates: {
                    "Status": "",
                    "Đã Thu": "",
                    "Ghi Chú": directCleanedNote,
                    "Ghi Chú thu": directCleanedNoteThu
                }
            } : null
        });

        showToast(`Đã hoàn tác (Undo) ${formatAuditVND(item.amount)} của ${buyer} — Đang lưu ngầm!`, "success");
        renderDebtAudit();
        if (typeof updateCashInHand === 'function') updateCashInHand();
        if (typeof applyFiltersAndRender === 'function') applyFiltersAndRender();
    }
    window.undoDebtAuditItem = undoDebtAuditItem;

    // Switch to detail view
    function showDebtDetail(buyerObj) {
        currentSelectedBuyer = buyerObj;
        document.getElementById('debt-master-view').style.display = 'none';
        document.getElementById('debt-detail-view').style.display = 'block';

        const btnCreateOrder = document.getElementById('btn-create-farm-order');
        if (btnCreateOrder) {
            btnCreateOrder.style.display = buyerObj.isVua ? 'none' : 'flex';
        }

        const btnCreateVuaOrder = document.getElementById('btn-create-vua-order');
        if (btnCreateVuaOrder) {
            btnCreateVuaOrder.style.display = buyerObj.isVua ? 'flex' : 'none';
        }

        document.getElementById('detail-buyer-name').innerHTML = `<i class="fa-solid fa-user-circle"></i> ${buyerObj.name}`;

        const txList = document.getElementById('detail-transaction-list');
        txList.innerHTML = '';

        // Đọc bộ lọc ngày
        const fromVal = (document.getElementById('invoice-date-from') || {}).value;
        const toVal = (document.getElementById('invoice-date-to') || {}).value;
        const fromTs = parseDateInputToTs(fromVal);
        const toTs = toVal ? parseDateInputToTs(toVal) + 86399999 : null; // end of day

        // Sắp xếp ngày từ cũ đến mới (Oldest first)
        const sortedTx = [...buyerObj.transactions].sort((a, b) => a.rawDate - b.rawDate);

        // Lọc giao dịch theo bộ lọc ngày nếu có
        const filteredTx = sortedTx.filter(t => {
            const ts = t.rawDate;
            if (fromTs !== null && ts < fromTs) return false;
            if (toTs !== null && ts > toTs) return false;
            return true;
        });

        if (filteredTx.length === 0) {
            txList.innerHTML = `<div style="text-align: center; color: var(--text-dark); padding: 20px; font-style: italic;">Không có giao dịch nào trong khoảng ngày này.</div>`;
        }

        filteredTx.forEach((t, idx) => {
            let remaining = 0;
            t.lines.forEach(l => {
                const status = (l.rawRow["Status"] || "").trim().toLowerCase();
                if (status !== "xong") {
                    const lineExpected = l.isVua ? (parseFloat(l.rawRow["Tiền Phải Thu"]) || 0) : ((parseFloat(l.rawRow["Doanh Thu Bông"]) || 0) || (parseFloat(l.rawRow["Tiền Phải Thu"]) || 0));
                    const linePaid = parseFloat(l.rawRow["Đã Thu"]) || 0;
                    remaining += Math.max(0, lineExpected - linePaid);
                }
            });
            const parts = t.dateStr.split('/');
            let shortDate = t.dateStr;
            if (parts.length === 3) {
                shortDate = `${parts[0]}/${parts[1]}/${parts[2].slice(-2)}`;
            }

            const invoiceItem = document.createElement('div');
            invoiceItem.className = 'invoice-item';

            // Chi tiết sản phẩm trong đơn
            const productLinesHtml = t.lines
                .filter(l => l.qty > 0)
                .map(l => {
                    const unitPriceLabel = l.price ? ` x ${formatCurrency(l.price)}` : '';
                    return `
                <div class="line-item-row" style="display: flex; justify-content: space-between; align-items: center; padding: 4px 0; border-bottom: 1px dashed #f1f5f9;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="color: #475569; font-size: 0.88rem;">${l.qty} ${l.flowerType}${unitPriceLabel}</span>
                        <button class="btn-edit-line" data-row="${l.rawRow._sheetRowNumber}" data-qty="${l.qty}" data-price="${l.price}" data-flowertype="${l.flowerType}" data-isvua="${l.isVua}"
                            style="background: none; border: none; color: #6366f1; cursor: pointer; padding: 2px 6px; font-size: 0.8rem; display: inline-flex; align-items: center; border-radius: 4px; transition: all 0.2s;" title="Chỉnh sửa tên loại hoa, số lượng, đơn giá">
                            <i class="fa-solid fa-pen" style="pointer-events: none;"></i>
                        </button>
                    </div>
                    <span style="font-weight: 700; color: #1e293b; font-size: 0.9rem;">${formatCurrency(l.isVua ? l.rawRow["Tiền Phải Thu"] : l.dtBong)}</span>
                </div>
            `}).join('');

            const advanceItems = t.advanceItems || [];
            const advanceLinesHtml = advanceItems.map(a => {
                const safeAdvNote = escapeHtmlAttr(a.note || 'Khách ứng tiền');
                return `
                <div class="line-item-row" style="display: flex; justify-content: space-between; align-items: center; padding: 5px 6px; background: #fff1f2; border-radius: 6px; margin-top: 4px; border: 1px dashed #fda4af;">
                    <span style="color: #be123c; font-size: 0.83rem; font-weight: 700;">
                        <i class="fa-solid fa-hand-holding-dollar" style="margin-right: 4px;"></i>${safeAdvNote}
                    </span>
                    <span style="font-weight: 800; color: #e11d48; font-size: 0.88rem; white-space: nowrap; margin-left: 8px;">+${formatCurrency(a.amount)}</span>
                </div>`;
            }).join('');

            const paymentItems = t.paymentItems || [];
            const paymentLinesHtml = paymentItems
                .map(p => {
                    const safeReason = escapeHtmlAttr(p.note || 'Đã thanh toán / Trừ nợ');
                    return `
                <div class="line-item-row" style="display: flex; justify-content: space-between; align-items: center; padding: 5px 6px; background: #ecfdf5; border-radius: 6px; margin-top: 4px; border: 1px dashed #a7f3d0;">
                    <span style="color: #047857; font-size: 0.83rem; font-weight: 600;">
                        <i class="fa-solid fa-circle-check" style="margin-right: 4px;"></i>${safeReason}
                    </span>
                    <span style="font-weight: 800; color: #059669; font-size: 0.88rem; white-space: nowrap; margin-left: 8px;">-${formatCurrency(p.amount)}</span>
                </div>
            `;
                }).join('');

            const flowerLineCount = t.lines.filter(l => l.qty > 0).length;
            const hasExpandableDetails = flowerLineCount > 0;
            const linesHtml = productLinesHtml || '';

            const paymentNotesSummaryHtml = paymentItems.length > 0
                ? `<div style="margin-top: 5px; display: flex; flex-direction: column; gap: 3px;">
                    ${paymentItems.map(p => {
                    const reasonLabel = escapeHtmlAttr(p.note || 'Thanh toán một phần');
                    return `<div style="font-size: 0.76rem; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 3px 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                            <span style="word-break: break-word;"><i class="fa-solid fa-note-sticky" style="margin-right: 4px; opacity: 0.8;"></i>${reasonLabel}</span>
                            <span style="font-weight: 800; white-space: nowrap;">${formatCurrency(p.amount)}</span>
                        </div>`;
                }).join('')}
                   </div>`
                : '';

            invoiceItem.innerHTML = `
                <div class="invoice-item-main" style="align-items: center; display: flex; gap: 8px;">
                    <div style="display: flex; align-items: center; justify-content: center; padding: 4px 0 4px 6px; width: 18px; height: 18px;">
                        <input type="checkbox" class="tx-select-checkbox" data-txkey="${t.key}" style="cursor: pointer; width: 18px; height: 18px; accent-color: #6366f1;">
                    </div>
                    <div class="invoice-item-info" style="flex: 1;">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                            <span style="font-weight: 700; color: #1e293b; font-size: 0.95rem;">
                                📅 ${shortDate}
                            </span>
                            <span style="font-weight: 800; color: ${t.isVua ? 'var(--primary-color)' : 'var(--secondary-color)'}; font-size: 1rem;">
                                ${formatCurrency(t.totalExpected)}
                            </span>
                        </div>
                        
                        ${(hasExpandableDetails || t.paid > 0) ? `
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px; flex-wrap: wrap; gap: 4px;">
                            ${hasExpandableDetails ? `
                            <button class="toggle-details-btn" data-txkey="${t.key}">
                                <i class="fa-solid fa-chevron-down"></i> Xem chi tiết (${flowerLineCount} mục)
                            </button>` : '<span></span>'}
                            ${t.paid > 0 ? `<span class="invoice-badge-paid"><i class="fa-solid fa-circle-check"></i> Đã thu: ${formatCurrency(t.paid)}</span>` : ''}
                        </div>` : ''}
                        ${advanceItems.length > 0 ? `<div style="margin-top: 5px; display: flex; flex-direction: column; gap: 3px;">${advanceItems.map(a => `<div style="font-size: 0.76rem; color: #be123c; background: #fff1f2; border: 1px solid #fecdd3; padding: 3px 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; gap: 8px;"><span style="word-break: break-word;"><i class="fa-solid fa-hand-holding-dollar" style="margin-right: 4px;"></i>${escapeHtmlAttr(a.note || 'Khách ứng tiền')}</span><span style="font-weight: 800; white-space: nowrap;">+${formatCurrency(a.amount)}</span></div>`).join('')}</div>` : ''}
                        ${paymentNotesSummaryHtml}
                    </div>

                    <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; min-width: 100px;">
                        ${remaining > 0 ? `
                        <button class="btn-pay-row ${t.isVua ? 'vua' : ''}" data-txkey="${t.key}">
                            <i class="fa-solid fa-money-bill-transfer"></i> Thu tiền
                        </button>
                        <div style="font-size: 0.7rem; color: var(--danger); font-weight: 700;">Còn phải thu: ${formatCurrency(remaining)}</div>
                        ` : (t.paid > 0 && t.totalExpected === 0 ? `<span style="font-size: 0.72rem; font-weight: 800; color: #0284c7; background: #e0f2fe; padding: 3px 8px; border-radius: 6px;">Khoản đã thu / Trừ nợ</span>` : '')}
                    </div>
                </div>
                
                ${hasExpandableDetails ? `
                <div class="invoice-item-details" id="details-${idx}">
                    ${linesHtml}
                </div>` : ''}
            `;

            txList.appendChild(invoiceItem);

            // Gắn sự kiện toggle chi tiết
            const toggleBtn = invoiceItem.querySelector('.toggle-details-btn');
            const detailsDiv = invoiceItem.querySelector('.invoice-item-details');
            if (toggleBtn && detailsDiv) {
                toggleBtn.addEventListener('click', () => {
                    const isActive = detailsDiv.classList.toggle('active');
                    toggleBtn.classList.toggle('active');
                    toggleBtn.innerHTML = isActive ?
                        `<i class="fa-solid fa-chevron-up"></i> Thu gọn` :
                        `<i class="fa-solid fa-chevron-down"></i> Xem chi tiết (${flowerLineCount} mục)`;
                });
            }

            // Gắn sự kiện Thanh toán đơn lẻ
            const payRowBtn = invoiceItem.querySelector('.btn-pay-row');
            if (payRowBtn) {
                payRowBtn.addEventListener('click', () => {
                    paySingleTransaction(t);
                });
            }
        });

        // Xử lý Checkbox & Chọn Tất Cả
        const chkSelectAll = document.getElementById('chk-select-all-tx');
        const selectedCountLabel = document.getElementById('selected-tx-count');
        const btnPaySelected = document.getElementById('btn-pay-selected');
        const btnPaySelectedCount = document.getElementById('btn-pay-selected-count');

        if (chkSelectAll) {
            chkSelectAll.checked = false; // Reset
        }
        if (selectedCountLabel) {
            selectedCountLabel.style.display = 'none';
        }
        if (btnPaySelected) {
            btnPaySelected.style.display = 'none';
        }

        // Định nghĩa hàm cập nhật động số liệu tổng hợp
        function updateDetailTotals(checkedBoxes) {
            let sumQty = 0;
            let sumExpected = 0;
            let sumPaid = 0;

            if (checkedBoxes && checkedBoxes.length > 0) {
                // Tính theo các ngày được chọn bằng checkbox
                const checkedKeys = checkedBoxes.map(cb => cb.getAttribute('data-txkey'));
                const checkedTxList = buyerObj.transactions.filter(t => checkedKeys.includes(t.key));
                checkedTxList.forEach(t => {
                    sumQty += (t.totalQty || 0);
                    sumExpected += (t.totalExpected || 0);
                    sumPaid += (t.paid || 0);
                });
            } else {
                // Tính theo các ngày đang hiển thị trong bộ lọc
                filteredTx.forEach(t => {
                    sumQty += (t.totalQty || 0);
                    sumExpected += (t.totalExpected || 0);
                    sumPaid += (t.paid || 0);
                });
            }

            const detailTotalQty = document.getElementById('detail-total-qty');
            const detailTotalAmount = document.getElementById('detail-total-amount');
            const detailPaidAmount = document.getElementById('detail-paid-amount');
            const detailDebtAmount = document.getElementById('detail-debt-amount');

            if (detailTotalQty) detailTotalQty.innerText = sumQty.toLocaleString('vi-VN') + ' bông';
            if (detailTotalAmount) detailTotalAmount.innerText = formatCurrency(sumExpected);
            if (detailPaidAmount) detailPaidAmount.innerText = formatCurrency(sumPaid);
            if (detailDebtAmount) detailDebtAmount.innerText = formatCurrency(sumExpected - sumPaid);
        }

        function updateSelectionState() {
            const allCheckboxes = txList.querySelectorAll('.tx-select-checkbox:not(:disabled)');
            const checkedBoxes = Array.from(allCheckboxes).filter(cb => cb.checked);
            const count = checkedBoxes.length;

            if (selectedCountLabel) {
                if (count > 0) {
                    selectedCountLabel.innerText = `Đang chọn: ${count} ngày`;
                    selectedCountLabel.style.display = 'inline';
                } else {
                    selectedCountLabel.style.display = 'none';
                }
            }

            if (btnPaySelected) {
                if (count > 0) {
                    btnPaySelected.style.display = 'flex';
                    // Tính số tiền còn phải thu của các ngày được chọn (Tổng Tiền Đơn trừ đi Đã Thanh Toán)
                    const checkedKeys = checkedBoxes.map(cb => cb.getAttribute('data-txkey'));
                    const checkedTxList = buyerObj.transactions.filter(t => checkedKeys.includes(t.key));
                    let checkedExpected = 0;
                    let checkedPaid = 0;
                    checkedTxList.forEach(t => {
                        checkedExpected += (t.totalExpected || 0);
                        checkedPaid += (t.paid || 0);
                    });
                    let checkedDebt = checkedExpected - checkedPaid;
                    if (btnPaySelectedCount) btnPaySelectedCount.innerText = formatCurrency(checkedDebt);
                } else {
                    btnPaySelected.style.display = 'none';
                }
            }

            if (chkSelectAll) {
                chkSelectAll.checked = count === allCheckboxes.length && allCheckboxes.length > 0;
            }

            // Gọi hàm cập nhật số liệu tổng hợp
            updateDetailTotals(checkedBoxes);
        }

        if (chkSelectAll) {
            const handleSelectAll = () => {
                const val = chkSelectAll.checked;
                const allCheckboxes = txList.querySelectorAll('.tx-select-checkbox:not(:disabled)');
                allCheckboxes.forEach(cb => {
                    cb.checked = val;
                });
                updateSelectionState();
            };
            chkSelectAll.onclick = handleSelectAll;
            chkSelectAll.onchange = handleSelectAll;
        }

        // Delegated events for all dynamically loaded checkboxes in the list
        txList.addEventListener('change', (e) => {
            if (e.target && e.target.classList.contains('tx-select-checkbox')) {
                updateSelectionState();
            }
        });
        txList.addEventListener('click', (e) => {
            if (e.target && e.target.classList.contains('tx-select-checkbox')) {
                updateSelectionState();
            }
        });

        // Delegated click event for edit product line button
        txList.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-edit-line');
            if (btn) {
                const row = parseInt(btn.getAttribute('data-row'));
                const qty = parseFloat(btn.getAttribute('data-qty'));
                const price = parseFloat(btn.getAttribute('data-price'));
                const flowerType = btn.getAttribute('data-flowertype');
                const isVua = btn.getAttribute('data-isvua') === 'true';

                editTransactionLine({ row, qty, price, flowerType, isVua });
            }
        });

        // Cập nhật số liệu tổng hợp ban đầu theo bộ lọc
        updateSelectionState();
    }




    // Back button listener
    const btnBack = document.getElementById('btn-back-to-master');
    if (btnBack) {
        btnBack.addEventListener('click', () => {
            currentSelectedBuyer = null;
            document.getElementById('debt-master-view').style.display = 'grid';
            document.getElementById('debt-detail-view').style.display = 'none';
        });
    }

    // New Order button listener for Farm buyer
    const btnCreateOrder = document.getElementById('btn-create-farm-order');
    if (btnCreateOrder) {
        btnCreateOrder.addEventListener('click', () => {
            const buyerName = currentSelectedBuyer ? currentSelectedBuyer.name : '';
            if (buyerName) {
                // 1. Switch to 'data' view
                switchView('data');

                // 2. Switch to 'farm' tab on desktop/mobile entry form
                if (typeof window.switchDesktopEntryTab === 'function') {
                    window.switchDesktopEntryTab('farm');
                }
                const entryTypeSelect = document.getElementById('entry-type');
                if (entryTypeSelect) {
                    entryTypeSelect.value = 'farm';
                    entryTypeSelect.dispatchEvent(new Event('change'));
                }

                // 3. Populate buyer name to #farm-buyer (new entry form) and legacy #buyer-input
                const farmDateInput = document.getElementById('farm-date');
                if (farmDateInput) {
                    farmDateInput.value = formatDateInput(new Date());
                    farmDateInput.dispatchEvent(new Event('change', { bubbles: true }));
                }

                const farmBuyerInput = document.getElementById('farm-buyer');
                if (farmBuyerInput) {
                    farmBuyerInput.value = buyerName;
                    farmBuyerInput.dispatchEvent(new Event('input', { bubbles: true }));
                    farmBuyerInput.dispatchEvent(new Event('change', { bubbles: true }));
                }

                const buyerInput = document.getElementById('buyer-input');
                if (buyerInput) {
                    buyerInput.value = buyerName;
                    buyerInput.dispatchEvent(new Event('input', { bubbles: true }));
                    buyerInput.dispatchEvent(new Event('change', { bubbles: true }));
                }

                // 4. Scroll to entry-card & focus input
                setTimeout(() => {
                    const entryTarget = document.getElementById('view-farm') || document.querySelector('.mobile-entry-container') || document.querySelector('.entry-card');
                    if (entryTarget) {
                        entryTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    if (farmBuyerInput) {
                        farmBuyerInput.focus();
                    }
                }, 60);
            }
        });
    }

    // New Order button listener for Vựa buyer
    const btnCreateVuaOrder = document.getElementById('btn-create-vua-order');
    if (btnCreateVuaOrder) {
        btnCreateVuaOrder.addEventListener('click', () => {
            const buyerName = currentSelectedBuyer ? currentSelectedBuyer.name : '';
            if (buyerName) {
                // 1. Switch to 'data' view
                switchView('data');

                // 2. Switch to 'vua' tab on desktop/mobile entry form
                if (typeof window.switchDesktopEntryTab === 'function') {
                    window.switchDesktopEntryTab('vua');
                }
                const entryTypeSelect = document.getElementById('entry-type');
                if (entryTypeSelect) {
                    entryTypeSelect.value = 'vua';
                    entryTypeSelect.dispatchEvent(new Event('change'));
                }

                // 3. Populate buyer name to #vua-buyer (new entry form) and legacy #buyer-input
                const vuaDateInput = document.getElementById('vua-date');
                if (vuaDateInput) {
                    vuaDateInput.value = formatDateInput(new Date());
                    vuaDateInput.dispatchEvent(new Event('change', { bubbles: true }));
                }

                const vuaBuyerInput = document.getElementById('vua-buyer');
                if (vuaBuyerInput) {
                    vuaBuyerInput.value = buyerName;
                    vuaBuyerInput.dispatchEvent(new Event('input', { bubbles: true }));
                    vuaBuyerInput.dispatchEvent(new Event('change', { bubbles: true }));
                }

                // Sync quick-pills active state if matches known vựa
                const quickPills = document.querySelectorAll('#vua-quick-buyers .quick-pill');
                quickPills.forEach(p => {
                    if (p.textContent.trim().toLowerCase() === buyerName.trim().toLowerCase()) {
                        p.classList.add('active-pill');
                    } else {
                        p.classList.remove('active-pill');
                    }
                });

                const buyerInput = document.getElementById('buyer-input');
                if (buyerInput) {
                    buyerInput.value = buyerName;
                    buyerInput.dispatchEvent(new Event('input', { bubbles: true }));
                    buyerInput.dispatchEvent(new Event('change', { bubbles: true }));
                }

                // 4. Scroll to entry-card & focus input
                setTimeout(() => {
                    const entryTarget = document.getElementById('view-vua') || document.querySelector('.mobile-entry-container') || document.querySelector('.entry-card');
                    if (entryTarget) {
                        entryTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    if (vuaBuyerInput) {
                        vuaBuyerInput.focus();
                    }
                }, 60);
            }
        });
    }

    // Custom Modal for Payment Input
    function showPaymentModal(title, subtitle, defaultAmount) {
        return new Promise((resolve) => {
            const modal = document.getElementById('modal-partial-pay');
            const titleEl = document.getElementById('modal-pay-title');
            const subtitleEl = document.getElementById('modal-pay-subtitle');
            const inputAmount = document.getElementById('input-pay-amount');
            const btnConfirm = document.getElementById('btn-confirm-pay');
            const btnCancel = document.getElementById('btn-cancel-pay');

            titleEl.innerText = title;
            subtitleEl.innerHTML = subtitle.replace(/\n/g, '<br>');
            inputAmount.value = defaultAmount ? defaultAmount : '';

            modal.style.display = 'flex';
            setTimeout(() => inputAmount.focus(), 100);

            let cleanup;

            const onConfirm = () => {
                cleanup();
                resolve(inputAmount.value);
            };

            const onCancel = () => {
                cleanup();
                resolve(null);
            };

            cleanup = () => {
                modal.style.display = 'none';
                btnConfirm.removeEventListener('click', onConfirm);
                btnCancel.removeEventListener('click', onCancel);
            };

            btnConfirm.addEventListener('click', onConfirm);
            btnCancel.addEventListener('click', onCancel);
        });
    }

    // Custom Modal for Editing Transaction line (Doanh Thu)
    async function editTransactionLine(lineObj) {
        const canEdit = isAuthorizedForDebt() || (typeof getRole === 'function' && (getRole() === 'ADMIN' || getRole() === 'EMP_LV1')) || (typeof hasPermission === 'function' && (hasPermission('data') || hasPermission('report')));
        if (!canEdit) {
            alert("Bạn không có quyền thực hiện chỉnh sửa!");
            return;
        }

        const farmDataRef = window.getFarmData ? window.getFarmData() : (window.farmData || []);
        const rawRow = lineObj.rawRow || farmDataRef.find(r => String(r._sheetRowNumber) === String(lineObj.row));
        if (rawRow && (rawRow['Status'] || rawRow['status'] || '').trim().toLowerCase() === 'xong') {
            if (window.showToast) {
                window.showToast("Đơn hàng đã hoàn thành (Xong) nên không thể chỉnh sửa!", "warning");
            } else {
                alert("Đơn hàng đã hoàn thành (Xong) nên không thể chỉnh sửa!");
            }
            return;
        }

        const modal = document.getElementById('modal-edit-line');
        const fieldBuyer = document.getElementById('field-edit-buyer');
        const inputBuyer = document.getElementById('input-edit-buyer');
        const inputFlowerType = document.getElementById('input-edit-flowertype');
        const inputQty = document.getElementById('input-edit-qty');
        const inputPrice = document.getElementById('input-edit-price');
        const textTotal = document.getElementById('text-edit-total');
        const subtitleEl = document.getElementById('modal-edit-line-subtitle');
        const btnConfirm = document.getElementById('btn-confirm-edit-line');
        const btnCancel = document.getElementById('btn-cancel-edit-line');

        // Set initial values
        subtitleEl.innerText = `Đang sửa: ${lineObj.buyer ? lineObj.buyer + ' - ' : ''}${lineObj.flowerType || 'Sản phẩm'}`;
        if (fieldBuyer && inputBuyer) {
            if (lineObj.buyer !== undefined) {
                fieldBuyer.style.display = 'block';
                inputBuyer.value = lineObj.buyer || '';
            } else {
                fieldBuyer.style.display = 'none';
            }
        }
        if (inputFlowerType) inputFlowerType.value = lineObj.flowerType || '';
        inputQty.value = lineObj.qty || '';
        inputPrice.value = formatMoneyStr(lineObj.price || 0);

        function updateModalTotal() {
            const q = parseFloat(inputQty.value) || 0;
            const p = parseMoney(inputPrice.value) || 0;
            textTotal.innerText = formatCurrency(q * p);
        }

        updateModalTotal();

        // Show modal
        modal.style.display = 'flex';
        setTimeout(() => {
            if (fieldBuyer && lineObj.buyer !== undefined && inputBuyer) inputBuyer.focus();
            else if (inputFlowerType) inputFlowerType.focus();
            else inputQty.focus();
        }, 100);

        // Listeners for auto-calculation and subtitle update
        const onFlowerTypeInput = (e) => {
            const val = e.target.value.trim();
            const b = inputBuyer ? inputBuyer.value.trim() : (lineObj.buyer || '');
            subtitleEl.innerText = `Đang sửa: ${b ? b + ' - ' : ''}${val || lineObj.flowerType || ''}`;
        };
        const onQtyInput = () => updateModalTotal();
        const onPriceInput = (e) => {
            const val = parseMoney(e.target.value);
            e.target.value = val === 0 ? "" : formatMoneyStr(val);
            updateModalTotal();
        };

        if (inputFlowerType) inputFlowerType.addEventListener('input', onFlowerTypeInput);
        inputQty.addEventListener('input', onQtyInput);
        inputPrice.addEventListener('input', onPriceInput);

        const closeEditModal = () => {
            modal.style.display = 'none';
            if (inputFlowerType) inputFlowerType.removeEventListener('input', onFlowerTypeInput);
            inputQty.removeEventListener('input', onQtyInput);
            inputPrice.removeEventListener('input', onPriceInput);
        };

        return new Promise((resolve) => {
            const onConfirm = async () => {
                if (!isConfigured()) {
                    alert("Chưa cấu hình Server URL. Không thể cập nhật dòng đơn hàng.");
                    closeEditModal();
                    resolve(false);
                    return;
                }
                const newFlowerType = inputFlowerType ? inputFlowerType.value.trim() : (lineObj.flowerType || '');
                const newQty = parseFloat(inputQty.value) || 0;
                const newPrice = parseMoney(inputPrice.value) || 0;
                const newBuyer = (inputBuyer && fieldBuyer && fieldBuyer.style.display !== 'none') ? inputBuyer.value.trim() : null;

                if (!newFlowerType) {
                    alert("Vui lòng nhập tên loại hoa / sản phẩm!");
                    return;
                }

                if (newQty <= 0 || newPrice <= 0) {
                    alert("Số lượng và đơn giá phải lớn hơn 0.");
                    return;
                }

                closeEditModal();
                document.body.style.cursor = 'wait';

                try {
                    showToast(`Đang cập nhật dòng đơn hàng...`, "info");

                    const updates = {
                        "Phân Loại Bông": newFlowerType,
                        "Số lượng": newQty,
                        "Giá": newPrice
                    };

                    if (newBuyer !== null && newBuyer !== '') {
                        updates["Người Mua"] = newBuyer;
                    }

                    if (lineObj.isVua) {
                        updates["Tiền Phải Thu"] = newQty * newPrice;
                    } else {
                        updates["Doanh Thu Bông"] = newQty * newPrice;
                    }

                    // Optimistically update local data cache
                    const farmDataRef = window.getFarmData ? window.getFarmData() : (window.farmData || []);
                    const foundRow = farmDataRef.find(r => String(r._sheetRowNumber) === String(lineObj.row)) || lineObj.rawRow;
                    if (foundRow) {
                        foundRow["Phân Loại Bông"] = newFlowerType;
                        foundRow["Số lượng"] = newQty;
                        foundRow["Giá"] = newPrice;
                        if (newBuyer) foundRow["Người Mua"] = newBuyer;
                        if (lineObj.isVua) {
                            foundRow["Tiền Phải Thu"] = newQty * newPrice;
                        } else {
                            foundRow["Doanh Thu Bông"] = newQty * newPrice;
                        }
                    }

                    if (typeof updateDashboard === 'function') updateDashboard();
                    if (typeof renderDebtTable === 'function') renderDebtTable();
                    if (typeof applyFiltersAndRender === 'function') applyFiltersAndRender();

                    const response = await fetch(CONFIG.WEB_APP_URL, {
                        method: "POST",
                        body: JSON.stringify({
                            action: "update",
                            rowNumber: lineObj.row,
                            updates: updates,
                            token: getToken()
                        }),
                        headers: { "Content-Type": "text/plain;charset=utf-8" }
                    });

                    const result = await response.json();
                    if (result.status !== "success") {
                        throw new Error(result.message || "Lỗi khi cập nhật Google Sheets");
                    }

                    showToast("Đã cập nhật doanh thu thành công!", "success");

                    // Trigger sync to guarantee sheet row state
                    const syncBtnGlobal = document.getElementById('sync-gsheet-btn');
                    if (syncBtnGlobal) syncBtnGlobal.click();

                    resolve(true);
                } catch (err) {
                    console.error(err);
                    alert("Lỗi khi cập nhật dòng đơn hàng: " + err.message);
                    resolve(false);
                } finally {
                    document.body.style.cursor = 'default';
                }
            };

            const onCancel = () => {
                closeEditModal();
                btnConfirm.removeEventListener('click', onConfirm);
                btnCancel.removeEventListener('click', onCancel);
                resolve(false);
            };

            btnConfirm.onclick = onConfirm;
            btnCancel.onclick = onCancel;
        });
    }
    window.editTransactionLine = editTransactionLine;

    // Custom Modal for Editing Expense Transaction (Chi Phí)
    async function editExpenseTransaction(expenseObj) {
        const canEdit = (typeof getRole === 'function' && (getRole() === 'ADMIN' || getRole() === 'EMP_LV1')) || (typeof hasPermission === 'function' && (hasPermission('data') || hasPermission('report')));
        if (!canEdit) {
            alert("Bạn không có quyền thực hiện chỉnh sửa!");
            return;
        }

        const modal = document.getElementById('modal-edit-expense');
        const selectType = document.getElementById('input-edit-exp-type');
        const inputAmount = document.getElementById('input-edit-exp-amount');
        const inputNote = document.getElementById('input-edit-exp-note');
        const subtitleEl = document.getElementById('modal-edit-expense-subtitle');
        const btnConfirm = document.getElementById('btn-confirm-edit-expense');
        const btnCancel = document.getElementById('btn-cancel-edit-expense');

        if (!modal) {
            alert("Không tìm thấy modal chỉnh sửa chi phí!");
            return;
        }

        // Set initial values
        if (selectType) {
            const targetType = (expenseObj.loaiCP || 'Chi Phí Khác').trim();
            let matched = false;
            for (let opt of selectType.options) {
                if (opt.value.toLowerCase() === targetType.toLowerCase()) {
                    selectType.value = opt.value;
                    matched = true;
                    break;
                }
            }
            if (!matched) selectType.value = 'Chi Phí Khác';
        }
        if (inputAmount) inputAmount.value = formatMoneyStr(expenseObj.cp || 0);
        if (inputNote) inputNote.value = expenseObj.ghiChu || '';
        if (subtitleEl) subtitleEl.innerText = `Đang sửa: ${expenseObj.loaiCP || 'Chi Phí'} (${formatCurrency(expenseObj.cp || 0)})`;

        modal.style.display = 'flex';
        setTimeout(() => {
            if (inputAmount) inputAmount.focus();
        }, 100);

        const onAmountInput = (e) => {
            const val = parseMoney(e.target.value);
            e.target.value = val === 0 ? "" : formatMoneyStr(val);
        };
        if (inputAmount) inputAmount.addEventListener('input', onAmountInput);

        const closeExpenseModal = () => {
            modal.style.display = 'none';
            if (inputAmount) inputAmount.removeEventListener('input', onAmountInput);
        };

        return new Promise((resolve) => {
            const onConfirm = async () => {
                if (!isConfigured()) {
                    alert("Chưa cấu hình Server URL. Không thể cập nhật chi phí.");
                    closeExpenseModal();
                    resolve(false);
                    return;
                }

                const newType = selectType ? selectType.value : (expenseObj.loaiCP || 'Chi Phí Khác');
                const newAmount = parseMoney(inputAmount ? inputAmount.value : 0);
                const newNote = inputNote ? inputNote.value.trim() : '';

                if (newAmount <= 0) {
                    alert("Số tiền chi phí phải lớn hơn 0.");
                    return;
                }

                closeExpenseModal();
                document.body.style.cursor = 'wait';

                try {
                    showToast(`Đang cập nhật chi phí...`, "info");

                    const updates = {
                        "Loại CP": newType,
                        "Chi Phí": newAmount.toString(),
                        "Ghi Chú Chi Phí": newNote,
                        "Ghi Chú": newNote
                    };

                    const targetRowNumber = expenseObj.row || expenseObj.sheetRowNumber;
                    const farmDataRef = window.getFarmData ? window.getFarmData() : (window.farmData || []);
                    const foundItem = farmDataRef.find(item => String(item._sheetRowNumber) === String(targetRowNumber)) || expenseObj.rawRow;

                    if (foundItem) {
                        foundItem["Loại CP"] = newType;
                        foundItem["Chi Phí"] = newAmount;
                        foundItem["Ghi Chú Chi Phí"] = newNote;
                        foundItem["Ghi Chú"] = newNote;
                    }

                    if (typeof updateDashboard === 'function') updateDashboard();
                    if (typeof applyFiltersAndRender === 'function') applyFiltersAndRender();

                    const response = await fetch(CONFIG.WEB_APP_URL, {
                        method: "POST",
                        body: JSON.stringify({
                            action: "update",
                            rowNumber: targetRowNumber,
                            updates: updates,
                            token: getToken()
                        }),
                        headers: { "Content-Type": "text/plain;charset=utf-8" }
                    });

                    const result = await response.json();
                    if (result.status !== "success") {
                        throw new Error(result.message || "Lỗi khi cập nhật Google Sheets");
                    }

                    showToast("Đã cập nhật chi phí thành công!", "success");

                    // Trigger sync
                    const syncBtnGlobal = document.getElementById('sync-gsheet-btn');
                    if (syncBtnGlobal) syncBtnGlobal.click();

                    resolve(true);
                } catch (err) {
                    console.error(err);
                    alert("Lỗi khi cập nhật chi phí: " + err.message);
                    resolve(false);
                } finally {
                    document.body.style.cursor = 'default';
                }
            };

            const onCancel = () => {
                closeExpenseModal();
                btnConfirm.removeEventListener('click', onConfirm);
                btnCancel.removeEventListener('click', onCancel);
                resolve(false);
            };

            btnConfirm.onclick = onConfirm;
            btnCancel.onclick = onCancel;
        });
    }
    window.editExpenseTransaction = editExpenseTransaction;

    // Direct helper functions for daily report & table click handlers
    window.editSingleRevenueLine = function (sheetRowNumber) {
        const farmDataRef = window.getFarmData ? window.getFarmData() : (window.farmData || []);
        const row = farmDataRef.find(r => String(r._sheetRowNumber) === String(sheetRowNumber));
        if (!row) {
            alert("Không tìm thấy dòng dữ liệu!");
            return;
        }

        const rowDateStr = formatDateInput(row.parsedDate);
        const todayStr = formatDateInput(new Date());
        const isToday = rowDateStr === todayStr;
        if (getRole() !== 'ADMIN' && !isToday) {
            notifyAdminToEdit();
            return;
        }

        const status = (row['Status'] || row['status'] || '').trim().toLowerCase();
        if (status === 'xong') {
            if (window.showToast) {
                window.showToast("Đơn hàng đã hoàn thành (Xong) nên không thể chỉnh sửa!", "warning");
            } else {
                alert("Đơn hàng đã hoàn thành (Xong) nên không thể chỉnh sửa!");
            }
            return;
        }
        const flowerType = (row['Phân Loại Bông'] || '').trim();
        const qty = parseFloat(row['Số lượng']) || 0;
        let price = parseFloat(row['Giá']) || 0;
        const rev = (parseFloat(row['Doanh Thu Bông']) || 0) + (parseFloat(row['Doanh Thu Khác']) || 0);
        if (price <= 0 && qty > 0 && rev > 0) price = Math.round(rev / qty);
        const isVua = (row['Loại DT'] || '').toLowerCase().includes('vựa');
        const buyer = (row['Người Mua'] || '').trim();

        editTransactionLine({
            row: row._sheetRowNumber,
            qty: qty,
            price: price,
            flowerType: flowerType,
            isVua: isVua,
            buyer: buyer,
            rawRow: row
        });
    };

    window.editBuyerRevenueDirect = function (buyerName, day, month, year) {
        const todayD = new Date();
        const isToday = todayD.getFullYear() === year && (todayD.getMonth() + 1) === month && todayD.getDate() === day;
        if (getRole() !== 'ADMIN' && !isToday) {
            notifyAdminToEdit();
            return;
        }

        const farmDataRef = window.getFarmData ? window.getFarmData() : (window.farmData || []);
        const dayRows = farmDataRef.filter(row => {
            const d = row.parsedDate;
            if (!d) return false;
            const matchDate = d.getFullYear() === year && (d.getMonth() + 1) === month && d.getDate() === day;
            const b = (row['Người Mua'] || 'Khách Lẻ').trim();
            return matchDate && b.toLowerCase() === buyerName.toLowerCase();
        });

        if (dayRows.length === 0) {
            alert("Không tìm thấy đơn hàng của khách " + buyerName);
            return;
        }
        const editableRow = dayRows.find(r => (r['Status'] || r['status'] || '').trim().toLowerCase() !== 'xong');
        if (!editableRow) {
            if (window.showToast) {
                window.showToast("Tất cả đơn hàng của khách " + buyerName + " trong ngày đã hoàn thành (Xong) nên không thể chỉnh sửa!", "warning");
            } else {
                alert("Tất cả đơn hàng của khách " + buyerName + " trong ngày đã hoàn thành (Xong) nên không thể chỉnh sửa!");
            }
            return;
        }
        window.editSingleRevenueLine(editableRow._sheetRowNumber);
    };

    window.editSingleExpense = function (sheetRowNumber) {
        const farmDataRef = window.getFarmData ? window.getFarmData() : (window.farmData || []);
        const row = farmDataRef.find(r => String(r._sheetRowNumber) === String(sheetRowNumber));
        if (!row) {
            alert("Không tìm thấy dòng chi phí!");
            return;
        }

        const rowDateStr = formatDateInput(row.parsedDate);
        const todayStr = formatDateInput(new Date());
        const isToday = rowDateStr === todayStr;
        if (getRole() !== 'ADMIN' && !isToday) {
            notifyAdminToEdit();
            return;
        }

        const loaiCP = (row['Loại CP'] || 'Chi Phí Khác').trim();
        const cp = parseFloat(row['Chi Phí']) || 0;
        const ghiChu = (row['Ghi Chú Chi Phí'] || row['Ghi Chú'] || '').trim();

        window.editExpenseTransaction({
            row: row._sheetRowNumber,
            loaiCP: loaiCP,
            cp: cp,
            ghiChu: ghiChu,
            rawRow: row
        });
    };

    window.editExpenseCategoryDirect = function (categoryName, day, month, year) {
        const todayD = new Date();
        const isToday = todayD.getFullYear() === year && (todayD.getMonth() + 1) === month && todayD.getDate() === day;
        if (getRole() !== 'ADMIN' && !isToday) {
            notifyAdminToEdit();
            return;
        }

        const farmDataRef = window.getFarmData ? window.getFarmData() : (window.farmData || []);
        const dayRows = farmDataRef.filter(row => {
            const d = row.parsedDate;
            if (!d) return false;
            const matchDate = d.getFullYear() === year && (d.getMonth() + 1) === month && d.getDate() === day;
            const cp = parseFloat(row['Chi Phí']) || 0;
            if (cp <= 0) return false;
            const loaiCP = (row['Loại CP'] || 'Chi Phí Khác').trim();
            return matchDate && (categoryName === 'ALL' || loaiCP.toLowerCase() === categoryName.toLowerCase());
        });

        if (dayRows.length === 0) {
            alert("Không tìm thấy khoản chi phí danh mục " + categoryName);
            return;
        }
        window.editSingleExpense(dayRows[0]._sheetRowNumber);
    };

    // Process payment calls
    async function processPayment(isFull) {
        if (!isAuthorizedForDebt()) {
            alert("Bạn không có quyền thực hiện thanh toán!");
            return;
        }
        if (!currentSelectedBuyer) return;
        const totalDebt = currentSelectedBuyer.totalDebt;
        let amountToPay = totalDebt;

        if (!isFull) {
            const rawInput = await showPaymentModal(
                "Thu tiền phải thu",
                `Tổng phải thu hiện tại: <b>${formatCurrency(totalDebt)}</b>\nNhập số tiền muốn thu (VNĐ):`,
                ""
            );
            if (!rawInput) return;
            amountToPay = parseFloat(rawInput.replace(/[^\d]/g, ''));
            if (isNaN(amountToPay) || amountToPay <= 0 || amountToPay > totalDebt) {
                alert("Số tiền không hợp lệ hoặc lớn hơn tổng phải thu!");
                return;
            }
        } else {
            if (!confirm(`Xác nhận thu HẾT toàn bộ số tiền phải thu ${formatCurrency(totalDebt)} của ${currentSelectedBuyer.name}?`)) return;
        }

        if (!isConfigured()) {
            alert("Vui lòng cấu hình WEB_APP_URL!");
            return;
        }

        document.body.style.cursor = 'wait';

        // Phân bổ số tiền trả cho các đơn nợ (từ cũ nhất đến mới nhất)
        let remainingPayment = amountToPay;
        const sortedTxAsc = [...currentSelectedBuyer.transactions].sort((a, b) => a.rawDate - b.rawDate);
        const updatesList = [];

        for (let i = 0; i < sortedTxAsc.length; i++) {
            if (remainingPayment <= 0 && !isFull) break;

            const t = sortedTxAsc[i];
            let currentDebt = 0;
            t.lines.forEach(l => {
                const status = (l.rawRow["Status"] || "").trim().toLowerCase();
                if (status !== "xong") {
                    const lineExpected = l.isVua ? (parseFloat(l.rawRow["Tiền Phải Thu"]) || 0) : ((parseFloat(l.rawRow["Doanh Thu Bông"]) || 0) || (parseFloat(l.rawRow["Tiền Phải Thu"]) || 0));
                    const linePaid = parseFloat(l.rawRow["Đã Thu"]) || 0;
                    currentDebt += Math.max(0, lineExpected - linePaid);
                }
            });
            // Nếu là Pay All (isFull), chúng ta vẫn xử lý t nếu nó chưa Xong hoàn toàn
            if (!isFull && currentDebt <= 0) continue;

            const amountForThisTx = isFull ? currentDebt : Math.min(currentDebt, remainingPayment);
            if (!isFull) remainingPayment -= amountForThisTx;

            let remainingForThisTx = amountForThisTx;
            const now = new Date();
            const dateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}`;
            const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

            t.lines.forEach(line => {
                const row = line.rawRow;
                const statusStr = (row["Status"] || "").toLowerCase();
                const isAlreadyDone = statusStr === "xong";

                // Lấy giá trị mong đợi và hiện tại
                const lineExpected = line.isVua ? (parseFloat(String(row["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0)
                    : (parseFloat(String(row["Doanh Thu Bông"] || "0").replace(/[^\d]/g, '')) || 0);
                const linePaid = parseFloat(String(row["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0;
                const lineDebt = lineExpected - linePaid;

                let payForThisLine = 0;
                let markAsDone = false;

                if (isFull) {
                    // Chế độ Thanh toán Hết: Luôn đánh dấu Xong cho các dòng chưa Xong
                    if (isAlreadyDone) return;
                    payForThisLine = Math.max(0, lineDebt);
                    markAsDone = true;
                } else {
                    // Chế độ Một phần: Chỉ xử lý nếu còn tiền và dòng chưa xong
                    if (isAlreadyDone || remainingForThisTx <= 0) return;
                    payForThisLine = Math.min(lineDebt, remainingForThisTx);
                    remainingForThisTx -= payForThisLine;
                    markAsDone = (linePaid + payForThisLine) >= lineExpected;
                }

                // Luôn cập nhật nếu phả trả thêm tiền hoặc nếu cần chuyển trạng thái sang Xong
                if (payForThisLine > 0 || markAsDone) {
                    const newPaidTotal = linePaid + payForThisLine;
                    const existingNote = row["Ghi Chú"] || "";
                    const now = new Date();
                    const fullDateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`;
                    const fullTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
                    const noteType = isFull ? "hết" : "một phần";
                    let finalNote = `Thanh toán ${noteType} ngày ${fullDateStr} ${fullTimeStr}`;

                    if (existingNote.trim() !== '') {
                        finalNote = existingNote + " | " + finalNote;
                    }


                    updatesList.push({
                        targetRow: row,
                        updates: {
                            "Đã Thu": newPaidTotal,
                            "Status": markAsDone ? "Xong" : "Chưa Xong",
                            "Ghi Chú": finalNote
                        }
                    });
                }
            });

        }

        try {
            const now = new Date();
            const fullDateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`;
            const fullTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
            const buyerName = currentSelectedBuyer.name;
            const buyerLoaiDT = currentSelectedBuyer.isVua ? "Vựa" : "Farm";

            if (isFull) {
                let settledTotal = 0;
                const tag = `[Chốt thanh toán ngày ${fullDateStr}]`;
                (farmData || []).forEach(r => {
                    if (String(r["Người Mua"] || "Khách Lẻ").trim() === buyerName &&
                        String(r["Status"] || "").trim().toLowerCase() !== "xong") {
                        const isVuaRow = String(r["Loại DT"] || "").trim() === "Vựa";
                        const rev = isVuaRow
                            ? (parseFloat(String(r["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0)
                            : ((parseFloat(String(r["Doanh Thu Bông"] || "0").replace(/[^\d]/g, '')) || 0) || (parseFloat(String(r["Tiền Phải Thu"] || "0").replace(/[^\d]/g, '')) || 0));
                        const paid = parseFloat(String(r["Đã Thu"] || "0").replace(/[^\d]/g, '')) || 0;
                        settledTotal += (rev - paid);
                        r["Status"] = "Xong";
                        r["Ghi Chú thu"] = appendTagToThuNote(r["Ghi Chú thu"], tag);
                    }
                });
                const bgId = enqueueDebtBgAction('bulkPay', {
                    action: "bulkPay",
                    buyerName: buyerName,
                    isAllDates: true
                });
                if (settledTotal > 0) {
                    farmData.unshift({
                        _sheetRowNumber: bgId,
                        "Ngày": fullDateStr,
                        "Status": "Xong",
                        "Người Mua": buyerName,
                        "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0, "Phân Loại Bông": "",
                        "Ghi Chú": "Thanh toán hết ngày " + fullDateStr,
                        "Đã Thu": settledTotal,
                        "Tiền Phải Thu": 0, "Ghi Chú thu": "", "Doanh Thu Khác": 0,
                        "Loại DT": buyerLoaiDT, "Chi Phí": 0, "Loại CP": "", "Ghi Chú Chi Phí": "",
                        parsedDate: new Date(now.getFullYear(), now.getMonth(), now.getDate())
                    });
                }
                showToast(`Đã thanh toán HẾT cho ${buyerName} (${formatCurrency(settledTotal)}) — Đang lưu ngầm!`, "success");
            } else {
                const partialNote = `Thanh toán một phần ngày ${fullDateStr} ${fullTimeStr}`;
                const rowData = {
                    "Ngày": fullDateStr,
                    "Status": "",
                    "Người Mua": buyerName,
                    "Số lượng": "",
                    "Giá": "",
                    "Doanh Thu Bông": "",
                    "Phân Loại Bông": "",
                    "Ghi Chú": partialNote,
                    "Đã Thu": amountToPay.toString(),
                    "Tiền Phải Thu": "",
                    "Ghi Chú Vựa thu": "",
                    "Doanh Thu Khác": "",
                    "Loại DT": buyerLoaiDT,
                    "Chi Phí": "",
                    "Loại CP": "",
                    "Ghi Chú Chi Phí": ""
                };
                const bgId = enqueueDebtBgAction('add', { action: "add", data: rowData });
                farmData.unshift({
                    _sheetRowNumber: bgId,
                    ...rowData,
                    "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0,
                    "Đã Thu": amountToPay, "Tiền Phải Thu": 0, "Doanh Thu Khác": 0, "Chi Phí": 0,
                    parsedDate: new Date(now.getFullYear(), now.getMonth(), now.getDate())
                });
                showToast(`Đã ghi nhận trả một phần ${formatCurrency(amountToPay)} — Đang lưu ngầm!`, "success");
            }

            refreshAllDebtViewsInstant();
        } catch (err) {
            console.error(err);
            alert("Lỗi khi xử lý thanh toán: " + err.message);
        } finally {
            document.body.style.cursor = 'default';
        }
    }


    const btnPayFull = document.getElementById('btn-pay-full');

    const btnPayPartial = document.getElementById('btn-pay-partial');
    if (btnPayFull) btnPayFull.addEventListener('click', () => processPayment(true));
    if (btnPayPartial) btnPayPartial.addEventListener('click', () => processPayment(false));

    // Chức năng Mua bông / lá / hàng hóa của khách để trừ nợ (tương tự Trả một phần)
    function showOffsetDebtModal(buyerName, totalDebt) {
        return new Promise((resolve) => {
            const modal = document.getElementById('modal-offset-debt');
            if (!modal) {
                resolve(null);
                return;
            }
            const titleEl = document.getElementById('modal-offset-title');
            const subtitleEl = document.getElementById('modal-offset-subtitle');
            const inputDate = document.getElementById('input-offset-date');
            const inputAmount = document.getElementById('input-offset-amount');
            const inputNote = document.getElementById('input-offset-note');
            const btnConfirm = document.getElementById('btn-confirm-offset');
            const btnCancel = document.getElementById('btn-cancel-offset');

            if (titleEl) titleEl.innerText = `Mua hàng trừ nợ — ${buyerName}`;
            if (subtitleEl) subtitleEl.innerHTML = `Tổng phải thu hiện tại: <b>${formatCurrency(totalDebt)}</b>`;

            const now = new Date();
            const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            if (inputDate) inputDate.value = todayIso;
            if (inputAmount) inputAmount.value = '';
            if (inputNote) inputNote.value = '';

            modal.style.display = 'flex';
            setTimeout(() => { if (inputAmount) inputAmount.focus(); }, 100);

            let cleanup;
            const onConfirm = () => {
                const amt = parseFloat(String(inputAmount.value || '').replace(/[^\d]/g, '')) || 0;
                const noteText = String(inputNote.value || '').trim();
                const dateVal = inputDate ? inputDate.value : todayIso;
                if (amt <= 0) {
                    alert("Vui lòng nhập số tiền trừ nợ hợp lệ (> 0)!");
                    if (inputAmount) inputAmount.focus();
                    return;
                }
                if (!noteText) {
                    alert("Vui lòng nhập nội dung ghi chú (số bông / lá / mặt hàng đã mua)!");
                    if (inputNote) inputNote.focus();
                    return;
                }
                cleanup();
                resolve({ amount: amt, note: noteText, dateIso: dateVal });
            };

            const onCancel = () => {
                cleanup();
                resolve(null);
            };

            cleanup = () => {
                modal.style.display = 'none';
                btnConfirm.removeEventListener('click', onConfirm);
                btnCancel.removeEventListener('click', onCancel);
            };

            btnConfirm.addEventListener('click', onConfirm);
            btnCancel.addEventListener('click', onCancel);
        });
    }

    async function processDebtOffset() {
        if (!isAuthorizedForDebt()) {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (!currentSelectedBuyer) return;
        const totalDebt = currentSelectedBuyer.totalDebt || 0;

        const formResult = await showOffsetDebtModal(currentSelectedBuyer.name, totalDebt);
        if (!formResult) return;

        const { amount, note, dateIso } = formResult;
        if (amount > totalDebt && totalDebt > 0) {
            if (!confirm(`Số tiền trừ nợ ${formatCurrency(amount)} lớn hơn tổng phải thu hiện tại (${formatCurrency(totalDebt)}). Bạn vẫn muốn tiếp tục?`)) {
                return;
            }
        }

        if (!isConfigured()) {
            alert("Vui lòng cấu hình WEB_APP_URL!");
            return;
        }

        let fullDateStr = '';
        if (dateIso && dateIso.includes('-')) {
            const [y, m, d] = dateIso.split('-');
            fullDateStr = `${d}/${m}/${y}`;
        } else {
            const now = new Date();
            fullDateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
        }

        const baseNote = note.toLowerCase().includes('trừ nợ') ? note : `Trừ nợ: ${note}`;
        const finalNote = appendEntryTimestamp(baseNote);

        try {
            const buyerName = currentSelectedBuyer.name;
            const buyerLoaiDT = currentSelectedBuyer.isVua ? "Vựa" : "Farm";
            const [ddP, mmP, yyP] = fullDateStr.split('/').map(Number);
            const offsetDateObj = new Date(yyP, mmP - 1, ddP);

            const rowData = {
                "Ngày": fullDateStr,
                "Status": "",
                "Người Mua": buyerName,
                "Số lượng": "",
                "Giá": "",
                "Doanh Thu Bông": "",
                "Phân Loại Bông": "",
                "Ghi Chú": finalNote,
                "Đã Thu": amount.toString(),
                "Tiền Phải Thu": "",
                "Ghi Chú Vựa thu": "",
                "Doanh Thu Khác": "",
                "Loại DT": buyerLoaiDT,
                "Chi Phí": "",
                "Loại CP": "",
                "Ghi Chú Chi Phí": ""
            };

            const bgId = enqueueDebtBgAction('add', { action: "add", data: rowData });
            farmData.unshift({
                _sheetRowNumber: bgId,
                ...rowData,
                "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0,
                "Đã Thu": amount, "Tiền Phải Thu": 0, "Doanh Thu Khác": 0, "Chi Phí": 0,
                parsedDate: offsetDateObj
            });

            showToast(`Đã ghi nhận trừ nợ ${formatCurrency(amount)} cho ${buyerName} — Đang lưu ngầm!`, "success");
            refreshAllDebtViewsInstant();
        } catch (err) {
            console.error(err);
            alert("Lỗi khi ghi nhận mua hàng trừ nợ: " + err.message);
        }
    }

    const btnOffsetDebt = document.getElementById('btn-offset-debt');
    if (btnOffsetDebt) btnOffsetDebt.addEventListener('click', processDebtOffset);

    // Chức năng Khách ứng tiền (Chi tiền mặt đưa khách -> Giảm Tiền Mặt Quỹ, Cộng thêm Công Nợ Phải Thu)
    function showCustomerAdvanceModal(buyerName, totalDebt) {
        return new Promise((resolve) => {
            const modal = document.getElementById('modal-customer-advance');
            if (!modal) { resolve(null); return; }

            const titleEl = document.getElementById('modal-advance-title');
            const subtitleEl = document.getElementById('modal-advance-subtitle');
            const inputDate = document.getElementById('input-advance-date');
            const inputAmount = document.getElementById('input-advance-amount');
            const inputNote = document.getElementById('input-advance-note');
            const btnConfirm = document.getElementById('btn-confirm-advance');
            const btnCancel = document.getElementById('btn-cancel-advance');

            if (titleEl) titleEl.innerText = `Khách ứng tiền — ${buyerName}`;
            if (subtitleEl) subtitleEl.innerHTML = `Công nợ hiện tại: <b>${formatCurrency(totalDebt)}</b> · Số tiền ứng sẽ cộng thêm vào công nợ và trừ tiền mặt quỹ`;

            const now = new Date();
            const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            if (inputDate) inputDate.value = todayIso;
            if (inputAmount) inputAmount.value = '';
            if (inputNote) inputNote.value = '';

            modal.style.display = 'flex';
            setTimeout(() => { if (inputAmount) inputAmount.focus(); }, 100);

            let cleanup;
            const onConfirm = () => {
                const amt = parseFloat(String(inputAmount.value || '').replace(/[^\d]/g, '')) || 0;
                const noteText = String(inputNote.value || '').trim();
                const dateVal = inputDate ? inputDate.value : todayIso;
                if (amt <= 0) {
                    alert("Vui lòng nhập số tiền khách ứng hợp lệ (> 0)!");
                    if (inputAmount) inputAmount.focus();
                    return;
                }
                cleanup();
                resolve({ amount: amt, note: noteText, dateIso: dateVal });
            };
            const onCancel = () => { cleanup(); resolve(null); };
            cleanup = () => {
                modal.style.display = 'none';
                btnConfirm.removeEventListener('click', onConfirm);
                btnCancel.removeEventListener('click', onCancel);
            };
            btnConfirm.addEventListener('click', onConfirm);
            btnCancel.addEventListener('click', onCancel);
        });
    }

    async function processCustomerAdvance() {
        if (!isAuthorizedForDebt()) {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (!currentSelectedBuyer) return;
        const totalDebt = currentSelectedBuyer.totalDebt || 0;

        const formResult = await showCustomerAdvanceModal(currentSelectedBuyer.name, totalDebt);
        if (!formResult) return;

        if (!isConfigured()) {
            alert("Vui lòng cấu hình WEB_APP_URL!");
            return;
        }

        const { amount, note, dateIso } = formResult;
        let fullDateStr = '';
        if (dateIso && dateIso.includes('-')) {
            const [y, m, d] = dateIso.split('-');
            fullDateStr = `${d}/${m}/${y}`;
        } else {
            const now = new Date();
            fullDateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
        }

        const baseNote = note
            ? (note.toLowerCase().includes('ứng tiền') ? note : `Khách ứng tiền: ${note}`)
            : 'Khách ứng tiền mặt';
        const finalNote = appendEntryTimestamp(baseNote);

        try {
            const buyerName = currentSelectedBuyer.name;
            const buyerLoaiDT = currentSelectedBuyer.isVua ? "Vựa" : "Farm";
            const [ddP, mmP, yyP] = fullDateStr.split('/').map(Number);
            const advDateObj = new Date(yyP, mmP - 1, ddP);
            const adjNote = `Khách ứng tiền (${buyerName})${note ? ': ' + note : ''}`;

            const rowData = {
                "Ngày": fullDateStr,
                "Status": "",
                "Người Mua": buyerName,
                "Số lượng": "",
                "Giá": "",
                "Doanh Thu Bông": "",
                "Phân Loại Bông": "Ứng tiền",
                "Ghi Chú": finalNote,
                "Đã Thu": "",
                "Tiền Phải Thu": amount.toString(),
                "Ghi Chú thu": "",
                "Doanh Thu Khác": "",
                "Loại DT": buyerLoaiDT,
                "Chi Phí": "",
                "Loại CP": "",
                "Ghi Chú Chi Phí": "",
                "Khoản Thu Chi Bất Thường": (-amount).toString(),
                "Ghi Chú Thu Chi Bất Thường": adjNote
            };

            const bgId = enqueueDebtBgAction('add', { action: "add", data: rowData });
            farmData.unshift({
                _sheetRowNumber: bgId,
                ...rowData,
                "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0,
                "Đã Thu": 0, "Tiền Phải Thu": amount, "Doanh Thu Khác": 0, "Chi Phí": 0,
                "Khoản Thu Chi Bất Thường": -amount,
                parsedDate: advDateObj
            });

            showToast(`Đã ghi nhận ${buyerName} ứng ${formatCurrency(amount)} (Cộng nợ & Trừ tiền mặt) — Đang lưu ngầm!`, "success");
            refreshAllDebtViewsInstant();
        } catch (err) {
            console.error(err);
            alert("Lỗi khi ghi nhận khách ứng tiền: " + err.message);
        }
    }

    const btnCustomerAdvance = document.getElementById('btn-customer-advance');
    if (btnCustomerAdvance) btnCustomerAdvance.addEventListener('click', processCustomerAdvance);

    const btnPaySelected = document.getElementById('btn-pay-selected');
    if (btnPaySelected) {
        btnPaySelected.addEventListener('click', async () => {
            if (!isAuthorizedForDebt()) {
                alert("Bạn không có quyền thực hiện thanh toán!");
                return;
            }
            if (!currentSelectedBuyer) return;

            const checkedBoxes = document.querySelectorAll('.tx-select-checkbox:checked');
            if (checkedBoxes.length === 0) {
                alert("Vui lòng chọn ít nhất một ngày giao dịch.");
                return;
            }

            const selectedTxKeys = Array.from(checkedBoxes).map(cb => cb.getAttribute('data-txkey'));
            const selectedTxList = currentSelectedBuyer.transactions.filter(t => selectedTxKeys.includes(t.key));

            let selectedExpected = 0;
            let selectedPaid = 0;
            selectedTxList.forEach(t => {
                selectedExpected += (t.totalExpected || 0);
                selectedPaid += (t.paid || 0);
            });
            let selectedDebt = selectedExpected - selectedPaid;

            if (selectedDebt <= 0) {
                alert("Các ngày đã chọn không có nợ cần thanh toán.");
                return;
            }

            if (!confirm(`Xác nhận thu HẾT nợ của ${selectedTxList.length} ngày đã chọn? (Tổng nợ còn phải thu: ${formatCurrency(selectedDebt)})`)) return;

            if (!isConfigured()) {
                alert("Vui lòng cấu hình WEB_APP_URL!");
                return;
            }

            try {
                const now = new Date();
                const todayStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
                const buyerName = currentSelectedBuyer.name;
                const buyerLoaiDT = currentSelectedBuyer.isVua ? "Vựa" : "Farm";
                const dateStrList = selectedTxList.map(t => t.dateStr);
                const shortDates = selectedTxList.map(t => {
                    const parts = t.dateStr.split('/');
                    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : t.dateStr;
                }).join(', ');
                const customNote = `Thanh toán cho ngày ${shortDates}`;
                const tag = `[Chốt thanh toán ngày ${todayStr}]`;

                (farmData || []).forEach(r => {
                    if (String(r["Người Mua"] || "Khách Lẻ").trim() === buyerName &&
                        String(r["Status"] || "").trim().toLowerCase() !== "xong" &&
                        r.parsedDate && dateStrList.includes(formatDateVietnamese(r.parsedDate))) {
                        r["Status"] = "Xong";
                        r["Ghi Chú thu"] = appendTagToThuNote(r["Ghi Chú thu"], tag);
                    }
                });

                const bgId = enqueueDebtBgAction('bulkPay', {
                    action: "bulkPay",
                    buyerName: buyerName,
                    dateStr: dateStrList,
                    customNote: customNote,
                    isAllDates: false
                });

                farmData.unshift({
                    _sheetRowNumber: bgId,
                    "Ngày": todayStr,
                    "Status": "Xong",
                    "Người Mua": buyerName,
                    "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0, "Phân Loại Bông": "",
                    "Ghi Chú": customNote,
                    "Đã Thu": selectedDebt,
                    "Tiền Phải Thu": 0, "Ghi Chú thu": "", "Doanh Thu Khác": 0,
                    "Loại DT": buyerLoaiDT, "Chi Phí": 0, "Loại CP": "", "Ghi Chú Chi Phí": "",
                    parsedDate: new Date(now.getFullYear(), now.getMonth(), now.getDate())
                });

                showToast(`Đã thu nợ ${selectedTxList.length} ngày (${formatCurrency(selectedDebt)}) — Đang lưu ngầm!`, "success");
                refreshAllDebtViewsInstant();
            } catch (err) {
                console.error(err);
                alert("Lỗi khi xử lý thanh toán các ngày đã chọn: " + err.message);
            }
        });
    }

    async function paySingleTransaction(t) {
        if (!isAuthorizedForDebt()) {
            alert("Bạn không có quyền thực hiện thanh toán!");
            return;
        }

        let remaining = 0;
        t.lines.forEach(l => {
            const status = (l.rawRow["Status"] || "").trim().toLowerCase();
            if (status !== "xong") {
                const lineExpected = l.isVua ? (parseFloat(l.rawRow["Tiền Phải Thu"]) || 0) : (parseFloat(l.rawRow["Doanh Thu Bông"]) || 0);
                const linePaid = parseFloat(l.rawRow["Đã Thu"]) || 0;
                remaining += Math.max(0, lineExpected - linePaid);
            }
        });
        const rawInput = await showPaymentModal(
            `Thanh toán ngày ${t.dateStr}`,
            `Số tiền phải thu còn lại: <b>${formatCurrency(remaining)}</b>\n\nNhập số tiền muốn thu (Mặc định: thu hết):`,
            formatMoneyStr(remaining)
        );

        if (rawInput === null) return; // Cancel

        const amountToPay = parseMoney(rawInput);
        if (amountToPay <= 0) {
            alert("Số tiền không hợp lệ.");
            return;
        }
        if (amountToPay > remaining) {
            if (!confirm(`Số tiền ${formatCurrency(amountToPay)} lớn hơn số tiền phải thu ${formatCurrency(remaining)}. Bạn vẫn muốn tiếp tục?`)) return;
        }

        if (!isConfigured()) {
            alert("Vui lòng cấu hình WEB_APP_URL!");
            return;
        }

        try {
            const isFull = amountToPay >= remaining;
            const now = new Date();
            const fullDateStr = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`;
            const fullTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
            const buyerName = currentSelectedBuyer.name;
            const buyerLoaiDT = currentSelectedBuyer.isVua ? "Vựa" : "Farm";

            if (isFull) {
                const tag = `[Đã chốt thanh toán ngày ${fullDateStr}]`;
                (farmData || []).forEach(r => {
                    if (String(r["Người Mua"] || "Khách Lẻ").trim() === buyerName &&
                        String(r["Status"] || "").trim().toLowerCase() !== "xong" &&
                        r.parsedDate && formatDateVietnamese(r.parsedDate) === t.dateStr) {
                        r["Status"] = "Xong";
                        r["Ghi Chú thu"] = appendTagToThuNote(r["Ghi Chú thu"], tag);
                    }
                });
                const bgId = enqueueDebtBgAction('recordPayment', {
                    action: "recordPayment",
                    buyerName: buyerName,
                    amount: amountToPay,
                    dateStr: t.dateStr,
                    isFull: true
                });
                farmData.unshift({
                    _sheetRowNumber: bgId,
                    "Ngày": fullDateStr,
                    "Status": "Xong",
                    "Người Mua": buyerName,
                    "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0, "Phân Loại Bông": "",
                    "Ghi Chú": "Thanh toán hết ngày " + fullDateStr,
                    "Đã Thu": amountToPay,
                    "Tiền Phải Thu": 0, "Ghi Chú thu": "", "Doanh Thu Khác": 0,
                    "Loại DT": buyerLoaiDT, "Chi Phí": 0, "Loại CP": "", "Ghi Chú Chi Phí": "",
                    parsedDate: new Date(now.getFullYear(), now.getMonth(), now.getDate())
                });
            } else {
                const partialNote = `Thanh toán một phần ngày ${fullDateStr} ${fullTimeStr}`;
                const rowData = {
                    "Ngày": fullDateStr,
                    "Status": "",
                    "Người Mua": buyerName,
                    "Số lượng": "",
                    "Giá": "",
                    "Doanh Thu Bông": "",
                    "Phân Loại Bông": "",
                    "Ghi Chú": partialNote,
                    "Đã Thu": amountToPay.toString(),
                    "Tiền Phải Thu": "",
                    "Ghi Chú Vựa thu": "",
                    "Doanh Thu Khác": "",
                    "Loại DT": buyerLoaiDT,
                    "Chi Phí": "",
                    "Loại CP": "",
                    "Ghi Chú Chi Phí": ""
                };
                const bgId = enqueueDebtBgAction('add', { action: "add", data: rowData });
                farmData.unshift({
                    _sheetRowNumber: bgId,
                    ...rowData,
                    "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0,
                    "Đã Thu": amountToPay, "Tiền Phải Thu": 0, "Doanh Thu Khác": 0, "Chi Phí": 0,
                    parsedDate: new Date(now.getFullYear(), now.getMonth(), now.getDate())
                });
            }

            showToast(`Đã ghi nhận ${formatCurrency(amountToPay)} — Đang lưu ngầm!`, "success");
            refreshAllDebtViewsInstant();
        } catch (err) {
            console.error(err);
            alert("Lỗi khi xử lý thanh toán: " + err.message);
        }
    }







    // Report Setup
    function syncMainToComparison() {
        const reportRangeSelect = document.getElementById('report-range');
        const reportMonthSelect = document.getElementById('report-month');
        const reportYearSelect = document.getElementById('report-year');

        const reportYearPrev = document.getElementById('report-year-prev');
        const reportMonthPrev = document.getElementById('report-month-prev');
        const reportQuarterPrev = document.getElementById('report-quarter-prev');

        if (!reportYearSelect || !reportYearPrev) return;

        // Auto-sync Month/Quarter when range changes, but keep the Comparison Year as is (usually -1)
        if (reportMonthSelect && reportMonthPrev) {
            reportMonthPrev.value = reportMonthSelect.value;
        }
        if (reportRangeSelect && reportQuarterPrev) {
            reportQuarterPrev.value = reportRangeSelect.value;
        }
    }

    const reportRangeSelect = document.getElementById('report-range');
    const reportMonthSelect = document.getElementById('report-month');
    const reportYearSelect = document.getElementById('report-year');
    const monthSelectContainer = document.getElementById('month-select-container');

    const cmpMonth1Select = document.getElementById('cmp-month1');
    const cmpMonth2Select = document.getElementById('cmp-month2');
    const cmpPeriodSelect = document.getElementById('cmp-period');

    if (reportRangeSelect) {
        reportRangeSelect.addEventListener('change', () => {
            const val = reportRangeSelect.value;
            const isMonth = val === 'month';
            const isQuarter = val.startsWith('q');
            const isDay = val === 'day';

            monthSelectContainer.style.display = (isMonth || val === 'ytd') ? 'flex' : 'none';
            const daySelectContainer = document.getElementById('day-select-container');
            if (daySelectContainer) {
                daySelectContainer.style.display = isDay ? 'flex' : 'none';
            }
            const yearSelectContainer = document.getElementById('year-select-container');
            if (yearSelectContainer) {
                yearSelectContainer.style.display = isDay ? 'none' : 'flex';
            }

            // Sync date values when switching report range
            if (isDay) {
                if (reportDateInput && reportYearSelect) {
                    const y = reportYearSelect.value;
                    const m = reportMonthSelect ? String(reportMonthSelect.value).padStart(2, '0') : '01';
                    let curDay = '01';
                    if (reportDateInput.value) {
                        const p = reportDateInput.value.split('-');
                        if (p.length === 3) curDay = p[2];
                    }
                    const maxDays = new Date(parseInt(y, 10), parseInt(m, 10), 0).getDate();
                    const validDay = String(Math.min(parseInt(curDay, 10) || 1, maxDays)).padStart(2, '0');
                    reportDateInput.value = `${y}-${m}-${validDay}`;
                }
            } else {
                if (reportDateInput && reportDateInput.value) {
                    const [y, m] = reportDateInput.value.split('-');
                    if (reportYearSelect && [...reportYearSelect.options].some(o => o.value === y)) {
                        reportYearSelect.value = y;
                        reportYearSelect.dispatchEvent(new Event('change'));
                    }
                    if (reportMonthSelect) {
                        reportMonthSelect.value = String(parseInt(m, 10));
                    }
                }
            }

            // Adjust chart displays
            document.getElementById('yearly-report-charts').style.display = (isMonth || isQuarter || isDay) ? 'none' : 'grid';
            document.getElementById('monthly-report-charts').style.display = (isMonth || isQuarter) ? 'grid' : 'none';

            // Daily special view: hide charts/insights, show daily detail list
            const insightsSection = document.querySelector('#view-report .report-insights-grid');
            const commonChartsSection = document.getElementById('common-report-charts');
            const dayDetailSection = document.getElementById('day-report-detail');
            if (isDay) {
                if (insightsSection) insightsSection.style.display = 'none';
                if (commonChartsSection) commonChartsSection.style.display = 'none';
                if (dayDetailSection) dayDetailSection.style.display = 'block';
            } else {
                if (insightsSection) insightsSection.style.display = '';
                if (commonChartsSection) commonChartsSection.style.display = '';
                if (dayDetailSection) dayDetailSection.style.display = 'none';
            }

            const chartTitleSpan = document.querySelector('#monthly-report-charts h2 span');
            if (chartTitleSpan) {
                if (val === 'day') {
                    chartTitleSpan.innerText = 'Báo Cáo Kết Quả Kinh Doanh Ngày';
                } else if (val === 'month') {
                    chartTitleSpan.innerText = 'Báo Cáo Kết Quả Kinh Doanh Tháng';
                } else if (val === 'ytd') {
                    chartTitleSpan.innerText = 'Báo Cáo Kết Quả Kinh Doanh Luỹ Kế (YTD)';
                } else if (val.startsWith('q')) {
                    chartTitleSpan.innerText = 'Báo Cáo Kết Quả Kinh Doanh Quý';
                } else {
                    chartTitleSpan.innerText = 'Báo Cáo Kết Quả Kinh Doanh Năm';
                }
            }

            const kpiLabels = document.querySelectorAll('.kpi-cards h3');
            kpiLabels.forEach(label => {
                let context = val === 'day' ? 'T.Ngày' : (val === 'month' ? 'T.Tháng' : (val.startsWith('q') ? 'T.Quý' : (val === 'ytd' ? 'Luỹ Kế (YTD)' : 'T.Năm')));
                label.innerText = label.innerText.replace(/T\.(Tháng|Năm|Quý|Ngày)|Luỹ Kế \(YTD\)/g, context);
            });
            updateDashboard();
            syncMainToComparison();
        });
    }

    const reportDateInput = document.getElementById('report-date');
    if (reportDateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        reportDateInput.value = `${yyyy}-${mm}-${dd}`;

        const handleDateChange = () => {
            if (reportDateInput && reportDateInput.value) {
                const parts = reportDateInput.value.split('-');
                if (parts.length === 3) {
                    const [y, m] = parts;
                    if (reportYearSelect && [...reportYearSelect.options].some(o => o.value === y)) {
                        reportYearSelect.value = y;
                        reportYearSelect.dispatchEvent(new Event('change'));
                    }
                    if (reportMonthSelect) {
                        reportMonthSelect.value = String(parseInt(m, 10));
                    }
                }
            }
            updateDashboard();
            syncMainToComparison();
        };
        reportDateInput.addEventListener('change', handleDateChange);
        reportDateInput.addEventListener('input', handleDateChange);
    }

    if (reportMonthSelect) {
        reportMonthSelect.addEventListener('change', () => {
            updateDashboard();
            syncMainToComparison();
        });
    }

    // ── Prev / Next navigation buttons ──────────────────────────────────────
    // Helper: trigger refresh
    const refreshReport = () => { updateDashboard(); syncMainToComparison(); };

    // --- Day navigation ---
    const prevDayBtn = document.getElementById('prev-day-btn');
    const nextDayBtn = document.getElementById('next-day-btn');
    if (prevDayBtn && nextDayBtn && reportDateInput) {
        const shiftDay = (delta) => {
            if (!reportDateInput.value) return;
            const d = new Date(reportDateInput.value + 'T00:00:00');
            d.setDate(d.getDate() + delta);
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            reportDateInput.value = `${yyyy}-${mm}-${dd}`;
            if (reportYearSelect && [...reportYearSelect.options].some(o => o.value === String(yyyy))) {
                reportYearSelect.value = String(yyyy);
                reportYearSelect.dispatchEvent(new Event('change'));
            }
            if (reportMonthSelect) {
                reportMonthSelect.value = String(parseInt(mm, 10));
            }
            refreshReport();
        };
        prevDayBtn.addEventListener('click', () => shiftDay(-1));
        nextDayBtn.addEventListener('click', () => shiftDay(+1));
    }

    // --- Month navigation ---
    const prevMonthBtn = document.getElementById('prev-month-btn');
    const nextMonthBtn = document.getElementById('next-month-btn');
    if (prevMonthBtn && nextMonthBtn && reportMonthSelect) {
        const shiftMonth = (delta) => {
            let m = parseInt(reportMonthSelect.value, 10) + delta;
            if (m < 1) {
                m = 12;
                // Also go to previous year
                if (reportYearSelect) {
                    const curYear = parseInt(reportYearSelect.value, 10);
                    const prevYearOpt = [...reportYearSelect.options].find(o => parseInt(o.value, 10) === curYear - 1);
                    if (prevYearOpt) { reportYearSelect.value = String(curYear - 1); }
                }
            } else if (m > 12) {
                m = 1;
                // Also go to next year
                if (reportYearSelect) {
                    const curYear = parseInt(reportYearSelect.value, 10);
                    const nextYearOpt = [...reportYearSelect.options].find(o => parseInt(o.value, 10) === curYear + 1);
                    if (nextYearOpt) { reportYearSelect.value = String(curYear + 1); }
                }
            }
            reportMonthSelect.value = String(m);
            refreshReport();
        };
        prevMonthBtn.addEventListener('click', () => shiftMonth(-1));
        nextMonthBtn.addEventListener('click', () => shiftMonth(+1));
    }

    // --- Year navigation (list sorted descending: index 0 = newest year) ---
    const prevYearBtn = document.getElementById('prev-year-btn');
    const nextYearBtn = document.getElementById('next-year-btn');
    if (prevYearBtn && nextYearBtn && reportYearSelect) {
        const updateYearNavBtns = () => {
            const opts = [...reportYearSelect.options];
            const idx = reportYearSelect.selectedIndex;
            // prev (left) = older year = higher index; disable when at last (oldest)
            prevYearBtn.disabled = (idx >= opts.length - 1);
            // next (right) = newer year = lower index; disable when at first (newest)
            nextYearBtn.disabled = (idx <= 0);
        };
        const shiftYear = (delta) => {
            const opts = [...reportYearSelect.options];
            const idx = reportYearSelect.selectedIndex + delta;
            if (idx >= 0 && idx < opts.length) {
                reportYearSelect.selectedIndex = idx;
                updateYearNavBtns();
                refreshReport();
            }
        };
        // prev (left <) = go to older = higher index = +1
        prevYearBtn.addEventListener('click', () => shiftYear(+1));
        // next (right >) = go to newer = lower index = -1
        nextYearBtn.addEventListener('click', () => shiftYear(-1));
        reportYearSelect.addEventListener('change', updateYearNavBtns);
        updateYearNavBtns();
    }

    // --- Cashflow Year navigation (Thời điểm 1) ---
    const prevCfYearBtn = document.getElementById('prev-cf-year-btn');
    const nextCfYearBtn = document.getElementById('next-cf-year-btn');
    const cfYearSel = document.getElementById('cashflow-year');
    if (prevCfYearBtn && nextCfYearBtn && cfYearSel) {
        const updateCfYearBtns = () => {
            prevCfYearBtn.disabled = (cfYearSel.selectedIndex >= cfYearSel.options.length - 1);
            nextCfYearBtn.disabled = (cfYearSel.selectedIndex <= 0);
        };
        const shiftCfYear = (delta) => {
            const newIdx = cfYearSel.selectedIndex + delta;
            if (newIdx >= 0 && newIdx < cfYearSel.options.length) {
                cfYearSel.selectedIndex = newIdx;
                updateCfYearBtns();
                cfYearSel.dispatchEvent(new Event('change'));
            }
        };
        // left < = older year = +1 index
        prevCfYearBtn.addEventListener('click', () => shiftCfYear(+1));
        // right > = newer year = -1 index
        nextCfYearBtn.addEventListener('click', () => shiftCfYear(-1));
        cfYearSel.addEventListener('change', updateCfYearBtns);
    }

    // --- Cashflow Month navigation (Thời điểm 1) ---
    const prevCfMonthBtn = document.getElementById('prev-cf-month-btn');
    const nextCfMonthBtn = document.getElementById('next-cf-month-btn');
    const cfMonthSel = document.getElementById('cashflow-month');
    if (prevCfMonthBtn && nextCfMonthBtn && cfMonthSel) {
        const shiftCfMonth = (delta) => {
            const opts = [...cfMonthSel.options];
            const curIdx = cfMonthSel.selectedIndex;
            let newIdx = curIdx + delta;
            // wrap around (skip 'all'=index 0 when navigating)
            if (newIdx < 0) newIdx = opts.length - 1;
            if (newIdx >= opts.length) newIdx = 0;
            cfMonthSel.selectedIndex = newIdx;
            cfMonthSel.dispatchEvent(new Event('change'));
        };
        prevCfMonthBtn.addEventListener('click', () => shiftCfMonth(-1));
        nextCfMonthBtn.addEventListener('click', () => shiftCfMonth(+1));
    }

    // --- Cashflow Year navigation (Thời điểm 2) ---
    const prevCfYear2Btn = document.getElementById('prev-cf-year2-btn');
    const nextCfYear2Btn = document.getElementById('next-cf-year2-btn');
    const cfYearSel2 = document.getElementById('cashflow-year-2');
    if (prevCfYear2Btn && nextCfYear2Btn && cfYearSel2) {
        const updateCfYear2Btns = () => {
            prevCfYear2Btn.disabled = (cfYearSel2.selectedIndex >= cfYearSel2.options.length - 1);
            nextCfYear2Btn.disabled = (cfYearSel2.selectedIndex <= 0);
        };
        const shiftCfYear2 = (delta) => {
            const newIdx = cfYearSel2.selectedIndex + delta;
            if (newIdx >= 0 && newIdx < cfYearSel2.options.length) {
                cfYearSel2.selectedIndex = newIdx;
                updateCfYear2Btns();
                cfYearSel2.dispatchEvent(new Event('change'));
            }
        };
        // left < = older year = +1 index
        prevCfYear2Btn.addEventListener('click', () => shiftCfYear2(+1));
        // right > = newer year = -1 index
        nextCfYear2Btn.addEventListener('click', () => shiftCfYear2(-1));
        cfYearSel2.addEventListener('change', updateCfYear2Btns);
    }

    // --- Cashflow Month navigation (Thời điểm 2) ---
    const prevCfMonth2Btn = document.getElementById('prev-cf-month2-btn');
    const nextCfMonth2Btn = document.getElementById('next-cf-month2-btn');
    const cfMonthSel2 = document.getElementById('cashflow-month-2');
    if (prevCfMonth2Btn && nextCfMonth2Btn && cfMonthSel2) {
        const shiftCfMonth2 = (delta) => {
            const opts = [...cfMonthSel2.options];
            let newIdx = cfMonthSel2.selectedIndex + delta;
            if (newIdx < 0) newIdx = opts.length - 1;
            if (newIdx >= opts.length) newIdx = 0;
            cfMonthSel2.selectedIndex = newIdx;
            cfMonthSel2.dispatchEvent(new Event('change'));
        };
        prevCfMonth2Btn.addEventListener('click', () => shiftCfMonth2(-1));
        nextCfMonth2Btn.addEventListener('click', () => shiftCfMonth2(+1));
    }
    // ────────────────────────────────────────────────────────────────────────


    const kpiExpenseCard = document.getElementById('kpi-card-expense');
    if (kpiExpenseCard) {
        kpiExpenseCard.addEventListener('click', () => {
            const chartCard = document.getElementById('expense-distribution-card');
            if (chartCard) {
                chartCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Add highlight effect
                chartCard.style.transition = 'border-color 0.3s ease, box-shadow 0.3s ease';
                chartCard.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                chartCard.style.boxShadow = '0 0 20px rgba(239, 68, 68, 0.2)';
                setTimeout(() => {
                    chartCard.style.borderColor = '';
                    chartCard.style.boxShadow = '';
                }, 1500);
            }
        });
    }

    if (cmpPeriodSelect) {
        cmpPeriodSelect.addEventListener('change', () => {
            const isIndividualMonth = cmpPeriodSelect.value === 'month';
            if (cmpMonth1Select) cmpMonth1Select.style.display = isIndividualMonth ? 'block' : 'none';
            if (cmpMonth2Select) cmpMonth2Select.style.display = isIndividualMonth ? 'block' : 'none';
            updateComparison();
        });
    }
    if (cmpMonth1Select) cmpMonth1Select.addEventListener('change', updateComparison);
    if (cmpMonth2Select) cmpMonth2Select.addEventListener('change', updateComparison);

    // Toggle Comparison Button & Sync logic
    const toggleCmpBtn = document.getElementById('toggle-comparison-btn');
    if (toggleCmpBtn) {
        toggleCmpBtn.addEventListener('click', () => {
            const unifiedControls = document.getElementById('unified-cmp-controls');
            const btnSpan = toggleCmpBtn.querySelector('span');
            const icon = toggleCmpBtn.querySelector('i');

            if (unifiedControls.style.display === 'none' || !unifiedControls.style.display) {
                // OPEN MODE
                unifiedControls.style.display = 'flex';
                toggleCmpBtn.style.backgroundColor = 'var(--primary-color)';
                toggleCmpBtn.style.color = 'white';
                if (btnSpan) btnSpan.innerText = "Đóng so sánh";
                if (icon) { icon.className = "fa-solid fa-xmark"; }

                // Set default comparison year/month if not set
                const mainYear = document.getElementById('report-year').value;
                const mainMonth = document.getElementById('report-month').value;
                const reportYearPrev = document.getElementById('report-year-prev');
                const reportMonthPrev = document.getElementById('report-month-prev');

                if (reportYearPrev && !reportYearPrev.value) reportYearPrev.value = parseInt(mainYear) - 1;
                if (reportMonthPrev && !reportMonthPrev.value) reportMonthPrev.value = mainMonth;
                const reportQuarterPrev = document.getElementById('report-quarter-prev');
                if (reportQuarterPrev && !reportQuarterPrev.value) reportQuarterPrev.value = document.getElementById('report-range').value;

                updateDashboard();
            } else {
                // CLOSE MODE
                unifiedControls.style.display = 'none';
                toggleCmpBtn.style.backgroundColor = '#f1f5f9';
                toggleCmpBtn.style.color = '#475569';
                if (btnSpan) btnSpan.innerText = "So sánh khác";
                if (icon) { icon.className = "fa-solid fa-calendar-days"; }
                updateDashboard();
            }
        });
    }

    // New unified baseline listeners
    const reportYearPrev = document.getElementById('report-year-prev');
    const reportMonthPrev = document.getElementById('report-month-prev');
    const reportQuarterPrev = document.getElementById('report-quarter-prev');
    if (reportYearPrev) reportYearPrev.addEventListener('change', updateDashboard);
    if (reportMonthPrev) reportMonthPrev.addEventListener('change', updateDashboard);
    if (reportQuarterPrev) reportQuarterPrev.addEventListener('change', updateDashboard);
    function populateYears() {
        const yearSelect = document.getElementById('report-year');
        const cmpY1Select = document.getElementById('cmp-year1');
        const cmpY2Select = document.getElementById('cmp-year2');
        const prevYearSelect = document.getElementById('report-year-prev');
        const cfYearSelect = document.getElementById('cashflow-year');
        const cfYearSelect2 = document.getElementById('cashflow-year-2');
        const annualRatiosYearSelect = document.getElementById('financial-ratios-year');

        const years = new Set();
        farmData.forEach(row => {
            if (row.parsedDate && !isNaN(row.parsedDate.getTime())) {
                years.add(row.parsedDate.getFullYear());
            }
        });

        const sortedYears = Array.from(years).sort((a, b) => b - a);
        const allYearSelectors = [yearSelect, cmpY1Select, cmpY2Select, prevYearSelect, cfYearSelect, cfYearSelect2, annualRatiosYearSelect];

        allYearSelectors.forEach(sel => {
            if (!sel) return;
            sel.innerHTML = sortedYears.map(y => `<option value="${y}">${y}</option>`).join('');
        });

        const currentYear = new Date().getFullYear();
        const currentMonthNum = new Date().getMonth() + 1;

        if (years.has(currentYear)) {
            if (yearSelect) yearSelect.value = currentYear;
            if (annualRatiosYearSelect) annualRatiosYearSelect.value = currentYear;

            const monthSelect = document.getElementById('report-month');
            if (monthSelect) monthSelect.value = currentMonthNum;

            if (cmpY2Select) cmpY2Select.value = currentYear;

            const cfMonthSelect = document.getElementById('cashflow-month');
            const cfMonthSelect2 = document.getElementById('cashflow-month-2');

            if (cfYearSelect) cfYearSelect.value = currentYear;
            if (cfMonthSelect) cfMonthSelect.value = currentMonthNum.toString();

            if (cfYearSelect2) cfYearSelect2.value = years.has(currentYear - 1) ? currentYear - 1 : currentYear;
            if (cfMonthSelect2) cfMonthSelect2.value = currentMonthNum.toString();

            // set y1 to previous year if available
            if (cmpY1Select) {
                cmpY1Select.value = years.has(currentYear - 1) ? currentYear - 1 : currentYear;
            }

            // Set Dashboard Baseline (Report Prev) defaults to same period last year
            const reportYearPrev = document.getElementById('report-year-prev');
            const reportMonthPrev = document.getElementById('report-month-prev');
            if (reportYearPrev) {
                reportYearPrev.value = years.has(currentYear - 1) ? currentYear - 1 : currentYear;
            }
            if (reportMonthPrev) {
                reportMonthPrev.value = currentMonthNum;
            }
        }

        // Re-sync year nav button disabled states after options are populated
        // (years sorted descending: prev/left=older=higher index, next/right=newer=lower index)
        const _prevYearBtn = document.getElementById('prev-year-btn');
        const _nextYearBtn = document.getElementById('next-year-btn');
        if (_prevYearBtn && _nextYearBtn && yearSelect) {
            const _idx = yearSelect.selectedIndex;
            const _len = yearSelect.options.length;
            _prevYearBtn.disabled = (_idx >= _len - 1); // disable left when at oldest (last index)
            _nextYearBtn.disabled = (_idx <= 0);        // disable right when at newest (index 0)
        }

        // Re-sync cashflow year nav buttons
        const _prevCfYearBtn = document.getElementById('prev-cf-year-btn');
        const _nextCfYearBtn = document.getElementById('next-cf-year-btn');
        if (_prevCfYearBtn && _nextCfYearBtn && cfYearSelect) {
            const _idx2 = cfYearSelect.selectedIndex;
            const _len2 = cfYearSelect.options.length;
            _prevCfYearBtn.disabled = (_idx2 >= _len2 - 1);
            _nextCfYearBtn.disabled = (_idx2 <= 0);
        }
        const _prevCfYear2Btn = document.getElementById('prev-cf-year2-btn');
        const _nextCfYear2Btn = document.getElementById('next-cf-year2-btn');
        if (_prevCfYear2Btn && _nextCfYear2Btn && cfYearSelect2) {
            const _idx3 = cfYearSelect2.selectedIndex;
            const _len3 = cfYearSelect2.options.length;
            _prevCfYear2Btn.disabled = (_idx3 >= _len3 - 1);
            _nextCfYear2Btn.disabled = (_idx3 <= 0);
        }
    }

    // 5. Dashboard & Reports Logic
    function updateDashboard() {
        const yearSelect = document.getElementById('report-year');
        const monthSelect = document.getElementById('report-month');
        const filterSelect = document.getElementById('report-filter');
        const rangeSelect = document.getElementById('report-range');

        function getPeriodElapsedRatio(selectedYear, selectedMonth, rangeVal) {
            const now = new Date();
            const curYear = now.getFullYear();
            const curMonth = now.getMonth() + 1;
            const curDay = now.getDate();

            if (rangeVal === 'day') return 1;
            if (selectedYear < curYear) return 1;
            if (selectedYear > curYear) return 0;

            if (rangeVal === 'month') {
                if (selectedMonth < curMonth) return 1;
                if (selectedMonth > curMonth) return 0;
                const daysInMonth = new Date(curYear, curMonth, 0).getDate();
                return Math.max(0.01, Math.min(1, curDay / daysInMonth));
            } else if (rangeVal.startsWith('q')) {
                const qNum = parseInt(rangeVal.substring(1));
                const curQ = Math.ceil(curMonth / 3);
                if (qNum < curQ) return 1;
                if (qNum > curQ) return 0;

                const qStartMonth = (qNum - 1) * 3 + 1;
                let elapsedDays = 0;
                let totalDays = 0;
                for (let m = qStartMonth; m < qStartMonth + 3; m++) {
                    const daysInM = new Date(curYear, m, 0).getDate();
                    totalDays += daysInM;
                    if (m < curMonth) {
                        elapsedDays += daysInM;
                    } else if (m === curMonth) {
                        elapsedDays += curDay;
                    }
                }
                return Math.max(0.01, Math.min(1, elapsedDays / totalDays));
            } else {
                const curYearStart = new Date(curYear, 0, 1);
                const isLeap = (curYear % 4 === 0 && curYear % 100 !== 0) || (curYear % 400 === 0);
                const totalDays = isLeap ? 366 : 365;
                const diff = now - curYearStart;
                const oneDay = 1000 * 60 * 60 * 24;
                const elapsedDays = Math.floor(diff / oneDay) + 1;
                return Math.max(0.01, Math.min(1, elapsedDays / totalDays));
            }
        }

        function checkIsBeforeOrOnRelativeDay(d, selectedYear, selectedMonth, rangeVal) {
            const now = new Date();
            const curYear = now.getFullYear();
            const curMonth = now.getMonth() + 1;
            const curDay = now.getDate();

            if (selectedYear < curYear) return true;
            if (selectedYear > curYear) return false;

            const rowMonth = d.getMonth() + 1;
            const rowDay = d.getDate();

            if (rangeVal === 'day') {
                let selectedDay = now.getDate();
                const dateInput = document.getElementById('report-date');
                if (dateInput && dateInput.value) {
                    const parts = dateInput.value.split('-');
                    if (parts.length === 3) {
                        selectedDay = parseInt(parts[2], 10);
                    }
                }
                return rowDay <= selectedDay;
            } else if (rangeVal === 'month') {
                if (selectedMonth < curMonth) return true;
                if (selectedMonth > curMonth) return false;
                return rowDay <= curDay;
            } else if (rangeVal === 'ytd') {
                if (rowMonth < curMonth) return true;
                if (rowMonth === curMonth) return rowDay <= curDay;
                return false;
            } else if (rangeVal.startsWith('q')) {
                const qNum = parseInt(rangeVal.substring(1));
                const curQ = Math.ceil(curMonth / 3);
                if (qNum < curQ) return true;
                if (qNum > curQ) return false;

                function getQuarterDayOffset(date, targetQ) {
                    const year = date.getFullYear();
                    const qStartMonth = (targetQ - 1) * 3;
                    const qStart = new Date(year, qStartMonth, 1);
                    const diff = date - qStart;
                    const oneDay = 1000 * 60 * 60 * 24;
                    return Math.floor(diff / oneDay) + 1;
                }
                const rowQ = Math.ceil(rowMonth / 3);
                return getQuarterDayOffset(d, rowQ) <= getQuarterDayOffset(now, curQ);
            } else {
                const curYearStart = new Date(curYear, 0, 1);
                const diffNow = now - curYearStart;
                const oneDay = 1000 * 60 * 60 * 24;
                const elapsedDaysNow = Math.floor(diffNow / oneDay) + 1;

                const rowYearStart = new Date(d.getFullYear(), 0, 1);
                const diffRow = d - rowYearStart;
                const elapsedDaysRow = Math.floor(diffRow / oneDay) + 1;

                return elapsedDaysRow <= elapsedDaysNow;
            }
        }

        if (!yearSelect.options.length) populateYears();

        let selectedYear = parseInt(yearSelect.value) || new Date().getFullYear();
        let selectedMonth = parseInt(monthSelect.value) || (new Date().getMonth() + 1);
        let selectedDay = new Date().getDate();

        const reportType = filterSelect ? filterSelect.value : "Chung";
        const rangeVal = rangeSelect ? rangeSelect.value : 'month';
        const isMonthlyRange = rangeVal === 'month';
        const isQuarterRange = rangeVal.startsWith('q');
        const isYtdRange = rangeVal === 'ytd';
        const isDayRange = rangeVal === 'day';

        const dateInput = document.getElementById('report-date');
        if (isDayRange && dateInput && dateInput.value) {
            const parts = dateInput.value.split('-');
            if (parts.length === 3) {
                selectedYear = parseInt(parts[0], 10);
                selectedMonth = parseInt(parts[1], 10);
                selectedDay = parseInt(parts[2], 10);
            }
        }

        // Baseline determination (default is same period last year)
        let baselineYear = selectedYear - 1;
        let baselineMonth = selectedMonth;
        let baselineDay = selectedDay;
        let baselineQuarter = isQuarterRange ? rangeVal : null;

        const customCmpBox = document.getElementById('unified-cmp-controls');
        if (customCmpBox && customCmpBox.style.display !== 'none') {
            const yPrev = document.getElementById('report-year-prev');
            const mPrev = document.getElementById('report-month-prev');
            const qPrev = document.getElementById('report-quarter-prev');
            if (yPrev) baselineYear = parseInt(yPrev.value);
            if (mPrev && (isMonthlyRange || isYtdRange || isDayRange)) baselineMonth = parseInt(mPrev.value);
            if (qPrev && isQuarterRange) baselineQuarter = qPrev.value;
        }

        let totalQty = 0, totalRevenue = 0, totalExpense = 0;
        let prevQty = 0, prevRevenue = 0, prevExpense = 0;
        let prevQtyToDate = 0, prevRevenueToDate = 0, prevExpenseToDate = 0;
        let prevSalaryFull = 0, prevSalaryToDate = 0;

        const statement = {
            revFarm: 0, revCompany: 0, revVua: 0,
            expensed: 0, chiPhiKhac: 0, phanBon: 0, thuoc: 0, luong: 0, lai: 0, vatTu: 0, muaBong: 0,
            vanChuyen: 0, vanHanh: 0,
            totalRev: 0, totalExp: 0, netProfit: 0
        };

        const yearlyMonthlyData = Array.from({ length: 12 }, () => ({ qty: 0, revenue: 0, expense: 0 }));
        const dailyData = [];
        const quarterData = [
            { qty: 0, revFarm: 0, revVua: 0, revCompany: 0, expense: 0 },
            { qty: 0, revFarm: 0, revVua: 0, revCompany: 0, expense: 0 },
            { qty: 0, revFarm: 0, revVua: 0, revCompany: 0, expense: 0 }
        ];

        farmData.forEach(row => {
            const d = row.parsedDate;
            if (!d || isNaN(d.getTime())) return;

            const rowYear = d.getFullYear();
            const rowMonth = d.getMonth() + 1;

            let isCurr = false;
            let isPrev = false;

            if (isQuarterRange) {
                const qTarget = baselineQuarter || rangeVal;
                let inCurrQ = false;
                if (rangeVal === 'q1' && rowMonth >= 1 && rowMonth <= 3) inCurrQ = true;
                if (rangeVal === 'q2' && rowMonth >= 4 && rowMonth <= 6) inCurrQ = true;
                if (rangeVal === 'q3' && rowMonth >= 7 && rowMonth <= 9) inCurrQ = true;
                if (rangeVal === 'q4' && rowMonth >= 10 && rowMonth <= 12) inCurrQ = true;

                let inPrevQ = false;
                if (qTarget === 'q1' && rowMonth >= 1 && rowMonth <= 3) inPrevQ = true;
                if (qTarget === 'q2' && rowMonth >= 4 && rowMonth <= 6) inPrevQ = true;
                if (qTarget === 'q3' && rowMonth >= 7 && rowMonth <= 9) inPrevQ = true;
                if (qTarget === 'q4' && rowMonth >= 10 && rowMonth <= 12) inPrevQ = true;

                if (inCurrQ && rowYear === selectedYear) isCurr = true;
                if (inPrevQ && rowYear === baselineYear) isPrev = true;
            } else if (isDayRange) {
                if (rowYear === selectedYear && rowMonth === selectedMonth && d.getDate() === selectedDay) isCurr = true;
                if (rowYear === baselineYear && rowMonth === baselineMonth && d.getDate() === baselineDay) isPrev = true;
            } else if (isMonthlyRange) {
                if (rowYear === selectedYear && rowMonth === selectedMonth) isCurr = true;
                if (rowYear === baselineYear && rowMonth === baselineMonth) isPrev = true;
            } else if (isYtdRange) {
                if (rowYear === selectedYear && rowMonth >= 1 && rowMonth <= selectedMonth) isCurr = true;
                if (rowYear === baselineYear && rowMonth >= 1 && rowMonth <= baselineMonth) isPrev = true;
            } else { // Yearly
                if (rowYear === selectedYear) isCurr = true;
                if (rowYear === baselineYear) isPrev = true;
            }

            if (!isCurr && !isPrev) return;

            const typeDT = (row["Loại DT"] || "").trim();
            const isCompany = typeDT === "Company";
            const isVua = typeDT.toLowerCase().includes("vựa") || typeDT.toLowerCase().includes("vua");
            const isFarm = typeDT === "Farm" || typeDT === "";
            const loaiCP = (row["Loại CP"] || "").trim();

            const rawQty = parseFloat(row["Số lượng"]) || 0;
            const dtBong = parseFloat(row["Doanh Thu Bông"]) || 0;
            const dtKhac = parseFloat(row["Doanh Thu Khác"]) || 0;
            const chiPhi = parseFloat(row["Chi Phí"]) || 0;

            let rev = 0, exp = 0, q = 0;
            const isExpenseCompany = (loaiCP === "Expensed");
            const isExpenseVua = (loaiCP === "Vật Tư KD" || loaiCP === "Vận Chuyển" || loaiCP === "Mua Bông");
            const isExpenseFarm = (!isExpenseCompany && !isExpenseVua);

            if (reportType === "Company") {
                if (isCompany) rev = dtKhac;
                if (isExpenseCompany) exp = chiPhi;
            } else if (reportType === "Vựa") {
                if (isVua) rev = dtKhac;
                if (isExpenseVua) exp = chiPhi;
            } else if (reportType === "Farm") {
                rev = dtBong + (isFarm ? dtKhac : 0);
                q = rawQty;
                if (isExpenseFarm) exp = chiPhi;
            } else {
                q = rawQty; rev = dtBong + dtKhac; exp = chiPhi;
            }

            if (isCurr) {
                totalQty += q; totalRevenue += rev; totalExpense += exp;

                statement.revFarm += dtBong + (isFarm ? dtKhac : 0);
                statement.revCompany += dtBong + (isCompany ? dtKhac : 0);
                if (isVua) statement.revVua += dtKhac;

                // Use lowercase comparison to match actual sheet data values (same as cashflow builder)
                const loaiCPLow = loaiCP.toLowerCase();
                if (loaiCPLow === "expensed") statement.expensed += chiPhi;
                else if (loaiCPLow === "phân" || loaiCPLow === "phan") statement.phanBon += chiPhi;
                else if (loaiCPLow === "thuốc" || loaiCPLow === "thuoc") statement.thuoc += chiPhi;
                else if (loaiCPLow === "công" || loaiCPLow === "cong") statement.luong += chiPhi;
                else if (loaiCPLow === "lãi" || loaiCPLow === "lai") statement.lai += chiPhi;
                else if (loaiCPLow === "vật tư" || loaiCPLow === "vat tu" || loaiCPLow === "vật tư kd" || loaiCPLow === "vat tu kd") statement.vatTu += chiPhi;
                else if (loaiCPLow === "mua bông" || loaiCPLow === "mua bong") statement.muaBong += chiPhi;
                else if (loaiCPLow === "vận chuyển" || loaiCPLow === "van chuyen") statement.vanChuyen += chiPhi;
                else if (loaiCPLow === "chi phí khác" || loaiCPLow === "chi phi khac") statement.chiPhiKhac += chiPhi;
                else if (chiPhi > 0) statement.chiPhiKhac += chiPhi; // catch-all → Chi phí khác

                if (!isMonthlyRange && !isQuarterRange) {
                    yearlyMonthlyData[d.getMonth()].qty += q;
                    yearlyMonthlyData[d.getMonth()].revenue += rev;
                    yearlyMonthlyData[d.getMonth()].expense += exp;
                } else if (isMonthlyRange) {
                    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
                    if (dailyData.length === 0) {
                        for (let i = 0; i < daysInMonth; i++) dailyData.push({ qty: 0, revFarm: 0, revVua: 0, revCompany: 0, expense: 0 });
                    }
                    const dayIdx = d.getDate() - 1;
                    if (dayIdx >= 0 && dayIdx < dailyData.length) {
                        dailyData[dayIdx].qty += q;
                        if (reportType === "Company") {
                            if (isCompany) dailyData[dayIdx].revCompany += dtKhac;
                        } else if (reportType === "Vựa") {
                            if (isVua) dailyData[dayIdx].revVua += dtKhac;
                        } else if (reportType === "Farm") {
                            dailyData[dayIdx].revFarm += dtBong + (isFarm ? dtKhac : 0);
                        } else {
                            dailyData[dayIdx].revFarm += dtBong + (isFarm ? dtKhac : 0);
                            if (isVua) dailyData[dayIdx].revVua += dtKhac;
                            if (isCompany) dailyData[dayIdx].revCompany += dtKhac;
                        }
                        dailyData[dayIdx].expense += exp;
                    }
                } else if (isQuarterRange) {
                    let quarterStartMonthObj;
                    if (rangeVal === 'q1') quarterStartMonthObj = 0;
                    else if (rangeVal === 'q2') quarterStartMonthObj = 3;
                    else if (rangeVal === 'q3') quarterStartMonthObj = 6;
                    else if (rangeVal === 'q4') quarterStartMonthObj = 9;

                    const monthIdxInQuarter = d.getMonth() - quarterStartMonthObj;
                    if (monthIdxInQuarter >= 0 && monthIdxInQuarter < 3) {
                        quarterData[monthIdxInQuarter].qty += q;
                        if (reportType === "Company") {
                            if (isCompany) quarterData[monthIdxInQuarter].revCompany += dtKhac;
                        } else if (reportType === "Vựa") {
                            if (isVua) quarterData[monthIdxInQuarter].revVua += dtKhac;
                        } else if (reportType === "Farm") {
                            quarterData[monthIdxInQuarter].revFarm += dtBong + (isFarm ? dtKhac : 0);
                        } else {
                            quarterData[monthIdxInQuarter].revFarm += dtBong + (isFarm ? dtKhac : 0);
                            if (isVua) quarterData[monthIdxInQuarter].revVua += dtKhac;
                            if (isCompany) quarterData[monthIdxInQuarter].revCompany += dtKhac;
                        }
                        quarterData[monthIdxInQuarter].expense += exp;
                    }
                }
            } else if (isPrev) {
                prevQty += q; prevRevenue += rev; prevExpense += exp;
                const loaiCPLow = loaiCP.toLowerCase();
                const isSalary = (loaiCPLow === "công" || loaiCPLow === "cong");
                if (isSalary) prevSalaryFull += chiPhi;

                if (checkIsBeforeOrOnRelativeDay(d, selectedYear, selectedMonth, rangeVal)) {
                    prevQtyToDate += q;
                    prevRevenueToDate += rev;
                    prevExpenseToDate += exp;
                    if (isSalary) prevSalaryToDate += chiPhi;
                }
            }
        });


        const totalProfit = totalRevenue - totalExpense;
        const prevProfit = prevRevenue - prevExpense;

        document.getElementById('kpi-qty').innerText = totalQty.toLocaleString('vi-VN');
        document.getElementById('kpi-revenue').innerText = formatCurrency(totalRevenue);
        document.getElementById('kpi-expense').innerText = formatCurrency(totalExpense);
        document.getElementById('kpi-profit').innerText = formatCurrency(totalProfit);

        // --- 1. Rankings & Net Profit Estimates ---
        const flowerRevenues = {};
        const flowerPrices = {};
        const buyerPurchases = {};
        const buyerDebts = {};

        // Calculate historical/global outstanding debts
        farmData.forEach(row => {
            const status = (row["Status"] || "").trim().toLowerCase();
            if (status === "xong") return; // Skip fully paid rows

            const buyer = (row["Người Mua"] || "Khách Lẻ").trim();
            if (buyer === "Nông Trại") return; // Skip internal farm rows

            const isVua = (row["Loại DT"] || "").trim().toLowerCase().includes("vựa") || (row["Loại DT"] || "").trim().toLowerCase().includes("vua");
            const dtBong = parseFloat(row["Doanh Thu Bông"]) || 0;
            const ptVal = parseFloat(row["Tiền Phải Thu"]) || 0;
            const expected = isVua ? ptVal : dtBong;
            const daThuStr = row["Đã Thu"];
            const paid = daThuStr ? parseFloat(String(daThuStr).replace(/[^\d]/g, '')) || 0 : 0;
            const debt = expected - paid;

            buyerDebts[buyer] = (buyerDebts[buyer] || 0) + debt;
        });

        // Loop through all data again to calculate flower sales and buyer purchases in CURRENT period
        farmData.forEach(row => {
            const d = row.parsedDate;
            if (!d || isNaN(d.getTime())) return;
            const rowYear = d.getFullYear();
            const rowMonth = d.getMonth() + 1;

            let isCurr = false;
            if (isQuarterRange) {
                let inCurrQ = false;
                if (rangeVal === 'q1' && rowMonth >= 1 && rowMonth <= 3) inCurrQ = true;
                if (rangeVal === 'q2' && rowMonth >= 4 && rowMonth <= 6) inCurrQ = true;
                if (rangeVal === 'q3' && rowMonth >= 7 && rowMonth <= 9) inCurrQ = true;
                if (rangeVal === 'q4' && rowMonth >= 10 && rowMonth <= 12) inCurrQ = true;
                if (inCurrQ && rowYear === selectedYear) isCurr = true;
            } else if (isDayRange) {
                if (rowYear === selectedYear && rowMonth === selectedMonth && d.getDate() === selectedDay) isCurr = true;
            } else if (isMonthlyRange) {
                if (rowYear === selectedYear && rowMonth === selectedMonth) isCurr = true;
            } else {
                if (rowYear === selectedYear) isCurr = true;
            }

            if (isCurr) {
                const dtBong = parseFloat(row["Doanh Thu Bông"]) || 0;
                const dtKhac = parseFloat(row["Doanh Thu Khác"]) || 0;
                const flower = (row["Phân Loại Bông"] || "").trim();
                const price = parseFloat(row["Giá"]) || 0;

                if (flower && dtBong > 0) {
                    flowerRevenues[flower] = (flowerRevenues[flower] || 0) + dtBong;
                    if (price > 0) {
                        flowerPrices[flower] = Math.max(flowerPrices[flower] || 0, price);
                    }
                }

                const buyer = (row["Người Mua"] || "").trim();
                if (buyer && buyer !== "Nông Trại" && (dtBong > 0 || dtKhac > 0)) {
                    buyerPurchases[buyer] = (buyerPurchases[buyer] || 0) + (dtBong + dtKhac);
                }
            }
        });

        // Sort and Render Rankings (Revenue)
        const topFlowers = Object.entries(flowerRevenues)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
        const rankFlowersEl = document.getElementById('rank-top-flowers');
        if (rankFlowersEl) {
            if (topFlowers.length > 0) {
                rankFlowersEl.innerHTML = topFlowers.map((tf, i) =>
                    `<li>${tf[0]} <span style="color:var(--secondary-color); font-weight:800; margin-left: 6px;">${formatShorthandCurrency(tf[1])}</span></li>`
                ).join('');
            } else {
                rankFlowersEl.innerHTML = '<li style="color:#64748b; font-weight:500;">Chưa có dữ liệu</li>';
            }
        }

        // Sort and Render Rankings (Max Price)
        const topPriceFlowers = Object.entries(flowerPrices)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3);
        const rankPriceFlowersEl = document.getElementById('rank-top-price-flowers');
        if (rankPriceFlowersEl) {
            if (topPriceFlowers.length > 0) {
                rankPriceFlowersEl.innerHTML = topPriceFlowers.map((tf, i) =>
                    `<li>${tf[0]} <span style="color:#f59e0b; font-weight:800; margin-left: 6px;">${formatCurrency(tf[1])}</span></li>`
                ).join('');
            } else {
                rankPriceFlowersEl.innerHTML = '<li style="color:#64748b; font-weight:500;">Chưa có dữ liệu</li>';
            }
        }

        const topBuyer = Object.entries(buyerPurchases).sort((a, b) => b[1] - a[1])[0];
        const rankTopBuyerEl = document.getElementById('rank-top-buyer');
        if (rankTopBuyerEl) {
            rankTopBuyerEl.innerText = topBuyer ? `${topBuyer[0]} (${formatShorthandCurrency(topBuyer[1])})` : "Chưa có dữ liệu";
        }

        const topDebt = Object.entries(buyerDebts)
            .filter(entry => entry[1] > 0)
            .sort((a, b) => b[1] - a[1])[0];
        const rankTopDebtEl = document.getElementById('rank-top-debt-buyer');
        if (rankTopDebtEl) {
            rankTopDebtEl.innerText = topDebt ? `${topDebt[0]} (${formatShorthandCurrency(topDebt[1])})` : "Không có dư nợ";
        }

        // --- 2. Estimated Net Profit & Projections Calculation ---
        const deprRateInput = document.getElementById('depreciation-rate');

        // Calculate elapsed ratio and current/previous averages
        const elapsedRatio = getPeriodElapsedRatio(selectedYear, selectedMonth, rangeVal);
        const currAvgPrice = totalQty > 0 ? totalRevenue / totalQty : 0;
        const prevAvgPrice = prevQty > 0 ? prevRevenue / prevQty : 0;

        // Project current values to full period
        const projQty = elapsedRatio > 0 ? totalQty / elapsedRatio : 0;
        const projRevenue = elapsedRatio > 0 ? totalRevenue / elapsedRatio : 0;
        const projExpense = elapsedRatio > 0 ? totalExpense / elapsedRatio : 0;
        const projProfit = projRevenue - projExpense;

        // Save current totals and projections globally to prevent stale closures when the input listener triggers
        window.currentDashboardTotals = {
            elapsedRatio: elapsedRatio,
            totalQty: totalQty,
            totalRevenue: totalRevenue,
            totalExpense: totalExpense,
            totalProfit: totalProfit,
            projQty: projQty,
            projRevenue: projRevenue,
            projExpense: projExpense,
            projProfit: projProfit,
            currAvgPrice: currAvgPrice,
            prevAvgPrice: prevAvgPrice,
            prevQty: prevQty,
            prevRevenue: prevRevenue,
            prevExpense: prevExpense,
            prevQtyToDate: prevQtyToDate,
            prevRevenueToDate: prevRevenueToDate,
            prevExpenseToDate: prevExpenseToDate,
            prevAvgPriceToDate: prevQtyToDate > 0 ? prevRevenueToDate / prevQtyToDate : 0,
            actualSalary: statement.luong,
            prevSalary: prevSalaryFull,
            prevSalaryToDate: prevSalaryToDate
        };

        function calculateNetProfitEstimate() {
            const deprRate = parseFloat(deprRateInput ? deprRateInput.value : 2) || 0;
            const totals = window.currentDashboardTotals || {
                elapsedRatio: 1,
                totalQty: 0,
                totalRevenue: 0,
                totalExpense: 0,
                totalProfit: 0,
                projQty: 0,
                projRevenue: 0,
                projExpense: 0,
                projProfit: 0,
                currAvgPrice: 0,
                prevAvgPrice: 0,
                prevQty: 0,
                prevRevenue: 0,
                prevExpense: 0,
                prevQtyToDate: 0,
                prevRevenueToDate: 0,
                prevExpenseToDate: 0,
                prevAvgPriceToDate: 0,
                actualSalary: 0,
                prevSalary: 0,
                prevSalaryToDate: 0
            };

            // Helpers for Salary Projection (Fixed 30M on the 30th of each month)
            function getActualSalaryForMonth(yr, mnth) {
                let actualSalary = 0;
                farmData.forEach(row => {
                    const d = row.parsedDate;
                    if (!d || isNaN(d.getTime())) return;
                    if (d.getFullYear() === yr && (d.getMonth() + 1) === mnth) {
                        const loaiCP = (row["Loại CP"] || "").trim().toLowerCase();
                        if (loaiCP === "công" || loaiCP === "cong") {
                            actualSalary += parseFloat(row["Chi Phí"]) || 0;
                        }
                    }
                });
                return actualSalary;
            }

            function getExpectedSalaryForMonth(yr, mnth) {
                const now = new Date();
                const curYear = now.getFullYear();
                const curMonth = now.getMonth() + 1;
                const curDay = now.getDate();

                if (yr < curYear || (yr === curYear && mnth < curMonth)) {
                    return getActualSalaryForMonth(yr, mnth);
                }
                if (yr > curYear || (yr === curYear && mnth > curMonth)) {
                    return 30000000;
                }
                const actual = getActualSalaryForMonth(yr, mnth);
                if (curDay < 30) {
                    return 30000000;
                } else {
                    return Math.max(actual, 30000000);
                }
            }

            function getMonthsInPeriod(yr, mnth, range) {
                const months = [];
                if (range === 'month') {
                    months.push({ year: yr, month: mnth });
                } else if (range.startsWith('q')) {
                    const qNum = parseInt(range.substring(1));
                    const qStartMonth = (qNum - 1) * 3 + 1;
                    for (let m = qStartMonth; m < qStartMonth + 3; m++) {
                        months.push({ year: yr, month: m });
                    }
                } else if (range === 'ytd') {
                    for (let m = 1; m <= mnth; m++) {
                        months.push({ year: yr, month: m });
                    }
                } else {
                    for (let m = 1; m <= 12; m++) {
                        months.push({ year: yr, month: m });
                    }
                }
                return months;
            }

            // Calculate expected salary for the current period (only applies to Farm / Chung, not Company / Vựa)
            let expectedSalary = 0;
            if (reportType === "Chung" || reportType === "Farm") {
                const monthsInPeriod = getMonthsInPeriod(selectedYear, selectedMonth, rangeVal);
                monthsInPeriod.forEach(m => {
                    expectedSalary += getExpectedSalaryForMonth(m.year, m.month);
                });
            }

            // --- Smart Projection Logic ---
            // Base: Linear run-rate (always reliable: current_pace * full_period)
            const linearRevenue = totals.elapsedRatio > 0 ? totals.totalRevenue / totals.elapsedRatio : totals.totalRevenue;
            const linearQty = totals.elapsedRatio > 0 ? totals.totalQty / totals.elapsedRatio : totals.totalQty;

            // Isolate salary from general linear scaling
            const actualSalary = totals.actualSalary || 0;
            const actualOtherExpense = totals.totalExpense - actualSalary;
            const linearOtherExpense = totals.elapsedRatio > 0 ? actualOtherExpense / totals.elapsedRatio : actualOtherExpense;
            const linearExpense = linearOtherExpense + expectedSalary;

            // YoY growth rates (current-to-date vs same period last year)
            const revGrowthRate = (totals.prevRevenueToDate > 0 && totals.totalRevenue >= 0)
                ? totals.totalRevenue / totals.prevRevenueToDate : null;

            // Isolate salary for YoY expense growth rate
            const prevSalaryToDate = totals.prevSalaryToDate || 0;
            const prevOtherExpenseToDate = totals.prevExpenseToDate - prevSalaryToDate;
            const expGrowthRate = (prevOtherExpenseToDate > 0 && actualOtherExpense >= 0)
                ? actualOtherExpense / prevOtherExpenseToDate : null;

            const qtyGrowthRate = (totals.prevQtyToDate > 0 && totals.totalQty >= 0)
                ? totals.totalQty / totals.prevQtyToDate : null;

            // YoY is only reliable when:
            // 1. We have enough prior-year data (prevToDate ≥ 5% of prevFull)
            // 2. The growth rate is within a sane band (0.5x – 3x)
            // 3. At least 20% of the period has elapsed (avoid day-1 noise)
            const MIN_YOY = 0.5, MAX_YOY = 3.0, MIN_ELAPSED_FOR_YOY = 0.20;

            function safeYoY(growthRate, prevFull, prevToDate, linear) {
                if (growthRate === null) return null;
                if (totals.elapsedRatio < MIN_ELAPSED_FOR_YOY) return null;   // too early
                if (prevToDate < prevFull * 0.02) return null;                 // prev data too sparse
                if (growthRate < MIN_YOY || growthRate > MAX_YOY) return null; // growth out of range
                return prevFull * growthRate;
            }

            const yoyRevenue = safeYoY(revGrowthRate, totals.prevRevenue, totals.prevRevenueToDate, linearRevenue);

            // Calculate YoY for other expenses, then add expectedSalary
            const prevSalaryFull = totals.prevSalary || 0;
            const prevOtherExpenseFull = totals.prevExpense - prevSalaryFull;
            const yoyOtherExpense = safeYoY(expGrowthRate, prevOtherExpenseFull, prevOtherExpenseToDate, linearOtherExpense);
            const yoyExpense = yoyOtherExpense !== null ? (yoyOtherExpense + expectedSalary) : null;

            const yoyQty = safeYoY(qtyGrowthRate, totals.prevQty, totals.prevQtyToDate, linearQty);

            // Blend weight: 0% YoY at elapsed=0, up to 60% YoY when elapsed=100%
            const yoyW = Math.min(totals.elapsedRatio * 0.8, 0.6);
            const linW = 1 - yoyW;

            const projRevenue = yoyRevenue !== null ? (yoyRevenue * yoyW + linearRevenue * linW) : linearRevenue;
            const projExpense = yoyExpense !== null ? (yoyExpense * yoyW + linearExpense * linW) : linearExpense;
            const projQty = yoyQty !== null ? (yoyQty * yoyW + linearQty * linW) : linearQty;

            const projProfit = projRevenue - projExpense;
            const projDepr = projRevenue * (deprRate / 100);
            const projNetProfit = projProfit - projDepr;

            // Elements
            const progressBadge = document.getElementById('estimate-progress-badge');
            const priceCompareEl = document.getElementById('estimate-price-compare');
            const qtyCompareEl = document.getElementById('estimate-qty-compare');
            const estRevEl = document.getElementById('estimate-revenue');
            const estExpEl = document.getElementById('estimate-expense');
            const estDeprEl = document.getElementById('estimate-depreciation');
            const estNetProfitEl = document.getElementById('estimate-net-profit');
            const profitCompareEl = document.getElementById('estimate-profit-compare');

            // 1. Progress Badge
            if (progressBadge) {
                if (totals.elapsedRatio >= 1) {
                    progressBadge.innerText = "100% Hoàn thành";
                    progressBadge.style.background = "#d1fae5";
                    progressBadge.style.color = "#065f46";
                } else if (totals.elapsedRatio <= 0) {
                    progressBadge.innerText = "Chưa bắt đầu";
                    progressBadge.style.background = "#f1f5f9";
                    progressBadge.style.color = "#475569";
                } else {
                    progressBadge.innerText = `Tiến độ: ${(totals.elapsedRatio * 100).toFixed(0)}%`;
                    progressBadge.style.background = "#e0f2fe";
                    progressBadge.style.color = "#0369a1";
                }
            }

            // 2. Average Price Comparison (Forecasted vs previous year full period)
            if (priceCompareEl) {
                const projAvgPrice = projQty > 0 ? projRevenue / projQty : (totals.currAvgPrice || 0);
                const prevPrice = totals.prevAvgPrice || totals.prevAvgPriceToDate || 0;
                const diff = prevPrice > 0 ? ((projAvgPrice - prevPrice) / prevPrice) * 100 : 0;
                const sign = diff >= 0 ? "+" : "";
                const color = diff >= 0 ? "#10b981" : "#ef4444";
                const icon = diff >= 0 ? "fa-arrow-trend-up" : "fa-arrow-trend-down";
                priceCompareEl.innerHTML = `${formatCurrency(Math.round(projAvgPrice))} <span style="font-size: 0.72rem; color: ${color}; font-weight: 700; margin-left: 4px;"><i class="fa-solid ${icon}"></i> ${sign}${diff.toFixed(1)}%</span>`;
            }

            // 3. Volume Comparison (Forecasted quantity vs previous year full period)
            if (qtyCompareEl) {
                const prevQty = totals.prevQty || totals.prevQtyToDate || 0;
                const qDiff = prevQty > 0 ? ((projQty - prevQty) / prevQty) * 100 : 0;
                const sign = qDiff >= 0 ? "+" : "";
                const color = qDiff >= 0 ? "#10b981" : "#ef4444";
                const icon = qDiff >= 0 ? "fa-arrow-trend-up" : "fa-arrow-trend-down";
                qtyCompareEl.innerHTML = `${Math.round(projQty).toLocaleString('vi-VN')} <span style="font-size: 0.72rem; color: ${color}; font-weight: 700; margin-left: 4px;"><i class="fa-solid ${icon}"></i> ${sign}${qDiff.toFixed(1)}%</span>`;
            }

            // 4. Projected Income details
            if (estRevEl) estRevEl.innerText = formatCurrency(projRevenue);
            if (estExpEl) estExpEl.innerText = formatCurrency(projExpense);
            if (estDeprEl) estDeprEl.innerText = formatCurrency(projDepr);

            // 5. Projected Net Profit
            if (estNetProfitEl) {
                estNetProfitEl.innerText = formatCurrency(projNetProfit);
                estNetProfitEl.style.color = projNetProfit < 0 ? 'var(--danger)' : '#10b981';
            }

            // 6. Net Profit Comparison with Last Year
            if (profitCompareEl) {
                const prevDepr = totals.prevRevenue * (deprRate / 100);
                const prevNetProfit = (totals.prevRevenue - totals.prevExpense) - prevDepr;
                const profitDiff = prevNetProfit !== 0 ? ((projNetProfit - prevNetProfit) / Math.abs(prevNetProfit)) * 100 : 0;
                const sign = profitDiff >= 0 ? "+" : "";
                const color = profitDiff >= 0 ? "#10b981" : "#ef4444";
                const icon = profitDiff >= 0 ? "fa-caret-up" : "fa-caret-down";
                profitCompareEl.innerHTML = `Dự kiến: <span style="color: ${color}; font-weight: 800;"><i class="fa-solid ${icon}"></i> ${sign}${profitDiff.toFixed(1)}%</span> so với cùng kỳ năm trước (${formatShorthandCurrency(prevNetProfit)})`;
            }

            // 7. Store projection metadata for tooltip
            window._lastProjectionMeta = {
                elapsedRatio: totals.elapsedRatio,
                method: (yoyRevenue !== null || yoyExpense !== null) ? 'blend' : 'linear',
                yoyW: yoyW,
                linW: linW,
                linearRevenue, linearExpense,
                yoyRevenue, yoyExpense,
                projRevenue, projExpense, projQty,
                projNetProfit, projDepr,
                deprRate,
                revGrowthRate, expGrowthRate,
                prevRevenue: totals.prevRevenue,
                prevExpense: totals.prevExpense,
                prevRevenueToDate: totals.prevRevenueToDate,
                prevExpenseToDate: totals.prevExpenseToDate,
                totalRevenue: totals.totalRevenue,
                totalExpense: totals.totalExpense,
                expectedSalary: expectedSalary
            };
            if (typeof recalcBreakEven === 'function') {
                recalcBreakEven();
            }
        }

        // Tooltip for LN RÒNG DỰ BÁO
        (function attachEstimateTooltip() {
            const container = document.getElementById('estimate-net-profit-container');
            if (!container || container._tooltipAttached) return;
            container._tooltipAttached = true;

            let tooltipEl = null;

            container.addEventListener('mouseenter', function () {
                const meta = window._lastProjectionMeta;
                if (!meta) return;

                const pct = (meta.elapsedRatio * 100).toFixed(0);
                const isBlend = meta.method === 'blend';
                const linPct = (meta.linW * 100).toFixed(0);
                const yoyPct = (meta.yoyW * 100).toFixed(0);

                const methodBadge = isBlend
                    ? `<span style="background:#d1fae5; color:#065f46; border-radius:4px; padding:1px 6px; font-weight:700;">Kết hợp (${linPct}% Linear + ${yoyPct}% YoY)</span>`
                    : `<span style="background:#e0f2fe; color:#0369a1; border-radius:4px; padding:1px 6px; font-weight:700;">Linear Run-rate (100%)</span>`;

                const yoyReasonHtml = !isBlend ? `
                    <div style="color:#94a3b8; font-size:0.75rem; margin-top:2px;">
                        ⚠️ YoY chưa áp dụng: ${meta.elapsedRatio < 0.20
                        ? `tiến độ chưa đủ ${(meta.elapsedRatio * 100).toFixed(0)}% < 20%`
                        : meta.revGrowthRate !== null && (meta.revGrowthRate < 0.5 || meta.revGrowthRate > 3.0)
                            ? `tỷ lệ tăng trưởng ngoài ngưỡng (${meta.revGrowthRate?.toFixed(1)}x)`
                            : 'không đủ dữ liệu năm trước'}
                    </div>` : '';

                const revGrowthHtml = meta.revGrowthRate !== null
                    ? `<span style="color:${meta.revGrowthRate >= 1 ? '#10b981' : '#f59e0b'}"> (${(meta.revGrowthRate * 100).toFixed(0)}% so YoY)</span>` : '';
                const expGrowthHtml = meta.expGrowthRate !== null
                    ? `<span style="color:${meta.expGrowthRate <= 1 ? '#10b981' : '#ef4444'}"> (${(meta.expGrowthRate * 100).toFixed(0)}% so YoY)</span>` : '';

                tooltipEl = document.createElement('div');
                tooltipEl.id = 'proj-tooltip';
                tooltipEl.innerHTML = `
                    <div style="font-weight:800; color:#1e293b; margin-bottom:8px; font-size:0.88rem; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
                        📊 Nguyên Lý Tính Dự Báo
                    </div>

                    <div style="margin-bottom:6px; font-size:0.78rem;">
                        <b>Phương pháp:</b> ${methodBadge}
                        ${yoyReasonHtml}
                    </div>

                    <div style="background:#f8fafc; border-radius:8px; padding:8px 10px; margin-bottom:6px; font-size:0.78rem; line-height:1.7;">
                        <div><b>📅 Tiến độ kỳ:</b> ${pct}% thời gian đã trôi qua</div>
                        <div><b>📈 Doanh thu thực tế:</b> ${formatCurrency(meta.totalRevenue)}${revGrowthHtml}</div>
                        <div><b>📉 Chi phí thực tế:</b> ${formatCurrency(meta.totalExpense)}${expGrowthHtml}</div>
                    </div>

                    <div style="background:#f0fdf4; border-radius:8px; padding:8px 10px; margin-bottom:6px; font-size:0.78rem; line-height:1.7;">
                        <div style="font-weight:700; color:#047857; margin-bottom:3px;">Kết quả chiếu đến cuối kỳ:</div>
                        <div>DT dự báo = ${formatCurrency(meta.projRevenue)}</div>
                        <div>CP dự báo = ${formatCurrency(meta.projExpense)}</div>
                        <div style="color:#64748b; font-size:0.75rem; padding-left: 10px;">• Quyết toán lương cố định: ${formatCurrency(meta.expectedSalary)}</div>
                        <div>(-) Khấu Hao ${meta.deprRate}% = ${formatCurrency(meta.projDepr)}</div>
                        <div style="border-top:1px solid #bbf7d0; margin-top:4px; padding-top:4px; font-weight:800;">
                            LN Ròng ≈ ${formatCurrency(meta.projNetProfit)}
                        </div>
                    </div>

                    <div style="font-size:0.72rem; color:#94a3b8; line-height:1.5; border-top:1px solid #f1f5f9; padding-top:6px;">
                        <b>Công thức &amp; Logic:</b><br>
                        • <b>Chi phí lương:</b> Quyết toán lương cố định (~30tr/tháng mỗi ngày 30) được tách biệt khỏi tỷ lệ tuyến tính để dự báo chính xác hơn.<br>
                        • <b>Linear:</b> Giá trị thực tế (trừ lương) ÷ % tiến độ + Lương dự kiến.<br>
                        • <b>YoY:</b> CP cùng kỳ năm trước (trừ lương) × tỷ lệ tăng trưởng + Lương dự kiến.<br>
                        • YoY chỉ áp dụng khi ≥20% kỳ trôi qua &amp; tăng trưởng 0.5×–3×
                    </div>
                `;

                Object.assign(tooltipEl.style, {
                    position: 'absolute',
                    bottom: 'calc(100% + 10px)',
                    left: '0',
                    right: '0',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    boxShadow: '0 20px 40px -8px rgba(0,0,0,0.18), 0 4px 16px -4px rgba(0,0,0,0.1)',
                    padding: '14px 16px',
                    zIndex: '99999',
                    pointerEvents: 'none',
                    animation: 'fadeInUp 0.18s ease',
                    fontFamily: 'inherit',
                });

                container.appendChild(tooltipEl);
            });

            container.addEventListener('mouseleave', function () {
                if (tooltipEl && tooltipEl.parentNode) {
                    tooltipEl.parentNode.removeChild(tooltipEl);
                    tooltipEl = null;
                }
            });
        })();

        if (deprRateInput && !deprRateInput.dataset.listenerAttached) {
            deprRateInput.addEventListener('input', calculateNetProfitEstimate);
            deprRateInput.dataset.listenerAttached = "true";
        }
        calculateNetProfitEstimate();

        // --- 3. Render Expense Distribution Pie Chart ---
        if (typeof renderExpenseDistributionChart === 'function') {
            renderExpenseDistributionChart(statement);
        }

        // Update Growth Indicators
        function updateGrowth(id, curr, prev, compYear, unit = '', inverse = false) {
            const el = document.getElementById(id);
            if (!el) return;
            if (!prev || prev === 0) {
                el.innerHTML = `<span class="na">N/A</span>`;
                return;
            }
            const diffPct = ((curr - prev) / prev) * 100;
            const isPositive = diffPct >= 0;
            const colorClass = inverse ? (isPositive ? 'negative' : 'positive') : (isPositive ? 'positive' : 'negative');
            const icon = isPositive ? 'fa-arrow-up' : 'fa-arrow-down';

            // Format comparison value
            let prevFormatted = '';
            if (unit === '₫') {
                const absPrev = Math.abs(prev);
                if (absPrev >= 1000000) {
                    prevFormatted = (prev / 1000000).toFixed(1) + 'tr';
                } else if (absPrev >= 1000) {
                    prevFormatted = (prev / 1000).toFixed(0) + 'k';
                } else {
                    prevFormatted = prev.toString();
                }
            } else {
                prevFormatted = prev.toLocaleString('vi-VN');
            }

            el.className = `growth-badge ${colorClass}`;
            el.innerHTML = `<i class="fa-solid ${icon}"></i> ${Math.abs(diffPct).toFixed(1)}% <span style="font-size: 0.85em; margin-left: 4px; opacity: 0.9;">(${prevFormatted} vs ${compTitle})</span>`;
        }

        const compTitle = isDayRange ? `${baselineDay}/${baselineMonth}/${baselineYear}` : (isMonthlyRange ? `T${baselineMonth}/${baselineYear}` : (isQuarterRange ? `Quý ${(baselineQuarter || rangeVal).substring(1).toUpperCase()} ${baselineYear}` : (isYtdRange ? `YTD T${selectedMonth}/${baselineYear}` : `Năm ${baselineYear}`)));
        updateGrowth('growth-qty', totalQty, prevQty, compTitle, '');
        updateGrowth('growth-revenue', totalRevenue, prevRevenue, compTitle, '₫');
        updateGrowth('growth-expense', totalExpense, prevExpense, compTitle, '₫', true);
        updateGrowth('growth-profit', totalProfit, prevProfit, compTitle, '₫');

        renderDetailedStatement(statement, totalRevenue, totalExpense, totalProfit);

        if (isDayRange) {
            // Collect rows for the selected day
            const dayRows = farmData.filter(row => {
                const d = row.parsedDate;
                if (!d || isNaN(d.getTime())) return false;
                return d.getFullYear() === selectedYear && (d.getMonth() + 1) === selectedMonth && d.getDate() === selectedDay;
            });
            renderDailyDetailView(dayRows, statement, totalRevenue, totalExpense, totalProfit, selectedDay, selectedMonth, selectedYear);
        } else if (!isMonthlyRange && !isQuarterRange) {
            if (isYtdRange) {
                const labels = [];
                const ytdData = [];
                for (let m = 0; m < selectedMonth; m++) {
                    labels.push(`T${m + 1}`);
                    ytdData.push(yearlyMonthlyData[m]);
                }
                renderYearlyCharts(labels, ytdData, selectedYear);
            } else {
                const labels = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
                renderYearlyCharts(labels, yearlyMonthlyData, selectedYear);
            }
        } else if (isMonthlyRange) {
            const filteredDays = [];
            dailyData.forEach((d, i) => {
                if (d.qty > 0 || d.revFarm > 0 || d.revVua > 0 || (d.revCompany || 0) > 0 || d.expense > 0) {
                    filteredDays.push({ label: `${i + 1}`, data: d });
                }
            });
            renderMonthlyCombinedChart(filteredDays.map(fd => fd.label), filteredDays.map(fd => fd.data), selectedMonth, selectedYear);
        } else if (isQuarterRange) {
            let quarterStartNum = (parseInt(rangeVal.substring(1)) - 1) * 3 + 1;
            const labels = [
                `Tháng ${quarterStartNum}`,
                `Tháng ${quarterStartNum + 1}`,
                `Tháng ${quarterStartNum + 2}`
            ];
            renderMonthlyCombinedChart(labels, quarterData, null, selectedYear);
        }
    }

    function renderDailyDetailView(dayRows, statement, totalRevenue, totalExpense, totalProfit, day, month, year) {
        const expenseEl = document.getElementById('day-expense-list');
        const revenueEl = document.getElementById('day-revenue-list');
        if (!expenseEl || !revenueEl) return;

        const fmt = (v) => formatCurrency(v);

        // Category style config for expenses
        const catConfig = {
            'expensed': { icon: 'fa-building-columns', color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', label: 'Expensed' },
            'phân': { icon: 'fa-seedling', color: '#22c55e', bg: 'rgba(34,197,94,0.08)', label: 'Phân bón' },
            'thuốc': { icon: 'fa-flask', color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', label: 'Thuốc' },
            'công': { icon: 'fa-users', color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', label: 'Lương / Công' },
            'lãi': { icon: 'fa-percent', color: '#f97316', bg: 'rgba(249,115,22,0.08)', label: 'Lãi vay' },
            'vật tư': { icon: 'fa-toolbox', color: '#64748b', bg: 'rgba(100,116,139,0.08)', label: 'Vật Tư' },
            'vật tư kd': { icon: 'fa-box-open', color: '#0ea5e9', bg: 'rgba(14,165,233,0.08)', label: 'Vật Tư KD' },
            'mua bông': { icon: 'fa-cart-shopping', color: '#ec4899', bg: 'rgba(236,72,153,0.08)', label: 'Mua Bông' },
            'vận chuyển': { icon: 'fa-truck', color: '#0369a1', bg: 'rgba(3,105,161,0.08)', label: 'Vận Chuyển' },
            'chi phí khác': { icon: 'fa-ellipsis', color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', label: 'Chi Phí Khác' },
        };
        function getCatCfg(key) {
            return catConfig[key.toLowerCase()] || { icon: 'fa-circle-dot', color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', label: key };
        }

        // ---- EXPENSE SIDE ----
        const expenseGroups = {};
        dayRows.forEach(row => {
            const cp = parseFloat(row['Chi Phí']) || 0;
            if (cp <= 0) return;
            const loaiCP = (row['Loại CP'] || 'Chi Phí Khác').trim();
            const ghiChuCP = (row['Ghi Chú Chi Phí'] || row['Ghi Chú'] || '').trim();
            if (!expenseGroups[loaiCP]) expenseGroups[loaiCP] = { total: 0, items: [] };
            expenseGroups[loaiCP].total += cp;
            expenseGroups[loaiCP].items.push({ cp, ghiChu: ghiChuCP, sheetRowNumber: row._sheetRowNumber || null, rawRow: row, loaiCP });
        });

        const loaiCPOrder = ['Expensed', 'Vật Tư', 'Vật Tư KD', 'Mua Bông', 'Phân', 'Thuốc', 'Công', 'Lãi', 'Vận Chuyển', 'Chi Phí Khác'];
        const sortedExpKeys = Object.keys(expenseGroups).sort((a, b) => {
            const ai = loaiCPOrder.findIndex(l => l.toLowerCase() === a.toLowerCase());
            const bi = loaiCPOrder.findIndex(l => l.toLowerCase() === b.toLowerCase());
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        });

        // Classify category into one of the 3 frames: Expensed, Chi Phí Vựa, Chi Phí Vận Hành (matching Image 2)
        function getExpenseFrameType(loaiCP) {
            const s = String(loaiCP || '').trim().toLowerCase();
            if (s === 'expensed') return 'expensed';
            if (s.includes('vật tư') || s.includes('vat tu') || s.includes('mua bông') || s.includes('mua bong')) {
                return 'vua';
            }
            return 'ops'; // Phân bón, Thuốc, Lương/Công, Lãi, Vận Chuyển, Chi Phí Khác...
        }

        // Render individual category box with its sub-items (Vertical card layout)
        function renderExpCategoryCard(key, grp) {
            const cfg = getCatCfg(key);
            const pct = totalExpense > 0 ? ((grp.total / totalExpense) * 100).toFixed(0) : 0;
            const isSingle = grp.items.length === 1;
            const singleItem = isSingle ? grp.items[0] : null;
            const hasNote = singleItem && singleItem.ghiChu && singleItem.ghiChu.trim();

            let cardHtml = `
                <div class="exp-vcard" style="border-radius:12px; overflow:hidden; border:1.5px solid ${cfg.color}25; background:#ffffff; box-shadow:0 1px 4px rgba(0,0,0,0.02); transition:all 0.15s ease;">
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 12px; background:${cfg.bg}; gap:8px;">
                        <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                            <span style="width:28px; height:28px; border-radius:8px; background:${cfg.color}20; color:${cfg.color}; display:flex; align-items:center; justify-content:center; font-size:0.8rem; flex-shrink:0; border:1px solid ${cfg.color}35;">
                                <i class="fa-solid ${cfg.icon}"></i>
                            </span>
                            <div style="min-width:0;">
                                <div style="font-weight:800; font-size:0.88rem; color:var(--text-dark, #1e293b); display:flex; align-items:center; gap:5px;">
                                    ${cfg.label}
                                    ${grp.items.length > 1 ? `<span style="font-size:0.68rem; font-weight:700; color:#64748b; background:#ffffff; border:1px solid #e2e8f0; padding:1px 5px; border-radius:4px;">${grp.items.length} khoản</span>` : ''}
                                </div>
                                <div style="font-size:0.68rem; color:#94a3b8; font-weight:600;">${pct}% tổng chi phí</div>
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                            <button type="button" onclick="editExpenseCategoryDirect('${escapeAttr(key)}', ${day}, ${month}, ${year})"
                                style="background:white; color:${cfg.color}; border:1px solid ${cfg.color}40; padding:2px 7px; border-radius:5px; font-size:0.7rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:3px; box-shadow:0 1px 3px rgba(0,0,0,0.05); transition:all 0.15s;" title="Sửa danh mục này">
                                <i class="fa-solid fa-pen-to-square"></i> Sửa
                            </button>
                        </div>
                    </div>
                    <!-- Phần hiển thị dọc: Số tiền và Chi tiết -->
                    <div style="padding:9px 12px; background:#ffffff; display:flex; flex-direction:column; gap:6px;">
                        <div style="display:flex; justify-content:space-between; align-items:baseline;">
                            <span style="font-size:0.72rem; color:#64748b; font-weight:700; text-transform:uppercase; letter-spacing:0.3px;">Số tiền</span>
                            <span style="font-weight:900; font-size:1.08rem; color:${cfg.color};">${fmt(grp.total)}</span>
                        </div>`;

            if (isSingle) {
                if (hasNote) {
                    cardHtml += `
                        <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 9px; border:1px dashed #e2e8f0; border-radius:7px; background:#f8fafc; margin-top:2px;">
                            <div style="display:flex; align-items:center; gap:6px; min-width:0;">
                                <span style="font-size:0.7rem; color:#94a3b8;"><i class="fa-solid fa-note-sticky"></i></span>
                                <span style="font-size:0.8rem; color:#334155; font-weight:600; word-break:break-word;">${escapeAttr(singleItem.ghiChu)}</span>
                            </div>
                            <button type="button" onclick="editSingleExpense(${singleItem.sheetRowNumber})"
                                style="background:none; border:none; color:${cfg.color}; cursor:pointer; padding:2px 4px; font-size:0.72rem; opacity:0.85; flex-shrink:0;" title="Sửa khoản chi này">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                        </div>`;
                }
            } else {
                cardHtml += `
                    <div style="display:flex; flex-direction:column; gap:4px; margin-top:3px; border-top:1px dashed #e2e8f0; padding-top:6px;">
                        ${grp.items.map((item, idx) => `
                            <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 8px; background:#f8fafc; border-radius:6px; border:1px solid #f1f5f9;">
                                <div style="display:flex; align-items:center; gap:5px; min-width:0;">
                                    <span style="font-size:0.65rem; font-weight:700; color:#94a3b8; background:#e2e8f0; padding:1px 4px; border-radius:3px;">#${idx + 1}</span>
                                    <span style="font-size:0.78rem; color:#334155; font-weight:600; word-break:break-word; font-style:${item.ghiChu ? 'normal' : 'italic'};">${escapeAttr(item.ghiChu) || '(Không có ghi chú)'}</span>
                                    <button type="button" onclick="editSingleExpense(${item.sheetRowNumber})"
                                        style="background:none; border:none; color:${cfg.color}; cursor:pointer; padding:1px 3px; font-size:0.7rem; opacity:0.85;" title="Sửa khoản chi này">
                                        <i class="fa-solid fa-pen"></i>
                                    </button>
                                </div>
                                <span style="font-size:0.8rem; font-weight:800; color:${cfg.color}; white-space:nowrap; margin-left:6px;">${fmt(item.cp)}</span>
                            </div>
                        `).join('')}
                    </div>`;
            }

            cardHtml += `</div></div>`;
            return cardHtml;
        }

        let expHtml = '';
        if (sortedExpKeys.length === 0) {
            expHtml = `
                <div style="text-align:center; padding:2rem 1rem; border:1px dashed #cbd5e1; border-radius:12px; background:rgba(255,255,255,0.5);">
                    <i class="fa-solid fa-receipt" style="color:#cbd5e1; font-size:2.2rem; display:block; margin-bottom:8px;"></i>
                    <div style="font-weight:700; color:#94a3b8; font-size:0.9rem;">Chưa có chi phí trong ngày</div>
                    <button type="button" onclick="editExpenseCategoryDirect('ALL', ${day}, ${month}, ${year})"
                        style="margin-top:10px; background:linear-gradient(135deg, #ef4444, #dc2626); color:white; border:none; padding:6px 16px; border-radius:8px; font-size:0.8rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px; box-shadow:0 3px 8px rgba(239,68,68,0.25);">
                        <i class="fa-solid fa-plus-circle"></i> Thêm Chi Phí Ngày ${day}/${month}
                    </button>
                </div>`;
        } else {
            // Expense Summary Bar
            expHtml += `
                <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(239,68,68,0.06); border:1px solid rgba(239,68,68,0.15); border-radius:12px; padding:10px 14px; margin-bottom:14px; flex-wrap:wrap; gap:8px;">
                    <div>
                        <div style="font-size:0.7rem; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:2px;">Tổng chi phí · ${day}/${month}/${year}</div>
                        <div style="font-size:1.25rem; font-weight:900; color:#ef4444;">${fmt(totalExpense)}</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <button type="button" onclick="editExpenseCategoryDirect('ALL', ${day}, ${month}, ${year})"
                            style="background:white; color:#ef4444; border:1px solid rgba(239,68,68,0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px rgba(0,0,0,0.05); transition:all 0.2s;">
                            <i class="fa-solid fa-pen-to-square"></i> ✏️ Sửa Chi Phí
                        </button>
                    </div>
                </div>`;

            // Separate categories into 3 frames: Expensed, Chi Phí Vựa, Chi Phí Vận Hành
            const expensedKeys = sortedExpKeys.filter(k => getExpenseFrameType(k) === 'expensed');
            const vuaKeys = sortedExpKeys.filter(k => getExpenseFrameType(k) === 'vua');
            const opsKeys = sortedExpKeys.filter(k => getExpenseFrameType(k) === 'ops');

            const totalExpensed = expensedKeys.reduce((s, k) => s + expenseGroups[k].total, 0);
            const countExpensed = expensedKeys.reduce((s, k) => s + expenseGroups[k].items.length, 0);

            const totalVua = vuaKeys.reduce((s, k) => s + expenseGroups[k].total, 0);
            const countVua = vuaKeys.reduce((s, k) => s + expenseGroups[k].items.length, 0);

            const totalOps = opsKeys.reduce((s, k) => s + expenseGroups[k].total, 0);
            const countOps = opsKeys.reduce((s, k) => s + expenseGroups[k].items.length, 0);

            // Assemble frames: only render frames that have recorded expenses (hide empty frames)
            let framesHtml = '';

            // 1. KHUNG 1: EXPENSED (Chỉ hiển thị khi có chi phí)
            if (expensedKeys.length > 0) {
                let expensedCards = '';
                expensedKeys.forEach(k => {
                    expensedCards += renderExpCategoryCard(k, expenseGroups[k]);
                });
                framesHtml += `
                    <div class="exp-frame expensed-frame">
                        <div class="exp-frame-header expensed">
                            <div class="exp-frame-title">
                                <span class="exp-frame-icon expensed">🏛️</span>
                                <div>
                                    <div class="exp-frame-name">Expensed</div>
                                    <div class="exp-frame-subtitle">${countExpensed} khoản chi</div>
                                </div>
                            </div>
                            <div class="exp-frame-total expensed">${fmt(totalExpensed)}</div>
                        </div>
                        <div class="exp-frame-body">
                            ${expensedCards}
                        </div>
                    </div>`;
            }

            // 2. KHUNG 2: CHI PHÍ VỰA (Chỉ hiển thị khi có chi phí)
            if (vuaKeys.length > 0) {
                let vuaCards = '';
                vuaKeys.forEach(k => {
                    vuaCards += renderExpCategoryCard(k, expenseGroups[k]);
                });
                framesHtml += `
                    <div class="exp-frame vua-frame">
                        <div class="exp-frame-header vua">
                            <div class="exp-frame-title">
                                <span class="exp-frame-icon vua">📦</span>
                                <div>
                                    <div class="exp-frame-name">Chi Phí Vựa</div>
                                    <div class="exp-frame-subtitle">${countVua} khoản · Vật tư & Mua bông</div>
                                </div>
                            </div>
                            <div class="exp-frame-total vua">${fmt(totalVua)}</div>
                        </div>
                        <div class="exp-frame-body">
                            ${vuaCards}
                        </div>
                    </div>`;
            }

            // 3. KHUNG 3: CHI PHÍ VẬN HÀNH (Chỉ hiển thị khi có chi phí)
            if (opsKeys.length > 0) {
                let opsCards = '';
                opsKeys.forEach(k => {
                    opsCards += renderExpCategoryCard(k, expenseGroups[k]);
                });
                framesHtml += `
                    <div class="exp-frame ops-frame">
                        <div class="exp-frame-header ops">
                            <div class="exp-frame-title">
                                <span class="exp-frame-icon ops">⚙️</span>
                                <div>
                                    <div class="exp-frame-name">Chi Phí Vận Hành</div>
                                    <div class="exp-frame-subtitle">${countOps} khoản · Phân, Thuốc, Lương, Lãi, Vận chuyển...</div>
                                </div>
                            </div>
                            <div class="exp-frame-total ops">${fmt(totalOps)}</div>
                        </div>
                        <div class="exp-frame-body">
                            ${opsCards}
                        </div>
                    </div>`;
            }

            expHtml += `
                <div class="daily-exp-grid-container" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-bottom: 14px; align-items: start;">
                    ${framesHtml}
                </div>`;
        }
        expenseEl.innerHTML = expHtml;

        // ---- REVENUE SIDE ----
        function fmtNum(n) {
            if (!n && n !== 0) return '0';
            const num = typeof n === 'number' ? n : (parseFloat(String(n).replace(/[^\d.-]/g, '')) || 0);
            return Math.round(num).toLocaleString('vi-VN');
        }
        function fmtMoney(n) {
            if (!n && n !== 0) return '0 ₫';
            const num = typeof n === 'number' ? n : (parseFloat(String(n).replace(/[^\d.-]/g, '')) || 0);
            return Math.round(num).toLocaleString('vi-VN') + ' ₫';
        }

        // Group Vựa rows (supporting multi-flower orders)
        function groupVuaOrdersForDaily(vuaList) {
            const groups = [];
            const processedIndices = new Set();

            // 1. Group by explicit orderId (from _orderId or 'Ghi Chú thu' or 'Ghi Chú Vựa thu')
            const orderIdMap = new Map();
            vuaList.forEach((r, idx) => {
                const rawThu = String(r['Ghi Chú thu'] || '').split('|')[0].trim();
                const rawVuaThu = String(r['Ghi Chú Vựa thu'] || '').split('|')[0].trim();
                const orderId = r._orderId ||
                    (rawThu.startsWith('vua_') ? rawThu : null) ||
                    (rawVuaThu.startsWith('vua_') ? rawVuaThu : null);
                if (orderId) {
                    if (!orderIdMap.has(orderId)) orderIdMap.set(orderId, []);
                    orderIdMap.get(orderId).push({ row: r, idx });
                }
            });

            orderIdMap.forEach((items, orderId) => {
                items.forEach(it => processedIndices.add(it.idx));
                const rows = items.map(it => it.row);
                const master = rows.find(r => (parseFloat(r['Tiền Phải Thu']) || 0) > 0) || rows[0];
                groups.push({
                    orderId: orderId,
                    rows: rows,
                    masterRow: master
                });
            });

            // 2. For remaining rows without explicit orderId:
            for (let i = 0; i < vuaList.length; i++) {
                if (processedIndices.has(i)) continue;

                const current = vuaList[i];
                processedIndices.add(i);

                const currentGroup = [current];
                const buyer = String(current['Người Mua'] || '').trim().toLowerCase();

                let j = i + 1;
                while (j < vuaList.length && !processedIndices.has(j)) {
                    const next = vuaList[j];
                    const nextBuyer = String(next['Người Mua'] || '').trim().toLowerCase();
                    const nextPt = parseFloat(next['Tiền Phải Thu']) || 0;

                    if (nextBuyer === buyer && nextPt === 0) {
                        currentGroup.push(next);
                        processedIndices.add(j);
                        j++;
                    } else {
                        break;
                    }
                }

                const master = currentGroup.find(r => (parseFloat(r['Tiền Phải Thu']) || 0) > 0) || currentGroup[0];
                const syntheticOrderId = 'vua_grp_' + (master._sheetRowNumber || master._row || i);
                groups.push({
                    orderId: syntheticOrderId,
                    rows: currentGroup,
                    masterRow: master
                });
            }

            return groups;
        }

        const isDebtPaymentRow = (r) => {
            const q = parseFloat(r['Số lượng']) || 0;
            const dtBong = parseFloat(r['Doanh Thu Bông']) || 0;
            const pt = parseFloat(r['Tiền Phải Thu']) || 0;
            const cp = parseFloat(r['Chi Phí']) || 0;
            const daThu = parseFloat(r['Đã Thu']) || 0;
            const flower = String(r['Phân Loại Bông'] || '').trim();
            const note = String(r['Ghi Chú'] || '').toLowerCase();
            if (q <= 0 && dtBong <= 0 && pt <= 0 && cp <= 0 && daThu > 0 && (!flower || flower === '—')) return true;
            if ((note.includes('thanh toán') || note.includes('gạch nợ') || note.includes('thu nợ') || note.includes('thu tiền') || note.includes('chốt thanh toán') || note.includes('trừ nợ') || note.includes('cấn trừ')) && q <= 0 && dtBong <= 0 && pt <= 0) return true;
            return false;
        };

        const vuaRows = dayRows.filter(r => {
            const loaiDT = String(r['Loại DT'] || '').trim().toLowerCase();
            if (!loaiDT.includes('vựa') && !loaiDT.includes('vua')) return false;
            if (isDebtPaymentRow(r)) return false;
            const q = parseFloat(r['Số lượng']) || 0;
            const dtBong = parseFloat(r['Doanh Thu Bông']) || 0;
            const pt = parseFloat(r['Tiền Phải Thu']) || 0;
            const cp = parseFloat(r['Chi Phí']) || 0;
            const flower = String(r['Phân Loại Bông'] || '').trim();
            return (q > 0 || dtBong > 0 || pt > 0 || cp > 0 || (flower && flower !== '—'));
        });

        const companyRows = dayRows.filter(r => {
            const loaiDT = String(r['Loại DT'] || '').trim().toLowerCase();
            const isCmp = loaiDT === 'company' || loaiDT.includes('company') || loaiDT.includes('hđkd');
            if (!isCmp) return false;
            if (isDebtPaymentRow(r)) return false;
            const rev = (parseFloat(r['Doanh Thu Bông']) || 0) + (parseFloat(r['Doanh Thu Khác']) || 0);
            return rev > 0;
        });

        const farmRows = dayRows.filter(r => {
            const loaiDT = String(r['Loại DT'] || '').trim().toLowerCase();
            if (loaiDT.includes('vựa') || loaiDT.includes('vua')) return false;
            if (loaiDT === 'company' || loaiDT.includes('company') || loaiDT.includes('hđkd')) return false;
            if (isDebtPaymentRow(r)) return false;
            const rev = (parseFloat(r['Doanh Thu Bông']) || 0) + (parseFloat(r['Doanh Thu Khác']) || 0);
            const q = parseFloat(r['Số lượng']) || 0;
            return rev > 0 || q > 0;
        });

        let vuaGroups = groupVuaOrdersForDaily(vuaRows);
        window._currentDailyVuaGroups = vuaGroups;

        vuaGroups.forEach(group => {
            const master = group.masterRow;
            const buyer = (master['Người Mua'] || '—').trim();
            const isDone = (master['Status'] || '').trim().toLowerCase() === 'xong';
            const orderId = group.orderId;

            const flowers = group.rows
                .map(r => {
                    let q = parseFloat(r['Số lượng']) || 0;
                    let p = parseFloat(r['Giá']) || 0;
                    let t = (parseFloat(r['Doanh Thu Bông']) || 0) || (q * p);
                    const loaiCP = String(r['Loại CP'] || '').trim().toLowerCase();
                    const ghiChuCP = String(r['Ghi Chú Chi Phí'] || '').trim().toLowerCase();
                    const cpVal = parseFloat(r['Chi Phí']) || 0;
                    const isBought = loaiCP === 'mua bông' || loaiCP === 'mua bong' || ghiChuCP.includes('mua bông') || ghiChuCP.includes('mua bong');
                    let type = (r['Phân Loại Bông'] || '').trim();

                    if (isBought) {
                        if (!type || q <= 0 || t <= 0) {
                            const rawNote = String(r['Ghi Chú Chi Phí'] || '').trim();
                            const m = rawNote.match(/(?:Mua bông|mua bong)\s+([^(]+?)(?:\s*\(([\d.,]+)\s*bông\))?(?:\s*-\s*Đơn vựa.*)?$/i);
                            if (m) {
                                if (!type) type = m[1].trim();
                                if (q <= 0 && m[2]) q = parseFloat(String(m[2]).replace(/\./g, '').replace(/,/g, '.')) || 0;
                            }
                            if (t <= 0 && cpVal > 0) t = cpVal;
                            if (p <= 0 && q > 0 && t > 0) p = Math.round(t / q);
                        }
                    }

                    const boughtCost = isBought ? (cpVal > 0 ? cpVal : t) : 0;
                    return {
                        rowNum: r._sheetRowNumber || r._row,
                        type: type || '—',
                        qty: q,
                        price: p,
                        total: t,
                        isBought,
                        boughtCost,
                        rawRow: r
                    };
                })
                .filter(f => f.isBought || f.qty > 0 || (f.type && f.type !== '—'));

            if (flowers.length === 0) {
                const q = parseFloat(master['Số lượng']) || 0;
                const p = parseFloat(master['Giá']) || 0;
                const t = (parseFloat(master['Doanh Thu Bông']) || 0) || (q * p);
                const loaiCP = String(master['Loại CP'] || '').trim().toLowerCase();
                const ghiChuCP = String(master['Ghi Chú Chi Phí'] || '').trim().toLowerCase();
                const isBought = loaiCP === 'mua bông' || loaiCP === 'mua bong' || ghiChuCP.includes('mua bông') || ghiChuCP.includes('mua bong');
                const flowerType = (master['Phân Loại Bông'] || '').trim();
                if (q > 0 || t > 0 || isBought || (flowerType && flowerType !== '—')) {
                    flowers.push({
                        rowNum: master._sheetRowNumber || master._row,
                        type: flowerType || 'Hoa',
                        qty: q,
                        price: p,
                        total: t,
                        isBought,
                        boughtCost: isBought ? t : 0,
                        rawRow: master
                    });
                }
            }

            let shippingCost = 0;
            let shippingLoaiCP = 'Vận Chuyển';
            let boughtTotal = 0;

            group.rows.forEach(r => {
                const cpVal = parseFloat(r['Chi Phí']) || 0;
                if (cpVal <= 0) return;
                const lcp = String(r['Loại CP'] || '').trim();
                const lcpLower = lcp.toLowerCase();
                const noteCP = String(r['Ghi Chú Chi Phí'] || '').toLowerCase();
                if (lcpLower === 'mua bông' || lcpLower === 'mua bong' || noteCP.includes('mua bông') || noteCP.includes('mua bong')) {
                    boughtTotal += cpVal;
                } else {
                    shippingCost += cpVal;
                    if (lcp) shippingLoaiCP = lcp;
                }
            });

            // Backward compatibility: kiểm tra xem có dòng chi phí mua bông riêng của đơn này không
            const extBoughtExp = (dayRows || []).filter(r => {
                const rOrd = r._orderId || r['Ghi Chú thu'] || '';
                const lcp = String(r['Loại CP'] || '').toLowerCase();
                const ncp = String(r['Ghi Chú Chi Phí'] || '').toLowerCase();
                return rOrd === orderId && (lcp === 'mua bông' || lcp === 'mua bong' || ncp.includes('mua bông') || ncp.includes('mua bong')) && !group.rows.includes(r);
            });
            extBoughtExp.forEach(e => {
                boughtTotal += (parseFloat(e['Chi Phí']) || 0);
                const eNote = String(e['Ghi Chú Chi Phí'] || '');
                flowers.forEach(f => {
                    if (eNote.includes(f.type)) f.isBought = true;
                });
            });

            if (boughtTotal === 0) {
                boughtTotal = flowers.filter(f => f.isBought).reduce((s, f) => s + f.boughtCost, 0);
            }

            const totalQty = flowers.reduce((s, f) => s + f.qty, 0);
            const flowerTotal = flowers.reduce((s, f) => s + f.total, 0);
            let pt = parseFloat(master['Tiền Phải Thu']) || 0;
            let ln = parseFloat(master['Doanh Thu Khác']) || 0;
            let vattu = (totalQty > 0 || flowerTotal > 0) ? 150000 : 0;

            if (pt > 0) {
                const calcVattu = pt - flowerTotal - shippingCost - ln;
                if (calcVattu > 0) vattu = calcVattu;
                else ln = pt - flowerTotal - shippingCost - vattu;
            } else {
                pt = flowerTotal + shippingCost + vattu + ln;
            }

            const note = (master['Ghi Chú'] || '').trim();

            group.computed = {
                buyer,
                isDone,
                orderId,
                flowers,
                totalQty,
                flowerTotal,
                cp: shippingCost,
                loaiCP: shippingLoaiCP,
                shippingCost,
                shippingLoaiCP,
                boughtTotal,
                vattu,
                pt,
                ln,
                note
            };
        });

        vuaGroups = vuaGroups.filter(g => {
            if (isDebtPaymentRow(g.masterRow)) return false;
            const c = g.computed;
            if (!c) return false;
            return c.pt > 0 || c.totalQty > 0 || (c.flowers && c.flowers.length > 0);
        });
        window._currentDailyVuaGroups = vuaGroups;

        const farmBuyerGroups = {};
        farmRows.forEach(row => {
            const dtBong = parseFloat(row['Doanh Thu Bông']) || 0;
            const dtKhac = parseFloat(row['Doanh Thu Khác']) || 0;
            const rev = dtBong + dtKhac;
            if (rev <= 0) return;
            const buyer = (row['Người Mua'] || 'Khách Lẻ').trim();
            const flower = (row['Phân Loại Bông'] || '').trim();
            const qty = parseFloat(row['Số lượng']) || 0;
            let price = parseFloat(row['Giá']) || 0;
            if (price <= 0 && qty > 0 && rev > 0) price = Math.round(rev / qty);
            const typeDT = (row['Loại DT'] || 'Farm').trim();
            const status = (row['Status'] || '').trim();
            const sheetRowNumber = row._sheetRowNumber || null;

            if (!farmBuyerGroups[buyer]) farmBuyerGroups[buyer] = { total: 0, totalQty: 0, items: [], typeDT };
            farmBuyerGroups[buyer].total += rev;
            farmBuyerGroups[buyer].totalQty += qty;
            farmBuyerGroups[buyer].items.push({ rev, flower, qty, price, typeDT, status, sheetRowNumber, rawRow: row });
        });

        const companyItems = companyRows.map(row => {
            const dtBong = parseFloat(row['Doanh Thu Bông']) || 0;
            const dtKhac = parseFloat(row['Doanh Thu Khác']) || 0;
            const rev = dtBong + dtKhac;
            const buyer = (row['Người Mua'] || '').trim();
            const note = (row['Ghi Chú'] || '').trim();
            const flower = (row['Phân Loại Bông'] || '').trim();
            const status = (row['Status'] || '').trim();
            const sheetRowNumber = row._sheetRowNumber || null;
            return { rev, buyer, note, flower, status, sheetRowNumber, rawRow: row };
        }).filter(it => it.rev > 0);
        const companyRevenueTotal = companyItems.reduce((sum, it) => sum + it.rev, 0);

        const vuaRevenueTotal = vuaGroups.reduce((sum, g) => sum + (g.computed ? g.computed.pt : 0), 0);
        const vuaFlowerQtyTotal = vuaGroups.reduce((sum, g) => sum + (g.computed ? g.computed.totalQty : 0), 0);
        const sortedFarmBuyers = Object.entries(farmBuyerGroups).sort((a, b) => b[1].total - a[1].total);
        const farmRevenueTotal = sortedFarmBuyers.reduce((sum, [_, grp]) => sum + grp.total, 0);
        const farmFlowerQtyTotal = sortedFarmBuyers.reduce((sum, [_, grp]) => sum + (grp.totalQty || 0), 0);

        const profitColor = totalProfit >= 0 ? '#10b981' : '#ef4444';
        const profitBg = totalProfit >= 0 ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)';
        const profitBorder = totalProfit >= 0 ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)';
        const profitIcon = totalProfit >= 0 ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down';
        const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0';

        let revHtml = '';
        if (vuaGroups.length === 0 && sortedFarmBuyers.length === 0 && companyItems.length === 0) {
            revHtml = `
                <div style="text-align:center; padding:3rem 1rem;">
                    <i class="fa-solid fa-inbox" style="color:#cbd5e1; font-size:2.5rem; display:block; margin-bottom:12px;"></i>
                    <div style="font-weight:700; color:#94a3b8; font-size:0.95rem;">Chưa có doanh thu</div>
                    <div style="color:#cbd5e1; font-size:0.8rem; margin-top:4px;">Ngày ${day}/${month}/${year}</div>
                </div>`;
        } else {
            // Summary pills
            const totalCustomers = vuaGroups.length + sortedFarmBuyers.length + companyItems.length;
            const breakdownParts = [`${vuaGroups.length} vựa`, `${sortedFarmBuyers.length} farm`];
            if (companyItems.length > 0) breakdownParts.push(`${companyItems.length} company`);
            revHtml += `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:14px;">
                    <div style="background:rgba(14,165,233,0.06); border:1px solid rgba(14,165,233,0.15); border-radius:12px; padding:10px 14px;">
                        <div style="font-size:0.72rem; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:0.5px;">Tổng doanh thu</div>
                        <div style="font-size:1.15rem; font-weight:900; color:#0ea5e9; line-height:1.3;">${fmt(totalRevenue)}</div>
                        <div style="font-size:0.72rem; color:#94a3b8;">${totalCustomers} mục (${breakdownParts.join(' · ')})</div>
                    </div>
                    <div style="background:${profitBg}; border:1px solid ${profitBorder}; border-radius:12px; padding:10px 14px;">
                        <div style="font-size:0.72rem; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:0.5px;">Lợi nhuận</div>
                        <div style="font-size:1.15rem; font-weight:900; color:${profitColor}; line-height:1.3;">${fmt(totalProfit)}</div>
                        <div style="font-size:0.72rem; color:#94a3b8;">Biên LN: ${margin}%</div>
                    </div>
                </div>`;

            // 1. Build Vựa HTML
            let vuaHtml = '';
            if (vuaGroups.length === 0) {
                vuaHtml = `
                    <div class="rev-frame-empty">
                        <i class="fa-solid fa-truck-ramp-box"></i>
                        <span>Chưa có đơn vựa trong ngày</span>
                    </div>`;
            } else {
                vuaGroups.forEach(group => {
                    const c = group.computed;
                    const masterRow = group.masterRow;
                    const isLockedDay = !isAdmin() && !isDateToday(masterRow ? (masterRow.parsedDate || masterRow['Ngày']) : '');

                    vuaHtml += `
                    <div class="tx-card ${c.isDone ? 'card-done' : ''}" style="margin-bottom:0;">
                        <div class="tx-header">
                            <div class="tx-buyer">
                                <div class="tx-avatar vua">🚛</div>
                                <div>
                                    <div class="tx-buyer-name">${escapeAttr(c.buyer)}</div>
                                    <div style="display:flex; align-items:center; gap:6px; margin-top:2px;">
                                        <span class="tx-type-badge vua">Đơn Vựa</span>
                                        <span style="font-size:12px; font-weight:700; color:var(--text-soft, #64748b);">${c.flowers.length} loại hoa · ${fmtNum(c.totalQty)} bông</span>
                                    </div>
                                </div>
                            </div>
                            <div style="text-align:right">
                                <span class="status-badge ${c.isDone ? 'status-done' : 'status-pending'}">${c.isDone ? '✅ Đã thu' : '⏳ Chưa thu'}</span>
                            </div>
                        </div>
                        <div class="tx-body">
                            <!-- Chi tiết các loại hoa trong đơn -->
                            <div style="background: rgba(37,99,235,0.04); border: 1.5px solid rgba(37,99,235,0.14); border-radius: 12px; padding: 10px 14px; margin-bottom: 8px;">
                                <div style="font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 6px; letter-spacing: 0.5px;">Chi tiết hoa (${c.flowers.length} loại):</div>
                                ${c.flowers.map(f => `
                                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 3px 0; font-size: 13px;">
                                        <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 4px;">
                                            <span style="font-weight: 700; color: var(--text-dark, #1e293b);">🌸 ${escapeAttr(f.type)}</span>
                                            ${f.isBought ? `<span style="display:inline-flex; align-items:center; gap:3px; background:#fff1f2; color:#e11d48; border:1px solid #fecdd3; border-radius:4px; font-size:10.5px; font-weight:800; padding:1px 6px;"><i class="fa-solid fa-cart-shopping"></i> Mua ngoài</span>` : ''}
                                            <span style="color: #64748b; font-weight: 600; font-size: 12px;"> · ${fmtNum(f.qty)} bông × ${fmtMoney(f.price)}</span>
                                        </div>
                                        <div style="font-weight: 800; color: #2563eb;">${fmtMoney(f.total)}</div>
                                    </div>
                                `).join('')}
                            </div>

                            <div class="tx-line">
                                <span class="tx-line-label">💐 Tổng tiền hoa</span>
                                <span class="tx-line-value font-bold">${fmtMoney(c.flowerTotal)}</span>
                            </div>
                            ${c.boughtTotal > 0 ? `
                            <div class="tx-line" style="padding-left:18px; margin-top:-2px; margin-bottom:4px; opacity:0.88;">
                                <span class="tx-line-label" style="font-size:11.5px; color:#64748b;">↳ Trong đó hoa mua ngoài</span>
                                <span class="tx-line-value" style="font-size:11.5px; color:#dc2626; font-weight:700;">(${fmtMoney(c.boughtTotal)})</span>
                            </div>` : ''}
                            ${c.cp > 0 ? `
                            <div class="tx-line">
                                <span class="tx-line-label">🚚 Chi phí (${escapeAttr(c.loaiCP || 'Vận chuyển')})</span>
                                <span class="tx-line-value" style="color:var(--danger, #ef4444); font-weight:700;">-${fmtMoney(c.cp)}</span>
                            </div>` : ''}
                            <div class="tx-line">
                                <span class="tx-line-label">📦 Vật tư khác</span>
                                <span class="tx-line-value" style="color:#64748b; font-weight:700;">${fmtMoney(c.vattu || 150000)}</span>
                            </div>
                            ${c.ln !== 0 ? `
                            <div class="tx-line">
                                <span class="tx-line-label">✨ Lợi nhuận / Đóng gói</span>
                                <span class="tx-line-value" style="color:${c.ln >= 0 ? '#10b981' : '#ef4444'}; font-weight:800;">${c.ln >= 0 ? '+' : ''}${fmtMoney(c.ln)}</span>
                            </div>` : ''}
                            ${c.note ? `<div class="tx-line"><span class="tx-line-label">📝 Ghi chú</span><span class="tx-line-value" style="font-size:13px;color:#64748b">${escapeAttr(c.note)}</span></div>` : ''}
                            <div style="border-top: 1px dashed #cbd5e1; margin: 6px 0;"></div>
                            <div class="tx-line">
                                <span class="tx-line-label" style="font-weight: 800; color: var(--text-dark, #1e293b);">💰 Tiền phải thu</span>
                                <span class="tx-line-value" style="color: var(--blue, #2563eb); font-weight: 900; font-size: 16px;">${fmtMoney(c.pt)}</span>
                            </div>
                        </div>
                        <div class="tx-footer">
                            <button class="action-pill edit" type="button" onclick="openEditVuaOrderModal('${escapeAttr(c.orderId)}')">
                                <i class="fa-solid ${isLockedDay ? 'fa-lock' : 'fa-pen'}"></i> Sửa
                            </button>
                            <button class="action-pill delete" type="button" onclick="confirmDeleteVuaOrder('${escapeAttr(c.orderId)}')">
                                <i class="fa-solid ${isLockedDay ? 'fa-lock' : 'fa-trash'}"></i> Xóa
                            </button>
                        </div>
                    </div>`;
                });
            }

            // 2. Build Farm HTML
            let farmHtml = '';
            if (sortedFarmBuyers.length === 0) {
                farmHtml = `
                    <div class="rev-frame-empty">
                        <i class="fa-solid fa-seedling"></i>
                        <span>Chưa có đơn farm trong ngày</span>
                    </div>`;
            } else {
                sortedFarmBuyers.forEach(([buyer, grp]) => {
                    const buyerPct = totalRevenue > 0 ? ((grp.total / totalRevenue) * 100).toFixed(0) : 0;
                    const c = '#0ea5e9';
                    const buyerBg = 'rgba(14,165,233,0.06)';
                    const buyerBorder = 'rgba(14,165,233,0.18)';
                    const buyerIcon = 'fa-user';
                    const isAllDone = grp.items.length > 0 && grp.items.every(i => i.status && i.status.toLowerCase() === 'xong');

                    farmHtml += `
                        <div style="border-radius:14px; overflow:hidden; border:1px solid ${buyerBorder}; background:#ffffff; box-shadow:0 1px 4px rgba(0,0,0,0.02);">
                            <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 12px; background:${buyerBg}; gap:8px;">
                                <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                                    <span style="width:28px; height:28px; border-radius:8px; background:${c}20; color:${c}; display:flex; align-items:center; justify-content:center; font-size:0.75rem; flex-shrink:0;">
                                        <i class="fa-solid ${buyerIcon}"></i>
                                    </span>
                                    <div style="min-width:0;">
                                        <div style="font-weight:700; font-size:0.88rem; color:var(--text-dark); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeAttr(buyer)}</div>
                                        <div style="font-size:0.72rem; color:#94a3b8;">${grp.items.length} mặt hàng${grp.totalQty > 0 ? ` · ${fmtNum(grp.totalQty)} bông` : ''}</div>
                                    </div>
                                </div>
                                <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                                    ${!isAllDone ? `
                                    <button type="button" onclick="editBuyerRevenueDirect('${escapeAttr(buyer)}', ${day}, ${month}, ${year})"
                                        style="background:white; color:${c}; border:1px solid ${c}40; padding:3px 9px; border-radius:6px; font-size:0.75rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px rgba(0,0,0,0.05); transition:all 0.2s;">
                                        <i class="fa-solid fa-pen-to-square"></i> Sửa
                                    </button>` : `
                                    <span style="font-size:0.75rem; color:#059669; font-weight:700; background:#d1fae5; border:1px solid #a7f3d0; padding:3px 9px; border-radius:6px; display:inline-flex; align-items:center; gap:4px; opacity:0.9;" title="Đơn hàng đã hoàn thành (Xong) - không thể chỉnh sửa">
                                        <i class="fa-solid fa-lock" style="font-size:0.7rem;"></i> Đã Xong
                                    </span>`}
                                    <span style="font-weight:800; font-size:0.95rem; color:${c}; white-space:nowrap;">${fmt(grp.total)}</span>
                                </div>
                            </div>`;

                    farmHtml += grp.items.map(it => {
                        const unitPrice = it.price > 0 ? it.price : (it.qty > 0 && it.rev > 0 ? Math.round(it.rev / it.qty) : 0);
                        const priceStr = unitPrice > 0 ? ` x ${unitPrice.toLocaleString('vi-VN')}` : '';
                        const qtyStr = it.qty > 0 ? ` (${it.qty.toLocaleString('vi-VN')} bông)` : '';
                        const itemLabel = it.flower
                            ? `${it.flower}<span style="color:#64748b; font-weight:500;">${qtyStr}</span>${priceStr ? ` <span style="color:#0284c7; font-weight:700;">${priceStr}</span>` : ''}`
                            : (it.typeDT !== 'Farm' ? it.typeDT : 'Doanh thu khác');
                        const isDone = it.status && it.status.toLowerCase() === 'xong';
                        return `
                            <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 12px 6px 48px; border-top:1px dashed ${c}15; background:white;">
                                <div style="display:flex; align-items:center; gap:6px;">
                                    <span style="font-size:0.82rem; color:#64748b;">${itemLabel}</span>
                                    ${!isDone ? `
                                    <button type="button" class="btn-edit-line" onclick="editSingleRevenueLine(${it.sheetRowNumber})"
                                        style="background:none; border:none; color:${c}; cursor:pointer; padding:2px 6px; font-size:0.78rem; border-radius:4px; opacity:0.85;" title="Chỉnh sửa mặt hàng này">
                                        <i class="fa-solid fa-pen" style="pointer-events:none;"></i>
                                    </button>` : ''}
                                </div>
                                <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                                    ${isDone ? `<span style="font-size:0.68rem; background:#d1fae5; color:#059669; border-radius:4px; padding:1px 6px; font-weight:700;">✓ Xong</span>` : ''}
                                    <span style="font-size:0.82rem; font-weight:600; color:${c};">${fmt(it.rev)}</span>
                                </div>
                            </div>`;
                    }).join('');

                    farmHtml += `</div>`;
                });
            }

            // 3. Build Company HTML (Chỉ hiển thị khi có Doanh thu Company)
            let companyFrameHtml = '';
            if (companyItems.length > 0) {
                const companyCardsHtml = companyItems.map((it) => {
                    const isDone = it.status && it.status.toLowerCase() === 'xong';
                    const titleLabel = it.buyer || it.flower || 'Doanh thu Công ty';
                    const subNote = it.note || 'Nguồn thu Company';
                    const canEditCmp = isAdmin() || isDateToday(it.rawRow ? it.rawRow.parsedDate : null);
                    return `
                        <div class="company-rev-card">
                            <div class="company-rev-left">
                                <span class="company-rev-avatar">
                                    <i class="fa-solid fa-building"></i>
                                </span>
                                <div class="company-rev-meta">
                                    <div class="company-rev-title-row">
                                        <span class="company-rev-title">${escapeAttr(titleLabel)}</span>
                                        <span class="company-rev-badge">Company</span>
                                    </div>
                                    <div class="company-rev-note">
                                        <i class="fa-regular fa-note-sticky" style="font-size:0.72rem; color:#8b5cf6;"></i>
                                        <span>${escapeAttr(subNote)}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="company-rev-right">
                                ${isDone ? `<span class="company-rev-status">✓ Xong</span>` : ''}
                                ${canEditCmp && it.sheetRowNumber ? `
                                <button type="button" class="company-rev-edit-btn" data-row="${it.sheetRowNumber}" data-type="Company" data-amount="${it.rev}" data-note="${escapeAttr(it.note || '')}" data-isrevenue="true" onclick="openEditCashflow(this)">
                                    <i class="fa-solid fa-pen"></i> Sửa
                                </button>` : ''}
                                <span class="company-rev-amount">${fmt(it.rev)}</span>
                            </div>
                        </div>`;
                }).join('');

                companyFrameHtml = `
                    <!-- KHUNG DOANH THU COMPANY -->
                    <div class="rev-frame company-frame">
                        <div class="rev-frame-header company">
                            <div class="rev-frame-title">
                                <span class="rev-frame-icon company">🏢</span>
                                <div>
                                    <div class="rev-frame-name">Doanh Thu Company</div>
                                    <div class="rev-frame-subtitle">${companyItems.length} khoản thu</div>
                                </div>
                            </div>
                            <div class="rev-frame-total company">${fmtMoney(companyRevenueTotal)}</div>
                        </div>
                        <div class="rev-frame-body">
                            <div class="company-rev-grid">
                                ${companyCardsHtml}
                            </div>
                        </div>
                    </div>`;
            }

            // 4. Assemble Grid Frames (Đơn Vựa, Đơn Farm & Doanh Thu Company)
            revHtml += `
                <div class="daily-rev-grid-container">
                    <!-- KHUNG ĐƠN VỰA -->
                    <div class="rev-frame vua-frame">
                        <div class="rev-frame-header vua">
                            <div class="rev-frame-title">
                                <span class="rev-frame-icon vua">🚛</span>
                                <div>
                                    <div class="rev-frame-name">Đơn Vựa</div>
                                    <div class="rev-frame-subtitle">${vuaGroups.length} đơn · ${fmtNum(vuaFlowerQtyTotal)} bông</div>
                                </div>
                            </div>
                            <div class="rev-frame-total vua">${fmtMoney(vuaRevenueTotal)}</div>
                        </div>
                        <div class="rev-frame-body">
                            ${vuaHtml}
                        </div>
                    </div>

                    <!-- KHUNG ĐƠN FARM -->
                    <div class="rev-frame farm-frame">
                        <div class="rev-frame-header farm">
                            <div class="rev-frame-title">
                                <span class="rev-frame-icon farm">🌸</span>
                                <div>
                                    <div class="rev-frame-name">Đơn Farm / Khách Lẻ</div>
                                    <div class="rev-frame-subtitle">${sortedFarmBuyers.length} khách hàng${farmFlowerQtyTotal > 0 ? ` · ${fmtNum(farmFlowerQtyTotal)} bông` : ''}</div>
                                </div>
                            </div>
                            <div class="rev-frame-total farm">${fmtMoney(farmRevenueTotal)}</div>
                        </div>
                        <div class="rev-frame-body">
                            ${farmHtml}
                        </div>
                    </div>

                    ${companyFrameHtml}
                </div>`;

            // Bottom summary bar
            revHtml += `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; border-radius:12px; background:${profitBg}; border:1.5px solid ${profitBorder}; margin-top:6px;">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span style="width:32px; height:32px; border-radius:10px; background:${profitColor}20; color:${profitColor}; display:flex; align-items:center; justify-content:center; font-size:0.85rem;">
                            <i class="fa-solid ${profitIcon}"></i>
                        </span>
                        <div>
                            <div style="font-size:0.72rem; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:0.5px;">Lợi nhuận ngày</div>
                            <div style="font-size:0.75rem; color:${profitColor}; font-weight:600;">Biên: ${margin}% · CP: ${fmt(totalExpense)}</div>
                        </div>
                    </div>
                    <span style="font-size:1.15rem; font-weight:900; color:${profitColor};">${fmt(totalProfit)}</span>
                </div>`;
        }
        revenueEl.innerHTML = revHtml;
    }

    // Modal Handlers for Vựa Order Edit & Delete in Daily Report
    let isDesktopEditVuaVattuUnlocked = false;

    function toggleDesktopEditVuaVattuLock() {
        const input = document.getElementById('edit-vua-input-vattu');
        const btn = document.getElementById('btn-lock-edit-vua-vattu');
        const icon = document.getElementById('icon-lock-edit-vua-vattu');
        const label = document.getElementById('label-lock-edit-vua-vattu');
        if (!input) return;

        isDesktopEditVuaVattuUnlocked = !isDesktopEditVuaVattuUnlocked;

        if (isDesktopEditVuaVattuUnlocked) {
            input.readOnly = false;
            input.style.background = '#ffffff';
            input.style.color = '#1e293b';
            input.style.cursor = 'text';
            input.style.borderColor = '#3b82f6';
            if (btn) {
                btn.style.background = '#eff6ff';
                btn.style.borderColor = '#3b82f6';
                btn.style.color = '#1d4ed8';
            }
            if (icon) icon.className = 'fa-solid fa-lock-open';
            if (label) label.textContent = 'Khóa lại';
            input.focus();
            input.select?.();
        } else {
            input.readOnly = true;
            input.style.background = '#f8fafc';
            input.style.color = '#64748b';
            input.style.cursor = 'not-allowed';
            input.style.borderColor = '#e2e8f0';
            if (btn) {
                btn.style.background = '#f1f5f9';
                btn.style.borderColor = '#cbd5e1';
                btn.style.color = '#64748b';
            }
            if (icon) icon.className = 'fa-solid fa-lock';
            if (label) label.textContent = 'Mở khóa';
        }
    }

    function resetDesktopEditVuaVattuLock() {
        isDesktopEditVuaVattuUnlocked = false;
        const input = document.getElementById('edit-vua-input-vattu');
        const btn = document.getElementById('btn-lock-edit-vua-vattu');
        const icon = document.getElementById('icon-lock-edit-vua-vattu');
        const label = document.getElementById('label-lock-edit-vua-vattu');
        if (input) {
            input.readOnly = true;
            input.style.background = '#f8fafc';
            input.style.color = '#64748b';
            input.style.cursor = 'not-allowed';
            input.style.borderColor = '#e2e8f0';
        }
        if (btn) {
            btn.style.background = '#f1f5f9';
            btn.style.borderColor = '#cbd5e1';
            btn.style.color = '#64748b';
        }
        if (icon) icon.className = 'fa-solid fa-lock';
        if (label) label.textContent = 'Mở khóa';
    }

    window.toggleDesktopEditVuaVattuLock = toggleDesktopEditVuaVattuLock;

    window.openEditVuaOrderModal = function (orderId) {
        const groups = window._currentDailyVuaGroups || [];
        const group = groups.find(g => g.orderId === orderId);
        if (!group) {
            alert("Không tìm thấy thông tin đơn Vựa!");
            return;
        }
        const master = group.masterRow;
        const isToday = isDateToday(master ? master['Ngày'] : '');
        if (typeof getRole === 'function' && getRole() !== 'ADMIN' && !isToday) {
            if (typeof notifyAdminToEdit === 'function') notifyAdminToEdit();
            else alert("Chỉ quản trị viên mới có thể chỉnh sửa đơn các ngày trước!");
            return;
        }

        const modal = document.getElementById('modal-edit-vua-order');
        if (!modal) return;
        const container = document.getElementById('edit-vua-flowers-container');
        if (!container) return;

        const c = group.computed;
        document.getElementById('edit-vua-input-buyer').value = c.buyer;
        document.getElementById('edit-vua-input-cost').value = (c.cp > 0 ? formatMoneyStr(c.cp) : '');
        const inpVattuEl = document.getElementById('edit-vua-input-vattu');
        if (inpVattuEl) inpVattuEl.value = formatMoneyStr(c.vattu || 150000);
        resetDesktopEditVuaVattuLock();
        document.getElementById('edit-vua-input-profit').value = (c.ln !== 0 ? formatMoneyStr(c.ln) : '');
        document.getElementById('edit-vua-input-pt').value = (c.pt > 0 ? formatMoneyStr(c.pt) : '');
        document.getElementById('edit-vua-select-status').value = c.isDone ? 'Xong' : '';
        document.getElementById('edit-vua-input-note').value = c.note || '';
        document.getElementById('modal-edit-vua-subtitle').textContent = `Đơn Vựa: ${c.buyer} · ${c.flowers.length} loại hoa`;

        container.innerHTML = '';

        const fdRef = window.getFarmData ? window.getFarmData() : (window.farmData || farmData || []);
        const existingBoughtExpenses = (fdRef || []).filter(r => {
            const rOrd = r._orderId || r['Ghi Chú thu'] || '';
            return rOrd === orderId && (r['Loại CP'] === 'Mua Bông' || String(r['Ghi Chú Chi Phí'] || '').includes('Mua bông'));
        });

        function renderFlowerRow(type = '', qty = '', price = '', isBought = false) {
            const count = container.querySelectorAll('.edit-vua-flower-row').length + 1;
            const itemDiv = document.createElement('div');
            itemDiv.className = 'edit-vua-flower-row edit-vua-flower-item';
            itemDiv.style.cssText = 'background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 14px 16px; margin-bottom: 10px; box-sizing: border-box; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.02);';
            itemDiv.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <span class="fw-card-title" style="font-size: 12.5px; font-weight: 800; color: #2563eb; text-transform: uppercase; letter-spacing: 0.5px;">Loại hoa #${count}</span>
                    <button type="button" class="btn-del-fw" style="background: #fef2f2; border: 1px solid #fee2e2; color: #ef4444; font-size: 11.5px; font-weight: 700; cursor: pointer; padding: 4px 10px; border-radius: 8px; display: inline-flex; align-items: center; gap: 4px; transition: all 0.2s;" title="Xóa loại hoa này">
                        <i class="fa-solid fa-trash-can"></i> Xóa
                    </button>
                </div>
                <div style="margin-bottom: 8px;">
                    <label style="font-size: 11px; font-weight: 800; color: #64748b; margin-bottom: 5px; display: block; text-transform: uppercase; letter-spacing: 0.4px;">Tên loại hoa</label>
                    <input type="text" class="fw-type" value="${escapeAttr(type)}" list="flower-types" placeholder="Chọn hoặc nhập tên hoa (vd: Đỏ, Xô...)" style="width: 100%; box-sizing: border-box; padding: 0 14px; height: 44px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 14.5px; font-weight: 700; color: #1e293b; outline: none; background: #f8fafc; transition: all 0.2s;">
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 4px;">
                    <div>
                        <label style="font-size: 11px; font-weight: 800; color: #64748b; margin-bottom: 5px; display: block; text-transform: uppercase; letter-spacing: 0.4px;">Số lượng</label>
                        <input type="number" class="fw-qty" value="${qty || ''}" placeholder="0" inputmode="numeric" style="width: 100%; box-sizing: border-box; padding: 0 14px; height: 44px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 14.5px; font-weight: 700; color: #1e293b; outline: none; background: #f8fafc; transition: all 0.2s;">
                    </div>
                    <div>
                        <label style="font-size: 11px; font-weight: 800; color: #64748b; margin-bottom: 5px; display: block; text-transform: uppercase; letter-spacing: 0.4px;">Đơn giá vốn</label>
                        <input type="text" class="fw-price money-input" value="${price ? (typeof formatMoneyStr === 'function' ? formatMoneyStr(price) : price) : ''}" placeholder="0" style="width: 100%; box-sizing: border-box; padding: 0 14px; height: 44px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 14.5px; font-weight: 700; color: #1e293b; outline: none; background: #f8fafc; transition: all 0.2s;">
                    </div>
                </div>
                <div class="fw-bought-wrap" style="margin-top: 8px; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center; background: ${isBought ? '#fff5f5' : '#f8fafc'}; padding: 6px 12px; border-radius: 10px; border: 1.5px ${isBought ? 'solid #fca5a5' : 'dashed #cbd5e1'};">
                    <label style="display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; margin: 0; font-size: 13px; font-weight: 700; color: ${isBought ? '#991b1b' : '#475569'};">
                        <input type="checkbox" class="fw-is-bought" ${isBought ? 'checked' : ''} style="width: 17px; height: 17px; accent-color: #ef4444; cursor: pointer;">
                        <span>🛒 Bông mua ngoài <span style="font-size: 11px; color: #dc2626; font-weight: 800;">(vào CP "Mua Bông")</span></span>
                    </label>
                    <span class="fw-bought-badge" style="display: ${isBought ? 'inline-flex' : 'none'}; font-size: 11px; font-weight: 800; color: #dc2626; background: #fee2e2; border: 1px solid #fecaca; padding: 1px 6px; border-radius: 6px;">
                        <i class="fa-solid fa-cart-shopping"></i> Mua ngoài
                    </span>
                </div>
                <div class="fw-item-total" style="font-size: 13px; font-weight: 800; color: #2563eb; text-align: right; margin-top: 6px;">
                    = ${(qty * price || 0).toLocaleString('vi-VN')} ₫
                </div>
            `;
            const cbBought = itemDiv.querySelector('.fw-is-bought');
            const wrapBought = itemDiv.querySelector('.fw-bought-wrap');
            const badgeBought = itemDiv.querySelector('.fw-bought-badge');
            if (cbBought) {
                cbBought.onchange = () => {
                    if (cbBought.checked) {
                        wrapBought.style.background = '#fff5f5';
                        wrapBought.style.border = '1.5px solid #fca5a5';
                        badgeBought.style.display = 'inline-flex';
                    } else {
                        wrapBought.style.background = '#f8fafc';
                        wrapBought.style.border = '1.5px dashed #cbd5e1';
                        badgeBought.style.display = 'none';
                    }
                    recalcEditVuaModal('flower');
                };
            }
            itemDiv.querySelector('.btn-del-fw').onclick = () => {
                const totalItems = container.querySelectorAll('.edit-vua-flower-row').length;
                if (totalItems <= 1) {
                    if (window.showToast) window.showToast('Đơn hàng phải có ít nhất 1 loại hoa!', 'warning');
                    else alert('Đơn hàng phải có ít nhất 1 loại hoa!');
                    return;
                }
                itemDiv.remove();
                container.querySelectorAll('.edit-vua-flower-row').forEach((row, idx) => {
                    const title = row.querySelector('.fw-card-title');
                    if (title) title.textContent = `Loại hoa #${idx + 1}`;
                });
                recalcEditVuaModal('flower');
            };
            const inpType = itemDiv.querySelector('.fw-type');
            const inpQty = itemDiv.querySelector('.fw-qty');
            const inpPrice = itemDiv.querySelector('.fw-price');

            [inpType, inpQty, inpPrice].forEach(el => {
                el.addEventListener('focus', () => {
                    el.style.background = '#ffffff';
                    el.style.borderColor = '#2563eb';
                    el.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.12)';
                });
                el.addEventListener('blur', () => {
                    el.style.background = '#f8fafc';
                    el.style.borderColor = '#e2e8f0';
                    el.style.boxShadow = 'none';
                });
            });

            inpPrice.addEventListener('input', (e) => {
                const raw = parseMoney(e.target.value);
                e.target.value = raw > 0 ? (typeof formatMoneyStr === 'function' ? formatMoneyStr(raw) : raw) : '';
                recalcEditVuaModal('flower');
            });
            inpQty.addEventListener('input', () => recalcEditVuaModal('flower'));
            inpType.addEventListener('input', () => recalcEditVuaModal('flower'));

            container.appendChild(itemDiv);
        }

        c.flowers.forEach(f => {
            const isBought = f.isBought || existingBoughtExpenses.some(e => String(e['Ghi Chú Chi Phí'] || '').includes(f.type));
            renderFlowerRow(f.type, f.qty, f.price, isBought);
        });
        if (c.flowers.length === 0) renderFlowerRow('', '', '', false);

        document.getElementById('btn-add-edit-vua-flower').onclick = () => {
            renderFlowerRow('', '', '');
            recalcEditVuaModal('flower');
        };

        function recalcEditVuaModal(source) {
            let fTotal = 0;
            container.querySelectorAll('.edit-vua-flower-row').forEach(row => {
                const q = parseFloat(row.querySelector('.fw-qty').value) || 0;
                const p = parseMoney(row.querySelector('.fw-price').value);
                const tot = q * p;
                fTotal += tot;
                row.querySelector('.fw-item-total').textContent = '= ' + (tot).toLocaleString('vi-VN') + ' ₫';
            });
            document.getElementById('edit-vua-flower-total-display').textContent = (fTotal).toLocaleString('vi-VN') + ' ₫';

            const cost = parseMoney(document.getElementById('edit-vua-input-cost').value);
            const vattu = parseMoney(document.getElementById('edit-vua-input-vattu')?.value) || 150000;

            if (source === 'pt') {
                const pt = parseMoney(document.getElementById('edit-vua-input-pt').value);
                const ln = pt - fTotal - cost - vattu;
                document.getElementById('edit-vua-input-profit').value = ln !== 0 ? formatMoneyStr(ln) : '0';
            } else if (source === 'init') {
                // Giữ nguyên số tiền ln và pt ban đầu khi mở modal
            } else {
                const ln = parseSignedMoney(document.getElementById('edit-vua-input-profit').value);
                const pt = fTotal + cost + vattu + ln;
                document.getElementById('edit-vua-input-pt').value = pt > 0 ? formatMoneyStr(pt) : '0';
            }

            const currentPt = parseMoney(document.getElementById('edit-vua-input-pt').value);
            const totalDisplayVal = document.getElementById('edit-vua-total-val');
            if (totalDisplayVal) totalDisplayVal.textContent = (currentPt > 0 ? currentPt.toLocaleString('vi-VN') : '0') + ' ₫';
        }

        const inpCost = document.getElementById('edit-vua-input-cost');
        const inpVattu = document.getElementById('edit-vua-input-vattu');
        const inpProfit = document.getElementById('edit-vua-input-profit');
        const inpPt = document.getElementById('edit-vua-input-pt');

        inpCost.oninput = (e) => {
            const val = parseMoney(e.target.value);
            e.target.value = val > 0 ? formatMoneyStr(val) : '';
            recalcEditVuaModal('cost');
        };
        if (inpVattu) {
            inpVattu.oninput = (e) => {
                const val = parseMoney(e.target.value);
                e.target.value = val > 0 ? formatMoneyStr(val) : '';
                recalcEditVuaModal('vattu');
            };
        }
        inpProfit.oninput = () => {
            recalcEditVuaModal('profit');
        };
        inpPt.oninput = (e) => {
            const val = parseMoney(e.target.value);
            e.target.value = val > 0 ? formatMoneyStr(val) : '';
            recalcEditVuaModal('pt');
        };

        recalcEditVuaModal('init');

        const btnConfirm = document.getElementById('btn-confirm-edit-vua');
        const btnCancel = document.getElementById('btn-cancel-edit-vua');

        btnCancel.onclick = () => { modal.style.display = 'none'; };
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

        btnConfirm.onclick = async () => {
            const newBuyer = document.getElementById('edit-vua-input-buyer').value.trim();
            if (!newBuyer) {
                alert("Vui lòng nhập tên Vựa!");
                return;
            }
            const newFlowers = [];
            let hasError = false;
            container.querySelectorAll('.edit-vua-flower-row').forEach(row => {
                const t = row.querySelector('.fw-type').value.trim();
                const q = parseFloat(row.querySelector('.fw-qty').value) || 0;
                const p = parseMoney(row.querySelector('.fw-price').value);
                const isBought = !!row.querySelector('.fw-is-bought')?.checked;
                if (!t || q <= 0 || p <= 0) {
                    hasError = true;
                    return;
                }
                newFlowers.push({ type: t, qty: q, price: p, total: q * p, isBought });
            });
            if (hasError || newFlowers.length === 0) {
                alert("Vui lòng điền đầy đủ thông tin từng loại hoa (tên hoa, số lượng, đơn giá > 0)!");
                return;
            }

            const newCost = parseMoney(inpCost.value);
            const newProfit = parseSignedMoney(inpProfit.value);
            const newPt = parseMoney(inpPt.value);
            const newStatus = document.getElementById('edit-vua-select-status').value;
            const newNote = document.getElementById('edit-vua-input-note').value.trim();

            btnConfirm.disabled = true;
            btnConfirm.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';

            try {
                const origRows = group.rows;
                const M = origRows.length;
                const K = newFlowers.length;
                const maxLen = Math.max(M, K);

                const shippingIdx = newFlowers.findIndex(f => !f.isBought);

                for (let i = 0; i < maxLen; i++) {
                    if (i < K && i < M) {
                        const r = origRows[i];
                        const nf = newFlowers[i];
                        const isFirst = (i === 0);

                        let rowChiPhi = '';
                        let rowLoaiCP = '';
                        let rowGhiChuCP = '';

                        if (nf.isBought && nf.total > 0) {
                            rowChiPhi = String(nf.total);
                            rowLoaiCP = 'Mua Bông';
                            rowGhiChuCP = `Mua bông ${nf.type} (${nf.qty.toLocaleString('vi-VN')} bông) - Đơn vựa ${newBuyer}`;
                        } else if (i === shippingIdx && newCost > 0) {
                            rowChiPhi = String(newCost);
                            rowLoaiCP = 'Vận Chuyển';
                            rowGhiChuCP = '';
                        }

                        const updates = {
                            'Người Mua': newBuyer,
                            'Phân Loại Bông': nf.isBought ? '' : nf.type,
                            'Số lượng': nf.isBought ? '' : String(nf.qty),
                            'Giá': nf.isBought ? '' : String(nf.price),
                            'Doanh Thu Bông': nf.isBought ? '' : String(nf.total),
                            'Chi Phí': rowChiPhi,
                            'Loại CP': rowLoaiCP,
                            'Ghi Chú Chi Phí': rowGhiChuCP,
                            'Doanh Thu Khác': (isFirst && newProfit !== 0) ? String(newProfit) : '',
                            'Tiền Phải Thu': isFirst ? String(newPt) : '',
                            'Status': newStatus,
                            'Đã Thu': (isFirst && newStatus === 'Xong') ? String(newPt) : '',
                            'Loại DT': 'Vựa',
                            'Ghi Chú': isFirst ? newNote : ''
                        };
                        Object.assign(r, updates);
                        r['Phân Loại Bông'] = nf.isBought ? '' : nf.type;
                        r['Số lượng'] = nf.isBought ? 0 : nf.qty;
                        r['Giá'] = nf.isBought ? 0 : nf.price;
                        r['Doanh Thu Bông'] = nf.isBought ? 0 : nf.total;
                        r['Tiền Phải Thu'] = isFirst ? newPt : 0;
                        r['Chi Phí'] = parseFloat(rowChiPhi) || 0;
                        r['Loại CP'] = rowLoaiCP;
                        r['Ghi Chú Chi Phí'] = rowGhiChuCP;
                        r['Doanh Thu Khác'] = (isFirst && newProfit !== 0) ? newProfit : 0;
                        r['Người Mua'] = newBuyer;
                        r['Status'] = newStatus;
                        r['Đã Thu'] = (isFirst && newStatus === 'Xong') ? newPt : 0;
                        r['Ghi Chú'] = isFirst ? newNote : '';

                        const sheetRow = r._sheetRowNumber || r._row;
                        if (sheetRow && !String(sheetRow).startsWith('OFFLINE_') && !String(sheetRow).startsWith('temp_')) {
                            await fetch(CONFIG.WEB_APP_URL, {
                                method: "POST",
                                body: JSON.stringify({ action: "update", rowNumber: Number(sheetRow), updates, context: "all", token: getToken() }),
                                headers: { "Content-Type": "text/plain;charset=utf-8" }
                            });
                        }
                    } else if (i >= K && i < M) {
                        const r = origRows[i];
                        const fd = window.farmData || farmData;
                        const fIdx = fd ? fd.indexOf(r) : -1;
                        if (fIdx !== -1) fd.splice(fIdx, 1);
                        const sheetRow = r._sheetRowNumber || r._row;
                        if (sheetRow && !String(sheetRow).startsWith('OFFLINE_') && !String(sheetRow).startsWith('temp_')) {
                            await fetch(CONFIG.WEB_APP_URL, {
                                method: "POST",
                                body: JSON.stringify({ action: "deleteByRow", rowNumber: Number(sheetRow), context: "all", token: getToken() }),
                                headers: { "Content-Type": "text/plain;charset=utf-8" }
                            });
                        }
                    } else if (i >= M && i < K) {
                        const nf = newFlowers[i];
                        let rowChiPhi = '';
                        let rowLoaiCP = '';
                        let rowGhiChuCP = '';
                        if (nf.isBought && nf.total > 0) {
                            rowChiPhi = String(nf.total);
                            rowLoaiCP = 'Mua Bông';
                            rowGhiChuCP = `Mua bông ${nf.type} (${nf.qty.toLocaleString('vi-VN')} bông) - Đơn vựa ${newBuyer}`;
                        } else if (i === shippingIdx && newCost > 0) {
                            rowChiPhi = String(newCost);
                            rowLoaiCP = 'Vận Chuyển';
                            rowGhiChuCP = '';
                        }
                        const newRowData = {
                            'Ngày': master ? master['Ngày'] : '',
                            'Status': newStatus,
                            'Người Mua': newBuyer,
                            'Số lượng': nf.isBought ? '' : String(nf.qty),
                            'Giá': nf.isBought ? '' : String(nf.price),
                            'Doanh Thu Bông': nf.isBought ? '' : String(nf.total),
                            'Phân Loại Bông': nf.isBought ? '' : nf.type,
                            'Ghi Chú': '',
                            'Đã Thu': '',
                            'Tiền Phải Thu': '',
                            'Ghi Chú thu': orderId,
                            'Doanh Thu Khác': '',
                            'Loại DT': 'Vựa',
                            'Chi Phí': rowChiPhi,
                            'Loại CP': rowLoaiCP,
                            'Ghi Chú Chi Phí': rowGhiChuCP
                        };
                        const addRes = await fetch(CONFIG.WEB_APP_URL, {
                            method: "POST",
                            body: JSON.stringify({ action: "add", data: newRowData, token: getToken() }),
                            headers: { "Content-Type": "text/plain;charset=utf-8" }
                        });
                        const addJson = await addRes.json().catch(() => ({}));
                        newRowData._sheetRowNumber = addJson.rowNumber || `OFFLINE_${Date.now()}_${i}`;
                        newRowData.parsedDate = master ? master.parsedDate : new Date();
                        newRowData['Phân Loại Bông'] = nf.isBought ? '' : nf.type;
                        newRowData['Số lượng'] = nf.isBought ? 0 : nf.qty;
                        newRowData['Giá'] = nf.isBought ? 0 : nf.price;
                        newRowData['Doanh Thu Bông'] = nf.isBought ? 0 : nf.total;
                        newRowData['Chi Phí'] = parseFloat(rowChiPhi) || 0;
                        if (Array.isArray(window.farmData) && !window.farmData.includes(newRowData)) {
                            window.farmData.unshift(newRowData);
                        }
                        if (Array.isArray(farmData) && !farmData.includes(newRowData)) {
                            farmData.unshift(newRowData);
                        }
                        origRows.push(newRowData);
                    }
                }

                // Dọn dẹp chi phí mua bông cũ dạng dòng riêng (nếu có từ trước)
                for (const oldExp of existingBoughtExpenses) {
                    const fd = window.farmData || farmData;
                    const fIdx = fd ? fd.indexOf(oldExp) : -1;
                    if (fIdx !== -1) fd.splice(fIdx, 1);
                    const sheetRow = oldExp._sheetRowNumber || oldExp._row;
                    if (sheetRow && !String(sheetRow).startsWith('OFFLINE_') && !String(sheetRow).startsWith('temp_')) {
                        await fetch(CONFIG.WEB_APP_URL, {
                            method: "POST",
                            body: JSON.stringify({ action: "deleteByRow", rowNumber: Number(sheetRow), context: "all", token: getToken() }),
                            headers: { "Content-Type": "text/plain;charset=utf-8" }
                        });
                    }
                }

                modal.style.display = 'none';
                if (window.showToast) window.showToast("Cập nhật đơn Vựa thành công!", "success");
                else alert("Cập nhật đơn Vựa thành công!");

                if (typeof updateDashboard === 'function') updateDashboard();
                if (typeof applyFiltersAndRender === 'function') applyFiltersAndRender();
            } catch (err) {
                console.error(err);
                alert("Có lỗi khi cập nhật đơn Vựa: " + (err.message || err));
            } finally {
                btnConfirm.disabled = false;
                btnConfirm.innerHTML = '<i class="fa-solid fa-check"></i> Lưu thay đổi';
            }
        };

        modal.style.display = 'flex';
    };

    window.confirmDeleteVuaOrder = async function (orderId) {
        const groups = window._currentDailyVuaGroups || [];
        const group = groups.find(g => g.orderId === orderId);
        if (!group) {
            alert("Không tìm thấy đơn Vựa để xóa!");
            return;
        }
        const master = group.masterRow;
        const isToday = isDateToday(master ? master['Ngày'] : '');
        if (typeof getRole === 'function' && getRole() !== 'ADMIN' && !isToday) {
            if (typeof notifyAdminToEdit === 'function') notifyAdminToEdit();
            else alert("Chỉ quản trị viên mới có thể xóa đơn các ngày trước!");
            return;
        }

        const buyer = group.computed ? group.computed.buyer : (master['Người Mua'] || 'Vựa');
        const flowerCount = group.rows.length;
        const ptStr = group.computed ? group.computed.pt.toLocaleString('vi-VN') + ' ₫' : '';

        if (!confirm(`Bạn có chắc chắn muốn xóa toàn bộ đơn Vựa của "${buyer}" (${flowerCount} loại hoa · ${ptStr})?`)) {
            return;
        }

        try {
            document.body.style.cursor = 'wait';
            const fd = window.farmData || farmData;
            for (const r of group.rows) {
                const fIdx = fd ? fd.indexOf(r) : -1;
                if (fIdx !== -1) fd.splice(fIdx, 1);
                const sheetRow = r._sheetRowNumber || r._row;
                if (sheetRow && !String(sheetRow).startsWith('OFFLINE_') && !String(sheetRow).startsWith('temp_')) {
                    await fetch(CONFIG.WEB_APP_URL, {
                        method: "POST",
                        body: JSON.stringify({ action: "deleteByRow", rowNumber: Number(sheetRow), context: "all", token: getToken() }),
                        headers: { "Content-Type": "text/plain;charset=utf-8" }
                    });
                }
            }

            // Xóa luôn các dòng chi phí "Mua Bông" liên quan đến đơn Vựa này
            const expRowsToDelete = (fd || []).filter(r => {
                const rOrd = r._orderId || r['Ghi Chú thu'] || '';
                return rOrd === orderId && (r['Loại CP'] === 'Mua Bông' || r['Loại DT'] === 'Chi Phí');
            });
            for (const er of expRowsToDelete) {
                const fIdx = fd ? fd.indexOf(er) : -1;
                if (fIdx !== -1) fd.splice(fIdx, 1);
                const sheetRow = er._sheetRowNumber || er._row;
                if (sheetRow && !String(sheetRow).startsWith('OFFLINE_') && !String(sheetRow).startsWith('temp_')) {
                    await fetch(CONFIG.WEB_APP_URL, {
                        method: "POST",
                        body: JSON.stringify({ action: "deleteByRow", rowNumber: Number(sheetRow), context: "all", token: getToken() }),
                        headers: { "Content-Type": "text/plain;charset=utf-8" }
                    });
                }
            }

            if (window.showToast) window.showToast(`Đã xóa toàn bộ đơn Vựa của "${buyer}"!`, "success");
            else alert(`Đã xóa đơn Vựa của "${buyer}"!`);

            if (typeof updateDashboard === 'function') updateDashboard();
            if (typeof applyFiltersAndRender === 'function') applyFiltersAndRender();
        } catch (err) {
            console.error(err);
            alert("Lỗi khi xóa đơn Vựa: " + (err.message || err));
        } finally {
            document.body.style.cursor = 'default';
        }
    };

    function updateDashboardFinancialRatios(year, targetConfig = null) {
        const config = targetConfig || {
            container: 'dashboard-financial-ratios',
            status: 'financial-year-status',
            yearText: null
        };

        const container = document.getElementById(config.container);
        if (!container) return;

        const cacheJson = localStorage.getItem('cached_financial_report');
        if (!cacheJson) {
            container.innerHTML = '<p style="font-size: 0.8rem; color: var(--text-light); text-align: center; width: 100%;">Tải <a href="#" onclick="switchView(\'financial\'); return false;" style="color: var(--primary-color);">Báo cáo tài chính</a> để xem chỉ số phân tích.</p>';
            return;
        }

        try {
            const result = JSON.parse(cacheJson);
            const values = result.data || [];
            if (values.length < 1) return;

            // Updated Status Logic
            const now = new Date();
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth() + 1;
            const yearNum = parseInt(year);
            const statusEl = document.getElementById(config.status);

            if (statusEl) {
                if (yearNum < currentYear) {
                    statusEl.innerHTML = '<i class="fa-solid fa-clipboard-check"></i> Đã kiểm toán';
                    statusEl.style.background = 'rgba(16, 185, 129, 0.1)';
                    statusEl.style.color = '#059669';
                } else if (yearNum === currentYear) {
                    const remains = 12 - currentMonth;
                    statusEl.innerHTML = `<i class="fa-solid fa-bullseye"></i> Dự kiến (Còn ${remains} tháng)`;
                    statusEl.style.background = 'rgba(245, 158, 11, 0.1)';
                    statusEl.style.color = '#d97706';
                } else {
                    statusEl.innerHTML = '<i class="fa-solid fa-calendar-plus"></i> Kế hoạch';
                    statusEl.style.background = 'rgba(99, 102, 241, 0.1)';
                    statusEl.style.color = '#4f46e5';
                }
            }

            const yearTextEl = config.yearText ? document.getElementById(config.yearText) : null;
            if (yearTextEl) yearTextEl.innerText = year;

            const headerRow = values[0];
            const yearIdx = headerRow.findIndex(cell => String(cell).includes(year));

            if (yearIdx === -1) {
                container.innerHTML = `<p style="font-size: 0.8rem; color: var(--text-light); text-align: center; width: 100%;">Không có dữ liệu phân tích cho năm ${year}.</p>`;
                return;
            }

            const findValAtCol = (label, colIdx) => {
                const row = values.find(r => String(r[0] || "").toUpperCase() === label.toUpperCase());
                return row ? row[colIdx] : null;
            };

            const findVal = (label) => findValAtCol(label, yearIdx);

            const roe = findVal("ROE");
            const roa = findVal("ROA");
            const debt = findVal("NỢ / VCSH") || findVal("NỢ/VCSH");
            const payback = findVal("PAYBACK TIME");
            const equityCurr = findVal("VỐN CHỦ SỞ HỮU") || 0;
            const equityPrev = (yearIdx > 1) ? (findValAtCol("VỐN CHỦ SỞ HỮU", yearIdx - 1) || 0) : 0;

            // Lấy giá trị EBITDA từ hàng 37 trong Excel (chỉ số index 36) theo yêu cầu
            const getEbitdaValAtCol = (colIdx) => {
                // 1. Ưu tiên hàng 37 của Excel (index 36) nếu chứa EBITDA
                if (values.length >= 37 && String(values[36]?.[0] || "").toUpperCase().includes("EBITDA")) {
                    return values[36][colIdx];
                }
                // 2. Tìm dòng chứa nhãn EBITDA nếu vị trí dòng bị thay đổi
                const ebitdaRow = values.find(r => String(r[0] || "").toUpperCase().includes("EBITDA"));
                if (ebitdaRow) return ebitdaRow[colIdx];
                // 3. Fallback lấy trực tiếp hàng 37 (index 36)
                if (values.length >= 37 && values[36]?.[colIdx] !== undefined) {
                    return values[36][colIdx];
                }
                // 4. Fallback các dòng lợi nhuận khác nếu có
                return findValAtCol("LỢI NHUẬN RÒNG", colIdx) || findValAtCol("LỢI NHUẬN SAU THUẾ", colIdx) || findValAtCol("LỢI NHUẬN", colIdx) || 0;
            };
            const netProfit = getEbitdaValAtCol(yearIdx);

            // Balance Sheet KPIs
            const totalAssets = findVal("TỔNG CỘNG TÀI SẢN") || findVal("TỔNG TÀI SẢN") || 0;
            const totalDebt = findVal("TỔNG NỢ PHẢI TRẢ") || 0;
            // Tính tăng trưởng VCSH trực tiếp từ số VCSH hiển thị trên bảng (giống hình 2)
            // Dùng cùng công thức: ((curr - prev) / |prev|) * 100
            let vcshGrowth = null;
            if (typeof equityCurr === 'number' && typeof equityPrev === 'number' && equityPrev !== 0) {
                vcshGrowth = ((equityCurr - equityPrev) / Math.abs(equityPrev)) * 100;
            } else {
                // Fallback: đọc từ hàng TĂNG TRƯỞNG VCSH trong bảng nếu không có equityPrev
                const vcshGrowthRaw = findVal("(TỶ LỆ TĂNG TRƯỞNG VCSH)") || findVal("TỶ LỆ TĂNG TRƯỞNG VCSH") || findVal("TĂNG TRƯỞNG VCSH") || null;
                if (typeof vcshGrowthRaw === 'number') {
                    vcshGrowth = Math.abs(vcshGrowthRaw) < 2 ? vcshGrowthRaw * 100 : vcshGrowthRaw;
                }
            }

            const formatPct = (val) => {
                if (typeof val !== 'number') return "N/A";
                let pct = (Math.abs(val) < 2) ? val * 100 : val;
                return pct.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
            };

            const formatPayback = (val) => {
                if (typeof val !== 'number' || isNaN(val)) return "N/A";
                let totalMonths = Math.round(val * 12);
                const years = Math.floor(totalMonths / 12);
                const months = totalMonths % 12;
                let res = "";
                if (years > 0) res += years + " Năm";
                if (months > 0) {
                    if (res) res += " ";
                    res += months + " Tháng";
                }
                return res || "0 Tháng";
            };

            const formatBalanceVal = (val) => {
                if (typeof val === 'string') {
                    const cleaned = val.replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
                    const parsed = parseFloat(cleaned);
                    if (!isNaN(parsed)) val = parsed;
                }
                if (typeof val !== 'number' || isNaN(val)) return "N/A";
                const absVal = Math.abs(val);
                if (absVal === 0) return "0 ₫";

                // Dữ liệu từ bảng Báo cáo tài chính tính theo triệu đồng (nếu < 100 triệu) -> quy đổi sang VND
                const vnd = absVal < 100000000 ? val * 1000000 : val;
                return formatCurrency(vnd);
            };

            // Đọc mục tiêu VCSH năm đó từ hàng "Mục Tiêu tăng trưởng VCSH" (số, đơn vị triệu)
            // Fallback sang hàng "MỤC TIÊU" nếu không có
            const mucTieuRow = values.find(r => {
                const lbl = String(r[0] || "").toUpperCase().trim();
                return lbl.includes("MỤC TIÊU TĂNG TRƯỞNG VCSH") && !lbl.includes("%") && !lbl.includes("(");
            });
            const goalValRaw = mucTieuRow ? (Number(mucTieuRow[yearIdx]) || 0)
                : (findVal("MỤC TIÊU") || 0);
            const goalVal = goalValRaw;
            const remainingGoal = goalVal - equityCurr; // cả 2 đơn vị triệu đồng

            // Tính % hoàn thành mục tiêu năm đó
            const goalPct = (goalVal > 0) ? Math.min(999, (equityCurr / goalVal) * 100) : null;

            // Tính màu cho tỷ lệ tăng trưởng VCSH
            // vcshGrowth đã là % (e.g. 25.5 nghĩa là 25.5%), không cần nhân 100 nữa
            let vcshGrowthPct = null;
            if (typeof vcshGrowth === 'number') {
                vcshGrowthPct = vcshGrowth; // đã là %
            }
            const vcshColor = vcshGrowthPct !== null ? (vcshGrowthPct > 5 ? '#a7f3d0' : '#fca5a5') : 'white';
            const vcshIcon = vcshGrowthPct !== null ? (vcshGrowthPct > 5 ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down') : 'fa-chart-simple';

            container.innerHTML = `
                <div class="ratio-summary-card">
                    <span class="ratio-label"><i class="fa-solid fa-chart-line"></i> ROE</span>
                    <span class="ratio-value">${formatPct(roe)}</span>
                </div>
                <div class="ratio-summary-card">
                    <span class="ratio-label"><i class="fa-solid fa-chart-pie"></i> ROA</span>
                    <span class="ratio-value">${formatPct(roa)}</span>
                </div>
                <div class="ratio-summary-card">
                    <span class="ratio-label"><i class="fa-solid fa-scale-balanced"></i> Nợ / VCSH</span>
                    <span class="ratio-value">${formatPct(debt)}</span>
                </div>
                <div class="ratio-summary-card highlight-target">
                    <span class="ratio-label"><i class="fa-solid fa-bullseye"></i> Mục Tiêu Cần Đạt</span>
                    ${goalVal > 0 ? `
                        <span class="ratio-value currency-val" style="font-size:1.05rem !important; display:flex; flex-direction:column; align-items:flex-start; gap:2px;"
                            title="Mục tiêu: ${formatBalanceVal(goalVal)} | VCSH hiện tại: ${formatBalanceVal(equityCurr)}">
                            <span style="font-size:0.85rem; opacity:0.85;">${formatBalanceVal(goalVal)}</span>
                            <span style="font-size:0.78rem; font-weight:800; color:${remainingGoal <= 0 ? '#34d399' : '#fca5a5'}; background:${remainingGoal <= 0 ? 'rgba(52,211,153,0.15)' : 'rgba(252,165,165,0.15)'}; border-radius:5px; padding:1px 7px;">
                                ${remainingGoal <= 0
                        ? `✅ Passed · +${formatBalanceVal(Math.abs(remainingGoal))} vượt`
                        : `❌ Failed · -${formatBalanceVal(remainingGoal)} thiếu`}
                            </span>
                            ${goalPct !== null ? `<span style="font-size:0.72rem; color:${remainingGoal <= 0 ? '#34d399' : '#fbbf24'}; opacity:0.9;">${goalPct.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}% hoàn thành</span>` : ''}
                        </span>
                    ` : `<span class="ratio-value currency-val" style="color:#94a3b8; font-size:0.9rem;">Chưa có mục tiêu</span>`}
                </div>
                <div class="ratio-summary-card highlight-warning">
                    <span class="ratio-label"><i class="fa-solid fa-hourglass-half"></i> Hoàn Vốn</span>
                    <span class="ratio-value currency-val" style="font-size: 1.15rem !important;" title="${formatPayback(payback)}">${formatPayback(payback)}</span>
                </div>

                <!-- Divider Row 2: Chỉ số bảng cân đối kế toán -->
                <div class="ratio-row2-divider">
                    <i class="fa-solid fa-building-columns"></i> Chỉ Số Tài Chính
                </div>
                <div class="ratio-summary-card ratio-bs-card" style="background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%) !important;">
                    <span class="ratio-label"><i class="fa-solid fa-vault"></i> Tổng Tài Sản</span>
                    <span class="ratio-value currency-val" title="${formatBalanceVal(totalAssets)}">${formatBalanceVal(totalAssets)}</span>
                </div>
                <div class="ratio-summary-card ratio-bs-card" style="background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%) !important;">
                    <span class="ratio-label"><i class="fa-solid fa-file-invoice-dollar"></i> Tổng Nợ Phải Trả</span>
                    <span class="ratio-value currency-val" title="${formatBalanceVal(totalDebt)}">${formatBalanceVal(totalDebt)}</span>
                </div>
                <div class="ratio-summary-card ratio-bs-card" style="background: linear-gradient(135deg, #059669 0%, #10b981 100%) !important;">
                    <span class="ratio-label" title="EBITDA (Earnings Before Interest, Taxes, Depreciation, and Amortization)"><i class="fa-solid fa-sack-dollar"></i> Lợi Nhuận (EBITDA)</span>
                    <span class="ratio-value currency-val" style="color: ${typeof netProfit === 'number' && netProfit < 0 ? '#fecaca' : '#ffffff'} !important;" title="${formatBalanceVal(netProfit)}">${formatBalanceVal(netProfit)}</span>
                </div>
                <div class="ratio-summary-card ratio-bs-card" style="background: linear-gradient(135deg, #7c3aed 0%, #8b5cf6 100%) !important;">
                    <span class="ratio-label"><i class="fa-solid fa-landmark"></i> Vốn Chủ Sở Hữu</span>
                    <span class="ratio-value currency-val" title="${formatBalanceVal(equityCurr)}">${formatBalanceVal(equityCurr)}</span>
                </div>
                <div class="ratio-summary-card ratio-bs-card" style="background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%) !important;">
                    <span class="ratio-label"><i class="fa-solid ${vcshIcon}"></i> Tăng Trưởng VCSH</span>
                    <span class="ratio-value" style="font-size: 1.3rem !important; color: ${vcshColor} !important;">${vcshGrowthPct !== null ? vcshGrowthPct.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%' : 'N/A'}</span>
                </div>
            `;
        } catch (e) {
            console.error(e);
        }
    }

    const annualRatiosYearSelect = document.getElementById('financial-ratios-year');
    if (annualRatiosYearSelect) {
        annualRatiosYearSelect.addEventListener('change', () => {
            updateDashboardFinancialRatios(annualRatiosYearSelect.value, {
                container: 'annual-financial-ratios',
                status: 'annual-year-status',
                yearText: 'annual-health-year-text'
            });
            updateCapitalAllocationChart(annualRatiosYearSelect.value);
        });
    }

    // Cashflow Filter listeners
    const cfMonth = document.getElementById('cashflow-month');
    const cfYear = document.getElementById('cashflow-year');
    const cfMonth2 = document.getElementById('cashflow-month-2');
    const cfYear2 = document.getElementById('cashflow-year-2');
    const cfCompareToggle = document.getElementById('cashflow-compare-toggle');
    const cfComparisonPicker = document.getElementById('cashflow-comparison-picker');

    if (cfMonth) {
        cfMonth.addEventListener('change', () => {
            updateCashFlowReport();
            updateCashInHand();
        });
    }
    if (cfYear) {
        cfYear.addEventListener('change', () => {
            updateCashFlowReport();
            updateCashInHand();
        });
    }
    if (cfMonth2) cfMonth2.addEventListener('change', updateCashFlowReport);
    if (cfYear2) cfYear2.addEventListener('change', updateCashFlowReport);

    const cfBeDeprInput = document.getElementById('cashflow-be-depr-input');
    if (cfBeDeprInput) {
        cfBeDeprInput.addEventListener('input', (e) => {
            let originalValue = e.target.value;
            let selectionEnd = e.target.selectionEnd;
            let offsetFromEnd = originalValue.length - selectionEnd;

            let digits = originalValue.replace(/[^\d]/g, '');
            if (!digits) {
                e.target.value = "";
                recalcBreakEven();
                return;
            }

            let num = parseInt(digits, 10) || 0;
            let formatted = new Intl.NumberFormat('vi-VN').format(num);
            e.target.value = formatted;

            let newPos = Math.max(0, formatted.length - offsetFromEnd);
            e.target.setSelectionRange(newPos, newPos);

            recalcBreakEven();
        });
    }

    if (cfCompareToggle) {
        cfCompareToggle.addEventListener('change', (e) => {
            if (cfComparisonPicker) {
                cfComparisonPicker.style.display = e.target.checked ? 'block' : 'none';
                if (e.target.checked) {
                    // Tự động chọn cùng kỳ năm trước khi gạt nút so sánh
                    const currentYear = new Date().getFullYear();
                    const currentMonthNum = new Date().getMonth() + 1;
                    const prevYear = currentYear - 1;

                    if (cfYear2) {
                        // Kiểm tra xem năm trước có trong danh sách chọn không
                        const hasPrevYear = Array.from(cfYear2.options).some(opt => opt.value == prevYear);
                        if (hasPrevYear) cfYear2.value = prevYear;
                    }
                    if (cfMonth2) cfMonth2.value = currentMonthNum.toString();
                }
            }
            updateCashFlowReport();
        });
    }

    function updateCashFlowReport() {
        const isComparison = cfCompareToggle && cfCompareToggle.checked;

        function getStatement(yearId, monthId) {
            const yearSelect = document.getElementById(yearId);
            const monthSelect = document.getElementById(monthId);
            const selectedYear = parseInt(yearSelect.value) || new Date().getFullYear();
            const selectedMonthStr = monthSelect.value;

            const statement = {
                period: selectedMonthStr === "all" ? `Năm ${selectedYear}` : `Tháng ${selectedMonthStr}/${selectedYear}`,
                revFarm: 0, revCompany: 0, revVua: 0,
                expensed: 0, phanBon: 0, thuoc: 0, luong: 0, lai: 0, vatTu: 0, muaBong: 0,
                vanChuyen: 0, vanHanh: 0,
                totalRev: 0, totalExp: 0, netProfit: 0
            };

            farmData.forEach(row => {
                const d = row.parsedDate;
                if (!d || isNaN(d.getTime())) return;
                const rowYear = d.getFullYear();
                const rowMonth = d.getMonth() + 1;

                if (rowYear !== selectedYear) return;
                if (selectedMonthStr !== "all" && rowMonth !== parseInt(selectedMonthStr)) return;

                const typeDT = (row["Loại DT"] || "").trim();
                const isCompany = typeDT === "Company";
                const isVua = typeDT.toLowerCase().includes("vựa") || typeDT.toLowerCase().includes("vua");
                const isFarm = typeDT === "Farm" || typeDT === "";

                const loaiCP = (row["Loại CP"] || "").trim().toLowerCase();

                const dtBong = parseFloat(row["Doanh Thu Bông"]) || 0;
                const dtKhac = parseFloat(row["Doanh Thu Khác"]) || 0;
                const chiPhi = parseFloat(row["Chi Phí"]) || 0;

                const rowRevenue = (chiPhi > 0 && dtKhac === chiPhi) ? 0 : dtKhac;

                // Doanh thu Farm chuẩn theo yêu cầu: Tổng cột F (Doanh Thu Bông)
                statement.revFarm += dtBong;

                if (isCompany) statement.revCompany += rowRevenue;
                else if (isVua) statement.revVua += rowRevenue;
                else if (isFarm && rowRevenue > 0) {
                    statement.revCompany += rowRevenue;
                }

                statement.totalRev += (dtBong + rowRevenue);
                statement.totalExp += chiPhi;

                if (loaiCP === "expensed") statement.expensed += chiPhi;
                else if (loaiCP === "phân" || loaiCP === "phan") statement.phanBon += chiPhi;
                else if (loaiCP === "thuốc" || loaiCP === "thuoc") statement.thuoc += chiPhi;
                else if (loaiCP === "công" || loaiCP === "cong") statement.luong += chiPhi;
                else if (loaiCP === "lãi" || loaiCP === "lai") statement.lai += chiPhi;
                else if (loaiCP === "vật tư" || loaiCP === "vat tu" || loaiCP === "vật tư kd") statement.vatTu += chiPhi;
                else if (loaiCP === "mua bông") statement.muaBong += chiPhi;
                else if (loaiCP === "vận chuyển" || loaiCP === "van chuyen") statement.vanChuyen += chiPhi;
                else if (loaiCP === "chi phí khác" || loaiCP === "chi phi khac") statement.vanHanh += chiPhi;
                else if (chiPhi > 0) statement.vanHanh += chiPhi;
            });

            statement.netProfit = statement.totalRev - statement.totalExp;
            return statement;
        }

        const s1 = getStatement('cashflow-year', 'cashflow-month');
        const s2 = isComparison ? getStatement('cashflow-year-2', 'cashflow-month-2') : null;

        renderDetailedStatement(s1, s2);
    }

    function renderDetailedStatement(s1, s2 = null) {
        const container = document.getElementById('statement-content');
        if (!container) return;

        const isCmp = s2 !== null && typeof s2 === 'object';

        function formatVal(val) {
            return formatCurrency(val);
        }

        function getDiffHtml(v1, v2) {
            if (!isCmp) return '';
            const diff = v1 - v2;
            const pct = v2 !== 0 ? ((diff / Math.abs(v2)) * 100).toFixed(1) : (v1 !== 0 ? 100 : 0);
            const cls = diff > 0 ? 'diff-up' : (diff < 0 ? 'diff-down' : '');
            const sign = diff > 0 ? '+' : '';
            return `<div class="comparison-col ${cls}"><span class="diff-tag">(${sign}${pct}%)</span></div>`;
        }

        function renderRow(label, v1, v2, type = "normal") {
            let rowClass = "statement-row";
            if (type === "title") rowClass += " main-title";
            if (type === "indented") rowClass += " indented";
            if (type === "sub-indented") rowClass += " sub-indented";
            if (type === "total") rowClass += " total-line";
            if (type === "net") rowClass += " net-profit";

            // Define which categories have details
            const detailLabels = ["Doanh thu Farm", "Company", "Vựa", "Expensed", "Vật Tư", "Mua Bông", "Phân bón", "Thuốc", "Lương", "Lãi", "Vận Chuyển", "Chi phí khác"];
            const hasDetails = detailLabels.includes(label);
            if (hasDetails) rowClass += " has-details";

            return `
                <div class="${rowClass}" ${hasDetails ? `data-detail-type="${label}"` : ''}>
                    <span class="statement-label">
                        ${label}
                        ${hasDetails ? ` <i class="cashflow-info-btn fa-solid fa-circle-info" style="cursor: pointer !important; opacity: 0.55; margin-left: 6px; font-size: 0.82rem; transition: all 0.25s;" title="Xem chi tiết ${label}"></i>` : ''}
                    </span>
                    <div class="comparison-col statement-value">${formatVal(v1)}</div>
                    ${isCmp ? `<div class="comparison-col statement-value" style="color: var(--text-light); text-transform:none;">${formatVal(v2)}</div>` : ''}
                    ${getDiffHtml(v1, v2)}
                </div>
            `;
        }

        let html = `
            <div class="statement-header-row">
                <span class="statement-label">Diễn giải hạng mục</span>
                <div class="comparison-col" style="text-align: right;">${s1.period}</div>
                ${isCmp ? `<div class="comparison-col" style="text-align: right; color: var(--text-light); text-transform:none;">${s2.period}</div>` : ''}
                ${isCmp ? `<div class="comparison-col" style="text-align: right;">% +/-</div>` : ''}
            </div>
        `;

        html += renderRow("Doanh thu Farm", s1.revFarm, isCmp ? s2.revFarm : 0, "title");
        html += renderRow("Doanh thu khác", s1.revCompany + s1.revVua, isCmp ? (s2.revCompany + s2.revVua) : 0, "title");
        html += renderRow("Company", s1.revCompany, isCmp ? s2.revCompany : 0, "indented");
        html += renderRow("Vựa", s1.revVua, isCmp ? s2.revVua : 0, "indented");

        html += renderRow("Tổng Doanh Thu", s1.totalRev, isCmp ? s2.totalRev : 0, "total");

        html += renderRow("Khấu trừ:", 0, 0, "title");
        html += renderRow("Expensed", s1.expensed, isCmp ? s2.expensed : 0, "indented");

        // Group 1: Chi Phí Vựa
        const totalVua1 = s1.vatTu + s1.muaBong;
        const totalVua2 = isCmp ? (s2.vatTu + s2.muaBong) : 0;
        html += renderRow("Chi Phí Vựa", totalVua1, totalVua2, "indented");
        html += renderRow("Vật Tư", s1.vatTu, isCmp ? s2.vatTu : 0, "sub-indented");
        html += renderRow("Mua Bông", s1.muaBong, isCmp ? s2.muaBong : 0, "sub-indented");

        // Group 2: Chi Phí Vận Hành
        const totalOps1 = s1.vanChuyen + s1.vanHanh + s1.phanBon + s1.thuoc + s1.luong + s1.lai;
        const totalOps2 = isCmp ? (s2.vanChuyen + s2.vanHanh + s2.phanBon + s2.thuoc + s2.luong + s2.lai) : 0;

        html += renderRow("Chi Phí Vận Hành", totalOps1, totalOps2, "indented");
        html += renderRow("Phân bón", s1.phanBon, isCmp ? s2.phanBon : 0, "sub-indented");
        html += renderRow("Thuốc", s1.thuoc, isCmp ? s2.thuoc : 0, "sub-indented");
        html += renderRow("Lương", s1.luong, isCmp ? s2.luong : 0, "sub-indented");
        html += renderRow("Lãi", s1.lai, isCmp ? s2.lai : 0, "sub-indented");
        html += renderRow("Vận Chuyển", s1.vanChuyen, isCmp ? s2.vanChuyen : 0, "sub-indented");
        html += renderRow("Chi phí khác", s1.vanHanh, isCmp ? s2.vanHanh : 0, "sub-indented");

        html += renderRow("Tổng Chi Phí", s1.totalExp, isCmp ? s2.totalExp : 0, "total");
        html += renderRow("Lợi nhuận ròng", s1.netProfit, isCmp ? s2.netProfit : 0, "net");

        container.innerHTML = isCmp ? `<div class="comparison-table-wrapper">${html}</div>` : html;
        initCashFlowDrawer();
        renderCashflowExpenseChart(s1);
        renderCashflowBreakEven(s1);
    }

    function recalcBreakEven() {
        if (!currentCashflowStatement) return;

        const monthSelect = document.getElementById('cashflow-month');
        const yearSelect = document.getElementById('cashflow-year');
        const selectedMonthStr = monthSelect ? monthSelect.value : "all";
        const selectedYear = yearSelect ? parseInt(yearSelect.value) : new Date().getFullYear();

        let numMonths = 1;
        if (selectedMonthStr === "all") {
            const now = new Date();
            const currentYear = now.getFullYear();
            if (selectedYear < currentYear) {
                numMonths = 12;
            } else if (selectedYear === currentYear) {
                numMonths = now.getMonth() + 1; // e.g. June = 6
            } else {
                numMonths = 12;
            }
        }

        const inputEl = document.getElementById('cashflow-be-depr-input');
        let monthlyDepr = 45000000; // default
        if (inputEl) {
            const val = parseMoney(inputEl.value);
            if (!isNaN(val) && val >= 0) {
                monthlyDepr = val;
            }
        }

        const additionalFixedCost = monthlyDepr * numMonths;

        const s = currentCashflowStatement;

        // 1. Variable Costs
        const variableCosts = s.phanBon + s.thuoc + s.muaBong + s.vanChuyen;

        // 2. Fixed Costs
        const fixedCostsFromStatement = s.luong + s.lai + s.vatTu + s.expensed + s.vanHanh;
        const totalFixedCosts = fixedCostsFromStatement + additionalFixedCost;

        // 3. Break-even Revenue (Option 2: Cash-Outflow Recovery)
        const breakEvenRevenue = totalFixedCosts + variableCosts;

        // 4. Gap / Difference (excluding Company revenue)
        const actualRevenueForBE = s.totalRev - (s.revCompany || 0);
        const diff = actualRevenueForBE - breakEvenRevenue;

        // 5. Calculate Average Price of Flowers for selected period
        let flowerQty = 0;
        let flowerRev = 0;

        if (farmData && farmData.length > 0) {
            farmData.forEach(row => {
                const d = row.parsedDate;
                if (!d || isNaN(d.getTime())) return;
                const rowYear = d.getFullYear();
                const rowMonth = d.getMonth() + 1;

                if (rowYear !== selectedYear) return;
                if (selectedMonthStr !== "all" && rowMonth !== parseInt(selectedMonthStr)) return;

                const qty = parseFloat(String(row["Số lượng"]).replace(/\./g, '').replace(/,/g, '.')) || 0;
                const rev = parseFloat(String(row["Doanh Thu Bông"]).replace(/\./g, '').replace(/,/g, '.')) || 0;

                flowerQty += qty;
                flowerRev += rev;
            });
        }

        const actualAvgPrice = flowerQty > 0 ? (flowerRev / flowerQty) : 0;

        // Check if forecast matches the Cash Flow selected period
        const reportMonth = document.getElementById('report-month')?.value;
        const reportYear = document.getElementById('report-year')?.value;
        const reportFilter = document.getElementById('report-filter')?.value || 'month';
        const reportRange = document.getElementById('report-range')?.value || 'month';

        let avgPrice = 0;
        let isForecastPrice = false;

        const isMatch = (selectedYear.toString() === reportYear) && (
            (selectedMonthStr === "all" && reportFilter === "year") ||
            (selectedMonthStr === reportMonth && reportFilter === "month" && reportRange === "month")
        );

        if (isMatch && window._lastProjectionMeta && window._lastProjectionMeta.projQty > 0) {
            avgPrice = window._lastProjectionMeta.projRevenue / window._lastProjectionMeta.projQty;
            isForecastPrice = true;
        } else {
            avgPrice = actualAvgPrice;
        }

        const resultsEl = document.getElementById('cashflow-be-results');
        if (resultsEl) {
            const statusColor = diff >= 0 ? '#10b981' : '#ef4444';
            const statusSign = diff >= 0 ? '+' : '';
            const statusText = diff >= 0 ? 'Đã vượt điểm hòa vốn (Có lãi)' : 'Chưa đạt điểm hòa vốn (Thâm hụt)';
            const statusBg = diff >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)';

            let flowerBeHtml = '';
            if (avgPrice > 0) {
                const beFlowers = breakEvenRevenue / avgPrice;
                flowerBeHtml = `
                    <div style="font-size: 0.88rem; display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed rgba(0,0,0,0.05);">
                        <span style="color: var(--text-light); border-bottom: 1px dotted #94a3b8; cursor: help;" title="${isForecastPrice ? 'Giá bán trung bình dự báo từ mô hình dự phóng YoY/Linear của trang Dự báo' : 'Giá bán trung bình thực tế = Tổng doanh thu bông / Tổng số lượng hoa thực tế trong kỳ'}">Giá bán TB ${isForecastPrice ? '(Dự báo)' : '(Thực tế)'}:</span>
                        <strong style="color: var(--text-dark);">${formatCurrency(Math.round(avgPrice))} / bông</strong>
                    </div>
                    <div style="font-size: 0.95rem; display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(0,0,0,0.1); margin-top: 4px;">
                        <span style="font-weight: 700; color: var(--text-dark); border-bottom: 1px dotted #94a3b8; cursor: help;" title="Số lượng hoa cần bán = Doanh thu hòa vốn / Giá bán trung bình">SL hoa hòa vốn:</span>
                        <strong style="color: #6366f1; font-size: 1.05rem;">${Math.ceil(beFlowers).toLocaleString('vi-VN')} bông</strong>
                    </div>
                    <div style="font-size: 0.95rem; display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(0,0,0,0.1); margin-top: 4px;">
                        <span style="font-weight: 700; color: var(--text-dark); border-bottom: 1px dotted #94a3b8; cursor: help;" title="Tổng số lượng hoa thực tế bán ra ghi nhận trong báo cáo dòng tiền">SL hoa thực tế:</span>
                        <strong style="color: ${statusColor}; font-size: 1.05rem;">${Math.round(flowerQty).toLocaleString('vi-VN')} bông</strong>
                    </div>
                `;
            }

            resultsEl.innerHTML = `
                <div style="font-size: 0.88rem; display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed rgba(0,0,0,0.05);">
                    <span style="color: var(--text-light); border-bottom: 1px dotted #94a3b8; cursor: help;" title="CP cố định vận hành = Lương + Lãi vay + Vật tư KD + Tiêu dùng (Expensed) + Vận hành khác">CP cố định vận hành:</span>
                    <strong style="color: var(--text-dark);">${formatCurrency(fixedCostsFromStatement)}</strong>
                </div>
                <div style="font-size: 0.88rem; display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed rgba(0,0,0,0.05);">
                    <span style="color: var(--text-light); border-bottom: 1px dotted #94a3b8; cursor: help;" title="${selectedMonthStr === 'all' ? 'Khấu hao bổ sung = Khấu hao mỗi tháng (' + formatCurrency(monthlyDepr) + ') × ' + numMonths + ' tháng' : 'Khấu hao bổ sung do người dùng nhập ở ô phía trên'}">Khấu hao bổ sung${selectedMonthStr === 'all' ? ' (' + numMonths + 'T)' : ''}:</span>
                    <strong style="color: var(--text-dark);">${formatCurrency(additionalFixedCost)}</strong>
                </div>
                <div style="font-size: 0.88rem; display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed rgba(0,0,0,0.05);">
                    <span style="color: var(--text-light); border-bottom: 1px dotted #94a3b8; cursor: help;" title="Tổng chi phí cố định (FC) = Chi phí cố định vận hành + Khấu hao bổ sung">Tổng CP cố định (FC):</span>
                    <strong style="color: var(--text-dark);">${formatCurrency(totalFixedCosts)}</strong>
                </div>
                <div style="font-size: 0.88rem; display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed rgba(0,0,0,0.05);">
                    <span style="color: var(--text-light); border-bottom: 1px dotted #94a3b8; cursor: help;" title="Tổng chi phí biến đổi (VC) = Phân bón + Thuốc + Mua bông + Vận chuyển">Tổng CP biến đổi (VC):</span>
                    <strong style="color: var(--text-dark);">${formatCurrency(variableCosts)}</strong>
                </div>
                <div style="font-size: 0.95rem; display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(0,0,0,0.1); margin-top: 4px;">
                    <span style="font-weight: 700; color: var(--text-dark); border-bottom: 1px dotted #94a3b8; cursor: help;" title="Doanh thu Hòa vốn = Tổng chi phí cố định (FC) + Tổng chi phí biến đổi (VC)">Doanh thu Hòa vốn:</span>
                    <strong style="color: #4f46e5; font-size: 1.05rem;">${formatCurrency(breakEvenRevenue)}</strong>
                </div>
                <div style="font-size: 0.95rem; display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(0,0,0,0.1);">
                    <span style="font-weight: 700; color: var(--text-dark); border-bottom: 1px dotted #94a3b8; cursor: help;" title="Tổng doanh thu thực tế ghi nhận trong kỳ không bao gồm doanh thu Company (chỉ tính Farm và Vựa)">Doanh thu thực tế:</span>
                    <strong style="color: ${statusColor}; font-size: 1.05rem;">${formatCurrency(actualRevenueForBE)}</strong>
                </div>
                ${flowerBeHtml}
                <div style="margin-top: 8px; padding: 10px; border-radius: 10px; background-color: ${statusBg}; color: ${statusColor}; text-align: center; font-weight: 700; font-size: 0.85rem; display: flex; flex-direction: column; gap: 4px; cursor: help;" title="Chênh lệch so với điểm hòa vốn = Doanh thu thực tế - Doanh thu hòa vốn">
                    <div>${statusText}</div>
                    <div style="font-size: 1rem; font-weight: 800;">
                        ${statusSign}${formatCurrency(diff)}
                    </div>
                </div>
            `;
        }
    }

    function renderCashflowBreakEven(s) {
        currentCashflowStatement = s;
        recalcBreakEven();
    }

    function renderCashflowExpenseChart(s) {
        const canvas = document.getElementById('cashflowExpenseChart');
        const legendEl = document.getElementById('cashflow-expense-legend');
        if (!canvas) return;

        if (cashflowExpenseChartInstance) {
            cashflowExpenseChartInstance.destroy();
            cashflowExpenseChartInstance = null;
        }

        const categories = [
            { label: "Expensed", val: s.expensed, color: "#64748b" },
            { label: "Vật Tư", val: s.vatTu, color: "#ec4899" },
            { label: "Mua Bông", val: s.muaBong, color: "#ef4444" },
            { label: "Phân bón", val: s.phanBon, color: "#10b981" },
            { label: "Thuốc", val: s.thuoc, color: "#0ea5e9" },
            { label: "Lương", val: s.luong, color: "#8b5cf6" },
            { label: "Lãi", val: s.lai, color: "#f59e0b" },
            { label: "Vận Chuyển", val: s.vanChuyen, color: "#3b82f6" },
            { label: "Chi phí khác", val: s.vanHanh, color: "#14b8a6" }
        ];

        const activeCategories = categories.filter(c => c.val > 0);
        const sumExpenses = activeCategories.reduce((acc, curr) => acc + curr.val, 0);

        if (activeCategories.length === 0) {
            if (legendEl) legendEl.innerHTML = '<div style="text-align: center; color: #64748b; font-weight: 500; padding: 2rem 0;">Không phát sinh chi phí</div>';
            const context = canvas.getContext('2d');
            context.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        // Draw the Chart
        cashflowExpenseChartInstance = new Chart(canvas.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: activeCategories.map(c => c.label),
                datasets: [{
                    data: activeCategories.map(c => c.val),
                    backgroundColor: activeCategories.map(c => c.color),
                    borderWidth: 2,
                    borderColor: '#ffffff',
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const val = context.raw;
                                const pct = sumExpenses > 0 ? ((val / sumExpenses) * 100).toFixed(1) : '0.0';
                                return ` ${context.label}: ${formatCurrency(val)} (${pct}%)`;
                            }
                        }
                    },
                    datalabels: {
                        display: function (context) {
                            const val = context.dataset.data[context.dataIndex];
                            const pct = sumExpenses > 0 ? (val / sumExpenses) * 100 : 0;
                            return pct >= 5; // only show label on slices >= 5% to avoid clutter
                        },
                        formatter: function (value) {
                            return formatCurrency(value);
                        },
                        color: '#ffffff',
                        font: {
                            weight: 'bold',
                            size: 10
                        }
                    }
                }
            }
        });

        // Build Custom Legend
        if (legendEl) {
            let legendHtml = activeCategories.map(c => {
                const pct = sumExpenses > 0 ? ((c.val / sumExpenses) * 100).toFixed(1) : '0.0';
                return `
                    <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; padding: 4px 0; border-bottom: 1px dashed rgba(0,0,0,0.05);">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 3px; background-color: ${c.color};"></span>
                            <span style="font-weight: 600; color: #475569;">${c.label}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <span style="font-weight: 700; color: #1e293b;">${formatCurrency(c.val)}</span>
                            <span style="font-size: 0.75rem; font-weight: 800; padding: 2px 6px; border-radius: 4px; background-color: rgba(0,0,0,0.05); color: #64748b;">${pct}%</span>
                        </div>
                    </div>
                `;
            }).join('');

            // Append Total row
            legendHtml += `
                <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.9rem; padding: 8px 0 4px 0; border-top: 1.5px solid #cbd5e1; margin-top: 6px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="display: inline-block; width: 12px; height: 12px; border-radius: 3px; background-color: transparent; border: 1.5px dashed #475569;"></span>
                        <span style="font-weight: 700; color: #1e293b;">Tổng cộng</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <strong style="font-weight: 800; color: #b91c1c;">${formatCurrency(sumExpenses)}</strong>
                        <span style="font-size: 0.75rem; font-weight: 800; padding: 2px 6px; border-radius: 4px; background-color: #fee2e2; color: #991b1b;">100%</span>
                    </div>
                </div>
            `;
            legendEl.innerHTML = legendHtml;
        }
    }

    function hideDrawer() {
        const overlay = document.getElementById('cashflow-drawer-overlay');
        const panel = document.getElementById('cashflow-drawer-panel');
        if (overlay && panel) {
            overlay.classList.remove('show');
            panel.classList.remove('show');

            // Remove active style from any active info buttons
            document.querySelectorAll('.cashflow-info-btn.active').forEach(b => b.classList.remove('active'));

            setTimeout(() => {
                if (!overlay.classList.contains('show')) {
                    overlay.style.display = 'none';
                    panel.style.display = 'none';
                }
            }, 300);
        }
    }
    // Expose hideDrawer and showAllDrawerTransactions to the global scope
    window.hideDrawer = hideDrawer;
    window.showAllDrawerTransactions = function (total) {
        const extras = document.querySelectorAll('.cashflow-drawer-panel .extra-item');
        extras.forEach(el => {
            el.style.setProperty('display', 'flex', 'important');
            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 10);
        });

        const moreContainer = document.getElementById('cashflow-drawer-more-container');
        if (moreContainer) moreContainer.style.display = 'none';

        const footer = document.querySelector('.cashflow-drawer-footer');
        if (footer) footer.textContent = `Hiển thị toàn bộ ${total} giao dịch gần nhất.`;
    };

    // --- CASHFLOW EDIT CONTROLLER ---
    window.openEditCashflow = function (btn) {
        const rowNumber = btn.getAttribute('data-row');
        const type = btn.getAttribute('data-type');
        const amount = btn.getAttribute('data-amount');
        const note = btn.getAttribute('data-note');
        const isRevenue = btn.getAttribute('data-isrevenue') === 'true';

        window.currentEditingCashflow = { rowNumber, type, amount, note, isRevenue };

        const amountInput = document.getElementById('input-edit-cashflow-amount');
        const noteInput = document.getElementById('input-edit-cashflow-note');

        if (amountInput) {
            amountInput.value = formatMoneyStr(parseFloat(amount) || 0);
        }
        if (noteInput) {
            noteInput.value = note;
        }

        const modal = document.getElementById('modal-edit-cashflow');
        if (modal) modal.style.display = 'flex';
    };

    window.closeEditCashflow = function () {
        const modal = document.getElementById('modal-edit-cashflow');
        if (modal) modal.style.display = 'none';
        window.currentEditingCashflow = null;
    };

    window.confirmEditCashflow = async function () {
        if (!isConfigured()) {
            alert("Chưa cấu hình Server URL. Không thể cập nhật Dòng tiền.");
            return;
        }
        const amountInput = document.getElementById('input-edit-cashflow-amount');
        const noteInput = document.getElementById('input-edit-cashflow-note');
        if (!amountInput || !noteInput || !window.currentEditingCashflow) return;

        const amountVal = parseMoney(amountInput.value);
        const noteVal = noteInput.value.trim();
        const rawRow = window.currentEditingCashflow.rowNumber;
        const rowNumber = parseInt(rawRow) || rawRow;

        const updates = {};
        if (window.currentEditingCashflow.type === "Doanh thu Farm") {
            updates["Doanh Thu Bông"] = amountVal;
            updates["Ghi Chú"] = noteVal;
        } else if (window.currentEditingCashflow.type === "Company" || window.currentEditingCashflow.type === "Vựa") {
            updates["Doanh Thu Khác"] = amountVal;
            updates["Ghi Chú"] = noteVal;
        } else {
            updates["Chi Phí"] = amountVal;
            updates["Ghi Chú Chi Phí"] = noteVal;
        }

        // 1. Optimistically update local farmData in-memory
        const farmItem = farmData.find(item => String(item._sheetRowNumber) === String(rawRow));
        if (farmItem) {
            for (const key in updates) {
                farmItem[key] = updates[key];
            }
        }

        // Also update matching Todo Task if this is worker advance expense
        if (typeof todoCache !== 'undefined' && Array.isArray(todoCache) && farmItem) {
            const expType = farmItem["Loại CP"] || "";
            const expNote = farmItem["Ghi Chú Chi Phí"] || farmItem["Ghi Chú"] || "";
            if (expType === "Công" || expNote.includes("Ứng tiền thợ:")) {
                const expDate = farmItem.parsedDate || parseLocalDate(farmItem["Ngày"]);
                const taskIdx = todoCache.findIndex(t => {
                    const tDate = parseLocalDate(t.deadline);
                    const isSameDate = tDate && expDate && tDate.getFullYear() === expDate.getFullYear() && tDate.getMonth() === expDate.getMonth() && tDate.getDate() === expDate.getDate();
                    const tText = (t.task || "") + " " + (t.note || "");
                    return tText.includes("Ứng tiền thợ:") && isSameDate;
                });

                if (taskIdx > -1) {
                    const t = todoCache[taskIdx];
                    const formattedAmt = typeof formatMoneyStr === 'function' ? formatMoneyStr(amountVal) : amountVal.toLocaleString('vi-VN');
                    let workerName = t.workerName || "";
                    if (!workerName && t.task && t.task.includes("Ứng tiền thợ:")) {
                        const match = t.task.match(/Ứng tiền thợ:\s*([^\-\(\s]+)/);
                        if (match && match[1]) workerName = match[1].trim();
                    }
                    t.advanceAmount = amountVal;
                    t.task = workerName ? `Ứng tiền thợ: ${workerName} (${formattedAmt}đ)` : `Ứng tiền thợ (${formattedAmt}đ)`;

                    localStorage.setItem('todo_cache_v2', JSON.stringify(todoCache));
                    if (typeof renderActiveView === 'function') renderActiveView();

                    let todoQueue = JSON.parse(localStorage.getItem('todo_sync_queue') || '[]');
                    todoQueue.push({ action: "save_todo_task", data: t, clientId: t.id });
                    localStorage.setItem('todo_sync_queue', JSON.stringify(todoQueue));
                }
            }
        }

        // 2. Optimistically update localStorage cache
        const cached = localStorage.getItem('farm_management_data');
        if (cached) {
            try {
                const parsed = JSON.parse(cached);
                if (parsed && Array.isArray(parsed.data)) {
                    const rawItem = parsed.data.find(item => String(item._sheetRowNumber) === String(rawRow));
                    if (rawItem) {
                        for (const key in updates) {
                            rawItem[key] = String(updates[key]);
                        }
                        localStorage.setItem('farm_management_data', JSON.stringify(parsed));
                    }
                }
            } catch (e) {
                console.error("Failed to update cache: ", e);
            }
        }

        // 3. Close modal and hide drawer immediately
        window.closeEditCashflow();
        hideDrawer();

        // 4. Force immediate UI rerendering
        applyFiltersAndRender();
        populateYears();
        updateCashInHand();
        if (document.getElementById('view-report') && document.getElementById('view-report').style.display === 'block') {
            updateDashboard();
        }
        if (document.getElementById('view-cashflow') && document.getElementById('view-cashflow').style.display === 'block') {
            updateCashFlowReport();
        }
        renderDebtTable();

        // 5. Append update action to the background synchronization queue
        let queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
        if (typeof rawRow === 'string' && rawRow.startsWith('OFFLINE_')) {
            const queueItem = queue.find(x => x.clientId === rawRow);
            if (queueItem && queueItem.payload && queueItem.payload.data) {
                if (updates["Chi Phí"] !== undefined) queueItem.payload.data["Chi Phí"] = updates["Chi Phí"].toString();
                if (updates["Ghi Chú Chi Phí"] !== undefined) queueItem.payload.data["Ghi Chú Chi Phí"] = updates["Ghi Chú Chi Phí"];
            }
        } else {
            queue.push({
                action: 'update',
                rowNumber: rowNumber,
                updates: updates,
                clientId: "EDIT_CASHFLOW_" + Date.now() + "_" + Math.floor(Math.random() * 1000)
            });
        }
        localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));

        showToast("Đã cập nhật giao dịch thành công!", "success");

        // 6. Process the queue asynchronously
        processSyncQueue();
    };

    function showDrawerForType(type, btn, isDashboard = false, themeColor = null) {
        let overlay = document.getElementById('cashflow-drawer-overlay');
        let panel = document.getElementById('cashflow-drawer-panel');

        if (!overlay || !panel) {
            overlay = document.createElement('div');
            overlay.id = 'cashflow-drawer-overlay';
            overlay.className = 'cashflow-drawer-overlay';
            document.body.appendChild(overlay);

            panel = document.createElement('div');
            panel.id = 'cashflow-drawer-panel';
            panel.className = 'cashflow-drawer-panel';
            document.body.appendChild(panel);

            overlay.addEventListener('click', hideDrawer);
        }

        // Apply theme color styling if provided
        if (themeColor) {
            panel.style.borderLeft = `4px solid ${themeColor}`;
        } else {
            panel.style.borderLeft = '1px solid rgba(255, 255, 255, 0.15)';
        }

        // Fetch dates from filter inputs
        let selectedYear = new Date().getFullYear();
        let selectedMonthStr = "all";
        let isQuarterRange = false;
        let rangeVal = "month";

        if (isDashboard) {
            const rYearSel = document.getElementById('report-year');
            const rMonthSel = document.getElementById('report-month');
            const rRangeSel = document.getElementById('report-range');
            selectedYear = rYearSel ? parseInt(rYearSel.value) : new Date().getFullYear();
            selectedMonthStr = rMonthSel ? rMonthSel.value : "all";
            rangeVal = rRangeSel ? rRangeSel.value : 'month';
            isQuarterRange = rangeVal.startsWith('q');
        } else {
            const yearSelect = document.getElementById('cashflow-year');
            const monthSelect = document.getElementById('cashflow-month');
            selectedYear = yearSelect ? parseInt(yearSelect.value) : new Date().getFullYear();
            selectedMonthStr = monthSelect ? monthSelect.value : "all";
        }

        // Filter transactions
        let filtered = farmData.filter(item => {
            const d = item.parsedDate;
            if (!d || isNaN(d.getTime())) return false;

            if (isDashboard) {
                const rowYear = d.getFullYear();
                const rowMonth = d.getMonth() + 1;

                if (isQuarterRange) {
                    let inCurrQ = false;
                    if (rangeVal === 'q1' && rowMonth >= 1 && rowMonth <= 3) inCurrQ = true;
                    if (rangeVal === 'q2' && rowMonth >= 4 && rowMonth <= 6) inCurrQ = true;
                    if (rangeVal === 'q3' && rowMonth >= 7 && rowMonth <= 9) inCurrQ = true;
                    if (rangeVal === 'q4' && rowMonth >= 10 && rowMonth <= 12) inCurrQ = true;
                    return inCurrQ && rowYear === selectedYear;
                } else if (rangeVal === 'month') {
                    return rowYear === selectedYear && rowMonth === parseInt(selectedMonthStr);
                } else if (rangeVal === 'ytd') {
                    return rowYear === selectedYear && rowMonth >= 1 && rowMonth <= parseInt(selectedMonthStr);
                } else { // Yearly
                    return rowYear === selectedYear;
                }
            } else {
                if (d.getFullYear() !== selectedYear) return false;
                if (selectedMonthStr !== "all" && (d.getMonth() + 1) !== parseInt(selectedMonthStr)) return false;
                return true;
            }
        });

        // Specific filtering based on category type
        if (type === "Doanh thu Farm") {
            filtered = filtered.filter(item => parseFloat(item["Doanh Thu Bông"]) > 0);
        } else if (type === "Company") {
            filtered = filtered.filter(item => {
                const typeDT = (item["Loại DT"] || "").trim();
                return parseFloat(item["Doanh Thu Khác"]) > 0 && (typeDT === "Company" || typeDT === "");
            });
        } else if (type === "Vựa") {
            filtered = filtered.filter(item => {
                const typeDT = (item["Loại DT"] || "").trim().toLowerCase();
                return parseFloat(item["Doanh Thu Khác"]) > 0 && (typeDT.includes("vựa") || typeDT.includes("vua"));
            });
        } else if (type === "Expensed") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && loaiCP === "expensed";
            });
        } else if (type === "Vật Tư") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && (loaiCP === "vật tư" || loaiCP === "vat tu" || loaiCP === "vật tư kd");
            });
        } else if (type === "Mua Bông") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && loaiCP === "mua bông";
            });
        } else if (type === "Phân bón") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && (loaiCP === "phân" || loaiCP === "phan");
            });
        } else if (type === "Thuốc") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && (loaiCP === "thuốc" || loaiCP === "thuoc");
            });
        } else if (type === "Lương") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && (loaiCP === "công" || loaiCP === "cong");
            });
        } else if (type === "Lãi") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && (loaiCP === "lãi" || loaiCP === "lai");
            });
        } else if (type === "Vận Chuyển") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                return parseFloat(item["Chi Phí"]) > 0 && (loaiCP === "vận chuyển" || loaiCP === "van chuyen");
            });
        } else if (type === "Chi phí khác") {
            filtered = filtered.filter(item => {
                const loaiCP = (item["Loại CP"] || "").trim().toLowerCase();
                const specificTypes = ["expensed", "phân", "phan", "thuốc", "thuoc", "công", "cong", "lãi", "lai", "vật tư", "vat tu", "vật tư kd", "mua bông", "vận chuyển", "van chuyen"];
                return parseFloat(item["Chi Phí"]) > 0 && !specificTypes.includes(loaiCP);
            });
        }

        // Sort by date descending
        filtered.sort((a, b) => b.parsedDate - a.parsedDate);

        // Limit initially to 10
        const limit = 10;

        // Icon for drawer header
        let iconHtml = '';
        if (themeColor) {
            iconHtml = `<i class="fa-solid fa-chart-pie" style="color: ${themeColor}; font-size: 1.2rem;"></i>`;
        } else if (type.includes("Doanh thu")) {
            iconHtml = '<i class="fa-solid fa-arrow-trend-up" style="color: #34d399; font-size: 1.2rem;"></i>';
        } else {
            iconHtml = '<i class="fa-solid fa-arrow-trend-down" style="color: #fb7185; font-size: 1.2rem;"></i>';
        }

        let listHtml = '';
        if (filtered.length === 0) {
            listHtml = `<div style="text-align: center; color: #94a3b8; padding: 32px 0;">Không có giao dịch nào trong kỳ.</div>`;
        } else {
            listHtml = filtered.map((item, index) => {
                const dateStr = formatDateVietnamese(item.parsedDate);
                let amount = 0;
                let note = '';
                let isRevenue = false;

                if (type === "Doanh thu Farm") {
                    amount = parseFloat(item["Doanh Thu Bông"]) || 0;
                    note = `${item["Người Mua"] || ''} - ${item["Phân Loại Bông"] || 'Bông'}`;
                    isRevenue = true;
                } else if (type === "Company") {
                    amount = parseFloat(item["Doanh Thu Khác"]) || 0;
                    note = item["Người Mua"] ? `${item["Người Mua"]}: ${item["Ghi Chú"] || ''}` : (item["Ghi Chú"] || 'Doanh thu khác');
                    isRevenue = true;
                } else if (type === "Vựa") {
                    amount = parseFloat(item["Doanh Thu Khác"]) || 0;
                    note = `${item["Người Mua"] || 'Vựa'}: ${item["Ghi Chú"] || ''}`;
                    isRevenue = true;
                } else if (type === "Chi phí khác") {
                    amount = parseFloat(item["Chi Phí"]) || 0;
                    note = `[${item["Loại CP"] || 'Khác'}] ${item["Ghi Chú Chi Phí"] || item["Ghi Chú"] || ''}`;
                } else {
                    amount = parseFloat(item["Chi Phí"]) || 0;
                    note = item["Ghi Chú Chi Phí"] || item["Ghi Chú"] || type;
                }

                // Clean technical [Ref:...] tags for user display
                if (typeof note === 'string') {
                    note = note.replace(/\s*\[Ref:[^\]]+\]/gi, '').trim();
                }

                const amountClass = isRevenue ? 'revenue' : 'expense';
                const sign = isRevenue ? '+' : '-';
                const isExtra = index >= limit;
                const itemClass = isExtra ? 'cashflow-drawer-item extra-item' : 'cashflow-drawer-item';

                const isRevenueStr = isRevenue ? 'true' : 'false';
                let rawNote = '';
                if (type === "Doanh thu Farm") {
                    rawNote = item["Ghi Chú"] || '';
                } else if (type === "Company" || type === "Vựa") {
                    rawNote = item["Ghi Chú"] || '';
                } else {
                    rawNote = item["Ghi Chú Chi Phí"] || item["Ghi Chú"] || '';
                }

                const amountStyle = (!isRevenue && themeColor) ? `style="color: ${themeColor} !important;"` : '';
                const editBtnStyle = themeColor ? `style="color: ${themeColor} !important; background: transparent; border: none; cursor: pointer; font-size: 0.78rem; display: flex; align-items: center; gap: 4px; opacity: 0.6; transition: all 0.2s;"` : `style="background: transparent; border: none; color: #a5b4fc; cursor: pointer; font-size: 0.78rem; display: flex; align-items: center; gap: 4px; opacity: 0.6; transition: all 0.2s;"`;

                return `
                    <div class="${itemClass}">
                        <div class="cashflow-drawer-item-left">
                            <span class="cashflow-drawer-date">${dateStr}</span>
                            <span class="cashflow-drawer-note" title="${note}">${note}</span>
                        </div>
                        <div class="cashflow-drawer-item-right" style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px;">
                            <span class="cashflow-drawer-amount ${amountClass}" ${amountStyle}>${sign}${formatCurrency(amount)}</span>
                            <button class="cashflow-drawer-edit-btn" 
                                    data-row="${item._sheetRowNumber}" 
                                    data-type="${type}" 
                                    data-amount="${amount}" 
                                    data-isrevenue="${isRevenueStr}"
                                    data-note="${rawNote.replace(/"/g, '&quot;')}" 
                                    ${editBtnStyle} 
                                    onmouseover="this.style.opacity=1" 
                                    onmouseout="this.style.opacity=0.6"
                                    onclick="openEditCashflow(this)">
                                <i class="fa-solid fa-pen-to-square"></i>Sửa
                            </button>
                        </div>
                    </div>
                `;
            }).join('');

            // Append a premium "Xem thêm" button if total filtered items is > 10
            if (filtered.length > limit) {
                listHtml += `
                    <div class="cashflow-drawer-more-container" id="cashflow-drawer-more-container" style="text-align: center; margin-top: 16px;">
                        <button class="cashflow-drawer-more-btn" onclick="showAllDrawerTransactions(${filtered.length})">
                            Xem thêm (${filtered.length - limit} giao dịch khác) <i class="fa-solid fa-chevron-down" style="margin-left: 4px;"></i>
                        </button>
                    </div>
                `;
            }
        }

        const periodText = isDashboard ? (
            rangeVal === 'month' ? `Tháng ${selectedMonthStr}/${selectedYear}` : (
                rangeVal.startsWith('q') ? `Quý ${rangeVal.substring(1).toUpperCase()} ${selectedYear}` : `Năm ${selectedYear}`
            )
        ) : (selectedMonthStr === "all" ? `Năm ${selectedYear}` : `Tháng ${selectedMonthStr}/${selectedYear}`);

        let footerText = `Hiển thị toàn bộ ${filtered.length} giao dịch gần nhất.`;
        if (filtered.length > limit) {
            footerText = `Hiển thị ${limit} trên tổng số ${filtered.length} giao dịch gần nhất. Các giao dịch khác xem tại bảng Nhật ký.`;
        }

        const drawerTitleColor = themeColor || (type.includes("Doanh thu") ? '#38bdf8' : '#fb7185');

        panel.innerHTML = `
            <div class="cashflow-drawer-header">
                <div class="cashflow-drawer-title" style="color: ${drawerTitleColor} !important;">
                    ${iconHtml}
                    <span>Chi Tiết ${type}</span>
                </div>
                <button class="cashflow-drawer-close" onclick="hideDrawer()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="cashflow-drawer-body">
                <div style="font-size: 0.8rem; color: #94a3b8; font-weight: 700; margin-bottom: 8px; letter-spacing: 0.5px;">
                    KỲ BÁO CÁO: ${periodText.toUpperCase()}
                </div>
                <div class="cashflow-drawer-list">
                    ${listHtml}
                </div>
            </div>
            <div class="cashflow-drawer-footer">
                ${footerText}
            </div>
        `;

        // Position and show side drawer
        overlay.style.display = 'block';
        panel.style.display = 'flex';

        // Force reflow
        overlay.offsetWidth;

        overlay.classList.add('show');
        panel.classList.add('show');
    }

    // Expose window.showDrawerForExpenseCategory mapping function
    window.showDrawerForExpenseCategory = function (categoryLabel) {
        let type = "";
        let color = "#10b981";
        if (categoryLabel === "Mua Bông") { type = "Mua Bông"; color = "#f43f5e"; }
        else if (categoryLabel === "Vật Tư KD") { type = "Vật Tư"; color = "#3b82f6"; }
        else if (categoryLabel === "Vận Chuyển") { type = "Vận Chuyển"; color = "#0ea5e9"; }
        else if (categoryLabel === "Nhân Công") { type = "Lương"; color = "#10b981"; }
        else if (categoryLabel === "Phân Bón") { type = "Phân bón"; color = "#f59e0b"; }
        else if (categoryLabel === "Thuốc BVTV") { type = "Thuốc"; color = "#8b5cf6"; }
        else if (categoryLabel === "Trả Lãi") { type = "Lãi"; color = "#64748b"; }
        else if (categoryLabel === "Expensed") { type = "Expensed"; color = "#ec4899"; }
        else if (categoryLabel === "Chi phí khác" || categoryLabel === "Chi Phí Khác") { type = "Chi phí khác"; color = "#a855f7"; }

        showDrawerForType(type, null, true, color);
    };

    function injectDrawerStyles() {
        if (document.getElementById('cashflow-drawer-styles')) return;
        const style = document.createElement('style');
        style.id = 'cashflow-drawer-styles';
        style.textContent = `
            /* Premium Cashflow Details Side Drawer */
            .cashflow-drawer-overlay {
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              width: 100vw !important;
              height: 100vh !important;
              background: rgba(15, 23, 42, 0.4) !important;
              backdrop-filter: blur(8px) !important;
              -webkit-backdrop-filter: blur(8px) !important;
              z-index: 100000 !important;
              opacity: 0 !important;
              visibility: hidden !important;
              transition: opacity 0.3s ease, visibility 0.3s ease !important;
              display: none;
            }

            .cashflow-drawer-overlay.show {
              opacity: 1 !important;
              visibility: visible !important;
            }

            .cashflow-drawer-panel {
              position: fixed !important;
              top: 0 !important;
              right: -420px !important; /* Slide out of view */
              width: 400px !important;
              height: 100vh !important;
              background: rgba(15, 23, 42, 0.96) !important;
              backdrop-filter: blur(20px) !important;
              -webkit-backdrop-filter: blur(20px) !important;
              border-left: 1px solid rgba(255, 255, 255, 0.15) !important;
              box-shadow: -10px 0 30px rgba(0, 0, 0, 0.4) !important;
              z-index: 100001 !important;
              display: none;
              flex-direction: column !important;
              color: #f8fafc !important;
              font-family: 'Inter', sans-serif !important;
              transition: right 0.35s cubic-bezier(0.16, 1, 0.3, 1) !important;
              box-sizing: border-box !important;
            }

            @media (max-width: 576px) {
              .cashflow-drawer-panel {
                width: 100% !important;
                right: -100% !important;
              }
            }

            .cashflow-drawer-panel.show {
              right: 0 !important;
            }

            /* Header */
            .cashflow-drawer-header {
              padding: 24px !important;
              border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
              display: flex !important;
              justify-content: space-between !important;
              align-items: center !important;
            }

            .cashflow-drawer-title {
              font-size: 1.1rem !important;
              font-weight: 800 !important;
              color: #38bdf8 !important;
              display: flex !important;
              align-items: center !important;
              gap: 8px !important;
            }

            .cashflow-drawer-close {
              background: none !important;
              border: none !important;
              color: #94a3b8 !important;
              font-size: 1.2rem !important;
              cursor: pointer !important;
              transition: color 0.2s, transform 0.2s !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              padding: 4px !important;
            }

            .cashflow-drawer-close:hover {
              color: #f8fafc !important;
              transform: rotate(90deg) !important;
            }

            /* Content Body */
            .cashflow-drawer-body {
              padding: 24px !important;
              flex: 1 !important;
              overflow-y: auto !important;
              display: flex !important;
              flex-direction: column !important;
              gap: 16px !important;
            }

            /* Transaction List */
            .cashflow-drawer-list {
              display: flex !important;
              flex-direction: column !important;
              gap: 12px !important;
            }

            .cashflow-drawer-item {
              background: rgba(255, 255, 255, 0.03) !important;
              border: 1px solid rgba(255, 255, 255, 0.06) !important;
              border-radius: 8px !important;
              padding: 14px !important;
              display: flex !important;
              justify-content: space-between !important;
              align-items: flex-start !important;
              transition: background 0.2s, transform 0.2s !important;
            }

            .cashflow-drawer-item:hover {
              background: rgba(255, 255, 255, 0.06) !important;
              transform: translateY(-2px) !important;
            }

            .cashflow-drawer-item-left {
              display: flex !important;
              flex-direction: column !important;
              gap: 4px !important;
              flex: 1 !important;
              padding-right: 12px !important;
              min-width: 0 !important;
            }

            .cashflow-drawer-date {
              font-size: 0.75rem !important;
              color: #94a3b8 !important;
              font-weight: 600 !important;
            }

            .cashflow-drawer-note {
              font-size: 0.85rem !important;
              color: #e2e8f0 !important;
              line-height: 1.4 !important;
              word-break: break-word !important;
            }

            .cashflow-drawer-amount {
              font-weight: 800 !important;
              font-family: 'Inter', sans-serif !important;
              font-size: 0.95rem !important;
              white-space: nowrap !important;
            }

            .cashflow-drawer-amount.expense {
              color: #fb7185 !important;
            }

            .cashflow-drawer-amount.revenue {
              color: #34d399 !important;
            }

            /* Extra item styling for smooth reveal */
            .cashflow-drawer-item.extra-item {
              display: none !important;
              opacity: 0;
              transform: translateY(10px);
              transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
            }

            /* Premium Load More Button Styling */
            .cashflow-drawer-more-btn {
              background: rgba(14, 165, 233, 0.15) !important;
              border: 1px dashed rgba(14, 165, 233, 0.4) !important;
              color: #38bdf8 !important;
              padding: 10px 20px !important;
              font-size: 0.82rem !important;
              font-weight: 700 !important;
              border-radius: 8px !important;
              cursor: pointer !important;
              transition: all 0.25s ease !important;
              width: 100% !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              gap: 6px !important;
              margin-top: 4px !important;
              margin-bottom: 8px !important;
            }

            .cashflow-drawer-more-btn:hover {
              background: rgba(14, 165, 233, 0.25) !important;
              border-color: #38bdf8 !important;
              transform: translateY(-1px) !important;
              box-shadow: 0 4px 12px rgba(14, 165, 233, 0.2) !important;
            }

            .cashflow-drawer-more-btn:active {
              transform: translateY(0) !important;
            }

            /* Footer */
            .cashflow-drawer-footer {
              padding: 20px 24px !important;
              background: rgba(0, 0, 0, 0.2) !important;
              border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
              font-size: 0.78rem !important;
              color: #64748b !important;
              text-align: center !important;
              line-height: 1.4 !important;
            }
        `;
        document.head.appendChild(style);
    }

    function initCashFlowDrawer() {
        injectDrawerStyles();
        // Create global drawer elements if not exists
        let overlay = document.getElementById('cashflow-drawer-overlay');
        let panel = document.getElementById('cashflow-drawer-panel');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'cashflow-drawer-overlay';
            overlay.className = 'cashflow-drawer-overlay';
            document.body.appendChild(overlay);

            panel = document.createElement('div');
            panel.id = 'cashflow-drawer-panel';
            panel.className = 'cashflow-drawer-panel';
            document.body.appendChild(panel);

            overlay.addEventListener('click', hideDrawer);
        }

        if (window.cashflowDrawerBound) return;
        window.cashflowDrawerBound = true;

        // Listen for clicks globally on document for absolute robustness
        document.addEventListener('click', (e) => {
            const infoBtn = e.target.closest('.cashflow-info-btn');
            if (!infoBtn) return;

            e.stopPropagation();

            const row = infoBtn.closest('.statement-row.has-details');
            if (!row) return;

            const type = row.getAttribute('data-detail-type');
            if (!type) return;

            // Highlight button
            document.querySelectorAll('.cashflow-info-btn.active').forEach(b => b.classList.remove('active'));
            infoBtn.classList.add('active');

            showDrawerForType(type, infoBtn);
        });
    }

    // --- FINANCIAL REPORT LOGIC ---

    async function fetchFinancialReport(forced = false) {
        const loadingEl = document.getElementById('financial-loading');
        const tableContainer = document.querySelector('.financial-table-container-card');

        // Caching logic
        const cacheKey = 'cached_financial_report';
        const cachedData = localStorage.getItem(cacheKey);

        // Nếu không phải bắt buộc load mới và có cache, hiển thị ngay từ cache
        if (!forced && cachedData) {
            try {
                const result = JSON.parse(cachedData);
                renderFinancialTable(result);
                // Vẫn hiện loading mờ để báo hiệu đang kiểm tra bản mới nhất trong background
                if (tableContainer) tableContainer.style.opacity = '0.7';

                // Update Annual Financial Ratios from cache
                const annSel = document.getElementById('financial-ratios-year');
                if (annSel && annSel.value) {
                    updateDashboardFinancialRatios(annSel.value, {
                        container: 'annual-financial-ratios',
                        status: 'annual-year-status',
                        yearText: 'annual-health-year-text'
                    });
                }
            } catch (e) {
                console.error("Cache error", e);
            }
        } else {
            if (loadingEl) loadingEl.style.display = 'block';
            if (tableContainer) tableContainer.style.opacity = '0.5';
        }

        if (!isConfigured()) {
            console.warn("Financial report CONFIG.WEB_APP_URL not configured. Skipping sync.");
            if (loadingEl) loadingEl.style.display = 'none';
            if (tableContainer) tableContainer.style.opacity = '1';
            return;
        }

        try {
            const response = await fetch(CONFIG.WEB_APP_URL, {
                method: "POST",
                body: JSON.stringify({ action: "get_financial_report", token: getToken() }),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            });
            const result = await response.json();

            if (result.status === "success") {
                localStorage.setItem(cacheKey, JSON.stringify(result));
                renderFinancialTable(result);

                // Update Annual Financial Ratios from new data
                const annSel = document.getElementById('financial-ratios-year');
                if (annSel && annSel.value) {
                    updateDashboardFinancialRatios(annSel.value, {
                        container: 'annual-financial-ratios',
                        status: 'annual-year-status',
                        yearText: 'annual-health-year-text'
                    });
                }
            } else {
                showToast("Lỗi tải báo cáo: " + result.message, "error");
            }
        } catch (err) {
            console.error(err);
            // Nếu có cache rồi thì không hiện lỗi kết nối quá gắt gao
            if (!cachedData) showToast("Lỗi kết nối Server!", "error");
        } finally {
            if (loadingEl) loadingEl.style.display = 'none';
            if (tableContainer) tableContainer.style.opacity = '1';
        }
    }

    function renderFinancialTable(result) {
        const values = result.data || [];
        const notes = result.notes || [];
        const thead = document.getElementById('financial-thead');
        const tbody = document.getElementById('financial-tbody');
        if (!thead || !tbody) return;

        thead.innerHTML = '';
        tbody.innerHTML = '';

        if (!values || values.length < 1) {
            tbody.innerHTML = '<tr><td colspan="100%" style="text-align:center; padding: 2rem;">Chưa có dữ liệu báo cáo.</td></tr>';
            return;
        }

        const headerRow = values[0];
        const isAdmin = getRole() === 'ADMIN';

        // 1. Render Headers
        const thr = document.createElement('tr');
        const currentYearStr = String(new Date().getFullYear());
        headerRow.forEach((cell, cIdx) => {
            const th = document.createElement('th');
            // Nh?n di?n siu c?p v linh ho?t
            const cellStr = String(cell || "").trim();
            const isCurrentYear = cellStr.includes(currentYearStr) || cellStr === "2026";
            if (isCurrentYear) th.classList.add("financial-col-current");

            if (cIdx === 0) {
                th.innerText = "CHỈ TIÊU / NĂM";
            } else {
                const year = cell;
                const isLocked = notes[cIdx] === "LOCKED";

                // Chỉ hiển thị icon khóa nếu năm đó bị khóa bên Sheet, không cho phép bấm
                let lockIndicator = '';
                if (isLocked) {
                    lockIndicator = `<i class="fa-solid fa-lock" style="font-size: 0.7rem; color: var(--danger); opacity: 0.6;" title="Dữ liệu đã khóa"></i>`;
                }

                th.innerHTML = `
                    <div style="position: relative; width: 100%; display: inline-block;">
                        <span style="display: block; width: 100%; text-align: center;">${year}</span>
                        <span style="position: absolute; right: 0; top: 50%; transform: translateY(-50%);">
                            ${lockIndicator}
                        </span>
                    </div>
                `;
            }
            thr.appendChild(th);
        });
        thead.appendChild(thr);

        // Helper parsing cell number from raw sheet or formatted string
        function parseFinancialCellNumber(val) {
            if (typeof val === 'number') return isNaN(val) ? 0 : val;
            if (val === null || val === undefined || val === '') return 0;
            if (typeof val === 'string') {
                const trimmed = val.trim();
                if (!trimmed) return 0;
                if (trimmed.includes('.') && trimmed.includes(',')) {
                    const clean = trimmed.replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
                    const parsed = parseFloat(clean);
                    return isNaN(parsed) ? 0 : parsed;
                }
                if (/^\d{1,3}(\.\d{3})+$/.test(trimmed)) {
                    const clean = trimmed.replace(/\./g, '');
                    const parsed = parseFloat(clean);
                    return isNaN(parsed) ? 0 : parsed;
                }
                const clean = trimmed.replace(/,/g, '').replace(/[^0-9.-]/g, '');
                const parsed = parseFloat(clean);
                return isNaN(parsed) ? 0 : parsed;
            }
            return 0;
        }

        // Helper calculating percentage growth vs previous year
        function getGrowthPercentInfo(prevVal, currVal) {
            if (prevVal === 0 && currVal === 0) return { text: '--', color: '#94a3b8' };
            if (prevVal === 0) {
                if (currVal > 0) return { text: '+100.00%', color: '#10b981' };
                if (currVal < 0) return { text: '-100.00%', color: '#ef4444' };
                return { text: '--', color: '#94a3b8' };
            }
            const pct = ((currVal - prevVal) / Math.abs(prevVal)) * 100;
            if (Math.abs(pct) < 0.005) return { text: '0.00%', color: '#94a3b8' };
            const absVal = Math.abs(pct);
            const formattedNum = absVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            return {
                text: (pct > 0 ? '+' : '-') + formattedNum + '%',
                color: pct > 0 ? '#10b981' : '#ef4444'
            };
        }

        // 2. Render Data Rows (Dữ liệu bắt đầu từ dòng index 1 trở đi)
        for (let rIdx = 1; rIdx < values.length; rIdx++) {
            const rowData = values[rIdx];
            // Bỏ qua dòng chỉ chứa text cũ 'LOCKED' nếu còn sót lại (đề phòng)
            if (rIdx === 1 && String(rowData[1]).toUpperCase() === "LOCKED") continue;

            const tr = document.createElement('tr');

            // ... (row styling)
            const rowLabel = String(rowData[0] || "").trim();
            const upperLabel = rowLabel.toUpperCase();
            const isSectionHeader = rowLabel && rowLabel === rowLabel.toUpperCase() && !rowLabel.includes("TỔNG");
            const isTotalRow = upperLabel.includes("TỔNG");

            // Hàng "Mục Tiêu tăng trưởng VCSH" (không có "%" trong nhãn) hiển thị dạng số + Passed/Failed
            const isMucTieuVCSH = upperLabel.includes("MỤC TIÊU TĂNG TRƯỞNG VCSH") && !upperLabel.includes("%") && !upperLabel.includes("(");
            const isPercentageRatio = !isMucTieuVCSH && ["ROE", "ROA", "NỢ/VCSH", "NỢ / VCSH", "TĂNG TRƯỞNG VCSH", "HOÀN THÀNH MỤC TIÊU", "(%)", "%"].some(r => upperLabel.includes(r));
            const isOtherRatio = ["PAYBACK TIME"].includes(upperLabel);

            if (isSectionHeader) tr.classList.add("financial-row-header");
            if (isTotalRow) tr.classList.add("financial-row-total");
            if (upperLabel.includes("VỐN CHỦ")) tr.classList.add("financial-row-equity");
            if (upperLabel.includes("LỢI NHUẬN") || upperLabel.includes("EBITDA")) tr.classList.add("financial-row-profit");

            // Apply important formatting to specific user-requested rows
            const exactKeywords = [
                "VỐN CHỦ SỞ HỮU", "TỔNG NỢ PHẢI TRẢ", "TỔNG CỘNG TÀI SẢN",
                "TỔNG CỘNG NGUỒN VỐN", "LỢI NHUẬN", "EBITDA", "ROE", "ROA",
                "NỢ/VCSH", "PAYBACK TIME",
                "TÀI SẢN DÀI HẠN", "TÀI SẢN NGẮN HẠN", "NỢ PHẢI TRẢ", "NỢ NGẮN HẠN", "NỢ DÀI HẠN"
            ];
            // Match if row starts with keyword or equals keyword (avoiding middle matches like 'Tỷ lệ VCSH')
            const isImportantRow = exactKeywords.some(key => upperLabel === key || upperLabel.startsWith(key + " ") || upperLabel === "[" + key + "]");
            if (isImportantRow) {
                tr.classList.add("financial-row-highlight-premium");
            }

            // Nhận diện các phần mục lớn cần hiển thị tỷ lệ thay đổi % theo năm
            const isMajorSection = (isSectionHeader || isTotalRow || isImportantRow) && !isPercentageRatio && !isOtherRatio && rowLabel !== "";

            rowData.forEach((cell, cIdx) => {
                const td = document.createElement('td');
                const isLocked = notes[cIdx] === "LOCKED";

                if (cIdx === 0) {
                    td.innerText = cell;
                } else {
                    if (isImportantRow) {
                        td.style.backgroundColor = "rgba(14, 165, 233, 0.12)"; // Inline backup
                        td.style.fontWeight = "900";
                        td.style.color = "#0369a1";
                    }
                    if (isLocked) td.className = "financial-col-locked";
                    // So sánh tổng thể với cột năm 2026
                    const cellStr = String(headerRow[cIdx] || "").trim();
                    const isCurrentYear = cellStr.includes(currentYearStr) || cellStr === "2026";
                    if (isCurrentYear) td.classList.add("financial-col-current");

                    const val = cell === "" ? 0 : cell;
                    let displayVal = "";

                    if (rowLabel === "") {
                        displayVal = ""; // Hide zeros in spacer rows
                        td.innerText = "";
                    } else if (isMucTieuVCSH && typeof val === 'number') {
                        // Hàng Mục Tiêu tăng trưởng VCSH: hiển thị số, so sánh với VCSH cùng cột
                        const targetVal = val; // số mục tiêu (đơn vị triệu)
                        // Tìm giá trị VCSH ở cùng cột
                        const vcshRow = values.find(r => {
                            const lbl = String(r[0] || "").toUpperCase().trim();
                            return lbl === "VỐN CHỦ SỞ HỮU";
                        });
                        const vcshVal = vcshRow ? (Number(vcshRow[cIdx]) || 0) : null;

                        displayVal = formatNumber(targetVal);
                        td.style.fontWeight = "700";

                        if (vcshVal !== null && targetVal !== 0) {
                            const gap = vcshVal - targetVal;
                            const isPassed = vcshVal >= targetVal;
                            const gapStr = formatNumber(Math.abs(gap));
                            const badgeColor = isPassed ? '#10b981' : '#ef4444';
                            const badgeBg = isPassed ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.1)';
                            const statusText = isPassed ? '✅ Passed' : '❌ Failed';
                            const gapLabel = isPassed
                                ? `+${gapStr} vượt`
                                : `-${gapStr} thiếu`;
                            td.style.color = badgeColor;
                            td.innerHTML = `
                                <div class="financial-cell-container" style="flex-direction:column; align-items:flex-end; gap:2px;">
                                    <span class="financial-val-primary" style="color:${badgeColor};">${displayVal}</span>
                                    <span style="font-size:0.7rem; font-weight:700; color:${badgeColor}; background:${badgeBg}; border-radius:4px; padding:1px 5px; line-height:1.4;">${statusText} · ${gapLabel}</span>
                                </div>`;
                        } else {
                            td.style.color = '#94a3b8';
                            td.innerText = displayVal;
                        }
                    } else if (isPercentageRatio && typeof val === 'number') {
                        let pctVal = val;
                        if (Math.abs(val) < 2) pctVal = val * 100;
                        displayVal = pctVal.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
                        td.style.fontWeight = "700";
                        td.style.color = "var(--primary-color)";

                        // Dynamic coloring for Target Completion
                        if (upperLabel.includes("HOÀN THÀNH MỤC TIÊU")) {
                            td.style.color = pctVal >= 100 ? "#10b981" : "#ef4444";
                            if (!isCurrentYear) {
                                const statusText = pctVal >= 100 ? "(Passed)" : "(Failed)";
                                displayVal = `<div>${displayVal}</div><div style="font-size: 0.75rem; font-weight: 500; margin-top: 4px; border-top: 1px dashed ${pctVal >= 100 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}; padding-top: 2px;">${statusText}</div>`;
                            }
                        }

                        // Dynamic coloring for Growth Ratio (> 5% is green, else red)
                        if (upperLabel.includes("TĂNG TRƯỞNG VCSH")) {
                            td.style.color = pctVal > 5 ? "#10b981" : "#ef4444";
                        }

                        if (upperLabel.includes("HOÀN THÀNH MỤC TIÊU")) {
                            td.innerHTML = displayVal;
                        } else {
                            td.innerText = displayVal;
                        }
                    } else if (isOtherRatio) {
                        // Giữ lại số lẻ cho các tỷ số đặc biệt nếu cần (vd: Payback time)
                        displayVal = (typeof val === 'number' ? val.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : val);
                        td.innerText = displayVal;
                    } else if (isMajorSection) {
                        // HIỂN THỊ CON SỐ CHÍNH KÈM TỶ LỆ % THAY ĐỔI THEO NĂM (GIỐNG HÌNH 2)
                        displayVal = formatNumber(val);
                        let growthInfo;
                        if (cIdx === 1) {
                            growthInfo = { text: '--', color: '#94a3b8' };
                        } else {
                            const prevVal = parseFinancialCellNumber(rowData[cIdx - 1]);
                            const currVal = parseFinancialCellNumber(val);
                            growthInfo = getGrowthPercentInfo(prevVal, currVal);
                        }

                        const prevYearLabel = headerRow[cIdx - 1] ? String(headerRow[cIdx - 1]).trim() : '';
                        const hoverTitle = cIdx > 1 && prevYearLabel ? `Tăng/giảm so với năm ${prevYearLabel}: ${growthInfo.text}` : '';

                        td.innerHTML = `
                            <div class="financial-cell-container">
                                <span class="financial-val-primary">${displayVal}</span>
                                <span class="financial-val-pct" style="color: ${growthInfo.color} !important;" ${hoverTitle ? `title="${hoverTitle}"` : ''}>
                                    ${growthInfo.text}
                                </span>
                            </div>
                        `;
                    } else {
                        // Tất cả các con số thông thường (Tiền, sản lượng) đều làm tròn nguyên
                        displayVal = formatNumber(val);
                        td.innerText = displayVal;
                    }

                }

                if (isImportantRow) {
                    td.style.fontWeight = "800";
                    if (!isMajorSection) {
                        td.style.textDecoration = "underline";
                        td.style.textUnderlineOffset = "4px";
                    } else {
                        td.style.textDecoration = "none";
                    }
                }

                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        }

        // Tự động cuộn đến cột năm hiện tại (nằm ở bên phải cùng vùng nhìn thấy)
        setTimeout(() => {
            const currentYearCol = thead.querySelector('.financial-col-current');
            const container = document.querySelector('.financial-table-responsive');
            if (currentYearCol && container) {
                // Cuộn sao cho mép phải của cột hiện tại sát mép phải màn hình
                const scrollPos = currentYearCol.offsetLeft + currentYearCol.clientWidth - container.clientWidth + 5;
                container.scrollTo({
                    left: scrollPos,
                    behavior: 'smooth'
                });
            }
        }, 300);

        // 3. Extract and Render Financial Growth Chart
        try {
            const headerRow = values[0] || [];
            const years = headerRow.slice(1);

            // Tìm hàng VCSH và Mục Tiêu
            const equityRow = values.find(row => {
                const label = String(row[0] || "").toUpperCase();
                return label.includes("VỐN CHỦ SỞ HỮU") && !label.includes("TỶ LỆ");
            });
            const goalRow = values.find(row => {
                const label = String(row[0] || "").toUpperCase();
                return label.includes("MỤC TIÊU") && !label.includes("TỶ LỆ");
            });

            if (equityRow && goalRow && years.length > 0) {
                const equityData = equityRow.slice(1).map(v => Number(v) || 0);
                const goalData = goalRow.slice(1).map(v => Number(v) || 0);
                updateFinancialGrowthChart(years, equityData, goalData);
            }

            // Trích xuất dữ liệu Tổng Tài Sản và Nợ Phải Trả cho biểu đồ mới
            const assetRow = values.find(row => {
                const label = String(row[0] || "").toUpperCase().trim();
                return (label === "TỔNG CỘNG TÀI SẢN" || label === "TỔNG TÀI SẢN" || label.startsWith("TỔNG CỘNG TÀI SẢN") || label.startsWith("TỔNG TÀI SẢN")) && !label.includes("TỶ LỆ");
            }) || values.find(row => {
                const label = String(row[0] || "").toUpperCase().trim();
                return label.includes("TÀI SẢN") && label.includes("TỔNG") && !label.includes("TỶ LỆ");
            });

            const debtRow = values.find(row => {
                const label = String(row[0] || "").toUpperCase().trim();
                return (label === "TỔNG NỢ PHẢI TRẢ" || label === "NỢ PHẢI TRẢ" || label.startsWith("TỔNG NỢ PHẢI TRẢ") || label.startsWith("NỢ PHẢI TRẢ") || label === "TỔNG NỢ") && !label.includes("VCSH") && !label.includes("TỶ LỆ") && !label.includes("%");
            }) || values.find(row => {
                const label = String(row[0] || "").toUpperCase().trim();
                return label.includes("NỢ") && (label.includes("TỔNG") || label.includes("PHẢI TRẢ")) && !label.includes("VCSH") && !label.includes("TỶ LỆ");
            });

            if (years.length > 0 && (assetRow || debtRow)) {
                const assetData = assetRow ? assetRow.slice(1).map(v => parseFinancialCellNumber(v)) : years.map(() => 0);
                const debtData = debtRow ? debtRow.slice(1).map(v => parseFinancialCellNumber(v)) : years.map(() => 0);
                updateFinancialAssetDebtChart(years, assetData, debtData);
            }

            if (equityRow && years.length > 0) {
                updateAccumulationJourney(years, equityRow, values);
            }

            // Render Capital Allocation Donut Chart
            const annualRatiosYearSelect = document.getElementById('financial-ratios-year');
            let selectedYear = annualRatiosYearSelect ? annualRatiosYearSelect.value : "";
            if (!selectedYear && years.length > 0) {
                selectedYear = years[years.length - 1]; // Fallback to latest year
            }
            if (!selectedYear) {
                selectedYear = new Date().getFullYear().toString();
            }
            updateCapitalAllocationChart(selectedYear, values);
        } catch (err) {
            console.error("Chart Error:", err);
        }
    }

    function initVcshGrowthChartModeButtons() {
        const btnCombo = document.getElementById('btn-vcsh-mode-combo');
        const btnBar = document.getElementById('btn-vcsh-mode-bar');
        const btnLine = document.getElementById('btn-vcsh-mode-line');

        const setActiveBtn = (activeBtn) => {
            [btnCombo, btnBar, btnLine].forEach(b => {
                if (!b) return;
                if (b === activeBtn) {
                    b.style.background = 'white';
                    b.style.color = '#0f172a';
                    b.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                } else {
                    b.style.background = 'transparent';
                    b.style.color = '#64748b';
                    b.style.boxShadow = 'none';
                }
            });
        };

        if (btnCombo && !btnCombo._hasListener) {
            btnCombo._hasListener = true;
            btnCombo.addEventListener('click', () => {
                setActiveBtn(btnCombo);
                updateFinancialGrowthChart(null, null, null, 'combo');
            });
        }
        if (btnBar && !btnBar._hasListener) {
            btnBar._hasListener = true;
            btnBar.addEventListener('click', () => {
                setActiveBtn(btnBar);
                updateFinancialGrowthChart(null, null, null, 'bar');
            });
        }
        if (btnLine && !btnLine._hasListener) {
            btnLine._hasListener = true;
            btnLine.addEventListener('click', () => {
                setActiveBtn(btnLine);
                updateFinancialGrowthChart(null, null, null, 'line');
            });
        }
    }

    function updateFinancialGrowthChart(years = null, equityData = null, goalData = null, mode = null) {
        if (years && equityData && goalData) {
            vcshGrowthChartData = { years, equityData, goalData };
        } else {
            years = vcshGrowthChartData.years;
            equityData = vcshGrowthChartData.equityData;
            goalData = vcshGrowthChartData.goalData;
        }
        if (!years || years.length === 0) return;
        if (mode) currentVcshGrowthChartMode = mode;

        initVcshGrowthChartModeButtons();

        const canvas = document.getElementById('financial-growth-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (financialGrowthChartInstance) financialGrowthChartInstance.destroy();

        // Cập nhật badges tóm tắt
        const badgesContainer = document.getElementById('vcsh-goal-summary-badges');
        if (badgesContainer && equityData.length > 0) {
            const latestYear = years[years.length - 1];
            const latestEquity = equityData[equityData.length - 1] || 0;
            const latestGoal = goalData[goalData.length - 1] || 0;
            const completionPct = latestGoal > 0 ? ((latestEquity / latestGoal) * 100).toFixed(1) : '100';
            const diff = latestEquity - latestGoal;
            const isPassed = diff >= 0;

            badgesContainer.innerHTML = `
                <span style="font-size: 0.78rem; font-weight: 700; color: #0284c7; background: rgba(14, 165, 233, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(14, 165, 233, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-gem"></i> VCSH ${latestYear}: <strong>${formatNumber(latestEquity)} tr</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: #6d28d9; background: rgba(139, 92, 246, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(139, 92, 246, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-bullseye"></i> Mục Tiêu: <strong>${formatNumber(latestGoal)} tr</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: ${isPassed ? '#047857' : '#b91c1c'}; background: ${isPassed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; padding: 4px 10px; border-radius: 20px; border: 1px solid ${isPassed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}; display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid ${isPassed ? 'fa-circle-check' : 'fa-circle-exclamation'}"></i> Đạt: <strong>${completionPct}%</strong>
                </span>
            `;
        }

        let datasets = [];
        if (currentVcshGrowthChartMode === 'bar') {
            // Grouped Bar mode
            datasets = [
                {
                    type: 'bar',
                    label: 'Vốn Chủ Sở Hữu',
                    data: equityData,
                    backgroundColor: 'rgba(14, 165, 233, 0.75)',
                    borderColor: '#0284c7',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    order: 1,
                    datalabels: {
                        anchor: 'center',
                        align: 'center',
                        font: { weight: '900', size: 10 },
                        color: '#ffffff',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                },
                {
                    type: 'bar',
                    label: 'Mục Tiêu',
                    data: goalData,
                    backgroundColor: 'rgba(139, 92, 246, 0.75)',
                    borderColor: '#7c3aed',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    order: 2,
                    datalabels: {
                        anchor: 'center',
                        align: 'center',
                        font: { weight: '900', size: 10 },
                        color: '#ffffff',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                }
            ];
        } else if (currentVcshGrowthChartMode === 'line') {
            // Lines mode
            datasets = [
                {
                    type: 'line',
                    label: 'Vốn Chủ Sở Hữu',
                    data: equityData,
                    borderColor: '#0284c7',
                    backgroundColor: 'rgba(14, 165, 233, 0.12)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 3,
                    pointBackgroundColor: '#0284c7',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    order: 1,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 6,
                        font: { weight: '900', size: 10 },
                        color: '#0284c7',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                },
                {
                    type: 'line',
                    label: 'Mục Tiêu',
                    data: goalData,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.08)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2.5,
                    borderDash: [5, 5],
                    pointBackgroundColor: '#8b5cf6',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    order: 2,
                    datalabels: {
                        anchor: 'end',
                        align: 'bottom',
                        offset: 6,
                        font: { weight: '900', size: 10 },
                        color: '#6d28d9',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                }
            ];
        } else {
            // Combo mode (Cột VCSH + Đường Mục Tiêu)
            datasets = [
                {
                    type: 'bar',
                    label: 'Vốn Chủ Sở Hữu',
                    data: equityData,
                    backgroundColor: 'rgba(14, 165, 233, 0.75)',
                    borderColor: '#0284c7',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    order: 2,
                    datalabels: {
                        anchor: 'center',
                        align: 'center',
                        font: { weight: '900', size: 10 },
                        color: '#ffffff',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                },
                {
                    type: 'line',
                    label: 'Mục Tiêu',
                    data: goalData,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    borderWidth: 3,
                    pointBackgroundColor: '#8b5cf6',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    fill: false,
                    tension: 0.35,
                    order: 1,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 8,
                        font: { weight: '900', size: 11 },
                        color: '#6d28d9',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                }
            ];
        }

        financialGrowthChartInstance = new Chart(ctx, {
            data: {
                labels: years,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        top: 25,
                        bottom: 10
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.05)' },
                        ticks: {
                            callback: function (val) {
                                return formatNumber(val) + ' tr';
                            }
                        }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 14,
                            usePointStyle: true,
                            font: { weight: '700', size: 12 },
                            color: '#334155'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleFont: { size: 13, weight: '800' },
                        bodyFont: { size: 12, weight: '600' },
                        padding: 12,
                        cornerRadius: 10,
                        callbacks: {
                            label: function (context) {
                                const val = context.raw || 0;
                                return ` ${context.dataset.label}: ${formatNumber(val)} triệu ₫`;
                            },
                            afterBody: function (items) {
                                if (items && items.length >= 2) {
                                    const eqVal = items[0].raw || 0;
                                    const gVal = items[1].raw || 0;
                                    if (gVal > 0) {
                                        const pct = ((eqVal / gVal) * 100).toFixed(1);
                                        const diff = eqVal - gVal;
                                        const diffText = diff >= 0 ? `Vượt mục tiêu: +${formatNumber(diff)} tr` : `Còn thiếu: ${formatNumber(diff)} tr`;
                                        return [
                                            `──────────────────`,
                                            ` ${diffText}`,
                                            ` Tỷ lệ hoàn thành: ${pct}%`
                                        ];
                                    }
                                }
                                return [];
                            }
                        }
                    },
                    ChartDataLabels: {
                        display: true
                    }
                }
            },
            plugins: [ChartDataLabels]
        });
    }

    function initAssetDebtChartModeButtons() {
        const btnBar = document.getElementById('btn-chart-mode-bar');
        const btnLine = document.getElementById('btn-chart-mode-line');
        if (btnBar && !btnBar._hasListener) {
            btnBar._hasListener = true;
            btnBar.addEventListener('click', () => {
                btnBar.style.background = 'white';
                btnBar.style.color = '#0f172a';
                btnBar.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                if (btnLine) {
                    btnLine.style.background = 'transparent';
                    btnLine.style.color = '#64748b';
                    btnLine.style.boxShadow = 'none';
                }
                updateFinancialAssetDebtChart(null, null, null, 'bar');
            });
        }
        if (btnLine && !btnLine._hasListener) {
            btnLine._hasListener = true;
            btnLine.addEventListener('click', () => {
                btnLine.style.background = 'white';
                btnLine.style.color = '#0f172a';
                btnLine.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                if (btnBar) {
                    btnBar.style.background = 'transparent';
                    btnBar.style.color = '#64748b';
                    btnBar.style.boxShadow = 'none';
                }
                updateFinancialAssetDebtChart(null, null, null, 'line');
            });
        }
    }

    function updateFinancialAssetDebtChart(years = null, assetData = null, debtData = null, mode = null) {
        if (years && assetData && debtData) {
            assetDebtChartData = { years, assetData, debtData };
        } else {
            years = assetDebtChartData.years;
            assetData = assetDebtChartData.assetData;
            debtData = assetDebtChartData.debtData;
        }
        if (!years || years.length === 0) return;
        if (mode) currentAssetDebtChartMode = mode;

        initAssetDebtChartModeButtons();

        const canvas = document.getElementById('financial-asset-debt-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (financialAssetDebtChartInstance) financialAssetDebtChartInstance.destroy();

        // Cập nhật badges tóm tắt
        const badgesContainer = document.getElementById('asset-debt-summary-badges');
        if (badgesContainer && assetData.length > 0) {
            const latestYear = years[years.length - 1];
            const latestAsset = assetData[assetData.length - 1] || 0;
            const latestDebt = debtData[debtData.length - 1] || 0;
            const debtAssetRatio = latestAsset > 0 ? ((latestDebt / latestAsset) * 100).toFixed(1) : '0';

            badgesContainer.innerHTML = `
                <span style="font-size: 0.78rem; font-weight: 700; color: #047857; background: rgba(16, 185, 129, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(16, 185, 129, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-vault"></i> Tài sản ${latestYear}: <strong>${formatNumber(latestAsset)} tr</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: #b91c1c; background: rgba(239, 68, 68, 0.08); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(239, 68, 68, 0.15); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-file-invoice-dollar"></i> Nợ: <strong>${formatNumber(latestDebt)} tr</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: #4338ca; background: rgba(99, 102, 241, 0.08); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(99, 102, 241, 0.15); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-percent"></i> Tỷ lệ Nợ/TS: <strong>${debtAssetRatio}%</strong>
                </span>
            `;
        }

        let datasets = [];
        if (currentAssetDebtChartMode === 'line') {
            datasets = [
                {
                    type: 'line',
                    label: 'Tổng Tài Sản',
                    data: assetData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 3,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    order: 1,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 6,
                        font: { weight: '900', size: 10 },
                        color: '#047857',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                },
                {
                    type: 'line',
                    label: 'Tổng Nợ Phải TrẢ',
                    data: debtData,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2.5,
                    borderDash: [5, 5],
                    pointBackgroundColor: '#ef4444',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    order: 2,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 6,
                        font: { weight: '900', size: 10 },
                        color: '#dc2626',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                }
            ];
        } else {
            // Grouped Bar mode
            datasets = [
                {
                    type: 'bar',
                    label: 'Tổng Tài Sản',
                    data: assetData,
                    backgroundColor: 'rgba(16, 185, 129, 0.75)',
                    borderColor: '#059669',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    order: 1,
                    datalabels: {
                        anchor: 'center',
                        align: 'center',
                        font: { weight: '900', size: 10 },
                        color: '#ffffff',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                },
                {
                    type: 'bar',
                    label: 'Tổng Nợ Phải Trả',
                    data: debtData,
                    backgroundColor: 'rgba(239, 68, 68, 0.75)',
                    borderColor: '#dc2626',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    order: 2,
                    datalabels: {
                        anchor: 'center',
                        align: 'center',
                        font: { weight: '900', size: 10 },
                        color: '#ffffff',
                        formatter: (val) => val > 0 ? formatNumber(val) : ''
                    }
                }
            ];
        }

        financialAssetDebtChartInstance = new Chart(ctx, {
            data: {
                labels: years,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: { top: 25, bottom: 10 }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.05)' },
                        ticks: {
                            callback: function (val) {
                                return formatNumber(val) + ' tr';
                            }
                        }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 14,
                            usePointStyle: true,
                            font: { weight: '700', size: 12 },
                            color: '#334155'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleFont: { size: 13, weight: '800' },
                        bodyFont: { size: 12, weight: '600' },
                        padding: 12,
                        cornerRadius: 10,
                        callbacks: {
                            label: function (context) {
                                const val = context.raw || 0;
                                return ` ${context.dataset.label}: ${formatNumber(val)} triệu ₫`;
                            },
                            afterBody: function (items) {
                                if (items && items.length >= 2) {
                                    const aVal = items[0].raw || 0;
                                    const dVal = items[1].raw || 0;
                                    if (aVal > 0) {
                                        const r = ((dVal / aVal) * 100).toFixed(1);
                                        const netA = aVal - dVal;
                                        return [
                                            `──────────────────`,
                                            ` Vốn tự có (Ròng): ${formatNumber(netA)} triệu ₫`,
                                            ` Tỷ lệ Nợ/Tài sản: ${r}%`
                                        ];
                                    }
                                }
                                return [];
                            }
                        }
                    },
                    ChartDataLabels: {
                        display: true
                    }
                }
            },
            plugins: [ChartDataLabels]
        });
    }

    function updateCapitalAllocationChart(year, values = null) {
        if (!values) {
            const cacheJson = localStorage.getItem('cached_financial_report');
            if (cacheJson) {
                try {
                    const result = JSON.parse(cacheJson);
                    values = result.data || [];
                } catch (e) {
                    console.error("Error reading cached financial report for donut chart:", e);
                }
            }
        }
        if (!values || values.length < 1) return;

        const headerRow = values[0] || [];
        const yearIdx = headerRow.findIndex(cell => String(cell).includes(year));
        if (yearIdx === -1) {
            console.warn("No data found for year " + year + " in donut chart");
            return;
        }

        const getRowVal = (fallbackIdx, keywords) => {
            let row = values[fallbackIdx];
            if (!row || !keywords.some(kw => String(row[0] || "").toUpperCase().includes(kw))) {
                const found = values.find(r => {
                    const label = String(r[0] || "").toUpperCase();
                    return keywords.some(kw => label.includes(kw));
                });
                if (found) row = found;
            }
            if (!row) return 0;
            return Number(row[yearIdx]) || 0;
        };

        const cashVal = getRowVal(1, ["TIỀN MẶT"]);
        const bizVal = getRowVal(10, ["KINH DOANH"]);
        const reVal = getRowVal(13, ["BẤT ĐỘNG SẢN"]);
        const finVal = getRowVal(15, ["KHOẢN ĐẦU TƯ TÀI CHÍNH", "ĐẦU TƯ TÀI CHÍNH", "CỔ PHIẾU", "DÒNG TIỀN"]);

        // Update selected year in HTML
        const yearText = document.getElementById("allocation-selected-year");
        if (yearText) yearText.innerText = year;

        renderCapitalAllocationDonutChart(cashVal, bizVal, reVal, finVal);
    }

    function renderCapitalAllocationDonutChart(cash, business, realEstate, finance) {
        const canvas = document.getElementById('capital-allocation-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (capitalAllocationChartInstance) capitalAllocationChartInstance.destroy();

        const total = cash + business + realEstate + finance;

        // Define premium colors
        const tealColor = '#10b981';
        const indigoColor = '#6366f1';
        const amberColor = '#f59e0b';
        const blueColor = '#0ea5e9';

        // Set up canvas gradients for pie slices to make them look stunning and glossy
        let tealGrad = tealColor;
        let indigoGrad = indigoColor;
        let amberGrad = amberColor;
        let blueGrad = blueColor;

        try {
            // Cash gradient
            const g1 = ctx.createLinearGradient(0, 0, 0, 300);
            g1.addColorStop(0, '#34d399');
            g1.addColorStop(1, '#059669');
            tealGrad = g1;

            // Business gradient
            const g2 = ctx.createLinearGradient(0, 0, 0, 300);
            g2.addColorStop(0, '#818cf8');
            g2.addColorStop(1, '#4f46e5');
            indigoGrad = g2;

            // Real Estate gradient
            const g3 = ctx.createLinearGradient(0, 0, 0, 300);
            g3.addColorStop(0, '#fbbf24');
            g3.addColorStop(1, '#b45309');
            amberGrad = g3;

            // Financial Investments gradient
            const g4 = ctx.createLinearGradient(0, 0, 0, 300);
            g4.addColorStop(0, '#38bdf8');
            g4.addColorStop(1, '#0284c7');
            blueGrad = g4;
        } catch (e) {
            console.warn("Gradient creation failed, falling back to flat colors:", e);
        }

        // Define all potential items
        const allItems = [
            { label: 'Tiền Mặt', value: cash, bgColor: tealGrad, borderColor: tealColor },
            { label: 'Kinh Doanh', value: business, bgColor: indigoGrad, borderColor: indigoColor },
            { label: 'Bất Động Sản', value: realEstate, bgColor: amberGrad, borderColor: amberColor },
            { label: 'Đầu Tư Tài Chính', value: finance, bgColor: blueGrad, borderColor: blueColor }
        ];

        // Filter out items with value <= 0
        const activeItems = allItems.filter(item => item.value > 0);

        const labels = activeItems.map(item => item.label);
        const dataValues = activeItems.map(item => item.value);
        const backgroundColors = activeItems.map(item => item.bgColor);
        const borderColors = activeItems.map(item => item.borderColor);

        // Fallback placeholder if no items are active
        if (activeItems.length === 0) {
            labels.push('Không có phân bổ');
            dataValues.push(1);
            backgroundColors.push('rgba(203, 213, 225, 0.4)');
            borderColors.push('#cbd5e1');
        }

        // Render custom premium legend summary list next to the chart
        const summaryList = document.getElementById('allocation-summary-list');
        if (summaryList) {
            summaryList.innerHTML = '';
            if (activeItems.length === 0) {
                summaryList.innerHTML = `
                    <div style="text-align: center; padding: 2.5rem; color: #94a3b8; font-weight: 600; font-size: 0.85rem; background: white; border-radius: 16px; border: 1px dashed #e2e8f0; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                        <i class="fa-solid fa-folder-open" style="font-size: 1.8rem; margin-bottom: 10px; display: block; color: #cbd5e1;"></i>
                        Không có dữ liệu phân bổ nguồn vốn.
                    </div>
                `;
            } else {
                activeItems.forEach(item => {
                    const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0';
                    const card = document.createElement('div');
                    card.style.display = 'flex';
                    card.style.alignItems = 'center';
                    card.style.justifyContent = 'space-between';
                    card.style.padding = '14px 18px';
                    card.style.background = 'white';
                    card.style.borderRadius = '16px';
                    card.style.border = '1px solid #f1f5f9';
                    card.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.01), 0 2px 4px -1px rgba(0,0,0,0.005)';
                    card.style.transition = 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)';
                    card.style.cursor = 'pointer';

                    card.onmouseenter = () => {
                        card.style.transform = 'translateY(-2px) scale(1.015)';
                        card.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.04), 0 4px 6px -2px rgba(0,0,0,0.01)';
                        card.style.borderColor = item.borderColor;
                        card.style.background = 'rgba(248, 250, 252, 0.5)';
                    };
                    card.onmouseleave = () => {
                        card.style.transform = 'none';
                        card.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.01), 0 2px 4px -1px rgba(0,0,0,0.005)';
                        card.style.borderColor = '#f1f5f9';
                        card.style.background = 'white';
                    };

                    card.innerHTML = `
                        <div style="display: flex; align-items: center; gap: 14px;">
                            <span style="width: 14px; height: 14px; border-radius: 50%; background: ${item.borderColor}; display: inline-block; box-shadow: 0 0 0 4px rgba(${item.borderColor === '#10b981' ? '16,185,129' : item.borderColor === '#6366f1' ? '99,102,241' : item.borderColor === '#f59e0b' ? '245,158,11' : '14,165,233'}, 0.15)"></span>
                            <span style="font-weight: 700; color: #334155; font-size: 0.92rem;">${item.label}</span>
                        </div>
                        <div style="text-align: right;">
                            <span style="display: block; font-weight: 800; color: #1e293b; font-size: 0.98rem; font-family: 'Courier New', monospace;">${formatNumber(item.value)} tr</span>
                            <span style="font-size: 0.78rem; font-weight: 700; color: #6366f1; background: rgba(99,102,241,0.08); padding: 2px 8px; border-radius: 12px; display: inline-block; margin-top: 3px;">${pct}%</span>
                        </div>
                    `;
                    summaryList.appendChild(card);
                });
            }
        }

        capitalAllocationChartInstance = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: dataValues,
                    backgroundColor: backgroundColors,
                    borderColor: borderColors,
                    borderWidth: 2,
                    hoverOffset: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false // Hide default canvas legend because we have the beautiful HTML legend side-by-side!
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                if (label === 'Không có phân bổ') return ` ${label}`;
                                const value = context.parsed || 0;
                                const pct = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
                                return ` ${label}: ${formatNumber(value)} tr (${pct}%)`;
                            }
                        }
                    },
                    datalabels: {
                        display: true,
                        color: '#ffffff',
                        font: {
                            weight: 'bold',
                            size: 11,
                            family: 'Inter, Roboto, sans-serif'
                        },
                        formatter: (value, context) => {
                            if (total === 0) return '';
                            const pct = (value / total) * 100;
                            const label = context.chart.data.labels[context.dataIndex];
                            if (label === 'Không có phân bổ') return label;
                            return `${label}\n${pct.toFixed(1)}%`;
                        },
                        textAlign: 'center'
                    }
                }
            },
            plugins: [ChartDataLabels]
        });
    }

    function updateAccumulationJourney(years, equityRow, values = null) {
        if (!years || !equityRow || years.length === 0) return;

        window.lastAccumulationArgs = { years, equityRow, values };

        try {
            const equityData = equityRow.slice(1).map(v => Number(v) || 0);

            // Find index of the maximum (latest) year
            let maxYearIdx = 0;
            let maxYearVal = -Infinity;
            for (let i = 0; i < years.length; i++) {
                const yVal = parseInt(years[i], 10);
                if (!isNaN(yVal) && yVal > maxYearVal) {
                    maxYearVal = yVal;
                    maxYearIdx = i;
                }
            }

            if (maxYearVal === -Infinity) return;

            const latestYear = maxYearVal;
            const latestEquityMillions = equityData[maxYearIdx]; // this is in millions
            const latestEquityVND = latestEquityMillions * 1000000;

            // Retrieve user configurable Target Goal from localStorage (Default 10 Billion VND)
            const savedTarget = localStorage.getItem('accumulation_target_vnd');
            const targetVND = (savedTarget && !isNaN(Number(savedTarget)) && Number(savedTarget) > 0)
                ? Number(savedTarget)
                : 10000000000;
            const targetStr = formatCurrency(targetVND);
            const targetShortStr = (targetVND >= 1000000000) ? (targetVND / 1000000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + " Tỷ" : targetStr;

            const targetGoalEl = document.getElementById('accumulation-target-goal');
            if (targetGoalEl) {
                targetGoalEl.innerText = formatCurrency(targetVND);
            }

            const percentage = Math.min(100, Math.max(0, (latestEquityVND / targetVND) * 100));

            // Update DOM elements
            const pctEl = document.getElementById('accumulation-percentage');
            const barEl = document.getElementById('accumulation-progress-bar');
            const yearEl = document.getElementById('accumulation-year');
            const currentEl = document.getElementById('accumulation-current');
            const remainingEl = document.getElementById('accumulation-remaining');
            const remainingLabelEl = document.getElementById('accumulation-remaining-label');
            const iconContainerEl = document.getElementById('accumulation-remaining-icon-container');

            const avgReturnEl = document.getElementById('accumulation-avg-return');
            const targetYearEl = document.getElementById('accumulation-target-year');
            const targetSubtextEl = document.getElementById('accumulation-target-subtext');

            if (pctEl) {
                pctEl.innerText = percentage.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
            }
            if (barEl) {
                barEl.style.width = percentage.toFixed(2) + '%';
            }
            if (yearEl) {
                yearEl.innerText = latestYear.toString();
            }
            if (currentEl) {
                currentEl.innerText = formatCurrency(latestEquityVND);
            }

            const remaining = targetVND - latestEquityVND;
            if (remainingEl) {
                if (remaining > 0) {
                    remainingEl.innerText = formatCurrency(remaining);
                    if (remainingLabelEl) remainingLabelEl.innerText = "Còn Cần Tích Lũy";
                    if (iconContainerEl) {
                        iconContainerEl.style.background = 'rgba(59, 130, 246, 0.15)';
                        iconContainerEl.style.color = '#60a5fa';
                        iconContainerEl.innerHTML = '<i class="fa-solid fa-hourglass-half"></i>';
                    }
                } else {
                    remainingEl.innerText = "Đã đạt mục tiêu! 🎉";
                    if (remainingLabelEl) remainingLabelEl.innerText = "Trạng Thái";
                    if (iconContainerEl) {
                        iconContainerEl.style.background = 'rgba(251, 191, 36, 0.15)';
                        iconContainerEl.style.color = '#d97706';
                        iconContainerEl.innerHTML = '<i class="fa-solid fa-award"></i>';
                    }
                }
            }

            // --- Tính toán Tỷ lệ Tăng trưởng VCSH Trung bình từ các số VCSH hiển thị trên bảng (hình 2) ---
            // Lấy đúng các % tăng trưởng VCSH năm qua năm được hiển thị trực tiếp trên cột VCSH,
            // dùng cùng công thức: ((curr - prev) / |prev|) * 100 — giống hình 2
            let growthList = [];
            let growthYearDetails = [];

            if (equityData.length >= 2) {
                for (let i = 1; i < equityData.length; i++) {
                    const prevEq = equityData[i - 1];
                    const currEq = equityData[i];
                    // Chỉ tính khi năm trước != 0 (tránh chia 0)
                    if (prevEq !== 0) {
                        const calcPct = ((currEq - prevEq) / Math.abs(prevEq)) * 100;
                        growthList.push(calcPct);
                        growthYearDetails.push({ year: years[i], val: calcPct });
                    }
                }
            }

            let avgReturnPct = null;
            if (growthList.length > 0) {
                avgReturnPct = growthList.reduce((sum, v) => sum + v, 0) / growthList.length;
            } else if (equityData.length >= 2) {
                const startEq = equityData[0];
                const endEq = equityData[equityData.length - 1];
                const startY = parseInt(years[0], 10);
                const endY = parseInt(years[years.length - 1], 10);
                const nY = endY - startY;

                if (nY > 0 && startEq > 0 && endEq > 0) {
                    avgReturnPct = (Math.pow(endEq / startEq, 1 / nY) - 1) * 100;
                }
            }

            // Display Average Return Rate & Render Hover Tooltip
            if (avgReturnEl) {
                if (avgReturnPct !== null && !isNaN(avgReturnPct) && isFinite(avgReturnPct)) {
                    const sign = avgReturnPct > 0 ? "+" : "";
                    avgReturnEl.innerText = `${sign}${avgReturnPct.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}% / năm`;
                    avgReturnEl.style.color = avgReturnPct >= 0 ? '#34d399' : '#f87171';
                } else {
                    avgReturnEl.innerText = "N/A";
                    avgReturnEl.style.color = "#94a3b8";
                }
            }

            const tooltipAvgReturnEl = document.getElementById('tooltip-acc-avg-return');
            if (tooltipAvgReturnEl) {
                if (avgReturnPct !== null && !isNaN(avgReturnPct) && isFinite(avgReturnPct)) {
                    let rowsHtml = '';
                    if (growthYearDetails.length > 0) {
                        rowsHtml = growthYearDetails.map(item => `
                        <div style="display: flex; justify-content: space-between; padding: 2px 0;">
                            <span style="color: #94a3b8;">• Tăng trưởng Năm ${item.year}:</span>
                            <span style="font-weight: 700; color: ${item.val >= 0 ? '#34d399' : '#f87171'};">${item.val >= 0 ? '+' : ''}${item.val.toFixed(1)}%</span>
                        </div>
                    `).join('');
                        rowsHtml += `
                        <div style="border-top: 1px dashed rgba(255,255,255,0.15); margin-top: 6px; padding-top: 6px; display: flex; justify-content: space-between; font-weight: 800;">
                            <span style="color: #cbd5e1;">Công thức:</span>
                            <span style="color: #34d399;">Tổng Tăng Trưởng / ${growthYearDetails.length} năm</span>
                        </div>
                    `;
                    } else if (equityData.length >= 2) {
                        const startY = years[0];
                        const endY = years[years.length - 1];
                        rowsHtml = `
                        <div style="color: #cbd5e1; font-size: 0.75rem;">
                            • Tăng trưởng từ năm ${startY} đến ${endY}<br/>
                            • Công thức CAGR: <b>(VCSH_${endY} / VCSH_${startY})^(1/n) - 1</b>
                        </div>
                    `;
                    }

                    tooltipAvgReturnEl.innerHTML = `
                    <div style="font-weight: 800; font-size: 0.88rem; color: #34d399; margin-bottom: 8px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 6px;">
                        <i class="fa-solid fa-chart-line"></i> Cơ Sở Tính (Tỷ Lệ Tăng Trưởng VCSH TB)
                    </div>
                    <div style="margin-bottom: 6px; font-size: 0.75rem; color: #cbd5e1;">
                        Tỷ lệ tăng trưởng VCSH năm qua năm, lấy từ số VCSH hiển thị trên bảng BCTC:
                    </div>
                    <div style="background: rgba(255,255,255,0.05); padding: 8px 10px; border-radius: 8px; margin-bottom: 8px; font-size: 0.75rem;">
                        ${rowsHtml}
                    </div>
                    <div style="font-size: 0.72rem; color: #94a3b8; font-style: italic; line-height: 1.35;">
                        💡 Con số <b>${avgReturnPct >= 0 ? '+' : ''}${avgReturnPct.toFixed(1)}%/năm</b> đại diện cho tốc độ tăng trưởng quy mô vốn chủ sở hữu bình quân hàng năm để dự phóng mốc tích lũy ${targetShortStr}.
                    </div>
                `;
                } else {
                    tooltipAvgReturnEl.innerHTML = `
                    <div style="font-weight: 800; font-size: 0.88rem; color: #f87171; margin-bottom: 6px;">
                        <i class="fa-solid fa-circle-exclamation"></i> Chưa đủ dữ liệu
                    </div>
                    <div style="font-size: 0.75rem; color: #cbd5e1;">
                        Cần tối thiểu 2 năm dữ liệu VCSH để tính Tỷ lệ Tăng trưởng VCSH trung bình.
                    </div>
                `;
                }
            }

            // Calculate Estimated Completion Year based on Average Rate of Return & Render Hover Tooltip
            const tooltipTargetYearEl = document.getElementById('tooltip-acc-target-year');

            if (targetYearEl) {
                if (remaining <= 0) {
                    targetYearEl.innerText = "Đã Đạt! 🎉";
                    targetYearEl.style.color = "#fbbf24";
                    if (targetSubtextEl) targetSubtextEl.innerText = `Mục tiêu ${targetShortStr} đã hoàn thành`;

                    if (tooltipTargetYearEl) {
                        tooltipTargetYearEl.innerHTML = `
                        <div style="font-weight: 800; font-size: 0.88rem; color: #fbbf24; margin-bottom: 6px;">
                            🎉 ĐÃ ĐẠT MỤC TIÊU ${targetShortStr.toUpperCase()}!
                        </div>
                        <div style="font-size: 0.75rem; color: #e2e8f0;">
                            Vốn Chủ Sở Hữu hiện tại (${formatCurrency(latestEquityVND)}) đã cán đích thành công. Chúc mừng bạn!
                        </div>
                    `;
                    }
                } else if (avgReturnPct !== null && avgReturnPct > 0 && latestEquityVND > 0) {
                    const r = avgReturnPct / 100;
                    const ratio = targetVND / latestEquityVND;
                    if (ratio > 1 && r > 0) {
                        const yearsNeeded = Math.log(ratio) / Math.log(1 + r);
                        const fullYears = Math.floor(yearsNeeded);
                        const monthsNeeded = Math.round((yearsNeeded - fullYears) * 12);
                        const targetYear = latestYear + Math.ceil(yearsNeeded);

                        // Estimate target month & year
                        const today = new Date();
                        const currentMonth = today.getMonth() + 1; // 1-12
                        let totalMonthsFuture = (fullYears * 12) + monthsNeeded;
                        let targetMonth = currentMonth + (totalMonthsFuture % 12);
                        let addYearsFromMonths = Math.floor((currentMonth + totalMonthsFuture - 1) / 12);
                        let finalTargetYear = latestYear + addYearsFromMonths;

                        targetYearEl.innerText = `Năm ${targetYear}`;
                        targetYearEl.style.color = "#c084fc";

                        if (targetSubtextEl) {
                            if (fullYears > 0 && monthsNeeded > 0) {
                                targetSubtextEl.innerText = `Còn ~${fullYears} năm ${monthsNeeded} tháng`;
                            } else if (fullYears > 0) {
                                targetSubtextEl.innerText = `Còn ~${fullYears} năm tích lũy`;
                            } else {
                                targetSubtextEl.innerText = `Còn ~${monthsNeeded} tháng`;
                            }
                        }

                        if (tooltipTargetYearEl) {
                            tooltipTargetYearEl.innerHTML = `
                            <div style="font-weight: 800; font-size: 0.88rem; color: #c084fc; margin-bottom: 8px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 6px;">
                                <i class="fa-solid fa-calculator"></i> Cơ Sở Dự Kiến Đạt Target
                            </div>
                            <div style="display: flex; flex-direction: column; gap: 4px; background: rgba(255,255,255,0.05); padding: 8px 10px; border-radius: 8px; margin-bottom: 8px; font-size: 0.75rem;">
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #94a3b8;">• VCSH Hiện Tại (${latestYear}):</span>
                                    <span style="font-weight: 700; color: #ffffff;">${formatCurrency(latestEquityVND)}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #94a3b8;">• Mục Tiêu Tích Lũy:</span>
                                    <span style="font-weight: 700; color: #fbbf24;">${targetStr}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #94a3b8;">• Số Tiền Cần Tích Lũy:</span>
                                    <span style="font-weight: 700; color: #60a5fa;">${formatCurrency(remaining)}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between;">
                                    <span style="color: #94a3b8;">• Tăng Trưởng Kỳ Vọng (VCSH TB):</span>
                                    <span style="font-weight: 700; color: #34d399;">${avgReturnPct >= 0 ? '+' : ''}${avgReturnPct.toFixed(1)}%/năm</span>
                                </div>
                                <div style="border-top: 1px dashed rgba(255,255,255,0.15); margin-top: 6px; padding-top: 6px;">
                                    <div style="color: #e2e8f0; font-weight: 700; margin-bottom: 2px;">Công thức tính thời gian:</div>
                                    <div style="color: #c084fc; font-family: monospace; font-size: 0.72rem;">Năm = log(Mụctiêu / VCSH) / log(1 + TăngTrưởngVCSH)</div>
                                    <div style="color: #cbd5e1; margin-top: 4px;">= <b>${yearsNeeded.toFixed(2)} năm</b> (~${fullYears} năm ${monthsNeeded} tháng)</div>
                                </div>
                            </div>
                            <div style="font-size: 0.72rem; color: #94a3b8; font-style: italic; line-height: 1.35;">
                                🎯 Dự kiến sẽ hoàn thành mốc ${targetShortStr} vào <b>Tháng ${targetMonth}/${finalTargetYear}</b> với tốc độ tăng trưởng vốn hiện tại.
                            </div>
                        `;
                        }
                    } else {
                        targetYearEl.innerText = "Chưa xác định";
                        targetYearEl.style.color = "#94a3b8";
                        if (targetSubtextEl) targetSubtextEl.innerText = "Cần Tăng Trưởng > 0%";

                        if (tooltipTargetYearEl) {
                            tooltipTargetYearEl.innerHTML = `
                            <div style="font-weight: 800; font-size: 0.88rem; color: #f87171; margin-bottom: 6px;">
                                <i class="fa-solid fa-triangle-exclamation"></i> Tăng trưởng không khả thi
                            </div>
                            <div style="font-size: 0.75rem; color: #cbd5e1;">
                                Tỷ lệ tăng trưởng VCSH hiện tại không đủ dương để tăng trưởng quy mô vốn lên mốc ${targetShortStr}.
                            </div>
                        `;
                        }
                    }
                } else {
                    targetYearEl.innerText = "Chưa xác định";
                    targetYearEl.style.color = "#94a3b8";
                    if (targetSubtextEl) targetSubtextEl.innerText = "Cần Tăng Trưởng > 0%";

                    if (tooltipTargetYearEl) {
                        tooltipTargetYearEl.innerHTML = `
                        <div style="font-weight: 800; font-size: 0.88rem; color: #f87171; margin-bottom: 6px;">
                            <i class="fa-solid fa-triangle-exclamation"></i> Chưa đủ điều kiện
                        </div>
                        <div style="font-size: 0.75rem; color: #cbd5e1;">
                            Cần Tỷ lệ Tăng trưởng VCSH Trung Bình &gt; 0% và VCSH hiện tại &gt; 0 để tính thời gian hoàn thành mục tiêu.
                        </div>
                    `;
                    }
                }
            }

            // Attach click listener for mobile tap support
            document.querySelectorAll('.accumulation-metric-card.has-tooltip').forEach(card => {
                if (!card.dataset.tooltipBound) {
                    card.dataset.tooltipBound = "true";
                    card.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const wasActive = card.classList.contains('active-tooltip');
                        document.querySelectorAll('.accumulation-metric-card.has-tooltip').forEach(c => c.classList.remove('active-tooltip'));
                        if (!wasActive) card.classList.add('active-tooltip');
                    });
                }
            });

            if (!window.accTooltipDocBound) {
                window.accTooltipDocBound = true;
                document.addEventListener('click', () => {
                    document.querySelectorAll('.accumulation-metric-card.has-tooltip').forEach(c => c.classList.remove('active-tooltip'));
                });
            }
        } catch (err) {
            console.error("Accumulation Journey Error:", err);
        }
    }

    // --- ACCUMULATION TARGET EDITING HANDLERS ---
    window.openEditTargetModal = function () {
        const modal = document.getElementById('modal-edit-accumulation-target');
        const input = document.getElementById('input-acc-target-amount');
        if (!modal || !input) return;

        const savedTarget = localStorage.getItem('accumulation_target_vnd') || "10000000000";
        input.value = savedTarget;
        window.onAccTargetInput(savedTarget);

        modal.style.display = 'flex';
        setTimeout(() => input.focus(), 100);
    };

    window.closeEditTargetModal = function () {
        const modal = document.getElementById('modal-edit-accumulation-target');
        if (modal) modal.style.display = 'none';
    };

    window.onAccTargetInput = function (val) {
        const preview = document.getElementById('acc-target-preview');
        if (!preview) return;

        const cleanNumStr = String(val || "").replace(/[^0-9]/g, '');
        if (!cleanNumStr) {
            preview.innerText = "0 ₫";
            preview.style.color = "#f87171";
            return;
        }

        const num = Number(cleanNumStr);
        preview.style.color = "#34d399";

        let helperText = "";
        if (num >= 1000000000) {
            const ty = num / 1000000000;
            helperText = ` (${ty.toLocaleString('vi-VN', { maximumFractionDigits: 2 })} Tỷ)`;
        } else if (num >= 1000000) {
            const trieu = num / 1000000;
            helperText = ` (${trieu.toLocaleString('vi-VN', { maximumFractionDigits: 0 })} Triệu)`;
        }

        preview.innerText = `${formatCurrency(num)}${helperText}`;
    };

    window.setAccTargetPreset = function (presetVal) {
        const input = document.getElementById('input-acc-target-amount');
        if (input) {
            input.value = presetVal;
            window.onAccTargetInput(presetVal);
        }
    };

    window.saveAccumulationTarget = function (e) {
        if (e) e.preventDefault();
        const input = document.getElementById('input-acc-target-amount');
        if (!input) return;

        const cleanNumStr = String(input.value || "").replace(/[^0-9]/g, '');
        const num = Number(cleanNumStr);

        if (isNaN(num) || num <= 0) {
            if (window.showToast) window.showToast("Vui lòng nhập số tiền mục tiêu hợp lệ (> 0)", "error");
            else alert("Vui lòng nhập số tiền mục tiêu hợp lệ (> 0)");
            return;
        }

        localStorage.setItem('accumulation_target_vnd', num.toString());
        window.closeEditTargetModal();

        if (window.showToast) window.showToast(`Đã cập nhật mục tiêu mới: ${formatCurrency(num)}`, "success");

        if (window.lastAccumulationArgs && typeof updateAccumulationJourney === 'function') {
            updateAccumulationJourney(
                window.lastAccumulationArgs.years,
                window.lastAccumulationArgs.equityRow,
                window.lastAccumulationArgs.values
            );
        }
    };

    // Attach sync button listener
    const syncFinancialBtn = document.getElementById('sync-financial-btn');
    if (syncFinancialBtn) {
        syncFinancialBtn.addEventListener('click', () => fetchFinancialReport(true));
    }

    function renderExpenseDistributionChart(statement) {
        const ctx = document.getElementById('expenseDistributionChart');
        if (!ctx) return;

        // --- Hierarchical structure mirroring the cashflow report ---
        // Standalone: Expensed
        // Group: Chi Phí Vựa → Vật Tư KD + Mua Bông
        // Group: Chi Phí Vận Hành → Phân Bón, Thuốc BVTV, Nhân Công, Trả Lãi, Vận Chuyển

        // Expensed standalone = only items with loaiCP === "Expensed" exactly
        const expensedItem = { label: 'Expensed', val: statement.expensed, color: '#ec4899', type: 'Chi phí khác' };

        const vuaItems = [
            { label: 'Vật Tư KD', val: statement.vatTu, color: '#3b82f6', type: 'Vật Tư' },
            { label: 'Mua Bông', val: statement.muaBong, color: '#f43f5e', type: 'Mua Bông' },
        ];

        const opItems = [
            { label: 'Phân Bón', val: statement.phanBon, color: '#f59e0b', type: 'Phân bón' },
            { label: 'Thuốc BVTV', val: statement.thuoc, color: '#8b5cf6', type: 'Thuốc' },
            { label: 'Nhân Công', val: statement.luong, color: '#10b981', type: 'Lương' },
            { label: 'Trả Lãi', val: statement.lai, color: '#64748b', type: 'Lãi' },
            { label: 'Vận Chuyển', val: statement.vanChuyen, color: '#0ea5e9', type: 'Vận Chuyển' },
            { label: 'Chi phí khác', val: statement.chiPhiKhac, color: '#a855f7', type: 'Chi phí khác' },
        ];

        // Flat list for donut chart (all items including expensed)
        const allLeafItems = [expensedItem, ...vuaItems, ...opItems];
        const activeCategories = allLeafItems.filter(c => c.val > 0);

        // Calculate grand total
        const sumExpenses = allLeafItems.reduce((sum, c) => sum + c.val, 0);

        // Group totals
        const vuaTotal = vuaItems.reduce((s, c) => s + c.val, 0);
        const opTotal = opItems.reduce((s, c) => s + c.val, 0);

        // Populate legend — hierarchical structure mirroring cashflow report
        const legendEl = document.getElementById('expense-distribution-legend');
        if (legendEl) {
            if (sumExpenses > 0 || vuaTotal > 0 || opTotal > 0 || expensedItem.val > 0) {

                // Helper: render a standalone clickable row (for Expensed)
                function standaloneItemHtml(c) {
                    const pct = sumExpenses > 0 ? ((c.val / sumExpenses) * 100).toFixed(1) : '0.0';
                    return `
                        <div class="legend-standalone legend-item-clickable"
                             onclick="window.showDrawerForExpenseCategory('${c.label}')"
                             title="Nhấp để xem chi tiết ${c.label}">
                            <span class="legend-label" style="font-weight: 700; color: #475569;">
                                <span class="legend-dot" style="background: ${c.color}; width: 9px; height: 9px;"></span>
                                ${c.label}
                            </span>
                            <div class="legend-values">
                                <span class="legend-amount">${formatCurrency(c.val)}</span>
                                <span class="legend-pct">${pct}%</span>
                            </div>
                        </div>`;
                }

                // Helper: render a sub-item row (clickable leaf, indented)
                function subItemHtml(c) {
                    const pct = sumExpenses > 0 ? ((c.val / sumExpenses) * 100).toFixed(1) : '0.0';
                    const clickable = c.val > 0 ? `onclick="window.showDrawerForExpenseCategory('${c.label}')" title="Nhấp để xem chi tiết ${c.label}"` : '';
                    const clickClass = c.val > 0 ? 'legend-item-clickable' : '';
                    const amountStyle = c.val === 0 ? 'color: #94a3b8;' : '';
                    return `
                        <div class="legend-sub-item ${clickClass}" ${clickable}>
                            <span class="legend-label" style="padding-left: 18px; ${c.val === 0 ? 'color: #94a3b8;' : ''}">
                                <span class="legend-branch">└</span>
                                <span class="legend-dot" style="background: ${c.color}; width: 8px; height: 8px; ${c.val === 0 ? 'opacity:0.4;' : ''}"></span>
                                ${c.label}
                            </span>
                            <div class="legend-values">
                                <span class="legend-amount" style="${amountStyle}">${formatCurrency(c.val)}</span>
                                <span class="legend-pct" style="${c.val === 0 ? 'color:#94a3b8; background:#f8fafc;' : ''}">${pct}%</span>
                            </div>
                        </div>`;
                }

                // Helper: group header (not clickable, shows subtotal)
                function groupHeaderHtml(label, groupTotal) {
                    const pct = sumExpenses > 0 ? ((groupTotal / sumExpenses) * 100).toFixed(1) : '0.0';
                    return `
                        <div class="legend-group-header" style="margin-top: 8px;">
                            <span class="legend-label" style="font-weight: 800; color: #1e293b;">
                                <span style="color: #64748b; margin-right: 5px; font-size: 0.75rem;">－</span>
                                ${label}
                            </span>
                            <div class="legend-values">
                                <span class="legend-amount" style="font-weight: 800;">${formatCurrency(groupTotal)}</span>
                                <span class="legend-pct">${pct}%</span>
                            </div>
                        </div>`;
                }

                // Build hierarchical HTML
                let html = '';

                // 1. Expensed (standalone, always show)
                html += standaloneItemHtml(expensedItem);

                // 2. Group: Chi Phí Vựa (always render the group, show 0đ items too)
                html += groupHeaderHtml('Chi Phí Vựa', vuaTotal);
                html += vuaItems.map(subItemHtml).join('');

                // 3. Group: Chi Phí Vận Hành (always render if any op item exists)
                html += groupHeaderHtml('Chi Phí Vận Hành', opTotal);
                html += opItems.map(subItemHtml).join('');

                // 4. Total row
                html += `
                    <div class="legend-item legend-item-total" style="margin-top: 10px;">
                        <span class="legend-label" style="font-weight: 900; color: #1e293b;">
                            <span class="legend-dot" style="background: linear-gradient(135deg, #f43f5e, #ec4899); box-shadow: 0 0 6px rgba(244,63,94,0.4);"></span>
                            Tổng Chi Phí
                        </span>
                        <div class="legend-values">
                            <span class="legend-amount" style="color: #ef4444; font-size: 1rem;">${formatCurrency(sumExpenses)}</span>
                            <span class="legend-pct" style="background: #fee2e2; color: #dc2626; font-weight: 900;">100%</span>
                        </div>
                    </div>`;

                legendEl.innerHTML = html;
            } else {
                legendEl.innerHTML = '<div style="text-align: center; color: #64748b; font-weight: 500; padding: 2rem 0;">Không phát sinh chi phí</div>';
            }
        }


        if (expenseDistributionChartInstance) {
            expenseDistributionChartInstance.destroy();
            expenseDistributionChartInstance = null;
        }

        if (activeCategories.length === 0) {
            // Draw empty placeholder or clear canvas
            const context = ctx.getContext('2d');
            context.clearRect(0, 0, ctx.width, ctx.height);
            return;
        }

        expenseDistributionChartInstance = new Chart(ctx.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: activeCategories.map(c => c.label),
                datasets: [{
                    data: activeCategories.map(c => c.val),
                    backgroundColor: activeCategories.map(c => c.color),
                    borderWidth: 2,
                    borderColor: '#ffffff',
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                onClick: (event, activeElements) => {
                    if (activeElements && activeElements.length > 0) {
                        const activeEl = activeElements[0];
                        const idx = activeEl.index;
                        const categoryLabel = activeCategories[idx].label;
                        if (typeof window.showDrawerForExpenseCategory === 'function') {
                            window.showDrawerForExpenseCategory(categoryLabel);
                        }
                    }
                },
                onHover: (event, chartElement) => {
                    event.native.target.style.cursor = chartElement[0] ? 'pointer' : 'default';
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const val = context.raw;
                                const pct = sumExpenses > 0 ? ((val / sumExpenses) * 100).toFixed(1) : '0.0';
                                return ` ${context.label}: ${formatCurrency(val)} (${pct}%)`;
                            }
                        }
                    },
                    datalabels: {
                        display: function (context) {
                            const val = context.dataset.data[context.dataIndex];
                            const pct = sumExpenses > 0 ? (val / sumExpenses) * 100 : 0;
                            return pct >= 5; // only show label on slices ≥ 5%
                        },
                        formatter: function (value, context) {
                            const label = context.chart.data.labels[context.dataIndex];
                            const pct = sumExpenses > 0 ? ((value / sumExpenses) * 100).toFixed(1) : '0.0';
                            // Shorten label if too long
                            const shortLabel = label.length > 10 ? label.substring(0, 9) + '…' : label;
                            return `${shortLabel}\n${pct}%`;
                        },
                        color: '#ffffff',
                        font: {
                            weight: '700',
                            size: 11,
                            family: "'Inter', 'Outfit', sans-serif"
                        },
                        textShadowColor: 'rgba(0,0,0,0.35)',
                        textShadowBlur: 4,
                        textAlign: 'center',
                        anchor: 'center',
                        align: 'center',
                        padding: 2,
                        borderRadius: 4,
                    }
                },
                cutout: '55%'
            }
        });
    }

    function formatShortCompactQty(val) {
        if (!val || isNaN(val)) return '0';
        const absVal = Math.abs(val);
        if (absVal >= 1000000) return (val / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'M';
        if (absVal >= 1000) return (val / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + 'k';
        return formatNumber(val);
    }

    function formatShortCompactMoney(val) {
        if (val === null || val === undefined || isNaN(val)) return '0 ₫';
        const sign = val < 0 ? '-' : '';
        const absVal = Math.abs(val);
        if (absVal >= 1000000000) {
            return sign + (absVal / 1000000000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' Tỷ';
        }
        if (absVal >= 1000000) {
            return sign + (absVal / 1000000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' Tr';
        }
        if (absVal >= 1000) {
            return sign + (absVal / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 0 }) + ' K';
        }
        return sign + formatNumber(absVal) + ' ₫';
    }

    function setSegmentedButtonActive(activeBtn, otherBtns) {
        if (activeBtn) {
            activeBtn.style.background = 'white';
            activeBtn.style.color = '#0f172a';
            activeBtn.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
        }
        (otherBtns || []).forEach(b => {
            if (b) {
                b.style.background = 'transparent';
                b.style.color = '#64748b';
                b.style.boxShadow = 'none';
            }
        });
    }

    function initYearlyChartsModeButtons() {
        // 1. Qty buttons
        const btnQtyBar = document.getElementById('btn-annual-qty-bar');
        const btnQtyLine = document.getElementById('btn-annual-qty-line');
        if (btnQtyBar && !btnQtyBar._hasListener) {
            btnQtyBar._hasListener = true;
            btnQtyBar.addEventListener('click', () => {
                setSegmentedButtonActive(btnQtyBar, [btnQtyLine]);
                currentAnnualQtyChartMode = 'bar';
                renderYearlyQtyChart();
            });
        }
        if (btnQtyLine && !btnQtyLine._hasListener) {
            btnQtyLine._hasListener = true;
            btnQtyLine.addEventListener('click', () => {
                setSegmentedButtonActive(btnQtyLine, [btnQtyBar]);
                currentAnnualQtyChartMode = 'line';
                renderYearlyQtyChart();
            });
        }

        // 2. Revenue & Profit buttons
        const btnRpBar = document.getElementById('btn-annual-rp-bar');
        const btnRpCombo = document.getElementById('btn-annual-rp-combo');
        const btnRpLine = document.getElementById('btn-annual-rp-line');
        if (btnRpBar && !btnRpBar._hasListener) {
            btnRpBar._hasListener = true;
            btnRpBar.addEventListener('click', () => {
                setSegmentedButtonActive(btnRpBar, [btnRpCombo, btnRpLine]);
                currentAnnualRevProfitChartMode = 'bar';
                renderYearlyRevProfitChart();
            });
        }
        if (btnRpCombo && !btnRpCombo._hasListener) {
            btnRpCombo._hasListener = true;
            btnRpCombo.addEventListener('click', () => {
                setSegmentedButtonActive(btnRpCombo, [btnRpBar, btnRpLine]);
                currentAnnualRevProfitChartMode = 'combo';
                renderYearlyRevProfitChart();
            });
        }
        if (btnRpLine && !btnRpLine._hasListener) {
            btnRpLine._hasListener = true;
            btnRpLine.addEventListener('click', () => {
                setSegmentedButtonActive(btnRpLine, [btnRpBar, btnRpCombo]);
                currentAnnualRevProfitChartMode = 'line';
                renderYearlyRevProfitChart();
            });
        }

        // 3. Expense buttons
        const btnExpBar = document.getElementById('btn-annual-exp-bar');
        const btnExpLine = document.getElementById('btn-annual-exp-line');
        if (btnExpBar && !btnExpBar._hasListener) {
            btnExpBar._hasListener = true;
            btnExpBar.addEventListener('click', () => {
                setSegmentedButtonActive(btnExpBar, [btnExpLine]);
                currentAnnualExpenseChartMode = 'bar';
                renderYearlyExpenseChart();
            });
        }
        if (btnExpLine && !btnExpLine._hasListener) {
            btnExpLine._hasListener = true;
            btnExpLine.addEventListener('click', () => {
                setSegmentedButtonActive(btnExpLine, [btnExpBar]);
                currentAnnualExpenseChartMode = 'line';
                renderYearlyExpenseChart();
            });
        }
    }

    function syncYearlyButtonsUI() {
        const btnQtyBar = document.getElementById('btn-annual-qty-bar');
        const btnQtyLine = document.getElementById('btn-annual-qty-line');
        if (currentAnnualQtyChartMode === 'bar') {
            setSegmentedButtonActive(btnQtyBar, [btnQtyLine]);
        } else {
            setSegmentedButtonActive(btnQtyLine, [btnQtyBar]);
        }

        const btnRpBar = document.getElementById('btn-annual-rp-bar');
        const btnRpCombo = document.getElementById('btn-annual-rp-combo');
        const btnRpLine = document.getElementById('btn-annual-rp-line');
        if (currentAnnualRevProfitChartMode === 'combo') {
            setSegmentedButtonActive(btnRpCombo, [btnRpBar, btnRpLine]);
        } else if (currentAnnualRevProfitChartMode === 'line') {
            setSegmentedButtonActive(btnRpLine, [btnRpBar, btnRpCombo]);
        } else {
            setSegmentedButtonActive(btnRpBar, [btnRpCombo, btnRpLine]);
        }

        const btnExpBar = document.getElementById('btn-annual-exp-bar');
        const btnExpLine = document.getElementById('btn-annual-exp-line');
        if (currentAnnualExpenseChartMode === 'bar') {
            setSegmentedButtonActive(btnExpBar, [btnExpLine]);
        } else {
            setSegmentedButtonActive(btnExpLine, [btnExpBar]);
        }
    }

    function renderYearlyQtyChart() {
        const { labels, data, year } = yearlyChartsCache;
        if (!labels || !data || labels.length === 0) return;

        const qtyData = data.map(m => m.qty || 0);
        const totalQty = qtyData.reduce((a, b) => a + b, 0);
        const activeMonths = qtyData.filter(q => q > 0).length || 1;
        const avgQty = Math.round(totalQty / activeMonths);
        const maxQty = Math.max(...qtyData);
        const maxIdx = qtyData.indexOf(maxQty);
        const maxMonth = maxIdx >= 0 && maxQty > 0 ? labels[maxIdx] : '';

        const badgesEl = document.getElementById('annual-qty-summary-badges');
        if (badgesEl) {
            badgesEl.innerHTML = `
                <span style="font-size: 0.78rem; font-weight: 700; color: #b45309; background: rgba(245, 158, 11, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(245, 158, 11, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-boxes-stacked"></i> Tổng năm: <strong>${formatNumber(totalQty)} bông</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: #0284c7; background: rgba(14, 165, 233, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(14, 165, 233, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-chart-simple"></i> TB tháng: <strong>${formatShortCompactQty(avgQty)} bông/th</strong>
                </span>
                ${maxMonth ? `
                <span style="font-size: 0.78rem; font-weight: 700; color: #059669; background: rgba(16, 185, 129, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(16, 185, 129, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-arrow-trend-up"></i> Đỉnh: <strong>${maxMonth} (${formatShortCompactQty(maxQty)})</strong>
                </span>` : ''}
            `;
        }

        const canvasQty = document.getElementById('annualQtyChart');
        if (!canvasQty) return;
        const ctxQty = canvasQty.getContext('2d');
        if (annualQtyChartInstance) annualQtyChartInstance.destroy();

        const isLine = currentAnnualQtyChartMode === 'line';
        const qtyDataset = isLine ? {
            type: 'line',
            label: `Sản Lượng (${year})`,
            data: qtyData,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            borderWidth: 3,
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#f59e0b',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            datalabels: {
                anchor: 'end',
                align: 'top',
                offset: 4,
                font: { weight: '800', size: 10 },
                color: '#b45309',
                formatter: (val) => val > 0 ? formatShortCompactQty(val) : ''
            }
        } : {
            type: 'bar',
            label: `Sản Lượng (${year})`,
            data: qtyData,
            backgroundColor: 'rgba(245, 158, 11, 0.78)',
            borderColor: '#d97706',
            borderWidth: 1.5,
            borderRadius: 6,
            datalabels: {
                anchor: 'end',
                align: 'top',
                offset: 2,
                font: { weight: '800', size: 10 },
                color: '#b45309',
                formatter: (val) => val > 0 ? formatShortCompactQty(val) : ''
            }
        };

        annualQtyChartInstance = new Chart(ctxQty, {
            data: {
                labels: labels,
                datasets: [qtyDataset]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { top: 25, bottom: 8 } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.05)' },
                        ticks: {
                            callback: (v) => formatShortCompactQty(v)
                        }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 14,
                            usePointStyle: true,
                            font: { weight: '700', size: 12 },
                            color: '#334155'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.92)',
                        titleFont: { size: 13, weight: '800' },
                        bodyFont: { size: 12, weight: '600' },
                        padding: 12,
                        cornerRadius: 10,
                        callbacks: {
                            label: (context) => ` ${context.dataset.label}: ${formatNumber(context.raw || 0)} bông`,
                            afterBody: (items) => {
                                if (items && items.length > 0 && typeof getRichTooltipData === 'function') {
                                    return getRichTooltipData(items[0].label, items);
                                }
                                return [];
                            }
                        }
                    },
                    ChartDataLabels: {
                        display: true
                    }
                }
            },
            plugins: [ChartDataLabels]
        });
    }

    function renderYearlyRevProfitChart() {
        const { labels, data, year } = yearlyChartsCache;
        if (!labels || !data || labels.length === 0) return;

        const revData = data.map(m => m.revenue || 0);
        const profitData = data.map(m => (m.revenue || 0) - (m.expense || 0));
        const totalRev = revData.reduce((a, b) => a + b, 0);
        const totalProfit = profitData.reduce((a, b) => a + b, 0);
        const profitMargin = totalRev > 0 ? ((totalProfit / totalRev) * 100).toFixed(1) : '0';

        const badgesEl = document.getElementById('annual-rp-summary-badges');
        if (badgesEl) {
            badgesEl.innerHTML = `
                <span style="font-size: 0.78rem; font-weight: 700; color: #0284c7; background: rgba(14, 165, 233, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(14, 165, 233, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-coins"></i> Doanh thu: <strong>${formatShortCompactMoney(totalRev)}</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: ${totalProfit >= 0 ? '#059669' : '#dc2626'}; background: ${totalProfit >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; padding: 4px 10px; border-radius: 20px; border: 1px solid ${totalProfit >= 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}; display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-hand-holding-dollar"></i> Lợi nhuận: <strong>${formatShortCompactMoney(totalProfit)}</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: #7c3aed; background: rgba(124, 58, 237, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(124, 58, 237, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-percent"></i> Biên LN: <strong>${profitMargin}%</strong>
                </span>
            `;
        }

        const canvasRP = document.getElementById('annualRevProfitChart');
        if (!canvasRP) return;
        const ctxRP = canvasRP.getContext('2d');
        if (annualRevProfitChartInstance) annualRevProfitChartInstance.destroy();

        let datasets = [];
        if (currentAnnualRevProfitChartMode === 'combo') {
            datasets = [
                {
                    type: 'bar',
                    label: 'Doanh Thu',
                    data: revData,
                    backgroundColor: 'rgba(14, 165, 233, 0.75)',
                    borderColor: '#0284c7',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    order: 2,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 2,
                        font: { weight: '800', size: 10 },
                        color: '#0284c7',
                        formatter: (val) => val > 0 ? formatShortCompactMoney(val) : ''
                    }
                },
                {
                    type: 'line',
                    label: 'Lợi Nhuận',
                    data: profitData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.18)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.35,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    order: 1,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 4,
                        font: { weight: '800', size: 10 },
                        color: '#059669',
                        formatter: (val) => val !== 0 ? formatShortCompactMoney(val) : ''
                    }
                }
            ];
        } else if (currentAnnualRevProfitChartMode === 'line') {
            datasets = [
                {
                    type: 'line',
                    label: 'Doanh Thu',
                    data: revData,
                    borderColor: '#0ea5e9',
                    backgroundColor: 'rgba(14, 165, 233, 0.1)',
                    borderWidth: 3,
                    fill: false,
                    tension: 0.35,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#0ea5e9',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 4,
                        font: { weight: '800', size: 10 },
                        color: '#0284c7',
                        formatter: (val) => val > 0 ? formatShortCompactMoney(val) : ''
                    }
                },
                {
                    type: 'line',
                    label: 'Lợi Nhuận',
                    data: profitData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.35,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 4,
                        font: { weight: '800', size: 10 },
                        color: '#059669',
                        formatter: (val) => val !== 0 ? formatShortCompactMoney(val) : ''
                    }
                }
            ];
        } else {
            // 'bar' mode (default 2 bars side-by-side)
            datasets = [
                {
                    type: 'bar',
                    label: 'Doanh Thu',
                    data: revData,
                    backgroundColor: 'rgba(14, 165, 233, 0.75)',
                    borderColor: '#0284c7',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 2,
                        font: { weight: '800', size: 10 },
                        color: '#0284c7',
                        formatter: (val) => val > 0 ? formatShortCompactMoney(val) : ''
                    }
                },
                {
                    type: 'bar',
                    label: 'Lợi Nhuận',
                    data: profitData,
                    backgroundColor: 'rgba(16, 185, 129, 0.75)',
                    borderColor: '#059669',
                    borderWidth: 1.5,
                    borderRadius: 6,
                    datalabels: {
                        anchor: 'end',
                        align: 'top',
                        offset: 2,
                        font: { weight: '800', size: 10 },
                        color: '#059669',
                        formatter: (val) => val !== 0 ? formatShortCompactMoney(val) : ''
                    }
                }
            ];
        }

        annualRevProfitChartInstance = new Chart(ctxRP, {
            data: {
                labels: labels,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { top: 25, bottom: 8 } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.05)' },
                        ticks: {
                            callback: (v) => formatShortCompactMoney(v)
                        }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 14,
                            usePointStyle: true,
                            font: { weight: '700', size: 12 },
                            color: '#334155'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.92)',
                        titleFont: { size: 13, weight: '800' },
                        bodyFont: { size: 12, weight: '600' },
                        padding: 12,
                        cornerRadius: 10,
                        callbacks: {
                            label: (context) => ` ${context.dataset.label}: ${formatCurrency(context.raw || 0)}`,
                            afterBody: (items) => {
                                let lines = [];
                                if (items && items.length >= 2) {
                                    const rVal = items.find(it => it.dataset.label && it.dataset.label.includes('Doanh Thu'))?.raw || 0;
                                    const pVal = items.find(it => it.dataset.label && it.dataset.label.includes('Lợi Nhuận'))?.raw || 0;
                                    if (rVal > 0) {
                                        lines.push(`──────────────────`);
                                        lines.push(`📊 Tỷ suất LN tháng: ${((pVal / rVal) * 100).toFixed(1)}%`);
                                    }
                                }
                                if (items && items.length > 0 && typeof getRichTooltipData === 'function') {
                                    const extra = getRichTooltipData(items[0].label, items);
                                    if (extra && extra.length > 0) lines.push(...extra);
                                }
                                return lines;
                            }
                        }
                    },
                    ChartDataLabels: {
                        display: true
                    }
                }
            },
            plugins: [ChartDataLabels]
        });
    }

    function renderYearlyExpenseChart() {
        const { labels, data, year } = yearlyChartsCache;
        if (!labels || !data || labels.length === 0) return;

        const expData = data.map(m => m.expense || 0);
        const totalExp = expData.reduce((a, b) => a + b, 0);
        const activeMonths = expData.filter(e => e > 0).length || 1;
        const avgExp = Math.round(totalExp / activeMonths);
        const maxExp = Math.max(...expData);
        const maxIdx = expData.indexOf(maxExp);
        const maxMonth = maxIdx >= 0 && maxExp > 0 ? labels[maxIdx] : '';

        const badgesEl = document.getElementById('annual-exp-summary-badges');
        if (badgesEl) {
            badgesEl.innerHTML = `
                <span style="font-size: 0.78rem; font-weight: 700; color: #dc2626; background: rgba(239, 68, 68, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(239, 68, 68, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-receipt"></i> Tổng chi: <strong>${formatShortCompactMoney(totalExp)}</strong>
                </span>
                <span style="font-size: 0.78rem; font-weight: 700; color: #d97706; background: rgba(245, 158, 11, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(245, 158, 11, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-chart-simple"></i> TB tháng: <strong>${formatShortCompactMoney(avgExp)}/th</strong>
                </span>
                ${maxMonth ? `
                <span style="font-size: 0.78rem; font-weight: 700; color: #9333ea; background: rgba(147, 51, 234, 0.1); padding: 4px 10px; border-radius: 20px; border: 1px solid rgba(147, 51, 234, 0.2); display: inline-flex; align-items: center; gap: 4px;">
                    <i class="fa-solid fa-arrow-up-right-dots"></i> Chi nhiều nhất: <strong>${maxMonth} (${formatShortCompactMoney(maxExp)})</strong>
                </span>` : ''}
            `;
        }

        const canvasExp = document.getElementById('annualExpenseChart');
        if (!canvasExp) return;
        const ctxExp = canvasExp.getContext('2d');
        if (annualExpenseChartInstance) annualExpenseChartInstance.destroy();

        const isLine = currentAnnualExpenseChartMode === 'line';
        const expDataset = isLine ? {
            type: 'line',
            label: `Chi Phí (${year})`,
            data: expData,
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            borderWidth: 3,
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#ef4444',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            datalabels: {
                anchor: 'end',
                align: 'top',
                offset: 4,
                font: { weight: '800', size: 10 },
                color: '#dc2626',
                formatter: (val) => val > 0 ? formatShortCompactMoney(val) : ''
            }
        } : {
            type: 'bar',
            label: `Chi Phí (${year})`,
            data: expData,
            backgroundColor: 'rgba(239, 68, 68, 0.78)',
            borderColor: '#dc2626',
            borderWidth: 1.5,
            borderRadius: 6,
            datalabels: {
                anchor: 'end',
                align: 'top',
                offset: 2,
                font: { weight: '800', size: 10 },
                color: '#dc2626',
                formatter: (val) => val > 0 ? formatShortCompactMoney(val) : ''
            }
        };

        annualExpenseChartInstance = new Chart(ctxExp, {
            data: {
                labels: labels,
                datasets: [expDataset]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { top: 25, bottom: 8 } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(0,0,0,0.05)' },
                        ticks: {
                            callback: (v) => formatShortCompactMoney(v)
                        }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            boxWidth: 14,
                            usePointStyle: true,
                            font: { weight: '700', size: 12 },
                            color: '#334155'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.92)',
                        titleFont: { size: 13, weight: '800' },
                        bodyFont: { size: 12, weight: '600' },
                        padding: 12,
                        cornerRadius: 10,
                        callbacks: {
                            label: (context) => ` ${context.dataset.label}: ${formatCurrency(context.raw || 0)}`,
                            afterBody: (items) => {
                                if (items && items.length > 0 && typeof getRichTooltipData === 'function') {
                                    return getRichTooltipData(items[0].label, items);
                                }
                                return [];
                            }
                        }
                    },
                    ChartDataLabels: {
                        display: true
                    }
                }
            },
            plugins: [ChartDataLabels]
        });
    }

    function renderYearlyCharts(labels, data, year) {
        yearlyChartsCache = { labels, data, year };
        initYearlyChartsModeButtons();
        syncYearlyButtonsUI();
        renderYearlyQtyChart();
        renderYearlyRevProfitChart();
        renderYearlyExpenseChart();
    }

    function renderMonthlyCombinedChart(labels, data, month, year) {
        const currentFilter = (document.getElementById('report-filter') || {}).value || 'Chung';
        const revFarmData = data.map(d => d.revFarm || 0);
        const revVuaData = data.map(d => d.revVua || 0);
        const revCompanyData = data.map(d => d.revCompany || 0);
        const expData = data.map(d => d.expense || 0);
        const qtyData = data.map(d => d.qty || 0);
        const avgPriceData = data.map(d => d.qty > 0 ? Math.round((d.revFarm || 0) / d.qty) : null);
        const hasPriceData = (currentFilter === 'Chung' || currentFilter === 'Farm') && avgPriceData.some(v => v !== null && v > 0);
        const showQtyAxis = (currentFilter === 'Chung' || currentFilter === 'Farm');
        const hasCompanyData = currentFilter === 'Company' || revCompanyData.some(v => v > 0);

        const canvas = document.getElementById('monthlyCombinedChart');
        const container = document.getElementById('MONTHLY_CHART_FIX_CONTAINER');
        const ctx = canvas.getContext('2d');

        const isMobile = window.innerWidth <= 768;
        const targetH = isMobile ? (window.innerHeight * 0.85) : 785;

        if (container) {
            container.style.height = isMobile ? '90vh' : '825px';
        }
        canvas.style.height = targetH + 'px';
        canvas.height = targetH;

        if (monthlyCombinedChartInstance) monthlyCombinedChartInstance.destroy();

        const datasets = [];
        if (currentFilter === 'Company') {
            datasets.push({
                type: 'bar', label: 'Doanh Thu Company', data: revCompanyData,
                backgroundColor: '#8b5cf6', yAxisID: 'y',
                stack: 'revenue', barPercentage: 0.9, categoryPercentage: 0.8
            });
            datasets.push({
                type: 'bar', label: 'Chi Phí (Expensed)', data: expData,
                backgroundColor: '#ef4444', yAxisID: 'y',
                stack: 'expense', barPercentage: 0.9, categoryPercentage: 0.8
            });
        } else if (currentFilter === 'Vựa') {
            datasets.push({
                type: 'bar', label: 'Doanh Thu Vựa', data: revVuaData,
                backgroundColor: '#3b82f6', yAxisID: 'y',
                stack: 'revenue', barPercentage: 0.9, categoryPercentage: 0.8
            });
            datasets.push({
                type: 'bar', label: 'Chi Phí Vựa', data: expData,
                backgroundColor: '#ef4444', yAxisID: 'y',
                stack: 'expense', barPercentage: 0.9, categoryPercentage: 0.8
            });
        } else if (currentFilter === 'Farm') {
            datasets.push({
                type: 'bar', label: 'Doanh Thu Farm', data: revFarmData,
                backgroundColor: '#38bdf8', yAxisID: 'y',
                stack: 'revenue', barPercentage: 0.9, categoryPercentage: 0.8
            });
            datasets.push({
                type: 'bar', label: 'Chi Phí Farm', data: expData,
                backgroundColor: '#ef4444', yAxisID: 'y',
                stack: 'expense', barPercentage: 0.9, categoryPercentage: 0.8
            });
        } else {
            datasets.push({
                type: 'bar', label: 'Doanh Thu Farm', data: revFarmData,
                backgroundColor: '#38bdf8', yAxisID: 'y',
                stack: 'revenue', barPercentage: 0.9, categoryPercentage: 0.8
            });
            datasets.push({
                type: 'bar', label: 'Doanh Thu Vựa', data: revVuaData,
                backgroundColor: '#3b82f6', yAxisID: 'y',
                stack: 'revenue', barPercentage: 0.9, categoryPercentage: 0.8
            });
            if (hasCompanyData) {
                datasets.push({
                    type: 'bar', label: 'Doanh Thu Company', data: revCompanyData,
                    backgroundColor: '#8b5cf6', yAxisID: 'y',
                    stack: 'revenue', barPercentage: 0.9, categoryPercentage: 0.8
                });
            }
            datasets.push({
                type: 'bar', label: 'Chi Phí', data: expData,
                backgroundColor: '#ef4444', yAxisID: 'y',
                stack: 'expense', barPercentage: 0.9, categoryPercentage: 0.8
            });
        }

        if (showQtyAxis) {
            datasets.push({
                type: 'line', label: 'Sản Lượng (Bông)', data: qtyData,
                borderColor: 'rgb(249, 115, 22)', backgroundColor: 'rgba(249, 115, 22, 0.1)',
                borderWidth: 5, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#fff',
                pointBorderColor: 'rgb(249, 115, 22)', yAxisID: 'y1'
            });
        }

        if (hasPriceData) {
            datasets.push({
                type: 'line', label: 'Giá TB (Bông)', data: avgPriceData,
                borderColor: 'rgb(16, 185, 129)', backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 4, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#fff',
                pointBorderColor: 'rgb(16, 185, 129)', yAxisID: 'y2',
                spanGaps: true,
                hidden: true
            });
        }

        const filterTitleSuffix = currentFilter === 'Company'
            ? ' (CÔNG TY)'
            : (currentFilter === 'Vựa' ? ' (VỰA)' : (currentFilter === 'Farm' ? ' (FARM)' : ''));
        const periodTitleText = month
            ? `BIỂU ĐỒ DOANH THU${showQtyAxis ? ' & SẢN LƯỢNG' : ' & CHI PHÍ'}${filterTitleSuffix} - THÁNG ${month}/${year}`
            : `BIỂU ĐỒ DOANH THU${showQtyAxis ? ' & SẢN LƯỢNG' : ' & CHI PHÍ'}${filterTitleSuffix} - NĂM ${year}`;

        monthlyCombinedChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: datasets
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                layout: { padding: { top: 5, bottom: 20, left: 20, right: 20 } },
                interaction: {
                    mode: 'index',
                    intersect: false,
                    axis: 'x'
                },
                scales: {
                    x: {
                        stacked: true,
                        grid: { display: false },
                        ticks: {
                            font: { weight: 'bold', size: 14 },
                            color: '#000',
                            autoSkip: false
                        }
                    },
                    y: {
                        type: 'linear', display: true, position: 'left',
                        stacked: true,
                        grace: '20%',
                        title: {
                            display: true,
                            text: 'Doanh Thu (VNĐ)',
                            font: { weight: 'bold', size: 14 },
                            color: '#000',
                            padding: 10
                        },
                        grid: { color: 'rgba(0,0,0,0.06)', drawBorder: false },
                        ticks: {
                            font: { weight: 'bold', size: 13 },
                            color: '#000',
                            callback: (val) => val.toLocaleString('vi-VN')
                        }
                    },
                    y1: {
                        type: 'linear', display: showQtyAxis, position: 'right',
                        grid: { drawOnChartArea: false },
                        grace: '20%',
                        title: {
                            display: true,
                            text: 'Sản lượng Bông',
                            font: { weight: 'bold', size: 14 },
                            color: '#000',
                            padding: 10
                        },
                        ticks: {
                            font: { weight: 'bold', size: 13 },
                            color: '#000',
                            callback: (val) => val.toLocaleString('vi-VN')
                        }
                    },
                    y2: {
                        type: 'linear', display: hasPriceData ? 'auto' : false, position: 'right',
                        grid: { drawOnChartArea: false },
                        grace: '20%',
                        title: {
                            display: true,
                            text: 'Giá trung bình (VNĐ/Bông)',
                            font: { weight: 'bold', size: 14 },
                            color: '#000',
                            padding: 10
                        },
                        ticks: {
                            font: { weight: 'bold', size: 13 },
                            color: '#000',
                            callback: (val) => val.toLocaleString('vi-VN') + ' ₫'
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        mode: 'nearest',
                        intersect: true,
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        titleColor: '#1e293b',
                        bodyColor: '#475569',
                        padding: 12,
                        borderColor: '#e2e8f0',
                        borderWidth: 1,
                        callbacks: {
                            label: (context) => {
                                let label = context.dataset.label || '';
                                if (label) label += ': ';
                                if (context.parsed.y !== null) {
                                    if (context.dataset.label.includes('Sản Lượng')) {
                                        label += context.parsed.y.toLocaleString('vi-VN') + ' Bông';

                                        // If price dataset is hidden, show it inside the tooltip of Sản Lượng
                                        const priceDataset = context.chart.data.datasets.find(ds => ds.label && ds.label.includes('Giá'));
                                        const isPriceVisible = priceDataset && context.chart.isDatasetVisible(context.chart.data.datasets.indexOf(priceDataset));
                                        if (!isPriceVisible) {
                                            const dayData = data[context.dataIndex];
                                            if (dayData && dayData.qty > 0) {
                                                const avgPrice = Math.round(dayData.revFarm / dayData.qty);
                                                label += ` (Giá TB: ${avgPrice.toLocaleString('vi-VN')} ₫/Bông)`;
                                            }
                                        }
                                    } else if (context.dataset.label.includes('Giá')) {
                                        label += context.parsed.y.toLocaleString('vi-VN') + ' ₫/Bông';
                                    } else {
                                        label += context.parsed.y.toLocaleString('vi-VN') + ' ₫';
                                    }
                                }
                                return label;
                            },
                            afterBody: (tooltipItems) => {
                                const label = tooltipItems[0].label;
                                // If multiple items exist (mode: index), we take the first one's dataset label as primary
                                // or we can determine which one is truly being hovered if needed.
                                // For now, pass all to getRichTooltipData to filter accordingly.
                                return getRichTooltipData(label, tooltipItems);
                            }
                        }
                    },
                    legend: {
                        position: 'top',
                        align: 'center',
                        labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: { weight: 'bold', size: 13 },
                            color: '#000'
                        }
                    },
                    title: {
                        display: true,
                        text: periodTitleText,
                        font: { size: 18, weight: 'bold' },
                        padding: { top: 5, bottom: 10 },
                        color: '#000'
                    },
                    datalabels: {
                        display: (context) => {
                            const val = context.dataset.data[context.dataIndex];
                            if (val === null || val <= 0) return false;

                            const wrapper = document.getElementById('monthly-chart-wrapper');
                            const isFullscreen = wrapper && wrapper.style.position === 'fixed';
                            const isLandscape = window.innerWidth > window.innerHeight;

                            // Always show if enough space or desktop
                            if (window.innerWidth > 1024 || isFullscreen || isLandscape) return true;

                            // On mobile, show only for the line chart to avoid clutter, or if specifically important
                            return context.dataset.type === 'line';
                        },
                        formatter: (val, context) => {
                            if (context.dataset.label && context.dataset.label.includes('Sản Lượng')) {
                                return val.toLocaleString('vi-VN');
                            }
                            return val.toLocaleString('vi-VN') + ' ₫';
                        },
                        font: { size: 10, weight: 'bold' },
                        color: (context) => {
                            if (context.dataset.label && context.dataset.label.includes('Giá')) return '#fff';
                            return context.dataset.type === 'line' ? '#000' : '#1e293b';
                        },
                        backgroundColor: (context) => {
                            if (context.dataset.label && context.dataset.label.includes('Giá')) return '#10b981';
                            if (context.dataset.label && context.dataset.label.includes('Sản Lượng')) return '#fbbf24';
                            return 'rgba(255, 255, 255, 0.65)';
                        },
                        padding: 3,
                        borderRadius: 4,
                        anchor: (context) => {
                            return context.dataset.label && context.dataset.label.includes('Giá') ? 'start' : 'end';
                        },
                        align: (context) => {
                            return context.dataset.label && context.dataset.label.includes('Giá') ? 'bottom' : 'top';
                        },
                        offset: 4,
                        clip: false
                    }
                }
            },
            plugins: [ChartDataLabels]
        });
    }

    function getRichTooltipData(label, tooltipItems = []) {
        function formatDetailLine(r) {
            const buyer = (r["Người Mua"] || "").trim();
            const qty = parseFloat(r["Số lượng"]) || 0;
            const price = parseFloat(r["Giá"]) || 0;
            const flowerType = (r["Phân Loại Bông"] || "").trim();
            const amount = (r["Doanh Thu Bông"] || 0) + (r["Doanh Thu Khác"] || 0);
            const note = (r["Ghi Chú"] || r["Ghi chú"] || "").trim();
            const isVua = (r["Loại DT"] || "").trim().toLowerCase() === "vựa" || (r["Loại DT"] || "").trim().toLowerCase() === "vua";

            let lineStr = ` ▸ ${buyer || 'Khách lẻ'}: `;
            if (qty > 0 && price > 0 && flowerType !== "") {
                const formattedPrice = formatCurrency(price).replace('₫', '').trim();
                const formattedAmount = formatCurrency(qty * price).replace('₫', '').trim();
                lineStr += `${formatNumber(qty)} ${flowerType} x ${formattedPrice} = ${formattedAmount}`;

                const dtKhac = parseFloat(r["Doanh Thu Khác"]) || 0;
                if (isVua && dtKhac > 0) {
                    lineStr += ` (LN: ${formatCurrency(dtKhac).replace('₫', '').trim()})`;
                }
            } else {
                lineStr += `${formatCurrency(amount).replace('₫', '').trim()}`;
            }
            if (note) {
                lineStr += ` - ${note}`;
            }
            return lineStr.trim();
        }

        function sortRevenueItemsByBuyer(items) {
            const getBuyerKey = r => (r["Người Mua"] || "").trim() || "Khách lẻ";
            const buyerTotals = {};
            items.forEach(r => {
                const buyer = getBuyerKey(r);
                const amt = (parseFloat(r["Doanh Thu Bông"]) || 0) + (parseFloat(r["Doanh Thu Khác"]) || 0);
                buyerTotals[buyer] = (buyerTotals[buyer] || 0) + amt;
            });

            items.sort((a, b) => {
                const buyerA = getBuyerKey(a);
                const buyerB = getBuyerKey(b);
                const totalA = buyerTotals[buyerA];
                const totalB = buyerTotals[buyerB];
                if (totalB !== totalA) {
                    return totalB - totalA;
                }
                if (buyerA !== buyerB) {
                    return buyerA.localeCompare(buyerB);
                }
                const amtA = (parseFloat(a["Doanh Thu Bông"]) || 0) + (parseFloat(a["Doanh Thu Khác"]) || 0);
                const amtB = (parseFloat(b["Doanh Thu Bông"]) || 0) + (parseFloat(b["Doanh Thu Khác"]) || 0);
                return amtB - amtA;
            });
        }

        const year = document.getElementById('report-year').value;
        const reportMonth = document.getElementById('report-month').value;
        const range = document.getElementById('report-range').value;
        const filter = document.getElementById('report-filter').value;

        let filtered = [];

        if (range === 'year' || label.startsWith('T')) {
            const mStr = label.replace('T', '').replace('Tháng ', '');
            const m = parseInt(mStr);
            if (!isNaN(m)) {
                filtered = farmData.filter(d => d.parsedDate.getMonth() + 1 === m && d.parsedDate.getFullYear() == year);
            }
        } else {
            const day = parseInt(label);
            if (!isNaN(day)) {
                const month = parseInt(reportMonth);
                filtered = farmData.filter(dObj =>
                    dObj.parsedDate.getDate() === day &&
                    dObj.parsedDate.getMonth() + 1 === month &&
                    dObj.parsedDate.getFullYear() == year
                );
            }
        }

        if (filter !== "Chung" && filtered.length > 0) {
            filtered = filtered.filter(item => {
                const type = (item["Loại DT"] || "").trim().toLowerCase();
                const loaiCP = (item["Loại CP"] || "").trim();
                const isExpCompany = loaiCP === "Expensed";
                const isExpVua = loaiCP === "Vật Tư KD" || loaiCP === "Vận Chuyển" || loaiCP === "Mua Bông";
                const isExpFarm = !isExpCompany && !isExpVua;
                const hasExp = (parseFloat(item["Chi Phí"]) || 0) > 0;

                if (filter === "Farm") {
                    const matchRev = (type === "farm" || type === "") && ((parseFloat(item["Doanh Thu Bông"]) || 0) + (parseFloat(item["Doanh Thu Khác"]) || 0) > 0);
                    const matchExp = hasExp && isExpFarm;
                    return matchRev || matchExp;
                }
                if (filter === "Vựa") {
                    const matchRev = (type.includes("vựa") || type.includes("vua")) && (parseFloat(item["Doanh Thu Khác"]) || 0) > 0;
                    const matchExp = hasExp && isExpVua;
                    return matchRev || matchExp;
                }
                if (filter === "Company") {
                    const matchRev = (type === "company" || type.includes("company") || type.includes("hđkd")) && ((parseFloat(item["Doanh Thu Khác"]) || 0) + (parseFloat(item["Doanh Thu Bông"]) || 0) > 0);
                    const matchExp = hasExp && isExpCompany;
                    return matchRev || matchExp;
                }
                return true;
            });
        }

        if (filtered.length === 0) return [];

        // Check which dataset is being hovered to show specific details
        // In 'nearest' mode with intersect: true, tooltipItems should typically contain the one specific item.
        const hoveredLabels = tooltipItems.map(ti => ti.dataset.label);

        // 1. If hovering over Expenses, show breakdown
        if (hoveredLabels.some(l => l && l.includes("Chi Phí"))) {
            const expenseDetails = filtered.filter(r => (r["Chi Phí"] || 0) > 0);
            if (expenseDetails.length > 0) {
                expenseDetails.sort((a, b) => (parseFloat(b["Chi Phí"]) || 0) - (parseFloat(a["Chi Phí"]) || 0));
                let lines = ["", "────── 💸 CHI TIẾT CHI PHÍ ──────"];
                expenseDetails.forEach(r => {
                    const cat = (r["Loại CP"] || "Khác").trim();
                    const note = (r["Ghi Chú Chi Phí"] || r["Ghi Chú"] || r["Ghi chú"] || "").trim();
                    let displayCat = cat;
                    let displayNote = note ? '- ' + note : '';
                    if (cat.toLowerCase() === "chi phí khác" && note) {
                        displayCat = `Chi Phí Khác (${note})`;
                        displayNote = '';
                    }
                    lines.push(` ▸ ${displayCat}: ${formatCurrency(r["Chi Phí"]).replace('₫', '').trim()} ${displayNote}`.trim());
                });
                if (lines.length > 2) return lines;
            }
        }

        // 2. If hovering over Doanh Thu Farm, show Buyers/Production details
        if (hoveredLabels.some(l => l && (l.includes("Farm") || l.includes("Giá")))) {
            const revItems = filtered.filter(r => {
                const type = (r["Loại DT"] || "").trim().toLowerCase();
                const isFarm = type === "farm" || type === "" || (r["Doanh Thu Bông"] || 0) > 0;
                return isFarm && ((r["Doanh Thu Bông"] || 0) > 0 || (r["Doanh Thu Khác"] || 0) > 0);
            });
            let lines = [];
            if (revItems.length > 0) {
                sortRevenueItemsByBuyer(revItems);
                lines.push("", "────── 🌾 CHI TIẾT FARM ──────");
                revItems.forEach(r => {
                    lines.push(formatDetailLine(r));
                });
            }

            // ALSO show Vựa details if hovering on Farm
            const vuaItems = filtered.filter(r => {
                const type = (r["Loại DT"] || "").trim().toLowerCase();
                return (type === "vựa" || type === "vua") && (parseFloat(r["Số lượng"]) > 0 || (r["Doanh Thu Khác"] || 0) > 0);
            });
            if (vuaItems.length > 0) {
                sortRevenueItemsByBuyer(vuaItems);
                lines.push("", "────── 🏘️ CHI TIẾT VỰA ──────");
                vuaItems.forEach(r => {
                    lines.push(formatDetailLine(r));
                });
            }
            if (lines.length > 0) return lines;
        }

        // 3. If hovering over Doanh Thu Vựa, show Vựa details
        if (hoveredLabels.some(l => l && l.includes("Vựa"))) {
            const revItems = filtered.filter(r => {
                const type = (r["Loại DT"] || "").trim().toLowerCase();
                return (type === "vựa" || type === "vua") && (parseFloat(r["Số lượng"]) > 0 || (r["Doanh Thu Khác"] || 0) > 0);
            });
            if (revItems.length > 0) {
                sortRevenueItemsByBuyer(revItems);
                let lines = ["", "────── 🏘️ CHI TIẾT VỰA ──────"];
                revItems.forEach(r => {
                    lines.push(formatDetailLine(r));
                });
                if (lines.length > 2) return lines;
            }
        }

        // 3b. If hovering over Doanh Thu Company, show Company details
        if (hoveredLabels.some(l => l && l.includes("Company"))) {
            const cmpItems = filtered.filter(r => {
                const type = (r["Loại DT"] || "").trim().toLowerCase();
                return (type === "company" || type.includes("company") || type.includes("hđkd")) && ((parseFloat(r["Doanh Thu Khác"]) || 0) + (parseFloat(r["Doanh Thu Bông"]) || 0) > 0);
            });
            if (cmpItems.length > 0) {
                let lines = ["", "────── 🏢 CHI TIẾT COMPANY ──────"];
                cmpItems.forEach(r => {
                    const amt = (parseFloat(r["Doanh Thu Khác"]) || 0) + (parseFloat(r["Doanh Thu Bông"]) || 0);
                    const note = (r["Ghi Chú"] || r["Người Mua"] || "Doanh thu Công ty").trim();
                    lines.push(` ▸ ${note}: ${formatCurrency(amt).replace('₫', '').trim()}`);
                });
                if (lines.length > 2) return lines;
            }
        }

        // 4. Default: General Summary (for total or point)
        const farmRev = filtered.filter(r => (r["Loại DT"] || "").trim() === "" || (r["Loại DT"] || "").toLowerCase() === "farm")
            .reduce((sum, r) => sum + (parseFloat(r["Doanh Thu Bông"]) || 0), 0);
        const vuaRev = filtered.filter(r => (r["Loại DT"] || "").toLowerCase().trim() === "vựa" || (r["Loại DT"] || "").toLowerCase().trim() === "vua")
            .reduce((sum, r) => sum + (parseFloat(r["Doanh Thu Khác"]) || 0), 0);
        const cmpRev = filtered.filter(r => {
            const t = (r["Loại DT"] || "").toLowerCase().trim();
            return t === "company" || t.includes("company") || t.includes("hđkd");
        }).reduce((sum, r) => sum + (parseFloat(r["Doanh Thu Khác"]) || 0) + (parseFloat(r["Doanh Thu Bông"]) || 0), 0);
        const expTotal = filtered.reduce((sum, r) => sum + (parseFloat(r["Chi Phí"]) || 0), 0);

        let sumLines = [];
        if (farmRev > 0) sumLines.push(`🚜 Farm: ${formatCurrency(farmRev).replace('₫', '').trim()}`);
        if (vuaRev > 0) sumLines.push(`🏘️ Vựa: ${formatCurrency(vuaRev).replace('₫', '').trim()}`);
        if (cmpRev > 0) sumLines.push(`🏢 Company: ${formatCurrency(cmpRev).replace('₫', '').trim()}`);
        if (expTotal > 0) sumLines.push(`💸 Chi phí: ${formatCurrency(expTotal).replace('₫', '').trim()}`);

        const buyers = [...new Set(filtered.map(r => r["Người Mua"]).filter(b => b))];
        if (buyers.length > 0) {
            sumLines.push(`👤 Khách: ${buyers.slice(0, 3).join(', ')}${buyers.length > 3 ? '...' : ''}`);
        }

        return sumLines;
    }

    function getChartOptions() {
        return {
            responsive: true, maintainAspectRatio: false,
            interaction: {
                mode: 'nearest',
                intersect: true
            },
            plugins: {
                tooltip: {
                    mode: 'nearest',
                    intersect: true,
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    titleColor: '#1e293b',
                    bodyColor: '#475569',
                    bodyFont: { size: 12 },
                    titleFont: { size: 14, weight: 'bold' },
                    borderColor: '#e2e8f0',
                    borderWidth: 1,
                    padding: 12,
                    boxPadding: 4,
                    callbacks: {
                        label: (context) => {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            if (context.parsed.y !== null) label += formatCurrency(context.parsed.y);
                            return label;
                        },
                        afterBody: (tooltipItems) => {
                            const label = tooltipItems[0].label;
                            // For annual charts, we might want different detail level or just the summary.
                            return getRichTooltipData(label, tooltipItems);
                        }
                    }
                },
                datalabels: {
                    display: () => window.innerWidth > 768 || window.innerWidth > window.innerHeight,
                    anchor: 'end', align: 'top',
                    formatter: val => (val === 0 ? '' : new Intl.NumberFormat('vi-VN', { notation: 'compact' }).format(val)),
                    font: { size: 9, weight: 'bold' }
                }
            }
        };
    }

    // --- YOY COMPARISON FUNCTION ---
    function updateComparison() {
        const y1Select = document.getElementById('cmp-year1');
        const y2Select = document.getElementById('cmp-year2');
        const m1Select = document.getElementById('cmp-month1');
        const m2Select = document.getElementById('cmp-month2');
        const pSelect = document.getElementById('cmp-period');

        if (!y1Select || !y1Select.value) return;

        const y1 = parseInt(y1Select.value);
        const y2 = parseInt(y2Select.value);
        const m1 = m1Select ? parseInt(m1Select.value) : 0;
        const m2 = m2Select ? parseInt(m2Select.value) : 0;
        const period = pSelect.value;
        const reportFilter = document.getElementById('report-filter') ? document.getElementById('report-filter').value : "Chung";

        let dataY1 = { qty: 0, rev: 0, exp: 0 };
        let dataY2 = { qty: 0, rev: 0, exp: 0 };

        farmData.forEach(row => {
            const d = row.parsedDate;
            if (!d || isNaN(d.getTime())) return;
            const year = d.getFullYear();
            const month = d.getMonth();

            // Point 1 Matching
            let isP1 = (year === y1);
            if (isP1) {
                if (period === 'month') {
                    if (month !== m1) isP1 = false;
                } else if (period === 'q1' && (month < 0 || month > 2)) isP1 = false;
                else if (period === 'q2' && (month < 3 || month > 5)) isP1 = false;
                else if (period === 'q3' && (month < 6 || month > 8)) isP1 = false;
                else if (period === 'q4' && (month < 9 || month > 11)) isP1 = false;
            }

            // Point 2 Matching
            let isP2 = (year === y2);
            if (isP2) {
                if (period === 'month') {
                    if (month !== m2) isP2 = false;
                } else if (period === 'q1' && (month < 0 || month > 2)) isP2 = false;
                else if (period === 'q2' && (month < 3 || month > 5)) isP2 = false;
                else if (period === 'q3' && (month < 6 || month > 8)) isP2 = false;
                else if (period === 'q4' && (month < 9 || month > 11)) isP2 = false;
            }

            if (!isP1 && !isP2) return;

            // Reuse existing report-specific logic
            const typeDT = (row["Loại DT"] || "").trim();
            const isCompany = typeDT === "Company";
            const isVua = typeDT === "Vựa" || typeDT === "vựa";
            const isFarm = typeDT === "Farm" || typeDT === "";

            const loaiCP = (row["Loại CP"] || "").trim();

            const rawQty = parseFloat(row["Số lượng"]) || 0;
            const dtBong = parseFloat(row["Doanh Thu Bông"]) || 0;
            const dtKhac = parseFloat(row["Doanh Thu Khác"]) || 0;
            const chiPhi = parseFloat(row["Chi Phí"]) || 0;

            let rev = 0, exp = 0, q = 0;

            const isExpenseCompany = (loaiCP === "Expensed");
            const isExpenseVua = (loaiCP === "Vật Tư KD" || loaiCP === "Vận Chuyển" || loaiCP === "Mua Bông");
            const isExpenseFarm = (!isExpenseCompany && !isExpenseVua);

            if (reportFilter === "Company") {
                rev = dtBong + (isCompany ? dtKhac : 0);
                q = rawQty;
                if (isExpenseCompany) exp = chiPhi;
            } else if (reportFilter === "Vựa") {
                if (isVua) rev = dtKhac;
                if (isExpenseVua) exp = chiPhi;
            } else if (reportFilter === "Farm") {
                rev = dtBong + (isFarm ? dtKhac : 0);
                q = rawQty;
                if (isExpenseFarm) exp = chiPhi;
            } else { // "Chung"
                q = rawQty; rev = dtBong + dtKhac; exp = chiPhi;
            }

            if (isP1) { dataY1.qty += q; dataY1.rev += rev; dataY1.exp += exp; }
            if (isP2) { dataY2.qty += q; dataY2.rev += rev; dataY2.exp += exp; }
        });

        // Set UI
        dataY1.profit = dataY1.rev - dataY1.exp;
        dataY2.profit = dataY2.rev - dataY2.exp;

        const formatCompactStr = (num) => new Intl.NumberFormat('vi-VN', { notation: 'compact', compactDisplay: 'short' }).format(num);

        document.getElementById('cmp-qty-y1').innerText = dataY1.qty.toLocaleString('vi-VN');
        document.getElementById('cmp-qty-y2').innerText = dataY2.qty.toLocaleString('vi-VN');
        document.getElementById('cmp-rev-y1').innerText = formatCompactStr(dataY1.rev) + ' ₫';
        document.getElementById('cmp-rev-y2').innerText = formatCompactStr(dataY2.rev) + ' ₫';
        document.getElementById('cmp-exp-y1').innerText = formatCompactStr(dataY1.exp) + ' ₫';
        document.getElementById('cmp-exp-y2').innerText = formatCompactStr(dataY2.exp) + ' ₫';
        document.getElementById('cmp-profit-y1').innerText = formatCompactStr(dataY1.profit) + ' ₫';
        document.getElementById('cmp-profit-y2').innerText = formatCompactStr(dataY2.profit) + ' ₫';

        const renderPct = (id, v1, v2, inverse = false) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (v1 === 0 && v2 === 0) {
                el.innerHTML = `<span style="display:inline-block; padding: 3px 8px; border-radius: 6px; font-weight: 600; color: var(--text-light); background-color: rgba(0,0,0,0.05); font-size: 0.9rem;">-</span>`;
                return;
            }
            if (v1 === 0 && v2 !== 0) {
                el.innerHTML = `<span style="display:inline-block; padding: 3px 8px; border-radius: 6px; font-weight: 600; color: var(--text-light); background-color: rgba(0,0,0,0.05); font-size: 0.9rem;">N/A</span>`;
                return;
            }

            const pct = ((v2 - v1) / Math.abs(v1)) * 100;
            const sign = pct >= 0 ? '+' : '';
            const isGood = pct > 0 ? !inverse : (pct < 0 ? inverse : true);
            const color = isGood ? 'rgb(16, 185, 129)' : 'rgb(239, 68, 68)';
            const bgColor = isGood ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)';

            el.innerHTML = `<span style="display:inline-block; padding: 3px 8px; border-radius: 6px; font-weight: bold; color: ${color}; background-color: ${bgColor}; font-size: 0.95rem;">${sign}${pct.toFixed(1)}%</span>`;
        };

        renderPct('cmp-qty-pct', dataY1.qty, dataY2.qty);
        renderPct('cmp-rev-pct', dataY1.rev, dataY2.rev);
        renderPct('cmp-exp-pct', dataY1.exp, dataY2.exp, true); // lower is better
        renderPct('cmp-profit-pct', dataY1.profit, dataY2.profit);
    }

    // Attach Event Listeners for Report Controls
    document.getElementById('report-year').addEventListener('change', updateDashboard);
    if (document.getElementById('report-filter')) {
        document.getElementById('report-filter').addEventListener('change', updateDashboard);
    }
    if (document.getElementById('report-month')) {
        document.getElementById('report-month').addEventListener('change', updateDashboard);
    }
    if (document.getElementById('report-range')) {
        document.getElementById('report-range').addEventListener('change', () => {
            const range = document.getElementById('report-range').value;
            const cmpMonth = document.getElementById('report-month-prev');
            const cmpQuarter = document.getElementById('report-quarter-prev');

            if (cmpMonth) cmpMonth.style.display = (range === 'month') ? 'inline-block' : 'none';
            if (cmpQuarter) cmpQuarter.style.display = (range.startsWith('q')) ? 'inline-block' : 'none';
            updateDashboard();
        });
    }
    if (document.getElementById('cmp-period')) {
        document.getElementById('cmp-period').addEventListener('change', updateComparison);
        document.getElementById('cmp-year1').addEventListener('change', updateComparison);
        document.getElementById('cmp-year2').addEventListener('change', updateComparison);
    }

    // Call populate once to set options on load
    populateYears();

    // Initialize section visibility based on default report-range value (day)
    (function initReportRangeUI() {
        const rangeEl = document.getElementById('report-range');
        if (!rangeEl) return;
        const val = rangeEl.value;
        const isDay = val === 'day';
        const isMonth = val === 'month';
        const isQuarter = val.startsWith('q');

        const monthContainer = document.getElementById('month-select-container');
        const dayContainer = document.getElementById('day-select-container');
        const yearContainer = document.getElementById('year-select-container');
        const yearlyCharts = document.getElementById('yearly-report-charts');
        const monthlyCharts = document.getElementById('monthly-report-charts');
        const insightsSection = document.querySelector('#view-report .report-insights-grid');
        const commonCharts = document.getElementById('common-report-charts');
        const dayDetail = document.getElementById('day-report-detail');

        if (monthContainer) monthContainer.style.display = (isMonth || val === 'ytd') ? 'flex' : 'none';
        if (dayContainer) dayContainer.style.display = isDay ? 'flex' : 'none';
        if (yearContainer) yearContainer.style.display = isDay ? 'none' : 'flex';
        if (yearlyCharts) yearlyCharts.style.display = (isMonth || isQuarter || isDay) ? 'none' : 'grid';
        if (monthlyCharts) monthlyCharts.style.display = (isMonth || isQuarter) ? 'grid' : 'none';
        if (insightsSection) insightsSection.style.display = isDay ? 'none' : '';
        if (commonCharts) commonCharts.style.display = isDay ? 'none' : '';
        if (dayDetail) dayDetail.style.display = isDay ? 'block' : 'none';

        // Update KPI label texts
        const kpiLabels = document.querySelectorAll('.kpi-cards h3');
        kpiLabels.forEach(label => {
            const context = isDay ? 'T.Ngày' : (isMonth ? 'T.Tháng' : (isQuarter ? 'T.Quý' : 'T.Năm'));
            label.innerText = label.innerText.replace(/T\.(Tháng|Năm|Quý|Ngày)|Luỹ Kế \(YTD\)/g, context);
        });
    })();

    // Update Filter And Render logic to include dashboard update
    function applyFiltersAndRender() {
        let filtered = [...farmData];

        // Luôn sắp xếp theo Ngày giảm dần, cùng ngày thì đơn cũ hơn (số dòng nhỏ hơn) lên đầu, đơn mới nhất xuống cuối nhóm ngày
        filtered.sort((a, b) => {
            const dateDiff = (b.parsedDate?.getTime() || 0) - (a.parsedDate?.getTime() || 0);
            if (dateDiff !== 0) return dateDiff;
            // tie-breaker: cùng ngày → số hàng nhỏ hơn (đơn cũ) lên trước, đơn mới nhất xuống cuối nhóm
            const rowA = a._sheetRowNumber || Number.MAX_SAFE_INTEGER;
            const rowB = b._sheetRowNumber || Number.MAX_SAFE_INTEGER;
            return rowA - rowB;
        });

        // Tab Filter
        let sliceLimit = 20; // Giới hạn 20 hàng gần nhất cho tab "Tất Cả" theo yêu cầu
        if (currentTableTab === 'today') {
            const todayStr = formatDateInput(new Date());
            filtered = filtered.filter(item => {
                const dateStr = formatDateInput(item.parsedDate);
                const type = (item["Loại DT"] || "").trim().toLowerCase();
                const isFarmOrVua = type === "farm" || type === "vựa" || type === "vua";
                return dateStr === todayStr && isFarmOrVua;
            });
            sliceLimit = 500; // Hiển thị hết đơn hôm nay
        } else if (currentTableTab === 'farm') {
            filtered = filtered.filter(item => {
                const type = (item["Loại DT"] || "").trim().toLowerCase();
                const isVua = type.includes("vựa") || type.includes("vua");
                const isCmp = type.includes("company") || type.includes("hđkd");

                // Nếu là Vựa hoặc Company hoặc Chi phí (Rỗng) thì ẩn khỏi tab Farm
                if (isVua || isCmp || type === "") return false;

                // Nếu ròng chi phí (không có doanh thu bông và không có người mua) thì ẩn
                const dtBong = parseFloat(String(item["Doanh Thu Bông"] || "0").replace(/[^\d]/g, '')) || 0;
                const note = (item["Ghi Chú Chi Phí"] || item["Ghi Chú"] || "").toLowerCase();
                if (dtBong === 0 && (note.includes("chi phí") || note.includes("tiền lãi"))) {
                    // Có thể là chi phí ròng
                }

                return true;
            });
            sliceLimit = 15;
        } else if (currentTableTab === 'vua') {
            filtered = filtered.filter(item => {
                const type = (item["Loại DT"] || "").trim().toLowerCase();
                return type === "vựa" || type === "vua";
            });
            sliceLimit = 15;
        } else if (currentTableTab === 'expense') {
            filtered = filtered.filter(item => {
                const cpVal = parseFloat(String(item["Chi Phí"] || "0").replace(/[^\d]/g, '')) || 0;
                return cpVal > 0 || (item["Loại CP"] && item["Loại CP"].trim() !== "");
            });
            sliceLimit = 15;
        } else if (currentTableTab === 'adjustment') {
            filtered = filtered.filter(item => {
                const adjVal = parseFloat(String(item["Khoản Thu Chi Bất Thường"] || "0").replace(/[^\d]/g, '')) || 0;
                return adjVal !== 0;
            });
            sliceLimit = 15;
        }

        // Search Filter
        const searchTerm = searchBuyerInput.value.toLowerCase().trim();
        if (searchTerm) {
            filtered = filtered.filter(item =>
                (item["Người Mua"] || "").toLowerCase().includes(searchTerm) ||
                (item["Ghi Chú"] || "").toLowerCase().includes(searchTerm) ||
                (item["Loại CP"] || "").toLowerCase().includes(searchTerm) ||
                (item["Ngày"] || "").toLowerCase().includes(searchTerm)
            );
        }
        // Status Filter
        const statusTerm = filterStatusSelect.value;
        if (statusTerm !== "all") {
            filtered = filtered.filter(item => item["Status"] === statusTerm);
        }
        // Manual Sorting (overrides default if active)
        if (sortState.column) {
            filtered.sort((a, b) => {
                let valA = a[sortState.column];
                let valB = b[sortState.column];
                if (sortState.column === 'Ngày') {
                    valA = a.parsedDate?.getTime() || 0;
                    valB = b.parsedDate?.getTime() || 0;
                }
                if (valA < valB) return sortState.direction === 'asc' ? -1 : 1;
                if (valA > valB) return sortState.direction === 'asc' ? 1 : -1;
                // Tie-breaker: cùng giá trị thì đơn cũ hơn (số dòng nhỏ hơn) lên trước, đơn mới nhất xuống cuối
                const rowA = a._sheetRowNumber || Number.MAX_SAFE_INTEGER;
                const rowB = b._sheetRowNumber || Number.MAX_SAFE_INTEGER;
                return rowA - rowB;
            });
        }

        const baseLimits = { all: 20, farm: 15, vua: 15, expense: 15 };
        const baseLimit = baseLimits[currentTableTab] || 20;
        const limit = Math.max(currentLimit, baseLimit);

        // Update filter count badges
        const countRow = document.getElementById('filter-count-row');
        if (countRow) {
            const total = filtered.length;
            const done = filtered.filter(r => r["Status"] === "Xong").length;
            const pending = total - done;
            const currentStatus = document.getElementById('transaction-filter-status')?.value ?? 'all';
            countRow.innerHTML = [
                { label: `Tất cả (${total})`, val: 'all', cls: '' },
                { label: `✅ Xong (${done})`, val: 'Xong', cls: 'badge-done' },
                { label: `⏳ Chưa thu (${pending})`, val: 'Chưa Xong', cls: 'badge-pending' }
            ].map(b => `<span class="filter-count-badge ${b.cls} ${currentStatus === b.val ? 'active' : ''}" data-status="${b.val}">${b.label}</span>`).join('');
            countRow.querySelectorAll('.filter-count-badge').forEach(badge => {
                badge.addEventListener('click', () => {
                    const fs = document.getElementById('transaction-filter-status');
                    if (fs) { fs.value = badge.dataset.status; fs.dispatchEvent(new Event('change')); }
                });
            });
        }

        const paginatedData = filtered.slice(0, limit);
        renderTable(paginatedData);

        // Load More button
        const loadMoreBtn = document.getElementById('load-more-btn');
        if (loadMoreBtn) {
            if (filtered.length > limit) {
                loadMoreBtn.style.display = 'block';
                loadMoreBtn.textContent = `⬇ Xem thêm (còn ${filtered.length - limit} dòng)`;
            } else {
                loadMoreBtn.style.display = 'none';
            }
        }
    }

    // --- SKELETON LOADING HELPERS ---
    function showTableSkeleton() {
        const tableBody = document.getElementById('transaction-tbody');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        for (let i = 0; i < 6; i++) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td colspan="11">
                    <div class="skeleton" style="height: 45px; width: 100%; opacity: 0.6; margin: 4px 0;"></div>
                </td>
            `;
            tableBody.appendChild(tr);
        }
    }

    function showKPISkeleton() {
        const kpiIds = ['kpi-qty', 'kpi-revenue', 'kpi-expense', 'kpi-profit'];
        kpiIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = `<div class="skeleton" style="height: 28px; width: 120px; display: inline-block;"></div>`;
        });
        // Also secondary parts of KPIs for comparison
        document.querySelectorAll('.growth-badge').forEach(el => {
            el.innerHTML = `<div class="skeleton" style="height: 16px; width: 60px;"></div>`;
        });
    }

    function showCashflowSkeleton() {
        const container = document.getElementById('statement-content');
        if (!container) return;
        container.innerHTML = `
            <div style="padding: 2rem;">
                <div class="skeleton" style="height: 40px; width: 40%; margin-bottom: 2rem;"></div>
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                    <div class="skeleton" style="height: 25px; width: 100%;"></div>
                    <div class="skeleton" style="height: 25px; width: 90%;"></div>
                    <div class="skeleton" style="height: 25px; width: 100%;"></div>
                    <div class="skeleton" style="height: 25px; width: 85%;"></div>
                </div>
            </div>
        `;
    }

    // --- DATA PROCESSING & CACHING HELPERS ---
    const CACHE_KEY = 'farm_management_data';

    function processRawSheetData(rawData) {
        return rawData.map((item, idx) => {
            let rowDate = new Date();
            if (item["Ngày"]) {
                if (!isNaN(item["Ngày"])) {
                    rowDate = excelToJsDate(parseFloat(item["Ngày"]));
                } else {
                    const parts = item["Ngày"].split(/[-/]/);
                    if (parts.length === 3) {
                        let yr = parseInt(parts[2], 10);
                        if (yr < 100) yr += 2000;
                        rowDate = new Date(yr, parts[1] - 1, parts[0]);
                    } else {
                        rowDate = new Date(item["Ngày"]);
                        if (rowDate && !isNaN(rowDate.getTime()) && rowDate.getFullYear() < 100) {
                            rowDate.setFullYear(rowDate.getFullYear() + 2000);
                        }
                    }
                }
            }

            const parseSheetNum = (val) => {
                if (!val) return 0;
                let s = String(val).replace(/\./g, '').replace(/,/g, '');
                let n = parseFloat(s);
                return isNaN(n) ? 0 : n;
            };

            return {
                ...item,
                parsedDate: rowDate,
                // Preserve _sheetRowNumber if already set (from gviz), else compute from idx
                _sheetRowNumber: item._sheetRowNumber || (idx + 2),
                "Status": (item["Status"] || "").trim(),
                "Số lượng": parseSheetNum(item["Số lượng"]),
                "Giá": parseSheetNum(item["Giá"]),
                "Doanh Thu Bông": parseSheetNum(item["Doanh Thu Bông"]),
                "Chi Phí": parseSheetNum(item["Chi Phí"]),
                "Tiền Phải Thu": parseSheetNum(item["Tiền Phải Thu"]),
                "Doanh Thu Khác": parseSheetNum(item["Doanh Thu Khác"]),
                "Đã Thu": parseSheetNum(item["Đã Thu"]),
                "Khoản Thu Chi Bất Thường": parseSheetNum(item["Khoản Thu Chi Bất Thường"]),
                "Cash": parseSheetNum(item["Cash"])
            };


        });
    }

    // ─── CASH IN HAND — Monthly Ledger ───────────────────────────────────────

    let cachedOpeningBalance = null; // Config fallback for first month only

    // Opening balance logic removed per user request. Ledger starts from 0 or previous row's Cash.


    // Populate year selector and default to current month/year
    function initCashSelectors() {
        // No-op: shared selectors are used instead.
    }

    async function updateCashInHand() {
        if (!farmData || farmData.length === 0) return;

        const monthSel = document.getElementById('cashflow-month');
        const yearSel = document.getElementById('cashflow-year');
        const selMonthVal = monthSel?.value || "all";
        const selYear = parseInt(yearSel?.value) || new Date().getFullYear();

        // 1. Opening balance = Cash (Q) của dòng cuối cùng TRƯỚC thời kỳ được chọn
        let openingBalance = 0;
        let lastPrevDate = null;

        farmData.forEach(row => {
            if (!row.parsedDate) return;
            const ry = row.parsedDate.getFullYear(), rm = row.parsedDate.getMonth() + 1;
            let isBefore;
            if (selMonthVal === "all") {
                isBefore = ry < selYear;
            } else {
                const selMonth = parseInt(selMonthVal);
                isBefore = ry < selYear || (ry === selYear && rm < selMonth);
            }
            if (isBefore && (!lastPrevDate || row.parsedDate >= lastPrevDate)) {
                lastPrevDate = row.parsedDate;
                const cashVal = parseFloat(row["Cash"]);
                if (!isNaN(cashVal)) openingBalance = cashVal;
            }
        });

        // 2. Tính breakdown thu chi trong thời kỳ được chọn
        let cashIn = 0, cashOut = 0, adjTotal = 0;
        farmData.forEach(row => {
            if (!row.parsedDate) return;
            const ry = row.parsedDate.getFullYear(), rm = row.parsedDate.getMonth() + 1;
            if (ry !== selYear) return;
            if (selMonthVal !== "all" && rm !== parseInt(selMonthVal)) return;

            const loaiDT = (row["Loại DT"] || "").trim();
            let valI = parseFloat(row["Đã Thu"]) || 0;
            const statusStr = (row["Status"] || "").trim().toLowerCase();
            const noteStr = `${row["Ghi Chú"] || ""} ${row["Ghi Chú thu"] || row["Ghi Chú Thu"] || ""}`.trim();
            // Fallback: nếu đơn Farm có Status = "Xong" nhưng cột Đã Thu bị để trống, và không phải nợ cũ chốt sau
            if (valI === 0 && statusStr === "xong" && (loaiDT === "Farm" || loaiDT === "") && !noteStr.includes("[Chốt thanh toán") && !noteStr.includes("[Đã chốt thanh toán") && !noteStr.includes("[Gạch toa")) {
                const dtBong = parseFloat(row["Doanh Thu Bông"]) || 0;
                if (dtBong > 0) valI = dtBong;
            }

            const valExp = parseFloat(row["Chi Phí"]) || 0;
            const valR = parseFloat(row["Khoản Thu Chi Bất Thường"]) || 0;
            if (loaiDT === "ADJ") {
                adjTotal += valR;
            } else {
                cashIn += valI;
                if (loaiDT === "Company") cashIn += (parseFloat(row["Doanh Thu Khác"]) || 0);
                cashOut += valExp;
                adjTotal += valR;
            }
        });

        // 3. Số dư cuối kỳ = Số dư đầu kỳ + Chênh lệch thu chi trong kỳ
        const cashDiff = cashIn - cashOut + adjTotal;
        const currentCash = openingBalance + cashDiff;

        // 4. Cập nhật UI
        const cashEl = document.getElementById('kpi-cash-hand');
        const openEl = document.getElementById('cash-opening');
        const inEl = document.getElementById('cash-in-total');
        const outEl = document.getElementById('cash-out-total');
        const adjEl = document.getElementById('cash-adj-total');
        const adjRow = document.getElementById('cash-adj-row');
        const openLabelEl = document.getElementById('cash-opening-label');

        if (openLabelEl) {
            openLabelEl.innerText = selMonthVal === "all" ? "💰 Đầu năm:" : "💰 Đầu tháng:";
        }

        if (cashEl) {
            cashEl.innerText = formatCurrency(currentCash);
            cashEl.style.color = currentCash >= 0 ? '#10b981' : '#ef4444';
        }
        if (openEl) openEl.innerText = formatCurrency(openingBalance);
        if (inEl) inEl.innerText = formatCurrency(cashIn);
        if (outEl) outEl.innerText = formatCurrency(cashOut);
        if (adjEl && adjRow) {
            if (adjTotal !== 0) {
                adjEl.innerText = (adjTotal > 0 ? '+' : '') + formatCurrency(adjTotal);
                adjRow.style.display = '';
            } else { adjRow.style.display = 'none'; }
        }

        const diffEl = document.getElementById('cash-diff-total');
        if (diffEl) {
            if (cashDiff > 0) {
                diffEl.innerText = '+' + formatCurrency(cashDiff);
                diffEl.style.color = '#10b981';
            } else if (cashDiff < 0) {
                diffEl.innerText = formatCurrency(cashDiff);
                diffEl.style.color = '#ef4444';
            } else {
                diffEl.innerText = '0 ₫';
                diffEl.style.color = '#94a3b8';
            }
        }

        // Show/hide admin buttons
        const adminActions = document.getElementById('cash-admin-actions');
        if (adminActions) adminActions.style.display = getRole() === 'ADMIN' ? 'flex' : 'none';

        // ── Sync mini cash bar in Data Entry tab ──────────────────────────────
        const entryCashEl = document.getElementById('entry-kpi-cash-hand');
        const entryOpenEl = document.getElementById('entry-cash-opening');
        const entryInEl = document.getElementById('entry-cash-in-total');
        const entryOutEl = document.getElementById('entry-cash-out-total');
        const entryDiffEl = document.getElementById('entry-cash-diff-total');

        if (entryCashEl) {
            entryCashEl.innerText = formatCurrency(currentCash);
            entryCashEl.style.color = currentCash >= 0 ? '#10b981' : '#ef4444';
        }
        if (entryOpenEl) entryOpenEl.innerText = formatCurrency(openingBalance);
        if (entryInEl) entryInEl.innerText = formatCurrency(cashIn);
        if (entryOutEl) entryOutEl.innerText = formatCurrency(cashOut);
        if (entryDiffEl) {
            if (cashDiff > 0) {
                entryDiffEl.innerText = '+' + formatCurrency(cashDiff);
                entryDiffEl.style.color = '#10b981';
            } else if (cashDiff < 0) {
                entryDiffEl.innerText = formatCurrency(cashDiff);
                entryDiffEl.style.color = '#ef4444';
                entryDiffEl.style.color = '#ef4444';
            } else {
                entryDiffEl.innerText = '0 ₫';
                entryDiffEl.style.color = '#94a3b8';
            }
        }
    }

    // Modal Opening Balance removed per user request.


    // ─── MODAL: Điều Chỉnh Quỹ ───────────────────────────────────────────────
    const modalAdj = document.getElementById('modal-adjust-cash');
    const btnAdjust = document.getElementById('btn-adjust-cash');
    const btnSaveAdj = document.getElementById('btn-save-adj');
    const btnCancelAdj = document.getElementById('btn-cancel-adj');
    const inputAdjAmount = document.getElementById('input-adj-amount');
    const inputAdjNote = document.getElementById('input-adj-note');

    if (btnAdjust) btnAdjust.addEventListener('click', () => {
        if (inputAdjAmount) inputAdjAmount.value = '';
        if (inputAdjNote) inputAdjNote.value = '';
        if (modalAdj) modalAdj.style.display = 'flex';
        if (inputAdjAmount) inputAdjAmount.focus();
    });
    if (btnCancelAdj) btnCancelAdj.addEventListener('click', () => { if (modalAdj) modalAdj.style.display = 'none'; });
    if (btnSaveAdj) btnSaveAdj.addEventListener('click', async () => {
        const amount = parseSignedMoney(inputAdjAmount?.value || '');
        if (isNaN(amount) || amount === 0) { showToast("Số tiền không hợp lệ!", "error"); return; }
        const note = appendEntryTimestamp(inputAdjNote?.value?.trim() || 'Khoản thu bất thường');
        btnSaveAdj.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>'; btnSaveAdj.disabled = true;
        try {
            const res = await (await fetch(CONFIG.WEB_APP_URL, {
                method: "POST",
                body: JSON.stringify({
                    action: "save_adjustment", token: getToken(),
                    data: { "Ngày": formatDateVietnamese(new Date()), "Ghi Chú": note, "amount": amount }
                }),
                headers: { "Content-Type": "text/plain;charset=utf-8" }
            })).json();
            if (res.status === "success") {
                // Đóng panel NGAY LẬP TỨC bằng nhiều phương thức để đảm bảo hiệu quả
                const panel = document.getElementById('modal-adjust-cash');
                if (panel) {
                    panel.style.display = 'none';
                    panel.setAttribute('style', 'display: none !important');
                }

                showToast(`Đã ghi khoản bất thường ${formatSignedMoneyStr(amount)} — ${note}`, "success");

                // Clear inputs
                if (inputAdjAmount) inputAdjAmount.value = '';
                if (inputAdjNote) inputAdjNote.value = '';

                // Sync data
                if (window.syncData) window.syncData();
            } else throw new Error(res.message || "Lưu thất bại");
        } catch (e) {
            console.error("Lỗi khi lưu khoản bất thường:", e);
            showToast("Lỗi: " + e.message, "error");
        } finally {
            const btn = document.getElementById('btn-save-adj');
            if (btn) {
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Lưu bản ghi';
                btn.disabled = false;
            }
            // Fallback: Kiểm tra lại nếu modal chưa đóng thì đóng tiếp ở đây (nếu thành công)
            // Tuy nhiên không đóng ở đây nếu có lỗi để người dùng sửa dữ liệu.
        }
    });

    // Close modals by clicking outside
    [modalAdj, document.getElementById('modal-partial-pay')].forEach(m => {
        if (m) m.addEventListener('click', e => {
            if (e.target === m) {
                m.style.display = 'none';
                // Since this modal resolves a promise, clicking outside won't immediately resolve it unless we capture it. 
                // Currently, clicking outside just hides it (leaving the promise hanging).
                // Actually, wait, let's trigger the cancel button instead to resolve the promise.
                const cancelBtn = m.querySelector('.btn-cancel-premium');
                if (cancelBtn) cancelBtn.click();
            }
        });
    });




    function saveToCache(rawData) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                timestamp: Date.now(),
                data: rawData
            }));
        } catch (e) { console.warn("Caching failed:", e); }
    }

    function loadFromCache() {
        const cached = localStorage.getItem(CACHE_KEY);
        if (!cached) return false;
        try {
            const parsed = JSON.parse(cached);
            if (parsed && Array.isArray(parsed.data)) {
                farmData = processRawSheetData(parsed.data);
                applyFiltersAndRender();
                populateYears();
                if (document.getElementById('view-report').style.display === 'block') updateDashboard();
                if (document.getElementById('view-cashflow').style.display === 'block') updateCashFlowReport();
                return true;
            }
        } catch (e) { console.error("Cache error:", e); }
        return false;
    }

    // 6. Google Sheets Sync Logic
    async function syncData() {
        const syncBtn = document.getElementById('sync-gsheet-btn');
        if (syncBtn) syncBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang tải...';

        showTableSkeleton();
        showKPISkeleton();
        showCashflowSkeleton();

        const sheetId = '1eOTLVBUOJg9ppOu4tkLUXbzfrOHAGK0bEPSwTbl7v4U';

        // Define global callback for JSONP
        window.handleGvizResponse = function (data) {
            const scriptNode = document.getElementById('gsheet-script');
            if (scriptNode) scriptNode.remove();

            if (data.status === 'error') {
                alert("Lỗi từ Google Sheets: " + data.errors[0].detailed_message);
                if (syncBtn) syncBtn.innerHTML = '<i class="fa-solid fa-sync"></i> Đồng bộ dữ liệu mới';
                return;
            }

            const cols = data.table.cols.map(c => c ? c.label : '');
            const parsedData = data.table.rows.map((row, rowIdx) => {
                const item = {};
                cols.forEach((col, index) => {
                    if (!col) return;
                    const cell = row.c[index];
                    let val = "";
                    if (cell !== null && cell !== undefined) {
                        val = cell.f !== undefined ? cell.f : (cell.v !== null ? cell.v : "");
                    }
                    item[col] = String(val);
                });
                item._sheetRowNumber = rowIdx + 2; // row 1 = header, data starts at row 2
                return item;
            });

            // Cache then Map parsedData
            saveToCache(parsedData);
            farmData = processRawSheetData(parsedData);

            applyFiltersAndRender();
            updateBuyerSuggestions(farmData);
            populateYears();
            initCashSelectors();
            updateCashInHand();
            if (document.getElementById('view-report').style.display === 'block') {
                updateDashboard();
            }
            if (document.getElementById('view-cashflow').style.display === 'block') {
                updateCashFlowReport();
            }
            // Luôn cập nhật lại bảng nợ (Debt Section) khi sync xong
            renderDebtTable();

            if (syncBtn) syncBtn.innerHTML = '<i class="fa-solid fa-sync"></i> Đồng bộ dữ liệu mới';
        };

        // Create script tag for JSONP
        const script = document.createElement('script');
        script.id = 'gsheet-script';
        script.src = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=responseHandler:handleGvizResponse&sheet=Data`;

        // Handle network errors for script loading
        script.onerror = function () {
            if (window.showToast) {
                window.showToast("Không thể kết nối đến Google Sheets. Đang chạy offline.", "warning");
            } else {
                alert("Không thể kết nối đến Google Sheets. Hãy kiểm tra kết nối mạng của bạn.");
            }
            if (syncBtn) syncBtn.innerHTML = '<i class="fa-solid fa-sync"></i> Đồng bộ dữ liệu mới';
            script.remove();
        };

        document.body.appendChild(script);
    }
    // Make it available globally for inline calls if needed
    window.syncData = syncData;

    const syncBtnGlobal = document.getElementById('sync-gsheet-btn');
    if (syncBtnGlobal) {
        syncBtnGlobal.addEventListener('click', () => {
            syncData();
        });
    }

    if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', () => {
            const row = document.createElement('div');
            row.className = 'expense-item';
            row.innerHTML = `
                <div class="form-group" style="margin: 0;">
                    <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Hạng mục</label>
                    <select class="exp-type" style="border-color: #f87171;">
                        <option value="Chi Phí Khác">Chi Phí Khác</option>
                        <option value="Thuốc">Thuốc</option>
                        <option value="Phân">Phân</option>
                        <option value="Lãi">Lãi</option>
                        <option value="Công">Công</option>
                        <option value="Mua Bông">Mua Bông</option>
                        <option value="Vật Tư KD">Vật Tư KD</option>
                        <option value="Vận Chuyển">Vận Chuyển</option>
                        <option value="Expensed">Expensed</option>
                    </select>
                </div>
                <div class="form-group" style="margin: 0;">
                    <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Số tiền</label>
                    <input type="text" placeholder="0" class="exp-amount money-input" style="border-color: #f87171; color: #b91c1c; font-weight: bold;">
                </div>
                <div class="form-group" style="margin: 0;">
                    <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Ghi chú chi tiết</label>
                    <input type="text" placeholder="Nhập ghi chú..." class="exp-note" style="border-color: #f87171;">
                </div>
                <button type="button" class="del-expense-btn" title="Xoá"><i class="fa-solid fa-trash-can"></i></button>
            `;
            expenseItemsContainer.appendChild(row);
            attachExpenseRowEvents(row);
        });
    }

    function attachExpenseRowEvents(row) {
        const delBtn = row.querySelector('.del-expense-btn');
        if (delBtn) {
            delBtn.addEventListener('click', () => {
                const rows = expenseItemsContainer.querySelectorAll('.expense-item');
                if (rows.length > 1) {
                    row.remove();
                } else {
                    alert("Phải có ít nhất một dòng chi phí.");
                }
            });
        }
    }

    // Initialize events for first row
    if (expenseItemsContainer) {
        expenseItemsContainer.querySelectorAll('.expense-item').forEach(attachExpenseRowEvents);
    }

    // Tabs Logic
    const tabBtns = document.querySelectorAll('.table-tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // update tab state
            currentTableTab = btn.dataset.tab;

            // clear search and checkbox implicitly via render
            document.getElementById('select-all-checkbox').checked = false;
            applyFiltersAndRender();
        });
    });

    // Checkbox & Bulk Delete Logic
    const selectAllCb = document.getElementById('select-all-checkbox');
    const bulkDeleteBtn = document.getElementById('bulk-delete-btn');
    const bulkDeleteCount = document.getElementById('bulk-delete-count');

    window.updateBulkDeleteUI = function () {
        const checkedBoxes = tableBody.querySelectorAll('.row-checkbox:checked');
        const count = checkedBoxes.length;
        const noPermission = bulkDeleteBtn && bulkDeleteBtn.dataset.noPermission === 'true';
        if (count > 0 && !noPermission) {
            bulkDeleteBtn.style.display = 'block';
            if (bulkDeleteCount) bulkDeleteCount.innerText = count;
        } else {
            if (bulkDeleteBtn) bulkDeleteBtn.style.display = 'none';
        }

        const allBoxes = tableBody.querySelectorAll('.row-checkbox:not(:disabled)');
        if (allBoxes.length > 0) {
            selectAllCb.checked = count === allBoxes.length;
        } else {
            selectAllCb.checked = false;
        }
    }

    if (selectAllCb) {
        selectAllCb.addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            tableBody.querySelectorAll('.row-checkbox:not(:disabled)').forEach(cb => {
                cb.checked = isChecked;
            });
            updateBulkDeleteUI();
        });
    }

    tableBody.addEventListener('change', (e) => {
        if (e.target.classList.contains('row-checkbox')) {
            updateBulkDeleteUI();
        }
    });

    if (bulkDeleteBtn) {
        bulkDeleteBtn.addEventListener('click', async () => {
            const checkedBoxes = tableBody.querySelectorAll('.row-checkbox:checked');
            if (checkedBoxes.length === 0) return;

            if (!confirm(`Bạn có chắc chắn muốn xoá ${checkedBoxes.length} dòng dữ liệu này khỏi Google Sheets?`)) return;

            if (!isConfigured()) {
                alert("Vui lòng cấu hình WEB_APP_URL!");
                return;
            }

            document.body.style.cursor = 'wait';
            bulkDeleteBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang Xoá...';
            bulkDeleteBtn.disabled = true;

            let successCount = 0;
            const rowsToDelete = Array.from(checkedBoxes).map(cb => {
                const idx = parseInt(cb.getAttribute('data-row-index'));
                return dataToRenderRef[idx];
            }).filter(Boolean);

            try {
                // Sắp xếp giảm dần theo row number — xóa từ dưới lên để tránh dịch chuyển index
                rowsToDelete.sort((a, b) => (b._sheetRowNumber || 0) - (a._sheetRowNumber || 0));

                for (let i = 0; i < rowsToDelete.length; i++) {
                    const rowData = rowsToDelete[i];
                    const sheetRow = rowData._sheetRowNumber;
                    if (!sheetRow) continue;

                    bulkDeleteBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang Xoá (${i + 1}/${rowsToDelete.length})...`;

                    const context = currentTableTab === 'adjustment' ? 'adjustment' :
                        (currentTableTab === 'expense' ? 'expense' : 'all');

                    const response = await fetch(CONFIG.WEB_APP_URL, {
                        method: "POST",
                        body: JSON.stringify({ action: "deleteByRow", rowNumber: sheetRow, context: context, token: getToken() }),
                        headers: { "Content-Type": "text/plain;charset=utf-8" }
                    });
                    const result = await response.json();
                    if (result.status === "success") {
                        successCount++;
                        // Adjust _sheetRowNumber for rows below this one
                        farmData.forEach(r => { if (r._sheetRowNumber > sheetRow) r._sheetRowNumber--; });
                        const fidx = farmData.indexOf(rowData);
                        if (fidx >= 0) farmData.splice(fidx, 1);
                    }
                    await new Promise(resolve => setTimeout(resolve, 150));
                }
                showToast(`Đã xoá thành công ${successCount}/${rowsToDelete.length} đơn dữ liệu.`, "success");
                const syncBtn = document.getElementById('sync-gsheet-btn');
                if (syncBtn) syncBtn.click();
            } catch (err) {
                console.error(err);
                alert("Lỗi kết nối khi xoá hàng loạt.");
            } finally {
                document.body.style.cursor = 'default';
                bulkDeleteBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i> Xoá Các Dòng Đã Chọn (<span id="bulk-delete-count">0</span>)';
                bulkDeleteBtn.disabled = false;
                selectAllCb.checked = false;

                // Sync lại dữ liệu để đảm bảo khớp hoàn toàn với Sheet
                const syncBtn = document.getElementById('sync-gsheet-btn');
                if (syncBtn) {
                    syncBtn.click();
                } else {
                    applyFiltersAndRender();
                }
            }
        });
    }

    if (searchBuyerInput) searchBuyerInput.addEventListener('input', applyFiltersAndRender);
    if (filterStatusSelect) filterStatusSelect.addEventListener('change', applyFiltersAndRender);

    headers.forEach(th => {
        th.addEventListener('click', () => {
            const column = th.dataset.sort;
            if (sortState.column === column) {
                sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
            } else {
                sortState.column = column;
                sortState.direction = 'asc';
            }
            applyFiltersAndRender();
        });
    });

    // 5. Data Entry Logic (Auto-calc & Submit)
    // Farm entry no longer has static calculateRevenue because multiple items are supported.

    // Initial Date for Form Setup (Set to Today)
    const dateInputEl = document.getElementById('date-input');
    if (dateInputEl) {
        dateInputEl.value = formatDateInput(new Date());
        dateInputEl.addEventListener('change', function () {
            if (getRole() !== 'ADMIN' && this.value !== formatDateInput(new Date())) {
                window.notifyAdminToEntry();
                this.value = formatDateInput(new Date());
            }
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!isAuthorizedForEntry()) {
                alert("Bạn không có quyền nhập liệu!");
                return;
            }

            const _rawDateVal = document.getElementById('date-input').value; // "YYYY-MM-DD"
            if (getRole() !== 'ADMIN' && _rawDateVal !== formatDateInput(new Date())) {
                window.notifyAdminToEntry();
                return;
            }

            if (!confirm("Bạn có chắc chắn muốn lưu các dòng dữ liệu này?")) {
                return;
            }

            const entryMode = entryTypeSelect ? entryTypeSelect.value : 'farm';
            // Shared fields
            // Parse date as LOCAL midnight (not UTC) to match server-side date parsing
            // Avoid new Date("YYYY-MM-DD") which creates UTC midnight, causing +7h offset vs local dates from server
            const [_yr, _mo, _dd] = _rawDateVal.split('-').map(Number);
            const dInput = new Date(_yr, _mo - 1, _dd); // Local midnight — consistent với processRawSheetData
            const dateStr = formatDateVietnamese(dInput); // Dùng định dạng chuẩn DD/MM/YYYY để khớp với Sheet
            const statusVal = document.getElementById('status-input').value; // Removed default "Chưa Xong"
            const buyerVal = document.getElementById('buyer-input').value;
            const noteVal = statusVal === 'Xong' ? `Đã thu tiền ngày ${dateStr}` : "";

            const submitBtn = form.querySelector('button[type="submit"]');

            // ── Double-submit guard ──────────────────────────────────────────
            if (submitBtn.dataset.submitting === '1') return;
            submitBtn.dataset.submitting = '1';
            submitBtn.disabled = true;
            const _clearSubmitGuard = () => {
                submitBtn.dataset.submitting = '0';
                submitBtn.disabled = false;
            };
            // Auto-clear after 5s nếu có lỗi xảy ra trước khi vào finally
            const _submitGuardTimeout = setTimeout(_clearSubmitGuard, 5000);
            // ────────────────────────────────────────────────────────────────

            let payloadRowsStr = [];
            let payloadRowsParsed = [];

            if (entryMode === 'farm') {
                const items = flowerItemsContainer.querySelectorAll('.flower-item');

                if (items.length === 0) {
                    alert("Vui lòng thêm ít nhất 1 dòng bông!");
                    return;
                }

                items.forEach((item, index) => {
                    const typeStr = item.querySelector('.fw-type').value || "Bông";
                    const qValue = parseFloat(item.querySelector('.fw-qty').value) || 0;
                    const pValue = parseMoney(item.querySelector('.fw-price').value);
                    const dtBong = qValue * pValue;

                    payloadRowsStr.push({
                        "Ngày": dateStr,
                        "Status": statusVal,
                        "Người Mua": buyerVal,
                        "Số lượng": qValue.toString(),
                        "Giá": pValue.toString(),
                        "Doanh Thu Bông": dtBong.toString(),
                        "Phân Loại Bông": typeStr,
                        "Ghi Chú": noteVal,
                        "Đã Thu": statusVal === 'Xong' ? dtBong.toString() : "",
                        "Tiền Phải Thu": "", "Ghi Chú Vựa thu": "", "Doanh Thu Khác": "",
                        "Loại DT": "Farm", "Chi Phí": "", "Loại CP": "", "Ghi Chú Chi Phí": ""
                    });

                    payloadRowsParsed.push({
                        "Ngày": dateStr, "Status": statusVal, "Người Mua": buyerVal, "Phân Loại Bông": typeStr, "Ghi Chú": noteVal,
                        parsedDate: dInput, "Số lượng": qValue, "Giá": pValue, "Doanh Thu Bông": dtBong,
                        "Đã Thu": statusVal === 'Xong' ? dtBong : 0,
                        "Chi Phí": 0, "Tiền Phải Thu": 0, "Doanh Thu Khác": 0, "Loại DT": "Farm"
                    });
                });
            } else if (entryMode === 'vua') {
                // Vựa Mode
                const shipCost = parseMoney(vuaShipCostInput.value);
                const vattuCost = parseMoney(vuaVattuCostInput.value);
                const packingCost = parseSignedMoney(document.getElementById('vua-packing-cost') ? document.getElementById('vua-packing-cost').value : "0");
                const totalCollect = parseMoney(vuaTotalCollectInput.value);
                const outsideFlowerCost = parseMoney(vuaOutsideFlowerCostInput ? vuaOutsideFlowerCostInput.value : "0");
                const outsideFlowerNote = vuaOutsideFlowerNoteInput ? vuaOutsideFlowerNoteInput.value.trim() : "";
                const items = flowerItemsContainer.querySelectorAll('.flower-item');

                let sumCost = 0;
                items.forEach((item) => {
                    const q = parseFloat(item.querySelector('.fw-qty').value) || 0;
                    const p = parseMoney(item.querySelector('.fw-price').value);
                    sumCost += (q * p);
                });
                const expectedRevenue = packingCost; // User wants Profit recorded as Revenue

                items.forEach((item, index) => {
                    const typeStr = item.querySelector('.fw-type').value || "Bông";
                    const qValue = parseFloat(item.querySelector('.fw-qty').value) || 0;
                    const pValue = parseMoney(item.querySelector('.fw-price').value);
                    const dtBong = qValue * pValue;

                    const tPhaiThuStr = index === 0 ? totalCollect.toString() : "";
                    const dtKhacStr = index === 0 ? expectedRevenue.toString() : "";
                    const daThuStr = (statusVal === 'Xong' && index === 0) ? totalCollect.toString() : "";

                    let chiPhiStr = "";
                    let loaiCPStr = "";

                    if (index === 0 && shipCost > 0) {
                        chiPhiStr = shipCost.toString();
                        loaiCPStr = "Vận Chuyển";
                    }

                    payloadRowsStr.push({
                        "Ngày": dateStr, "Status": statusVal, "Người Mua": buyerVal, "Số lượng": qValue.toString(), "Giá": pValue.toString(), "Doanh Thu Bông": dtBong.toString(), "Phân Loại Bông": typeStr, "Ghi Chú": noteVal,
                        "Đã Thu": daThuStr, "Tiền Phải Thu": tPhaiThuStr, "Ghi Chú Vựa thu": "", "Doanh Thu Khác": dtKhacStr, "Loại DT": "Vựa", "Chi Phí": chiPhiStr, "Loại CP": loaiCPStr, "Ghi Chú Chi Phí": ""
                    });

                    payloadRowsParsed.push({
                        "Ngày": dateStr, "Status": statusVal, "Người Mua": buyerVal, "Phân Loại Bông": typeStr, "Ghi Chú": noteVal, "Loại DT": "Vựa", "Loại CP": loaiCPStr,
                        parsedDate: dInput, "Số lượng": qValue, "Giá": pValue, "Doanh Thu Bông": dtBong,
                        "Đã Thu": (statusVal === 'Xong' && index === 0) ? totalCollect : 0,
                        "Tiền Phải Thu": index === 0 ? totalCollect : 0, "Chi Phí": index === 0 ? shipCost : 0, "Doanh Thu Khác": index === 0 ? expectedRevenue : 0
                    });
                });

                // Add outside flower cost row if greater than 0
                if (outsideFlowerCost > 0) {
                    const noteCP = outsideFlowerNote || "Mua bông ngoài";
                    payloadRowsStr.push({
                        "Ngày": dateStr,
                        "Status": statusVal,
                        "Người Mua": buyerVal,
                        "Số lượng": "0",
                        "Giá": "0",
                        "Doanh Thu Bông": "0",
                        "Phân Loại Bông": "",
                        "Ghi Chú": noteCP,
                        "Đã Thu": "",
                        "Tiền Phải Thu": "",
                        "Ghi Chú Vựa thu": "",
                        "Doanh Thu Khác": "",
                        "Loại DT": "Vựa",
                        "Chi Phí": outsideFlowerCost.toString(),
                        "Loại CP": "Mua Bông",
                        "Ghi Chú Chi Phí": noteCP
                    });

                    payloadRowsParsed.push({
                        "Ngày": dateStr,
                        "Status": statusVal,
                        "Người Mua": buyerVal,
                        "Phân Loại Bông": "",
                        "Ghi Chú": noteCP,
                        "Loại DT": "Vựa",
                        "Loại CP": "Mua Bông",
                        "Ghi Chú Chi Phí": noteCP,
                        parsedDate: dInput,
                        "Số lượng": 0,
                        "Giá": 0,
                        "Doanh Thu Bông": 0,
                        "Đã Thu": 0,
                        "Tiền Phải Thu": 0,
                        "Chi Phí": outsideFlowerCost,
                        "Doanh Thu Khác": 0
                    });
                }
            } else if (entryMode === 'expense') {
                const expItems = expenseItemsContainer.querySelectorAll('.expense-item');

                expItems.forEach(item => {
                    const expType = item.querySelector('.exp-type').value;
                    const expAmount = parseMoney(item.querySelector('.exp-amount').value);
                    const expNote = item.querySelector('.exp-note').value;

                    if (expAmount > 0) {
                        const expClientId = `EXP_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
                        payloadRowsStr.push({
                            "action": "add_expense",
                            "clientId": expClientId,
                            "data": {
                                "Ngày": dateStr,
                                "Status": "Xong",
                                "Người Mua": buyerVal,
                                "Chi Phí": expAmount.toString(),
                                "Loại CP": expType,
                                "Ghi Chú Chi Phí": expNote
                            }
                        });

                        payloadRowsParsed.push({
                            "Ngày": dateStr, "Status": "Xong", "Người Mua": buyerVal, "Chi Phí": expAmount, "Loại CP": expType, "Ghi Chú Chi Phí": expNote,
                            parsedDate: dInput, "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0, "Tiền Phải Thu": 0, "Doanh Thu Khác": 0
                        });
                    }
                });
            }

            // Final check for Vua/Farm mode to add action if missing
            if (entryMode !== 'expense') {
                payloadRowsStr = payloadRowsStr.map(row => ({
                    "action": "add",
                    "data": row
                }));
            }

            if (!isConfigured()) {
                alert("Vui lòng cấu hình WEB_APP_URL! Dữ liệu hiện tại chỉ lưu tạm.");
                payloadRowsParsed.forEach(p => farmData.unshift(p));
                applyFiltersAndRender();
                return;
            }

            let queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');

            // IF EDIT MODE: Delete old row first (or remove from queue if it was offline)
            if (currentEditRowData) {
                const sheetRow = currentEditRowData._sheetRowNumber;
                if (sheetRow) {
                    if (typeof sheetRow === 'string' && sheetRow.startsWith('OFFLINE_')) {
                        // Just filter it out of the local queue
                        queue = queue.filter(item => item.clientId !== sheetRow);
                    } else {
                        // Queue a delete action for the server
                        const context = currentTableTab === 'adjustment' ? 'adjustment' : (currentTableTab === 'expense' ? 'expense' : 'all');
                        queue.push({ action: 'delete', rowNumber: sheetRow, context: context, clientId: "DEL_" + sheetRow });
                    }
                }
                // Remove old row from local data
                const fidx = farmData.indexOf(currentEditRowData);
                if (fidx >= 0) farmData.splice(fidx, 1);
            }

            // Add new rows to queue
            const timestampId = "OFFLINE_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
            payloadRowsStr.forEach((p, pIdx) => {
                // Expense items already carry their own action & clientId; Farm/Vua use timestampId
                const rowClientId = p.clientId || `${timestampId}_${pIdx}`;
                const queueAction = p.action || 'add';
                queue.push({ action: queueAction, payload: p, clientId: rowClientId });

                // Map the clientId to the optimistic parsed row
                if (payloadRowsParsed[pIdx]) {
                    payloadRowsParsed[pIdx]._sheetRowNumber = rowClientId;
                }
            });

            // Save queue
            localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));

            // Optimistic UI update
            payloadRowsParsed.forEach(p => farmData.unshift(p));
            applyFiltersAndRender();
            populateYears();
            if (typeof updateConnectionStatus === 'function') updateConnectionStatus();
            if (document.getElementById('view-report').style.display === 'block') updateDashboard();

            showToast("Đang lưu giao dịch vào danh sách chờ...", "success");

            currentEditRowData = null; // Clear edit mode
            const cancelBtn = document.getElementById('cancel-edit-btn');
            if (cancelBtn) cancelBtn.remove();

            // Clear double-submit guard & reset form inputs
            clearTimeout(_submitGuardTimeout);
            _clearSubmitGuard();
            form.reset();
            document.getElementById('date-input').value = formatDateInput(new Date());

            // Reset flower items container to default single row
            if (flowerItemsContainer) {
                flowerItemsContainer.innerHTML = `
                <div class="flower-item">
                    <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Loại mặt hàng</label>
                        <input type="text" class="fw-type" list="flower-types" placeholder="Tên hoa..." required
                            style="width: 100%; border: 1px solid var(--border-color); border-radius: 4px; padding: 6px;">
                    </div>
                    <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">SL</label>
                        <input type="number" placeholder="0" class="fw-qty" min="0" required>
                    </div>
                    <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Đơn Giá</label>
                        <input type="text" placeholder="0" class="fw-price money-input" required>
                    </div>
                    <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Thành tiền</label>
                        <input type="text" placeholder="0" class="fw-total" readonly style="background: #f1f5f9; color: #0f172a; font-weight: 800; border: 1.5px solid #cbd5e1 !important;">
                    </div>
                    <div class="flower-row-actions">
                        <button type="button" class="add-flower-row-btn" title="Thêm bông"><i class="fa-solid fa-plus"></i></button>
                        <button type="button" class="del-flower-btn" title="Xoá"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            `;
                attachFlowerRowEvents(flowerItemsContainer.querySelector('.flower-item'));
                updateFlowerSummaryTotals();
            }

            if (entryTypeSelect && entryTypeSelect.value === 'vua') {
                setVuaCollectLock(false);
                calculateVuaTotals();
            }

            // Reset expense items container to default single row
            if (expenseItemsContainer) {
                expenseItemsContainer.innerHTML = `
                <div class="expense-item">
                    <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Hạng mục</label>
                        <select class="exp-type" style="border-color: #f87171;">
                            <option value="Chi Phí Khác">Chi Phí Khác</option>
                            <option value="Thuốc">Thuốc</option>
                            <option value="Phân">Phân</option>
                            <option value="Lãi">Lãi</option>
                            <option value="Công">Công</option>
                            <option value="Mua Bông">Mua Bông</option>
                            <option value="Vật Tư KD">Vật Tư KD</option>
                            <option value="Vận Chuyển">Vận Chuyển</option>
                            <option value="Expensed">Expensed</option>
                        </select>
                    </div>
                    <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Số tiền</label>
                        <input type="text" placeholder="0" class="exp-amount money-input" required style="border-color: #f87171; color: #b91c1c; font-weight: bold;">
                    </div>
                    <div class="form-group" style="margin: 0;">
                        <label style="font-size: 0.7rem; color: #64748b; font-weight: 700;">Ghi chú chi tiết</label>
                        <input type="text" placeholder="Nhập ghi chú..." class="exp-note" style="border-color: #f87171;">
                    </div>
                    <button type="button" class="del-expense-btn" title="Xoá"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            `;
                attachExpenseRowEvents(expenseItemsContainer.querySelector('.expense-item'));
            }

            if (entryTypeSelect) {
                entryTypeSelect.dispatchEvent(new Event('change'));
            }

            // Asynchronously process the queue in the background
            processSyncQueue();
        });
    }

    // Load More
    const loadMoreBtnEl = document.getElementById('load-more-btn');
    if (loadMoreBtnEl) {
        loadMoreBtnEl.addEventListener('click', () => {
            currentLimit += 20;
            applyFiltersAndRender();
        });
    }
    document.querySelectorAll('.table-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentLimit = 20;
        });
    });

    // Export utilities to window for Chatbot access
    window.utils = {
        getToken,
        parseMoney,
        formatDateInput,
        formatCurrency,
        formatMoneyStr,
        excelToJsDate,
        formatDateVietnamese
    };

    window.showToast = function (message, type, duration) {
        type = type || 'info';
        duration = duration || 3000;
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        const icons = { success: '✅', error: '❌', info: 'ℹ️' };
        toast.className = 'toast toast-' + type;
        toast.innerHTML = (icons[type] || 'ℹ️') + ' ' + message;
        container.appendChild(toast);
        requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 350);
        }, duration);
    };

    // Swipe-to-Delete
    (function () {
        const tb = document.getElementById('table-body');
        if (!tb) return;
        let sx = 0, sy = 0;
        const THRESH = 80;
        tb.addEventListener('touchstart', function (e) {
            const row = e.target.closest('tr');
            if (!row) return;
            sx = e.touches[0].clientX;
            sy = e.touches[0].clientY;
            row._sx = sx;
        }, { passive: true });
        tb.addEventListener('touchmove', function (e) {
            const row = e.target.closest('tr');
            if (!row || !row._sx) return;
            const dx = e.touches[0].clientX - row._sx;
            const dy = e.touches[0].clientY - sy;
            if (Math.abs(dy) > Math.abs(dx)) return;
            if (dx < -10) {
                const p = Math.min(Math.abs(dx) / THRESH, 1);
                row.style.opacity = String(1 - p * 0.4);
                row.style.transform = 'translateX(' + dx + 'px)';
            }
        }, { passive: true });
        tb.addEventListener('touchend', function (e) {
            const row = e.target.closest('tr');
            if (!row || !row._sx) return;
            const dx = e.changedTouches[0].clientX - row._sx;
            row._sx = 0;
            if (dx < -THRESH) {
                const btn = row.querySelector('.action-btn[data-row-index]');
                if (btn) {
                    row.style.transition = 'transform 0.25s, opacity 0.25s';
                    row.style.transform = 'translateX(-100%)';
                    row.style.opacity = '0';
                    setTimeout(() => btn.click(), 200);
                    setTimeout(() => { row.style.transition = ''; row.style.transform = ''; row.style.opacity = ''; }, 500);
                    return;
                }
            }
            row.style.transition = 'transform 0.2s, opacity 0.2s';
            row.style.transform = '';
            row.style.opacity = '';
            setTimeout(() => { row.style.transition = ''; }, 220);
        }, { passive: true });
    })();

    // --- FINAL INITIALIZATION ---
    loadFromCache();
    currentLimit = 20;

    // Restore saved view on load (Centralized initialization)
    let savedView = localStorage.getItem("active_app_view") || 'todo';
    if (savedView === 'books' || savedView === 'multiyear') {
        savedView = 'todo';
    }
    switchView(savedView);

    if (entryTypeSelect) {
        entryTypeSelect.dispatchEvent(new Event("change"));
    }

    const syncBtn = document.getElementById('sync-gsheet-btn');
    if (syncBtn) {
        syncBtn.addEventListener('click', () => {
            if (!isAuthorizedForSync()) {
                console.log("Sync skipped: Read-only access");
                return;
            }
            syncData();
        });
    }

    // --- AUTO-SYNC ON STARTUP ---
    const role = getRole();
    if (role && syncBtn) {
        setTimeout(() => {
            console.log("Auto-syncing data for role:", role);
            // Kích hoạt sync trực tiếp thay vì click button (vì button có thể bị ẩn với EMP_LV2)
            syncData();
        }, 800);
    }
    // --- RECEIPT EXPORT LOGIC ---

    // Helper: parse "YYYY-MM-DD" date input value to start-of-day timestamp
    function parseDateInputToTs(val) {
        if (!val) return null;
        const [y, m, d] = val.split('-').map(Number);
        if (!y || !m || !d) return null;
        return new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
    }

    // Helper: convert dd/mm/yyyy string -> timestamp
    function parseDdMmYyyyToTs(dateStr) {
        if (!dateStr) return null;
        const parts = dateStr.split('/');
        if (parts.length !== 3) return null;
        const [dd, mm, yyyy] = parts.map(Number);
        return new Date(yyyy, mm - 1, dd, 0, 0, 0, 0).getTime();
    }

    // Update the summary label in the filter panel
    function updateInvoiceDateFilterSummary() {
        const summaryEl = document.getElementById('invoice-date-filter-summary');
        if (!summaryEl) return;
        const fromVal = (document.getElementById('invoice-date-from') || {}).value;
        const toVal = (document.getElementById('invoice-date-to') || {}).value;
        if (!fromVal && !toVal) {
            summaryEl.innerHTML = '<i class="fa-solid fa-circle-info"></i> Đang hiển thị tất cả các ngày';
            summaryEl.style.color = '#94a3b8';
        } else {
            const fromStr = fromVal ? fromVal.split('-').reverse().join('/') : '...';
            const toStr = toVal ? toVal.split('-').reverse().join('/') : '...';
            summaryEl.innerHTML = `<i class="fa-solid fa-filter"></i> Lọc từ <b>${fromStr}</b> đến <b>${toStr}</b>`;
            summaryEl.style.color = '#6366f1';
        }
    }

    async function processSettleCumulative(endDateStr, debtAmount) {
        if (!isAuthorizedForDebt()) {
            alert("Bạn không có quyền thực hiện thanh toán!");
            return;
        }
        if (!currentSelectedBuyer) return;

        const rawInput = await showPaymentModal(
            `Gạch nợ lũy kế đến ngày ${endDateStr}`,
            `Số tiền nợ lũy kế cần thu: <b>${formatCurrency(debtAmount)}</b>\n\nNhập số tiền thực thu hôm nay:`,
            formatMoneyStr(debtAmount)
        );

        if (rawInput === null) return; // Cancel

        const amountToPay = parseMoney(rawInput);
        if (amountToPay <= 0) {
            alert("Số tiền không hợp lệ.");
            return;
        }

        if (!confirm(`Xác nhận GẠCH TOÀN BỘ toa nợ lũy kế từ trước đến ngày ${endDateStr} của ${currentSelectedBuyer.name}?\nSố tiền thực thu hôm nay sẽ là: ${formatCurrency(amountToPay)}.`)) return;

        if (!isConfigured()) {
            alert("Vui lòng cấu hình WEB_APP_URL!");
            return;
        }

        try {
            const now = new Date();
            const todayStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
            const buyerName = currentSelectedBuyer.name;
            const buyerLoaiDT = currentSelectedBuyer.isVua ? "Vựa" : "Farm";
            const endParts = String(endDateStr || '').split('/');
            const endYr = endParts[2] ? (endParts[2].length === 2 ? 2000 + parseInt(endParts[2], 10) : parseInt(endParts[2], 10)) : now.getFullYear();
            const endDateObj = endParts.length === 3 ? new Date(endYr, parseInt(endParts[1], 10) - 1, parseInt(endParts[0], 10), 23, 59, 59, 999) : now;
            const tag = `[Gạch toa lũy kế ngày ${todayStr}]`;

            (farmData || []).forEach(r => {
                if (String(r["Người Mua"] || "Khách Lẻ").trim() === buyerName &&
                    String(r["Status"] || "").trim().toLowerCase() !== "xong" &&
                    r.parsedDate && r.parsedDate <= endDateObj) {
                    r["Status"] = "Xong";
                    r["Ghi Chú thu"] = appendTagToThuNote(r["Ghi Chú thu"], tag);
                }
            });

            const bgId = enqueueDebtBgAction('settleCumulative', {
                action: "settleCumulative",
                buyerName: buyerName,
                endDateStr: endDateStr,
                amount: amountToPay
            });

            farmData.unshift({
                _sheetRowNumber: bgId,
                "Ngày": todayStr,
                "Status": "Xong",
                "Người Mua": buyerName,
                "Số lượng": 0, "Giá": 0, "Doanh Thu Bông": 0, "Phân Loại Bông": "",
                "Ghi Chú": `Gạch nợ lũy kế đến ${endDateStr}`,
                "Đã Thu": amountToPay,
                "Tiền Phải Thu": 0, "Ghi Chú thu": "", "Doanh Thu Khác": 0,
                "Loại DT": buyerLoaiDT, "Chi Phí": 0, "Loại CP": "", "Ghi Chú Chi Phí": "",
                parsedDate: new Date(now.getFullYear(), now.getMonth(), now.getDate())
            });

            window.closeReceipt();
            showToast(`Đã chốt gạch nợ lũy kế của ${buyerName} — Đang lưu ngầm!`, "success");
            refreshAllDebtViewsInstant();
        } catch (err) {
            console.error(err);
            alert("Lỗi khi xử lý gạch nợ lũy kế: " + err.message);
        }
    }

    // Attach delegated click listener once during DOM setup
    const receiptItemsBody = document.getElementById('receipt-items-body');
    if (receiptItemsBody) {
        receiptItemsBody.addEventListener('click', async (e) => {
            const btn = e.target.closest('.btn-settle-cumulative');
            if (btn) {
                const endDateStr = btn.getAttribute('data-enddate');
                const debtAmount = parseFloat(btn.getAttribute('data-debt')) || 0;
                await processSettleCumulative(endDateStr, debtAmount);
            }
        });
    }

    window.showReceipt = function () {
        if (!currentSelectedBuyer) return;

        const modal = document.getElementById('receipt-modal');
        const itemsBody = document.getElementById('receipt-items-body');

        // Đọc bộ lọc ngày
        const fromVal = (document.getElementById('invoice-date-from') || {}).value;
        const toVal = (document.getElementById('invoice-date-to') || {}).value;
        const fromTs = parseDateInputToTs(fromVal);
        const toTs = toVal ? parseDateInputToTs(toVal) + 86399999 : null; // end of day

        // Lọc giao dịch theo khoảng ngày và checkbox được chọn (nếu có)
        const allTx = currentSelectedBuyer.transactions;
        let filteredTx = allTx.filter(t => {
            const ts = t.rawDate;
            if (fromTs !== null && ts < fromTs) return false;
            if (toTs !== null && ts > toTs) return false;
            return true;
        });

        const checkedBoxes = Array.from(document.querySelectorAll('.tx-select-checkbox:checked'));
        if (checkedBoxes.length > 0) {
            const checkedKeys = checkedBoxes.map(cb => cb.getAttribute('data-txkey'));
            filteredTx = filteredTx.filter(t => checkedKeys.includes(t.key));
        }

        // Tính toán nợ cũ mang sang (các giao dịch diễn ra trước khoảng ngày lọc)
        let oldDebt = 0;
        if (fromTs !== null) {
            allTx.forEach(t => {
                if (t.rawDate < fromTs) {
                    oldDebt += ((t.totalExpected || 0) - (t.paid || 0));
                }
            });
        }

        // Tính toán số liệu phát sinh trong kỳ
        let periodQty = 0;
        let periodTotal = 0;
        let periodPaid = 0;

        filteredTx.forEach(t => {
            periodQty += (t.totalQty || 0);
            periodTotal += (t.totalExpected || 0);
            periodPaid += (t.paid || 0);
        });

        const accumulatedDebt = oldDebt + periodTotal - periodPaid;

        // Cập nhật thông tin chung
        document.getElementById('receipt-customer-name').innerText = currentSelectedBuyer.name;
        document.getElementById('receipt-id').innerText = "Số: INV-" + Date.now().toString().slice(-6);

        // Hiển thị khoảng ngày trên hóa đơn
        const receiptDateEl = document.getElementById('receipt-date');
        if (fromVal || toVal) {
            const fromStr = fromVal ? fromVal.split('-').reverse().join('/') : '...';
            const toStr = toVal ? toVal.split('-').reverse().join('/') : '...';
            receiptDateEl.innerText = `${fromStr} → ${toStr}`;
        } else {
            receiptDateEl.innerText = formatDateVN(new Date());
        }

        if (filteredTx.length === 0) {
            itemsBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:#94a3b8; padding: 20px; font-style: italic;">Không có giao dịch nào trong khoảng ngày này.</td></tr>`;
            document.getElementById('receipt-summary-qty').innerText = "0 bông";
            document.getElementById('receipt-summary-period-total').innerText = formatCurrency(0);
            document.getElementById('receipt-summary-period-paid').innerText = formatCurrency(0);
            document.getElementById('receipt-summary-accumulated-debt').innerText = formatCurrency(accumulatedDebt);
            modal.style.display = 'flex';
            return;
        }

        // Đổ dữ liệu mặt hàng, chèn dòng tổng kết khi có giao dịch đã thu (t.paid > 0)
        itemsBody.innerHTML = '';

        // Sắp xếp theo ngày tăng dần
        const sortedFilteredTx = [...filteredTx].sort((a, b) => a.rawDate - b.rawDate);

        let runningTotalExpected = 0;
        let runningPaid = 0;

        // Tìm ngày thanh toán lớn nhất trong danh sách sao kê lọc để chỉ cho phép gạch lũy kế tại ngày đó
        let latestPaymentTxDate = 0;
        sortedFilteredTx.forEach(t => {
            if (t.paid > 0) {
                latestPaymentTxDate = Math.max(latestPaymentTxDate, t.rawDate);
            }
        });

        sortedFilteredTx.forEach(t => {
            // Tích lũy dồn cộng
            runningTotalExpected += (t.totalExpected || 0);
            runningPaid += (t.paid || 0);

            const row = document.createElement('tr');
            const summary = t.lines
                .filter(l => l.qty > 0)
                .map(l => {
                    if (currentSelectedBuyer && currentSelectedBuyer.isVua) {
                        return `${l.qty} ${l.flowerType}`;
                    }
                    const shortPrice = l.price >= 1000 ? (l.price / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'k' : l.price;
                    return `${l.qty} ${l.flowerType} x ${shortPrice}`;
                }).join(', ');

            // Định dạng lại ngày từ DD/MM/YYYY sang DD/MM/YY
            let shortDateWithYear = t.dateStr;
            if (t.dateStr.length >= 10) {
                const parts = t.dateStr.split('/');
                if (parts.length === 3) {
                    shortDateWithYear = `${parts[0]}/${parts[1]}/${parts[2].slice(-2)}`;
                }
            }

            const paymentItems = t.paymentItems || [];
            const paymentDetailsHtml = paymentItems.length > 0
                ? paymentItems.map(p => {
                    const reason = escapeHtmlAttr(p.note || 'Thanh toán');
                    return `<div style="font-size: 0.75rem; color: #059669; margin-top: 2px; font-weight: 600;">✅ Đã thu: <b>${formatCurrency(p.amount)}</b> — <span>${reason}</span></div>`;
                }).join('')
                : (t.paid > 0 ? `<div style="font-size: 0.75rem; color: #059669; margin-top: 2px;">✅ Đã thu: ${formatCurrency(t.paid)}</div>` : '');

            const advanceItems = t.advanceItems || [];
            const advanceDetailsHtml = advanceItems.length > 0
                ? advanceItems.map(a => `<div style="font-size: 0.78rem; color: #be123c; margin-top: 2px; font-weight: 700;">💸 ${escapeHtmlAttr(a.note || 'Khách ứng tiền')}: <b>+${formatCurrency(a.amount)}</b></div>`).join('')
                : '';

            const emptySummaryFallback = advanceItems.length > 0
                ? ''
                : (paymentItems.length > 0
                    ? `<span style="color:#0284c7; font-weight:600; font-size:0.82rem;">Thu tiền / Cấn trừ công nợ</span>`
                    : `<span style="color:#94a3b8; font-style:italic;">Không mua hoa (Chỉ trả tiền)</span>`);

            row.innerHTML = `
                <td style="color: #64748b; font-size: 0.8rem;">${shortDateWithYear}</td>
                <td style="word-break: break-word; white-space: normal;">
                    ${summary ? `<div>${summary}</div>` : (emptySummaryFallback ? `<div>${emptySummaryFallback}</div>` : '')}
                    ${advanceDetailsHtml}
                    ${paymentDetailsHtml}
                </td>
                <td style="text-align: right; font-weight: 700;">${formatCurrency(t.totalExpected)}</td>
            `;
            itemsBody.appendChild(row);

            // Chỉ tổng kết khi có phần đã thu (t.paid > 0)
            if (t.paid > 0) {
                const subtotalRow = document.createElement('tr');
                subtotalRow.style.cssText = 'background: linear-gradient(90deg, #f0f4ff 0%, #e8eeff 100%); border-top: 2px solid #6366f1;';
                const runningDebt = runningTotalExpected - runningPaid;

                subtotalRow.innerHTML = `
                    <td colspan="3" style="padding: 6px 10px 5px 10px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 4px;">
                            <span style="font-weight: 800; font-size: 0.82rem; color: #4f46e5; display: flex; align-items: center; gap: 5px;">
                                <i class="fa-solid fa-coins"></i>Cộng dồn đến ngày ${shortDateWithYear}
                            </span>
                            <span style="font-weight: 900; font-size: 0.95rem; color: #4f46e5; white-space: nowrap;">
                                ${formatCurrency(runningTotalExpected)}
                            </span>
                        </div>
                        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 3px;">
                            <span style="font-size: 0.75rem; font-weight: 700; color: #059669;">✅ Tổng đã thu: ${formatCurrency(runningPaid)}</span>
                            ${runningDebt > 0 ? (
                        t.rawDate === latestPaymentTxDate ? `
                                    <span class="btn-settle-cumulative" data-enddate="${t.dateStr}" data-debt="${runningDebt}"
                                        style="font-size: 0.82rem; font-weight: 800; color: #ef4444; cursor: pointer; padding: 2px 6px; border-radius: 4px; border: 1px dashed rgba(239, 68, 68, 0.4); background: rgba(239, 68, 68, 0.05); transition: all 0.2s; display: inline-flex; align-items: center; gap: 4px;"
                                        onmouseover="this.style.background='rgba(239, 68, 68, 0.15)'; this.style.borderColor='rgba(239, 68, 68, 0.8)';"
                                        onmouseout="this.style.background='rgba(239, 68, 68, 0.05)'; this.style.borderColor='rgba(239, 68, 68, 0.4)';"
                                        title="Nhấp để gạch nợ lũy kế đến ngày này">
                                        🔴 Còn nợ: ${formatCurrency(runningDebt)} <i class="fa-solid fa-check-double" style="font-size: 0.75rem; margin-left: 2px;"></i>
                                    </span>
                                ` : `
                                    <span style="font-size: 0.78rem; font-weight: 700; color: #ef4444; display: inline-flex; align-items: center; gap: 4px;">
                                        🔴 Còn nợ: ${formatCurrency(runningDebt)}
                                    </span>
                                `
                    ) : '<span style="font-size: 0.75rem; font-weight: 700; color: #059669;">✅ Đã thanh toán hết</span>'}
                        </div>
                    </td>
                `;
                itemsBody.appendChild(subtotalRow);

                // Khoảng trống mỏng sau dòng tổng kết
                const spacerRow = document.createElement('tr');
                spacerRow.innerHTML = `<td colspan="3" style="padding: 3px 0; background: transparent;"></td>`;
                itemsBody.appendChild(spacerRow);
            }
        });

        document.getElementById('receipt-summary-qty').innerText = formatNumber(periodQty) + " bông";
        document.getElementById('receipt-summary-period-total').innerText = formatCurrency(periodTotal);
        document.getElementById('receipt-summary-period-paid').innerText = formatCurrency(periodPaid);
        document.getElementById('receipt-summary-accumulated-debt').innerText = formatCurrency(accumulatedDebt);

        modal.style.display = 'flex';
    };

    window.closeReceipt = function () {
        document.getElementById('receipt-modal').style.display = 'none';
    };

    window.downloadPDF = function () {
        const element = document.querySelector('.receipt-paper');
        const buyerName = currentSelectedBuyer ? currentSelectedBuyer.name : 'KhachHang';
        const dateStr = new Date().toLocaleDateString('vi-VN').replace(/\//g, '-');

        const opt = {
            margin: 10,
            filename: `HoaDon_${buyerName}_${dateStr}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, letterRendering: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'legacy'] }
        };

        // Hiện thông báo đang xử lý
        const btn = event.currentTarget;
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang tạo PDF...';
        btn.disabled = true;

        html2pdf().set(opt).from(element).save().then(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }).catch(err => {
            console.error("PDF Export Error:", err);
            alert("Có lỗi khi xuất PDF. Hãy thử dùng nút 'In Máy In' thay thế.");
            btn.innerHTML = originalText;
            btn.disabled = false;
        });
    };

    window.generateDebtTextContent = function () {
        if (!currentSelectedBuyer) return "";

        const fromVal = (document.getElementById('invoice-date-from') || {}).value;
        const toVal = (document.getElementById('invoice-date-to') || {}).value;
        const fromTs = parseDateInputToTs(fromVal);
        const toTs = toVal ? parseDateInputToTs(toVal) + 86399999 : null;

        const allTx = currentSelectedBuyer.transactions || [];
        let filteredTx = allTx.filter(t => {
            const ts = t.rawDate;
            if (fromTs !== null && ts < fromTs) return false;
            if (toTs !== null && ts > toTs) return false;
            return true;
        });

        // Kiểm tra xem có checkbox ngày nào đang được chọn không (select box chọn từng ngày / nhiều ngày)
        const checkedBoxes = Array.from(document.querySelectorAll('.tx-select-checkbox:checked'));
        if (checkedBoxes.length > 0) {
            const checkedKeys = checkedBoxes.map(cb => cb.getAttribute('data-txkey'));
            filteredTx = filteredTx.filter(t => checkedKeys.includes(t.key));
        }

        let oldDebt = 0;
        if (fromTs !== null) {
            allTx.forEach(t => {
                if (t.rawDate < fromTs) {
                    oldDebt += ((t.totalExpected || 0) - (t.paid || 0));
                }
            });
        }

        let periodTotal = 0;
        let periodPaid = 0;

        filteredTx.forEach(t => {
            periodTotal += (t.totalExpected || 0);
            periodPaid += (t.paid || 0);
        });

        const accumulatedDebt = oldDebt + periodTotal - periodPaid;
        const buyerName = currentSelectedBuyer.name;
        const divider = `--------------------------`;

        let textResult = `${buyerName}\n${divider}\n`;

        if (filteredTx.length === 0) {
            textResult += `(Không có giao dịch phát sinh)\n`;
        } else {
            const sortedTx = [...filteredTx].sort((a, b) => a.rawDate - b.rawDate);
            sortedTx.forEach(t => {
                let shortDate = t.dateStr;
                if (t.dateStr && t.dateStr.length >= 10) {
                    const parts = t.dateStr.split('/');
                    if (parts.length === 3) shortDate = `${parts[0]}/${parts[1]}/${parts[2].slice(-2)}`;
                }

                const paymentItems = t.paymentItems || [];
                const formatPaidLinesText = () => {
                    if (paymentItems.length > 0) {
                        return paymentItems.map(p => {
                            const reason = (p.note || '').trim();
                            return reason
                                ? `✅ Đã thu: ${formatCurrency(p.amount)} (${reason})\n`
                                : `✅ Đã thu: ${formatCurrency(p.amount)}\n`;
                        }).join('');
                    }
                    if (t.paid > 0) {
                        return `✅ Đã thu: ${formatCurrency(t.paid)}\n`;
                    }
                    return '';
                };

                textResult += `🗓️ Ngày ${shortDate}:\n`;
                const lines = (t.lines || []).filter(l => l.qty > 0);
                const advItems = t.advanceItems || [];
                if (lines.length > 0 || advItems.length > 0) {
                    lines.forEach(l => {
                        if (currentSelectedBuyer.isVua) {
                            textResult += `  - ${l.qty} ${l.flowerType}\n`;
                        } else {
                            const priceVal = l.price || 0;
                            const shortPrice = priceVal >= 1000
                                ? (priceVal / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'k'
                                : priceVal + ' ₫';
                            const lineTotal = l.total || (l.qty * priceVal);
                            textResult += `  - ${l.qty} ${l.flowerType} x ${shortPrice} = ${formatCurrency(lineTotal)}\n`;
                        }
                    });
                    advItems.forEach(a => {
                        textResult += `  - 💸 ${a.note || 'Khách ứng tiền'}: ${formatCurrency(a.amount)}\n`;
                    });
                    textResult += `Tổng ngày ${shortDate}: ${formatCurrency(t.totalExpected)}\n`;
                    textResult += formatPaidLinesText();
                    textResult += `\n`;
                } else {
                    textResult += formatPaidLinesText();
                    textResult += `\n`;
                }
            });
        }

        textResult += `${divider}\n`;
        if (fromTs !== null && oldDebt !== 0) {
            textResult += `Nợ cũ: ${formatCurrency(oldDebt)}\n`;
        }
        textResult += `Tổng tiền: ${formatCurrency(periodTotal)}\n`;
        if (periodPaid > 0) {
            textResult += `Đã thanh toán: ${formatCurrency(periodPaid)}\n`;
        }
        if (oldDebt !== 0 || periodPaid > 0 || accumulatedDebt > 0) {
            textResult += `Còn Nợ: ${formatCurrency(accumulatedDebt)}\n`;
        }
        textResult += `${divider}`;

        return textResult;
    };

    window.openExportDebtTextModal = function () {
        if (!currentSelectedBuyer) {
            if (typeof showToast === 'function') {
                showToast("Vui lòng chọn khách hàng để xuất toa phải thu.", "info");
            } else {
                alert("Vui lòng chọn khách hàng để xuất toa phải thu.");
            }
            return;
        }

        const modal = document.getElementById('export-text-modal');
        if (!modal) return;

        const titleEl = document.getElementById('export-text-title');
        const descEl = document.getElementById('export-text-desc');

        if (titleEl) {
            titleEl.innerText = "Xuất Toa Phải Thu (Gửi Khách)";
        }
        if (descEl) {
            const safeName = String(currentSelectedBuyer.name).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const checkedBoxes = Array.from(document.querySelectorAll('.tx-select-checkbox:checked'));
            if (checkedBoxes.length > 0) {
                descEl.innerHTML = `Dưới đây là chi tiết toa hàng / nợ phải thu của khách hàng <b>${safeName}</b> cho <b>${checkedBoxes.length} ngày đã chọn</b>, bạn có thể bấm <b>Sao chép</b> để gửi qua Zalo, Messenger hoặc SMS:`;
            } else {
                descEl.innerHTML = `Dưới đây là chi tiết toa hàng / nợ phải thu của khách hàng <b>${safeName}</b>, bạn có thể bấm <b>Sao chép</b> để gửi qua Zalo, Messenger hoặc SMS:`;
            }
        }

        const contentTextarea = document.getElementById('export-text-content');
        if (contentTextarea) {
            contentTextarea.value = window.generateDebtTextContent();
        }

        modal.style.display = 'flex';
    };

    const btnExportReceipt = document.getElementById('btn-export-receipt');
    if (btnExportReceipt) {
        btnExportReceipt.addEventListener('click', showReceipt);
    }

    const btnExportDebtText = document.getElementById('btn-export-debt-text');
    if (btnExportDebtText) {
        btnExportDebtText.addEventListener('click', window.openExportDebtTextModal);
    }

    // --- BỘ LỌC NGÀY XUẤT HÓA ĐƠN ---
    const invoiceDateFrom = document.getElementById('invoice-date-from');
    const invoiceDateTo = document.getElementById('invoice-date-to');

    // Toggle logic for date filter panel
    const btnToggleFilter = document.getElementById('btn-toggle-date-filter');
    const filterContainer = document.getElementById('invoice-date-filter');
    const iconToggleFilter = document.getElementById('icon-toggle-filter');

    if (btnToggleFilter && filterContainer) {
        btnToggleFilter.addEventListener('click', () => {
            const isHidden = filterContainer.style.display === 'none';
            if (isHidden) {
                filterContainer.style.display = 'block';
                if (iconToggleFilter) iconToggleFilter.style.transform = 'rotate(180deg)';
                btnToggleFilter.style.borderColor = '#6366f1';
                btnToggleFilter.style.color = '#4f46e5';
                btnToggleFilter.style.background = '#f5f3ff';
            } else {
                filterContainer.style.display = 'none';
                if (iconToggleFilter) iconToggleFilter.style.transform = 'rotate(0deg)';
                btnToggleFilter.style.borderColor = '#cbd5e1';
                btnToggleFilter.style.color = '#475569';
                btnToggleFilter.style.background = 'white';
            }
        });
    }

    function clearActiveQuickButtons() {
        document.querySelectorAll('.btn-quick-date').forEach(btn => {
            btn.classList.remove('active');
        });
    }

    function setQuickDateRange(fromYmd, toYmd, activeBtnId) {
        if (invoiceDateFrom) invoiceDateFrom.value = fromYmd || '';
        if (invoiceDateTo) invoiceDateTo.value = toYmd || '';

        // Cập nhật class active cho nút tương ứng
        document.querySelectorAll('.btn-quick-date').forEach(btn => {
            if (btn.id === activeBtnId) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        updateInvoiceDateFilterSummary();

        // Tự động cập nhật danh sách và số liệu tổng hợp nếu đang xem chi tiết hóa đơn
        if (currentSelectedBuyer) {
            showDebtDetail(currentSelectedBuyer);
        }
    }

    // Khởi tạo summary label khi trang load
    updateInvoiceDateFilterSummary();

    // Cập nhật summary và xóa trạng thái nút nhanh khi thay đổi ngày thủ công
    if (invoiceDateFrom) {
        invoiceDateFrom.addEventListener('change', () => {
            clearActiveQuickButtons();
            updateInvoiceDateFilterSummary();
            if (currentSelectedBuyer) {
                showDebtDetail(currentSelectedBuyer);
            }
        });
    }
    if (invoiceDateTo) {
        invoiceDateTo.addEventListener('change', () => {
            clearActiveQuickButtons();
            updateInvoiceDateFilterSummary();
            if (currentSelectedBuyer) {
                showDebtDetail(currentSelectedBuyer);
            }
        });
    }

    // Nút "Hôm nay"
    const btnQuickToday = document.getElementById('btn-quick-today');
    if (btnQuickToday) {
        btnQuickToday.addEventListener('click', () => {
            const today = new Date();
            const y = today.getFullYear();
            const m = String(today.getMonth() + 1).padStart(2, '0');
            const d = String(today.getDate()).padStart(2, '0');
            const ymd = `${y}-${m}-${d}`;
            setQuickDateRange(ymd, ymd, 'btn-quick-today');
        });
    }

    // Nút "Gần nhất" (Ngày giao dịch gần nhất của khách)
    const btnQuickLatest = document.getElementById('btn-quick-latest');
    if (btnQuickLatest) {
        btnQuickLatest.addEventListener('click', () => {
            if (!currentSelectedBuyer || !currentSelectedBuyer.transactions || currentSelectedBuyer.transactions.length === 0) {
                alert("Hãy chọn một khách hàng trước.");
                return;
            }
            const latestTx = currentSelectedBuyer.transactions.reduce((max, t) => t.rawDate > max.rawDate ? t : max, currentSelectedBuyer.transactions[0]);
            const date = new Date(latestTx.rawDate);
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            const ymd = `${y}-${m}-${d}`;
            setQuickDateRange(ymd, ymd, 'btn-quick-latest');
        });
    }

    // Nút "Xa nhất" (Ngày giao dịch đầu tiên của khách)
    const btnQuickEarliest = document.getElementById('btn-quick-earliest');
    if (btnQuickEarliest) {
        btnQuickEarliest.addEventListener('click', () => {
            if (!currentSelectedBuyer || !currentSelectedBuyer.transactions || currentSelectedBuyer.transactions.length === 0) {
                alert("Hãy chọn một khách hàng trước.");
                return;
            }
            const earliestTx = currentSelectedBuyer.transactions.reduce((min, t) => t.rawDate < min.rawDate ? t : min, currentSelectedBuyer.transactions[0]);
            const date = new Date(earliestTx.rawDate);
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            const ymd = `${y}-${m}-${d}`;
            setQuickDateRange(ymd, '', 'btn-quick-earliest');
        });
    }

    // Nút "Tháng này"
    const btnQuickMonth = document.getElementById('btn-quick-month');
    if (btnQuickMonth) {
        btnQuickMonth.addEventListener('click', () => {
            const today = new Date();
            const y = today.getFullYear();
            const m = today.getMonth();
            const firstDay = new Date(y, m, 1);
            const lastDay = new Date(y, m + 1, 0);

            const fY = firstDay.getFullYear();
            const fM = String(firstDay.getMonth() + 1).padStart(2, '0');
            const fD = String(firstDay.getDate()).padStart(2, '0');

            const lY = lastDay.getFullYear();
            const lM = String(lastDay.getMonth() + 1).padStart(2, '0');
            const lD = String(lastDay.getDate()).padStart(2, '0');

            setQuickDateRange(`${fY}-${fM}-${fD}`, `${lY}-${lM}-${lD}`, 'btn-quick-month');
        });
    }

    // Nút "Tất cả" - xóa bộ lọc ngày
    const btnClearDateFilter = document.getElementById('btn-clear-date-filter');
    if (btnClearDateFilter) {
        btnClearDateFilter.addEventListener('click', () => {
            setQuickDateRange('', '', null);
        });
    }


    // Fullscreen Chart Logic
    const btnFullscreenMonthly = document.getElementById('btn-fullscreen-monthly-chart');
    const monthlyChartWrapper = document.getElementById('monthly-chart-wrapper');

    if (btnFullscreenMonthly && monthlyChartWrapper) {
        const chartContainer = monthlyChartWrapper.querySelector('.chart-container');
        let isFakeFullscreen = false;

        btnFullscreenMonthly.addEventListener('click', () => {
            if (!isFakeFullscreen) {
                isFakeFullscreen = true;

                if (screen.orientation && screen.orientation.lock) {
                    screen.orientation.lock('landscape').catch(e => console.log(e));
                }

                btnFullscreenMonthly.innerHTML = '<i class="fa-solid fa-compress"></i> <span>Thu Nhỏ</span>';

                // CSS fake fullscreen
                monthlyChartWrapper.classList.add('force-fullscreen-mode');
                monthlyChartWrapper.style.setProperty('position', 'fixed', 'important');
                monthlyChartWrapper.style.setProperty('z-index', '9999999', 'important');
                monthlyChartWrapper.style.setProperty('margin', '0', 'important');
                // Hide title and float the toggle button
                const wrapperHeader = monthlyChartWrapper.querySelector('div[style*="justify-content: space-between"]');
                if (wrapperHeader) {
                    const titleH2 = wrapperHeader.querySelector('h2');
                    if (titleH2) titleH2.style.display = 'none';
                    wrapperHeader.style.setProperty('position', 'absolute', 'important');
                    wrapperHeader.style.setProperty('top', '10px', 'important');
                    wrapperHeader.style.setProperty('right', '10px', 'important');
                    wrapperHeader.style.setProperty('z-index', '10', 'important');
                    wrapperHeader.style.setProperty('margin', '0', 'important');
                }

                // Force landscape visually if in portrait mode
                const updateFullscreenSize = () => {
                    const vW = window.innerWidth;
                    const vH = window.innerHeight;

                    if (vH > vW) {
                        // Portrait orientation -> Rotate to Landscape
                        monthlyChartWrapper.style.setProperty('width', vH + 'px', 'important');
                        monthlyChartWrapper.style.setProperty('height', vW + 'px', 'important');
                        monthlyChartWrapper.style.setProperty('top', '0', 'important');
                        monthlyChartWrapper.style.setProperty('left', '100%', 'important');
                        monthlyChartWrapper.style.setProperty('transform', 'rotate(90deg)', 'important');
                        monthlyChartWrapper.style.setProperty('transform-origin', 'top left', 'important');
                    } else {
                        // Already Landscape
                        monthlyChartWrapper.style.setProperty('width', '100vw', 'important');
                        monthlyChartWrapper.style.setProperty('height', '100vh', 'important');
                        monthlyChartWrapper.style.setProperty('top', '0', 'important');
                        monthlyChartWrapper.style.setProperty('left', '0', 'important');
                        monthlyChartWrapper.style.setProperty('transform', 'none', 'important');
                        monthlyChartWrapper.style.setProperty('transform-origin', 'initial', 'important');
                    }

                    setTimeout(() => {
                        const canvas = document.getElementById('monthlyCombinedChart');
                        const container = canvas ? canvas.parentElement : null;
                        if (canvas && container && typeof monthlyCombinedChartInstance !== 'undefined' && monthlyCombinedChartInstance) {
                            canvas.style.setProperty('width', '100%', 'important');
                            canvas.style.setProperty('height', '100%', 'important');
                            monthlyCombinedChartInstance.resize(container.offsetWidth, container.offsetHeight);
                            monthlyCombinedChartInstance.update('none');
                        }
                    }, 300);
                };

                updateFullscreenSize();
                window.addEventListener('resize', updateFullscreenSize);
                window._updateFullscreenMonthly = updateFullscreenSize;

                if (chartContainer) {
                    chartContainer.style.setProperty('height', '100%', 'important');
                    chartContainer.style.setProperty('width', '100%', 'important');
                    chartContainer.style.setProperty('min-height', '0', 'important');
                    chartContainer.style.setProperty('display', 'flex', 'important');
                    chartContainer.style.setProperty('align-items', 'center', 'important');
                    chartContainer.style.setProperty('justify-content', 'center', 'important');
                    chartContainer.style.flex = '1';
                }

                document.body.style.overflow = 'hidden';

                // Force Chart.js to resize after entering fullscreen
                setTimeout(() => {
                    const canvas = document.getElementById('monthlyCombinedChart');
                    const container = canvas ? canvas.parentElement : null;
                    if (canvas && container) {
                        canvas.style.setProperty('width', '100%', 'important');
                        canvas.style.setProperty('height', '100%', 'important');

                        if (typeof monthlyCombinedChartInstance !== 'undefined' && monthlyCombinedChartInstance) {
                            monthlyCombinedChartInstance.resize(container.offsetWidth, container.offsetHeight);
                            monthlyCombinedChartInstance.update('none');
                        }
                    }
                }, 200);

            } else {
                isFakeFullscreen = false;

                if (screen.orientation && screen.orientation.unlock) {
                    screen.orientation.unlock();
                }

                btnFullscreenMonthly.innerHTML = '<i class="fa-solid fa-expand"></i> <span>Phóng To</span>';

                // Revert CSS
                monthlyChartWrapper.classList.remove('force-fullscreen-mode');

                const bottomNav = document.querySelector('.mobile-nav');
                if (bottomNav) bottomNav.style.display = 'flex';

                const wrapperHeader = monthlyChartWrapper.querySelector('div[style*="justify-content: space-between"]');
                if (wrapperHeader) {
                    const titleH2 = wrapperHeader.querySelector('h2');
                    if (titleH2) titleH2.style.display = '';
                    wrapperHeader.style.removeProperty('position');
                    wrapperHeader.style.removeProperty('top');
                    wrapperHeader.style.removeProperty('right');
                    wrapperHeader.style.removeProperty('z-index');
                    wrapperHeader.style.removeProperty('margin');
                }

                monthlyChartWrapper.style.removeProperty('position');
                monthlyChartWrapper.style.removeProperty('top');
                monthlyChartWrapper.style.removeProperty('left');
                monthlyChartWrapper.style.removeProperty('width');
                monthlyChartWrapper.style.removeProperty('height');
                monthlyChartWrapper.style.removeProperty('z-index');
                monthlyChartWrapper.style.removeProperty('margin');
                monthlyChartWrapper.style.removeProperty('border-radius');
                monthlyChartWrapper.style.removeProperty('background-color');
                monthlyChartWrapper.style.removeProperty('padding');
                monthlyChartWrapper.style.removeProperty('display');
                monthlyChartWrapper.style.removeProperty('flex-direction');
                monthlyChartWrapper.style.removeProperty('overflow');
                monthlyChartWrapper.style.removeProperty('transform');
                monthlyChartWrapper.style.removeProperty('transform-origin');

                if (chartContainer) {
                    chartContainer.style.removeProperty('flex');
                    chartContainer.style.removeProperty('min-height');
                    chartContainer.style.removeProperty('height');
                }

                window.removeEventListener('resize', window._updateFullscreenMonthly);
                delete window._updateFullscreenMonthly;

                document.body.style.overflow = '';

                // Force Chart.js to resize after container dimensions change
                setTimeout(() => {
                    const canvas = document.getElementById('monthlyCombinedChart');
                    const container = document.getElementById('MONTHLY_CHART_FIX_CONTAINER');
                    if (canvas) {
                        const container = document.getElementById('MONTHLY_CHART_FIX_CONTAINER');
                        const isMobile = window.innerWidth <= 768;
                        if (container) {
                            container.style.height = isMobile ? '90vh' : '825px';
                        }
                        canvas.style.height = isMobile ? '85vh' : '785px';
                        canvas.style.width = '100%';

                        if (typeof monthlyCombinedChartInstance !== 'undefined' && monthlyCombinedChartInstance) {
                            monthlyCombinedChartInstance.resize();
                            monthlyCombinedChartInstance.update();
                        }
                    }
                }, 150);
            }
        });
    }

    // Investment logic moved to investment.js

    // Offline Sync Queue & Connection indicator logic
    function updateConnectionStatus() {
        const indicator = document.getElementById('conn-status-indicator');
        if (!indicator) return;

        const queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
        const hasPending = queue.length > 0;

        const dot = indicator.querySelector('.status-dot');
        const loader = indicator.querySelector('.status-loader');
        const text = indicator.querySelector('.status-text');

        if (!navigator.onLine) {
            indicator.className = 'conn-status-badge status-offline';
            if (dot) {
                dot.style.display = 'inline-block';
                dot.style.background = '#ef4444';
            }
            if (loader) loader.style.display = 'none';
            if (text) text.innerText = `Ngoại tuyến ${hasPending ? `(${queue.length} nợ)` : ''}`;
            indicator.style.background = '#fef2f2';
            indicator.style.color = '#991b1b';
            indicator.style.borderColor = '#fecaca';
        } else {
            if (hasPending) {
                indicator.className = 'conn-status-badge status-syncing';
                if (dot) dot.style.display = 'none';
                if (loader) {
                    loader.style.display = 'inline-block';
                    loader.style.color = '#f59e0b';
                }
                if (text) text.innerText = `Chờ đồng bộ (${queue.length})`;
                indicator.style.background = '#fffbeb';
                indicator.style.color = '#92400e';
                indicator.style.borderColor = '#fef3c7';
            } else {
                indicator.className = 'conn-status-badge status-online';
                if (dot) {
                    dot.style.display = 'inline-block';
                    dot.style.background = '#22c55e';
                }
                if (loader) loader.style.display = 'none';
                if (text) text.innerText = 'Trực tuyến';
                indicator.style.background = '#f0fdf4';
                indicator.style.color = '#166534';
                indicator.style.borderColor = '#bbf7d0';
            }
        }
    }

    let isProcessingQueue = false;
    let _appSyncRetryTimer = null;
    const UNIFIED_QUEUE_KEY = 'harvest_sync_queue';
    const UNIFIED_LOCK_KEY = 'harvest_sync_running';

    // Tự động gộp các mục còn sót từ mobile_sync_queue (nếu có) sang hàng chờ chung
    function migrateLegacyMobileQueue() {
        try {
            const legacy = JSON.parse(localStorage.getItem('mobile_sync_queue') || '[]');
            if (Array.isArray(legacy) && legacy.length > 0) {
                const unified = JSON.parse(localStorage.getItem(UNIFIED_QUEUE_KEY) || '[]');
                const existingIds = new Set(unified.map(x => x.clientId || x.id).filter(Boolean));
                legacy.forEach(m => {
                    const cid = m.clientId || m.id || ('MIG_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6));
                    if (!existingIds.has(cid)) {
                        unified.push({
                            clientId: cid,
                            action: (m.payload && m.payload.action) || m.action || 'add',
                            payload: m.payload || m,
                            tempRowIds: m.tempRowIds || [],
                            createdAt: m.createdAt || Date.now(),
                            retryCount: m.retryCount || 0
                        });
                        existingIds.add(cid);
                    }
                });
                unified.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
                localStorage.setItem(UNIFIED_QUEUE_KEY, JSON.stringify(unified));
                localStorage.removeItem('mobile_sync_queue');
            }
        } catch (e) { console.warn('Queue migration warning:', e); }
    }
    migrateLegacyMobileQueue();

    const LOCAL_HISTORY_7D_KEY = 'harvest_update_history_7d';
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

    function pruneAndReadLocalHistory7d() {
        try {
            const cutoff = Date.now() - SEVEN_DAYS_MS;
            const list = JSON.parse(localStorage.getItem(LOCAL_HISTORY_7D_KEY) || '[]');
            const fresh = Array.isArray(list) ? list.filter(x => (Number(x.timestamp) || 0) >= cutoff) : [];
            if (fresh.length !== list.length) {
                localStorage.setItem(LOCAL_HISTORY_7D_KEY, JSON.stringify(fresh));
            }
            return fresh;
        } catch (_) { return []; }
    }

    function recordLocalUpdateHistory7d(postBody) {
        try {
            if (!postBody || !postBody.action) return;
            const now = new Date();
            const pad = n => String(n).padStart(2, '0');
            const timeStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
            const d = postBody.data || {};
            let actionLabel = postBody.action;
            let target = String(d['Người Mua'] || postBody.buyerName || (postBody.rowNumber ? ('Dòng #' + postBody.rowNumber) : '') || '');
            let detail = '';
            if (postBody.action === 'add') {
                actionLabel = 'Thêm đơn / Giao dịch';
                detail = [d['Ngày'] ? ('Ngày ' + d['Ngày']) : '', d['Phân Loại Bông'] ? ((d['Số lượng'] || '') + ' ' + d['Phân Loại Bông']) : '', d['Đã Thu'] ? ('Đã thu: ' + d['Đã Thu']) : '', d['Ghi Chú'] || ''].filter(Boolean).join(' · ');
            } else if (postBody.action === 'add_expense') {
                actionLabel = 'Thêm chi phí';
                target = String(d['Loại CP'] || 'Chi Phí');
                detail = `Ngày ${d['Ngày'] || ''} · ${d['Chi Phí'] || 0}${d['Ghi Chú Chi Phí'] ? ' · ' + d['Ghi Chú Chi Phí'] : ''}`;
            } else if (postBody.action === 'bulkPay') {
                actionLabel = 'Chốt thanh toán';
                detail = postBody.isAllDates ? 'Thanh toán HẾT' : ('Thu ngày ' + (Array.isArray(postBody.dateStr) ? postBody.dateStr.join(', ') : (postBody.dateStr || '')));
            } else if (postBody.action === 'recordPayment') {
                actionLabel = 'Thu tiền ngày';
                detail = `Ngày ${postBody.dateStr || ''} · ${postBody.amount || 0}`;
            } else if (postBody.action === 'settleCumulative') {
                actionLabel = 'Gạch nợ lũy kế';
                detail = `Đến ngày ${postBody.endDateStr || ''} · ${postBody.amount || 0}`;
            } else if (postBody.action === 'batchUndo') {
                actionLabel = 'Hoàn tác (Undo)';
                const rc = Array.isArray(postBody.restoreRows) ? postBody.restoreRows.length : 0;
                target = postBody.deleteRowNumber ? ('Xóa dòng #' + postBody.deleteRowNumber) : ('Reset dòng #' + (postBody.resetRow ? postBody.resetRow.rowNumber : '?'));
                detail = `Mở lại ${rc} dòng toa nợ`;
            } else if (postBody.action === 'update') {
                actionLabel = 'Cập nhật dòng';
                detail = Object.keys(postBody.updates || {}).map(k => `${k}: ${postBody.updates[k]}`).join(' | ');
            } else if (postBody.action === 'deleteByRow') {
                actionLabel = 'Xóa dòng';
                detail = 'Ngữ cảnh: ' + (postBody.context || 'all');
            }
            const fresh = pruneAndReadLocalHistory7d();
            fresh.unshift({
                timeStr,
                timestamp: now.getTime(),
                user: postBody._userName || getUserName() || 'Admin',
                action: actionLabel,
                target,
                detail,
                clientId: postBody._clientId || ''
            });
            localStorage.setItem(LOCAL_HISTORY_7D_KEY, JSON.stringify(fresh.slice(0, 500)));
        } catch (_) {}
    }

    let cachedUpdateHistoryLogs = [];
    let selectedHistoryKeys = new Set();

    function getHistoryItemKey(r) {
        return r.clientId ? ('cid:' + r.clientId) : ('ts:' + (Number(r.timestamp) || 0) + '|' + (r.timeStr || ''));
    }

    function getFilteredHistoryRows() {
        const q = normalizeSearchText(document.getElementById('update-history-search')?.value || '');
        return (cachedUpdateHistoryLogs || []).filter(r => {
            if (!q) return true;
            return normalizeSearchText(`${r.timeStr} ${r.user} ${r.action} ${r.target} ${r.detail}`).includes(q);
        });
    }

    function updateHistorySelectionUI() {
        const rows = getFilteredHistoryRows();
        const totalEl = document.getElementById('history-total-count');
        const selBtn = document.getElementById('btn-delete-selected-history');
        const selCountEl = document.getElementById('history-selected-count');
        const chkAll = document.getElementById('chk-history-select-all');

        const selectedInView = rows.filter(r => selectedHistoryKeys.has(getHistoryItemKey(r))).length;
        if (totalEl) totalEl.textContent = String(rows.length);
        if (selCountEl) selCountEl.textContent = String(selectedHistoryKeys.size);
        if (selBtn) selBtn.style.display = selectedHistoryKeys.size > 0 ? 'inline-flex' : 'none';
        if (chkAll) {
            chkAll.checked = rows.length > 0 && selectedInView === rows.length;
            chkAll.indeterminate = selectedInView > 0 && selectedInView < rows.length;
        }
    }

    window.toggleUpdateHistoryItem = function (key, checked) {
        if (checked) selectedHistoryKeys.add(key);
        else selectedHistoryKeys.delete(key);
        updateHistorySelectionUI();
    };

    window.toggleSelectAllUpdateHistory = function (checked) {
        const rows = getFilteredHistoryRows();
        rows.forEach(r => {
            const k = getHistoryItemKey(r);
            if (checked) selectedHistoryKeys.add(k);
            else selectedHistoryKeys.delete(k);
        });
        window.renderUpdateHistoryList();
    };

    window.deleteSelectedUpdateHistory = function () {
        if (selectedHistoryKeys.size === 0) return;
        const count = selectedHistoryKeys.size;
        if (!confirm(`Xác nhận xóa ${count} mục lịch sử đã chọn?`)) return;

        const targets = [];
        cachedUpdateHistoryLogs = (cachedUpdateHistoryLogs || []).filter(r => {
            const k = getHistoryItemKey(r);
            if (selectedHistoryKeys.has(k)) {
                targets.push({ clientId: r.clientId || '', timestamp: Number(r.timestamp) || 0, timeStr: r.timeStr || '' });
                return false;
            }
            return true;
        });
        selectedHistoryKeys.clear();
        localStorage.setItem(LOCAL_HISTORY_7D_KEY, JSON.stringify(cachedUpdateHistoryLogs.slice(0, 500)));
        window.renderUpdateHistoryList();
        showToast(`Đã xóa ${count} mục lịch sử — Đang đồng bộ lên Sheet!`, 'success');

        if (isConfigured() && navigator.onLine) {
            enqueueDebtBgAction('delete_update_history', {
                action: 'delete_update_history',
                mode: 'selected',
                targets: targets
            });
        }
    };

    window.clearAllUpdateHistory = function () {
        if ((cachedUpdateHistoryLogs || []).length === 0) {
            showToast('Lịch sử đang trống.', 'info');
            return;
        }
        if (!confirm(`Xác nhận XÓA TẤT CẢ ${cachedUpdateHistoryLogs.length} mục lịch sử cập nhật 7 ngày?`)) return;

        cachedUpdateHistoryLogs = [];
        selectedHistoryKeys.clear();
        localStorage.setItem(LOCAL_HISTORY_7D_KEY, '[]');
        window.renderUpdateHistoryList();
        showToast('Đã xóa toàn bộ lịch sử 7 ngày — Đang đồng bộ lên Sheet!', 'success');

        if (isConfigured() && navigator.onLine) {
            enqueueDebtBgAction('delete_update_history', {
                action: 'delete_update_history',
                mode: 'all'
            });
        }
    };

    window.renderUpdateHistoryList = function () {
        const listEl = document.getElementById('update-history-list');
        if (!listEl) return;
        const rows = getFilteredHistoryRows();
        updateHistorySelectionUI();

        if (rows.length === 0) {
            listEl.innerHTML = '<div style="text-align:center; padding:2.2rem 1rem; color:#64748b; font-weight:600;">Chưa có lịch sử cập nhật nào trong 7 ngày gần nhất.</div>';
            return;
        }
        listEl.innerHTML = rows.map(r => {
            const k = getHistoryItemKey(r);
            const checked = selectedHistoryKeys.has(k);
            const safeKey = escapeHtmlAttr(k);
            const act = String(r.action || '');
            let badgeBg = '#eef2ff', badgeColor = '#4338ca';
            if (act.includes('Xóa') || act.includes('Hoàn tác')) { badgeBg = '#fff1f2'; badgeColor = '#be123c'; }
            else if (act.includes('Thêm')) { badgeBg = '#ecfdf5'; badgeColor = '#047857'; }
            else if (act.includes('Chốt') || act.includes('Thu') || act.includes('Gạch')) { badgeBg = '#f0f9ff'; badgeColor = '#0369a1'; }
            return `
                <div style="border:1px solid ${checked ? '#a5b4fc' : '#e2e8f0'}; border-radius:12px; padding:10px 14px; background:${checked ? '#f5f3ff' : '#f8fafc'}; display:flex; align-items:flex-start; gap:10px; transition:all 0.15s;">
                    <input type="checkbox" data-hkey="${safeKey}" ${checked ? 'checked' : ''}
                        onchange="toggleUpdateHistoryItem(this.getAttribute('data-hkey'), this.checked)"
                        style="width:16px; height:16px; margin-top:3px; accent-color:#4f46e5; cursor:pointer; flex-shrink:0;">
                    <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:4px;">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
                                <span style="font-size:0.72rem; font-weight:800; padding:2px 9px; border-radius:999px; background:${badgeBg}; color:${badgeColor};">${escapeHtmlAttr(act)}</span>
                                ${r.target ? `<span style="font-weight:800; font-size:0.86rem; color:#0f172a;">${escapeHtmlAttr(r.target)}</span>` : ''}
                            </div>
                            <div style="font-size:0.74rem; color:#64748b; font-weight:700;">
                                👤 ${escapeHtmlAttr(r.user || 'Hệ thống')} · 🕒 ${escapeHtmlAttr(r.timeStr || '')}
                            </div>
                        </div>
                        ${r.detail ? `<div style="font-size:0.8rem; color:#475569; font-weight:500; word-break:break-word;">${escapeHtmlAttr(r.detail)}</div>` : ''}
                    </div>
                </div>`;
        }).join('');
    };

    window.loadUpdateHistory7Days = async function (forceRefresh) {
        const icon = document.getElementById('icon-refresh-history');
        // 1. HIỂN THỊ TỨC THÌ (0ms) từ bộ nhớ đệm localStorage — không bao giờ bị treo màn hình trắng!
        const localLogs = pruneAndReadLocalHistory7d();
        if (localLogs.length > 0 || !forceRefresh) {
            cachedUpdateHistoryLogs = localLogs;
            window.renderUpdateHistoryList();
        }

        if (!isConfigured() || !navigator.onLine) {
            window.renderUpdateHistoryList();
            return;
        }

        // 2. Đồng bộ ngầm từ Google Sheet (chỉ xoay icon nhỏ trên nút Tải mới)
        if (icon) icon.classList.add('fa-spin');
        try {
            const res = await fetch(CONFIG.WEB_APP_URL, {
                method: 'POST',
                body: JSON.stringify({ action: 'get_update_history', token: getToken() }),
                headers: { 'Content-Type': 'text/plain;charset=utf-8' }
            });
            const json = await res.json();
            if (json && json.status === 'success' && Array.isArray(json.logs)) {
                cachedUpdateHistoryLogs = json.logs;
                localStorage.setItem(LOCAL_HISTORY_7D_KEY, JSON.stringify(json.logs.slice(0, 500)));
                window.renderUpdateHistoryList();
            }
        } catch (err) {
            console.warn('Load 7d history fallback to local:', err);
        } finally {
            if (icon) icon.classList.remove('fa-spin');
        }
    };

    window.openUpdateHistoryModal = function () {
        const m = document.getElementById('update-history-modal');
        if (!m) return;
        selectedHistoryKeys.clear();
        if (!m._backdropBound) {
            m.addEventListener('click', ev => { if (ev.target === m) window.closeUpdateHistoryModal(); });
            m._backdropBound = true;
        }
        m.style.display = 'flex';
        window.loadUpdateHistory7Days(false);
    };

    window.closeUpdateHistoryModal = function () {
        const m = document.getElementById('update-history-modal');
        if (m) m.style.display = 'none';
    };

    function buildQueuePostBody(item) {
        const cid = item.clientId || item.id || ('CID_' + Date.now());
        const tok = getToken();
        const uname = getUserName() || '';
        if (item.action === 'add' && item.payload) {
            return { ...item.payload, _clientId: cid, _userName: uname, token: tok };
        }
        if (item.action === 'add_expense') {
            return { action: 'add_expense', data: item.data || (item.payload ? item.payload.data : {}), _clientId: cid, _userName: uname, token: tok };
        }
        if (item.action === 'delete') {
            return { action: 'deleteByRow', rowNumber: item.rowNumber, context: item.context, _clientId: cid, _userName: uname, token: tok };
        }
        if (item.action === 'delete_by_ref') {
            return { action: 'deleteByRef', refTag: item.refTag, _clientId: cid, _userName: uname, token: tok };
        }
        if (item.action === 'update') {
            return { action: 'update', rowNumber: item.rowNumber, updates: item.updates, _clientId: cid, _userName: uname, token: tok };
        }
        if (item.payload && typeof item.payload === 'object') {
            return { ...item.payload, _clientId: cid, _userName: uname, token: tok };
        }
        if (item.action) {
            return { ...item, _clientId: cid, _userName: uname, token: tok };
        }
        return null;
    }

    // ── Multi-tab & Web/Mobile shared sync guard ─────────────────────────────
    const _appSyncChannel = typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel('harvest_sync_lock') : null;
    if (_appSyncChannel) {
        _appSyncChannel.onmessage = (e) => {
            if (e.data === 'sync_started') {
                updateConnectionStatus();
            }
            if (e.data === 'sync_done' || e.data === 'sync_progress') {
                updateConnectionStatus();
                if (e.data === 'sync_done') {
                    const rem = JSON.parse(localStorage.getItem(UNIFIED_QUEUE_KEY) || '[]');
                    if (rem.length > 0 && navigator.onLine) {
                        setTimeout(() => processSyncQueue(), 300);
                    }
                }
            }
        };
    }
    window.addEventListener('storage', (ev) => {
        if (ev.key === UNIFIED_QUEUE_KEY) {
            updateConnectionStatus();
        }
    });
    window.addEventListener('online', () => {
        clearTimeout(_appSyncRetryTimer);
        processSyncQueue();
    });
    // ────────────────────────────────────────────────────────────────────────

    async function processSyncQueue() {
        migrateLegacyMobileQueue();
        if (!navigator.onLine) {
            updateConnectionStatus();
            return;
        }

        // ── localStorage lock: chỉ 1 tab (Web hoặc Mobile) xử lý queue tại 1 thời điểm (TTL 15s) ──
        const _lockTs = parseInt(localStorage.getItem(UNIFIED_LOCK_KEY) || '0', 10);
        if (Date.now() - _lockTs < 15000) return;
        if (isProcessingQueue) return;

        let initialQ = JSON.parse(localStorage.getItem(UNIFIED_QUEUE_KEY) || '[]');
        if (initialQ.length === 0) {
            updateConnectionStatus();
            return;
        }

        isProcessingQueue = true;
        localStorage.setItem(UNIFIED_LOCK_KEY, String(Date.now()));
        if (_appSyncChannel) _appSyncChannel.postMessage('sync_started');

        let syncedAny = false;
        let stoppedDueToError = false;

        try {
            updateConnectionStatus();
            // STRICT FIFO ONE-BY-ONE: Luôn xử lý từng mục theo đúng thứ tự queue[0] -> queue[1] -> ...
            while (navigator.onLine) {
                let queue = JSON.parse(localStorage.getItem(UNIFIED_QUEUE_KEY) || '[]');
                if (queue.length === 0) break;

                // Gia hạn lock trước mỗi mục để tab khác không chen ngang
                localStorage.setItem(UNIFIED_LOCK_KEY, String(Date.now()));

                const indicator = document.getElementById('conn-status-indicator');
                if (indicator) {
                    indicator.className = 'conn-status-badge status-syncing';
                    const dot = indicator.querySelector('.status-dot');
                    const loader = indicator.querySelector('.status-loader');
                    const text = indicator.querySelector('.status-text');
                    if (dot) dot.style.display = 'none';
                    if (loader) {
                        loader.style.display = 'inline-block';
                        loader.style.color = '#f59e0b';
                    }
                    if (text) text.innerText = `Đang đồng bộ... (${queue.length} mục)`;
                }

                const item = queue[0];
                const itemId = item.clientId || item.id || null;
                let success = false;
                let errMsg = '';

                try {
                    const postBody = buildQueuePostBody(item);
                    if (postBody) {
                        const response = await fetch(CONFIG.WEB_APP_URL, {
                            method: "POST",
                            body: JSON.stringify(postBody),
                            headers: { "Content-Type": "text/plain;charset=utf-8" }
                        });
                        const result = await response.json();
                        if (result && result.status === "success") {
                            success = true;
                        } else if (item.action === 'batchUndo' && String(result?.message || '').toLowerCase().includes('unknown')) {
                            // Fallback cho Apps Script cũ chưa deploy batchUndo
                            const p = item.payload || {};
                            const restoreRows = Array.isArray(p.restoreRows) ? p.restoreRows : [];
                            for (const rr of restoreRows) {
                                await fetch(CONFIG.WEB_APP_URL, {
                                    method: "POST",
                                    body: JSON.stringify({ action: "update", rowNumber: rr.rowNumber, updates: rr.updates, token: getToken() }),
                                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                                });
                            }
                            if (p.deleteRowNumber >= 2) {
                                await fetch(CONFIG.WEB_APP_URL, {
                                    method: "POST",
                                    body: JSON.stringify({ action: "deleteByRow", rowNumber: p.deleteRowNumber, context: "all", token: getToken() }),
                                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                                });
                            } else if (p.resetRow && p.resetRow.rowNumber >= 2) {
                                await fetch(CONFIG.WEB_APP_URL, {
                                    method: "POST",
                                    body: JSON.stringify({ action: "update", rowNumber: p.resetRow.rowNumber, updates: p.resetRow.updates, token: getToken() }),
                                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                                });
                            }
                            success = true;
                        } else {
                            errMsg = (result && result.message) ? result.message : 'Server không trả về success';
                        }
                    } else {
                        success = true;
                    }
                } catch (err) {
                    errMsg = err && err.message ? err.message : 'Lỗi kết nối mạng';
                    console.warn('[SyncQueue FIFO] Tạm dừng do lỗi mạng/server, sẽ tự thử lại:', errMsg);
                }

                if (success) {
                    syncedAny = true;
                    try { recordLocalUpdateHistory7d(buildQueuePostBody(item)); } catch (_) {}
                    let updatedQueue = JSON.parse(localStorage.getItem(UNIFIED_QUEUE_KEY) || '[]');
                    if (updatedQueue.length > 0) {
                        const first = updatedQueue[0];
                        const firstId = first.clientId || first.id || null;
                        if ((itemId && firstId === itemId) || (!itemId && first.rowNumber === item.rowNumber)) {
                            updatedQueue.shift();
                        } else if (itemId) {
                            updatedQueue = updatedQueue.filter(x => (x.clientId || x.id) !== itemId);
                        } else {
                            updatedQueue.shift();
                        }
                        localStorage.setItem(UNIFIED_QUEUE_KEY, JSON.stringify(updatedQueue));
                    }
                    if (_appSyncChannel) _appSyncChannel.postMessage('sync_progress');
                } else {
                    // KHÔNG XÓA MỤC LỖI — giữ nguyên ở đầu hàng chờ để đảm bảo FIFO & không mất dữ liệu!
                    stoppedDueToError = true;
                    let updatedQueue = JSON.parse(localStorage.getItem(UNIFIED_QUEUE_KEY) || '[]');
                    if (updatedQueue.length > 0) {
                        updatedQueue[0].retryCount = (updatedQueue[0].retryCount || 0) + 1;
                        updatedQueue[0].lastError = errMsg;
                        localStorage.setItem(UNIFIED_QUEUE_KEY, JSON.stringify(updatedQueue));
                        if (updatedQueue[0].retryCount >= 6) {
                            showToast(`Mục đầu hàng chờ gặp lỗi sau ${updatedQueue[0].retryCount} lần thử (${errMsg}). Hệ thống vẫn giữ dữ liệu để không bị mất.`, "warning");
                        }
                    }
                    break;
                }
            }

            let checkQueue = JSON.parse(localStorage.getItem(UNIFIED_QUEUE_KEY) || '[]');
            if (checkQueue.length === 0 && syncedAny) {
                showToast("Đồng bộ dữ liệu lên Cloud hoàn tất!", "success");
                const syncBtn = document.getElementById('sync-gsheet-btn');
                if (syncBtn) {
                    syncBtn.click();
                } else if (typeof syncData === 'function') {
                    syncData();
                }
            } else if (checkQueue.length > 0 && stoppedDueToError && navigator.onLine) {
                const retryCount = checkQueue[0].retryCount || 1;
                const delayMs = Math.min(2000 * Math.pow(2, Math.min(retryCount - 1, 4)), 30000);
                clearTimeout(_appSyncRetryTimer);
                _appSyncRetryTimer = setTimeout(() => processSyncQueue(), delayMs);
            }
        } catch (e) {
            console.error("Queue sync error:", e);
        } finally {
            isProcessingQueue = false;
            localStorage.removeItem(UNIFIED_LOCK_KEY);
            if (_appSyncChannel) _appSyncChannel.postMessage('sync_done');
            updateConnectionStatus();
        }
    }

    // --- QUEUE MANAGER MODAL LOGIC ---
    function getQueueItemDescription(item, source) {
        if (source === 'todo') {
            if (item.action === 'save_todo_task') {
                const taskName = item.data ? (item.data.task || 'Không tên') : 'Không tên';
                const status = item.data ? (item.data.status || 'Chưa bắt đầu') : 'Chưa bắt đầu';
                return `<b>Công việc:</b> ${taskName} [Trạng thái: ${status}]`;
            } else if (item.action === 'delete_todo_task') {
                return `<b>Xóa công việc:</b> ID ${item.id}`;
            }
            return `Hành động: ${item.action}`;
        } else {
            if (item.action === 'add_expense' || (item.payload && item.payload.action === 'add_expense')) {
                const data = item.data || (item.payload ? item.payload.data : {}) || {};
                const amount = parseFloat(data["Chi Phí"]) || 0;
                const buyer = data["Người Mua"] || "Thợ";
                const type = data["Loại CP"] || "Chi Phí";
                const date = data["Ngày"] || "";
                const note = data["Ghi Chú Chi Phí"] || "";
                const formattedAmt = typeof formatMoneyStr === 'function' ? formatMoneyStr(amount) : amount.toLocaleString('vi-VN');
                return `<b>Chi Phí (${type}):</b> ${buyer} - ${formattedAmt}đ (${date})${note ? ' - ' + note : ''}`;
            } else if (item.action === 'add') {
                const payload = item.payload || {};
                const name = payload.buyerName || payload.name || (payload.data ? payload.data["Người Mua"] : 'Không rõ');
                const date = payload.date || payload.ngay || (payload.data ? payload.data["Ngày"] : '');
                const total = payload.totalExpected || payload.total || (payload.data ? parseFloat(payload.data["Chi Phí"] || payload.data["Doanh Thu Bông"] || 0) : 0);
                const formattedTotal = typeof formatMoneyStr === 'function' ? formatMoneyStr(total) : total.toLocaleString('vi-VN');
                return `<b>Thêm mới:</b> ${name} (${date}) - ${formattedTotal}đ`;
            } else if (item.action === 'delete') {
                return `<b>Xóa dòng:</b> Dòng ${item.rowNumber} (Bảng: ${item.context || 'không rõ'})`;
            } else if (item.action === 'update') {
                return `<b>Sửa dòng:</b> Dòng ${item.rowNumber} (Thay đổi: ${JSON.stringify(item.updates)})`;
            }
            return `Hành động: ${item.action}`;
        }
    }

    function renderQueueItems() {
        const listContainer = document.getElementById('queue-items-list');
        if (!listContainer) return;

        const harvestQueue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
        const todoQueue = JSON.parse(localStorage.getItem('todo_sync_queue') || '[]');

        if (harvestQueue.length === 0 && todoQueue.length === 0) {
            listContainer.innerHTML = `<div style="text-align: center; padding: 2rem; color: #94a3b8; font-style: italic; font-weight: 600;">Hàng chờ đồng bộ đang trống!</div>`;
            return;
        }

        let html = '';

        harvestQueue.forEach((item, index) => {
            const desc = getQueueItemDescription(item, 'harvest');
            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: rgba(99, 102, 241, 0.05); border-left: 4px solid #6366f1; border-radius: 8px;">
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <div>
                            <span style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; background: #6366f1; color: white; padding: 2px 6px; border-radius: 4px; margin-right: 6px;">Dữ liệu Farm</span>
                        </div>
                        <span style="font-size: 0.85rem; color: #334155;">${desc}</span>
                    </div>
                    <button type="button" onclick="window.removeQueueItem('harvest', ${index})" style="background: transparent; border: none; color: #ef4444; cursor: pointer; padding: 4px; font-size: 1rem;" title="Xóa bỏ mục này">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
        });

        todoQueue.forEach((item, index) => {
            const desc = getQueueItemDescription(item, 'todo');
            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: rgba(16, 185, 129, 0.05); border-left: 4px solid #10b981; border-radius: 8px;">
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <div>
                            <span style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; background: #10b981; color: white; padding: 2px 6px; border-radius: 4px; margin-right: 6px;">Công Việc</span>
                        </div>
                        <span style="font-size: 0.85rem; color: #334155;">${desc}</span>
                    </div>
                    <button type="button" onclick="window.removeQueueItem('todo', ${index})" style="background: transparent; border: none; color: #ef4444; cursor: pointer; padding: 4px; font-size: 1rem;" title="Xóa bỏ mục này">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
        });

        listContainer.innerHTML = html;
    }

    window.removeQueueItem = function (source, index) {
        if (!confirm('Bạn có chắc muốn xóa mục này khỏi hàng chờ? Giao dịch/công việc này sẽ không được đồng bộ lên Cloud.')) return;

        if (source === 'harvest') {
            let queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
            queue.splice(index, 1);
            localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));
            updateConnectionStatus();
        } else {
            let queue = JSON.parse(localStorage.getItem('todo_sync_queue') || '[]');
            queue.splice(index, 1);
            localStorage.setItem('todo_sync_queue', JSON.stringify(queue));
            if (window.updateTodoConnectionStatus) {
                window.updateTodoConnectionStatus();
            } else {
                updateConnectionStatus();
            }
        }
        renderQueueItems();
    };

    window.renderQueueItems = renderQueueItems;

    const connBadge = document.getElementById('conn-status-indicator');
    if (connBadge) {
        connBadge.style.cursor = 'pointer';
        connBadge.title = 'Nhấp để quản lý hàng chờ đồng bộ (Queue)';
        connBadge.addEventListener('click', () => {
            const modal = document.getElementById('queue-manager-modal');
            if (modal) {
                modal.style.display = 'flex';
                renderQueueItems();
            }
        });
    }

    const btnClearQueue = document.getElementById('btn-clear-queue');
    if (btnClearQueue) {
        btnClearQueue.addEventListener('click', () => {
            if (!confirm('Cảnh báo: Bạn có chắc chắn muốn xóa TOÀN BỘ hàng chờ đồng bộ của cả Dữ liệu Farm và Công Việc? Tất cả thay đổi chưa lưu lên Cloud sẽ bị hủy bỏ.')) return;

            localStorage.setItem('harvest_sync_queue', '[]');
            localStorage.setItem('todo_sync_queue', '[]');

            showToast('Đã xóa toàn bộ hàng chờ đồng bộ!', 'info');
            document.getElementById('queue-manager-modal').style.display = 'none';

            updateConnectionStatus();
            if (window.updateTodoConnectionStatus) {
                window.updateTodoConnectionStatus();
            }
        });
    }

    const btnRetryQueue = document.getElementById('btn-retry-queue');
    if (btnRetryQueue && !btnRetryQueue.dataset.boundApp) {
        btnRetryQueue.dataset.boundApp = 'true';
        btnRetryQueue.addEventListener('click', async () => {
            if (isProcessingQueue) {
                showToast('Hệ thống đang đồng bộ dữ liệu, vui lòng chờ...', 'warning');
                return;
            }
            btnRetryQueue.disabled = true;
            btnRetryQueue.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang đồng bộ...';
            showToast('Đang thực hiện đồng bộ lại...', 'info');
            document.getElementById('queue-manager-modal').style.display = 'none';

            try {
                await processSyncQueue();
                if (window.processTodoSyncQueue) {
                    await window.processTodoSyncQueue();
                }
            } finally {
                btnRetryQueue.disabled = false;
                btnRetryQueue.innerHTML = '<i class="fa-solid fa-rotate"></i> Đồng bộ lại';
            }
        });
    }

    // --- PROFILE MODIFICATION LOGIC ---
    const btnEditProfile = document.getElementById("btn-edit-profile");
    const profileModal = document.getElementById("profile-modal");
    const profileNewName = document.getElementById("profile-new-name");
    const profileNewUsername = document.getElementById("profile-new-username");
    const profileCurrentPassword = document.getElementById("profile-current-password");
    const profileErrorMsg = document.getElementById("profile-error-msg");
    const btnSaveProfile = document.getElementById("btn-save-profile");

    if (btnEditProfile && profileModal) {
        btnEditProfile.addEventListener("click", (e) => {
            e.stopPropagation();
            if (userDropdown) userDropdown.classList.remove("active");

            // Fill current name & username
            if (profileNewName) profileNewName.value = getUserName() || "";
            if (profileNewUsername) {
                const token = getToken() || "";
                const currentUsername = token.includes(":") ? token.split(":")[0] : "admin";
                profileNewUsername.value = currentUsername;
            }
            if (profileCurrentPassword) profileCurrentPassword.value = "";
            if (profileErrorMsg) profileErrorMsg.style.display = "none";

            profileModal.style.display = "flex";
        });
    }

    if (btnSaveProfile) {
        btnSaveProfile.addEventListener("click", async () => {
            const newName = profileNewName ? profileNewName.value.trim() : "";
            const newUsername = profileNewUsername ? profileNewUsername.value.trim() : "";
            const currentPasswordInput = profileCurrentPassword ? profileCurrentPassword.value : "";

            if (!newName) {
                showProfileError("Tên hiển thị không được bỏ trống!");
                return;
            }

            if (!newUsername) {
                showProfileError("Tên đăng nhập không được bỏ trống!");
                return;
            }

            // Extract current password and current username from token
            const token = getToken() || "";
            let currUsername = "admin";
            let currPassword = "";
            if (token.includes(":")) {
                const parts = token.split(":");
                currUsername = parts[0];
                currPassword = parts[1];
            } else {
                currPassword = token;
                const role = getRole();
                if (role === "EMP_LV1") currUsername = "emp1";
                else if (role === "EMP_LV2") currUsername = "emp2";
            }

            // Validate current password
            if (currentPasswordInput !== currPassword) {
                showProfileError("Mật khẩu hiện tại không chính xác!");
                return;
            }

            btnSaveProfile.disabled = true;
            const originalBtnText = btnSaveProfile.innerHTML;
            btnSaveProfile.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';

            if (profileErrorMsg) profileErrorMsg.style.display = "none";

            // Check if backend is configured
            if (!isConfigured()) {
                try {
                    let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                    const currentRole = getRole();
                    const oldUsername = getToken() ? getToken().split(":")[0] : newUsername;

                    if (oldUsername && customUsers[oldUsername]) {
                        delete customUsers[oldUsername];
                    }
                    if (customUsers[currentRole]) {
                        delete customUsers[currentRole];
                    }

                    customUsers[newUsername] = {
                        name: newName,
                        role: currentRole,
                        username: newUsername,
                        password: currPassword
                    };

                    localStorage.setItem("custom_users", JSON.stringify(customUsers));

                    sessionStorage.setItem("user-name", newName);
                    sessionStorage.setItem("user-token", newUsername + ":" + currPassword);

                    showToast("Đã lưu thông tin cục bộ thành công!", "success");
                    if (profileModal) profileModal.style.display = "none";
                    updateUserProfile();
                    setTimeout(() => location.reload(), 500);
                } catch (err) {
                    showProfileError("Lỗi lưu thông tin: " + err.message);
                } finally {
                    btnSaveProfile.disabled = false;
                    btnSaveProfile.innerHTML = originalBtnText;
                }
                return;
            }

            // Online saving via Apps Script
            try {
                const response = await fetch(CONFIG.WEB_APP_URL, {
                    method: "POST",
                    body: JSON.stringify({
                        action: "update_profile",
                        token: getToken(),
                        oldPassword: currPassword,
                        newName: newName,
                        newUsername: newUsername
                    }),
                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                });

                const result = await response.json();
                if (result.status === "success") {
                    sessionStorage.setItem("user-name", newName);
                    sessionStorage.setItem("user-token", newUsername + ":" + currPassword);

                    // Update cached credentials for offline use
                    try {
                        let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                        const currentRole = getRole();
                        const oldUsername = getToken() ? getToken().split(":")[0] : newUsername;

                        if (oldUsername && customUsers[oldUsername]) {
                            delete customUsers[oldUsername];
                        }
                        if (customUsers[currentRole]) {
                            delete customUsers[currentRole];
                        }

                        customUsers[newUsername] = {
                            name: newName,
                            role: currentRole,
                            username: newUsername,
                            password: currPassword
                        };
                        localStorage.setItem("custom_users", JSON.stringify(customUsers));
                    } catch (e) {
                        console.error("Failed to update cached credentials offline:", e);
                    }

                    showToast("Cập nhật thông tin thành công!", "success");
                    if (profileModal) profileModal.style.display = "none";
                    updateUserProfile();
                    setTimeout(() => location.reload(), 500);
                } else {
                    showProfileError(result.message || "Lỗi khi cập nhật thông tin.");
                }
            } catch (err) {
                console.warn("Server update failed, attempting local fallback save:", err);
                try {
                    let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                    const currentRole = getRole();
                    const oldUsername = getToken() ? getToken().split(":")[0] : newUsername;

                    if (oldUsername && customUsers[oldUsername]) {
                        delete customUsers[oldUsername];
                    }
                    if (customUsers[currentRole]) {
                        delete customUsers[currentRole];
                    }

                    customUsers[newUsername] = {
                        name: newName,
                        role: currentRole,
                        username: newUsername,
                        password: currPassword
                    };

                    localStorage.setItem("custom_users", JSON.stringify(customUsers));

                    sessionStorage.setItem("user-name", newName);
                    sessionStorage.setItem("user-token", newUsername + ":" + currPassword);

                    showToast("Lưu cục bộ thành công (Không kết nối được Server)!", "warning");
                    if (profileModal) profileModal.style.display = "none";
                    updateUserProfile();
                    setTimeout(() => location.reload(), 500);
                } catch (localErr) {
                    showProfileError("Lỗi lưu thông tin cục bộ: " + localErr.message);
                }
            } finally {
                btnSaveProfile.disabled = false;
                btnSaveProfile.innerHTML = originalBtnText;
            }
        });
    }

    function showProfileError(msg) {
        if (profileErrorMsg) {
            profileErrorMsg.innerText = msg;
            profileErrorMsg.style.display = "block";
        }
    }

    // --- PASSWORD MODIFICATION LOGIC ---
    const btnChangePassword = document.getElementById("btn-change-password");
    const passwordModal = document.getElementById("password-modal");
    const pwCurrentPassword = document.getElementById("pw-current-password");
    const pwNewPassword = document.getElementById("pw-new-password");
    const pwConfirmPassword = document.getElementById("pw-confirm-password");
    const pwErrorMsg = document.getElementById("pw-error-msg");
    const btnSavePassword = document.getElementById("btn-save-password");

    if (btnChangePassword && passwordModal) {
        btnChangePassword.addEventListener("click", (e) => {
            e.stopPropagation();
            if (userDropdown) userDropdown.classList.remove("active");

            if (pwCurrentPassword) pwCurrentPassword.value = "";
            if (pwNewPassword) pwNewPassword.value = "";
            if (pwConfirmPassword) pwConfirmPassword.value = "";
            if (pwErrorMsg) pwErrorMsg.style.display = "none";

            passwordModal.style.display = "flex";
        });
    }

    if (btnSavePassword) {
        btnSavePassword.addEventListener("click", async () => {
            const currentPasswordInput = pwCurrentPassword ? pwCurrentPassword.value : "";
            const newPassword = pwNewPassword ? pwNewPassword.value.trim() : "";
            const confirmPassword = pwConfirmPassword ? pwConfirmPassword.value.trim() : "";

            if (!currentPasswordInput) {
                showPasswordError("Mật khẩu hiện tại không được bỏ trống!");
                return;
            }

            if (!newPassword) {
                showPasswordError("Mật khẩu mới không được bỏ trống!");
                return;
            }

            if (newPassword !== confirmPassword) {
                showPasswordError("Mật khẩu mới và xác nhận mật khẩu không khớp!");
                return;
            }

            // Extract current password and username from token
            const token = getToken() || "";
            let currUsername = "admin";
            let currPassword = "";
            if (token.includes(":")) {
                const parts = token.split(":");
                currUsername = parts[0];
                currPassword = parts[1];
            } else {
                currPassword = token;
                const role = getRole();
                if (role === "EMP_LV1") currUsername = "emp1";
                else if (role === "EMP_LV2") currUsername = "emp2";
            }

            // Validate current password
            if (currentPasswordInput !== currPassword) {
                showPasswordError("Mật khẩu hiện tại không chính xác!");
                return;
            }

            btnSavePassword.disabled = true;
            const originalBtnText = btnSavePassword.innerHTML;
            btnSavePassword.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang lưu...';

            if (pwErrorMsg) pwErrorMsg.style.display = "none";

            // Check if backend is configured
            if (!isConfigured()) {
                try {
                    let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                    const currentRole = getRole();
                    const currentName = getUserName() || "Người dùng";

                    customUsers[currUsername] = {
                        name: currentName,
                        role: currentRole,
                        username: currUsername,
                        password: newPassword
                    };

                    localStorage.setItem("custom_users", JSON.stringify(customUsers));

                    sessionStorage.setItem("user-token", currUsername + ":" + newPassword);

                    showToast("Đã đổi mật khẩu cục bộ thành công!", "success");
                    if (passwordModal) passwordModal.style.display = "none";
                    setTimeout(() => location.reload(), 500);
                } catch (err) {
                    showPasswordError("Lỗi đổi mật khẩu: " + err.message);
                } finally {
                    btnSavePassword.disabled = false;
                    btnSavePassword.innerHTML = originalBtnText;
                }
                return;
            }

            // Online saving via Apps Script
            try {
                const response = await fetch(CONFIG.WEB_APP_URL, {
                    method: "POST",
                    body: JSON.stringify({
                        action: "update_profile",
                        token: getToken(),
                        oldPassword: currPassword,
                        newPassword: newPassword
                    }),
                    headers: { "Content-Type": "text/plain;charset=utf-8" }
                });

                const result = await response.json();
                if (result.status === "success") {
                    sessionStorage.setItem("user-token", currUsername + ":" + newPassword);

                    // Update cached credentials for offline use
                    try {
                        let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                        const currentRole = getRole();
                        const currentName = getUserName() || "Người dùng";

                        customUsers[currUsername] = {
                            name: currentName,
                            role: currentRole,
                            username: currUsername,
                            password: newPassword
                        };
                        localStorage.setItem("custom_users", JSON.stringify(customUsers));
                    } catch (e) {
                        console.error("Failed to update cached credentials offline:", e);
                    }

                    showToast("Đổi mật khẩu thành công!", "success");
                    if (passwordModal) passwordModal.style.display = "none";
                    setTimeout(() => location.reload(), 500);
                } else {
                    showPasswordError(result.message || "Lỗi khi đổi mật khẩu.");
                }
            } catch (err) {
                console.warn("Server update failed, attempting local fallback save:", err);
                try {
                    let customUsers = JSON.parse(localStorage.getItem("custom_users") || "{}");
                    const currentRole = getRole();
                    const currentName = getUserName() || "Người dùng";

                    customUsers[currUsername] = {
                        name: currentName,
                        role: currentRole,
                        username: currUsername,
                        password: newPassword
                    };

                    localStorage.setItem("custom_users", JSON.stringify(customUsers));

                    sessionStorage.setItem("user-token", currUsername + ":" + newPassword);

                    showToast("Đổi mật khẩu cục bộ thành công (Không kết nối được Server)!", "warning");
                    if (passwordModal) passwordModal.style.display = "none";
                    setTimeout(() => location.reload(), 500);
                } catch (localErr) {
                    showPasswordError("Lỗi đổi mật khẩu cục bộ: " + localErr.message);
                }
            } finally {
                btnSavePassword.disabled = false;
                btnSavePassword.innerHTML = originalBtnText;
            }
        });
    }

    function showPasswordError(msg) {
        if (pwErrorMsg) {
            pwErrorMsg.innerText = msg;
            pwErrorMsg.style.display = "block";
        }
    }

    // Bind event listeners
    window.addEventListener('online', () => {
        updateConnectionStatus();
        processSyncQueue();
    });
    window.addEventListener('offline', updateConnectionStatus);

    // Check queue on startup
    setTimeout(() => {
        updateConnectionStatus();
        processSyncQueue();
    }, 1500);

    // --- QUICK IMPORT MULTIPLE DAYS LOGIC ---
    let parsedImportRows = [];
    let activeImportTab = 'text'; // 'text' or 'image'
    let uploadedImages = []; // Array of { id, base64Data, mimeType, name, previewUrl }
    let currentImportTarget = 'farm'; // 'farm' or 'vua'

    const importTextBtn = document.getElementById('import-text-btn');
    const importTextModal = document.getElementById('import-text-modal');
    const closeImportBtn = document.getElementById('close-import-modal-btn');
    const closeImportBtn2 = document.getElementById('close-import-modal-btn2');
    const btnParseImport = document.getElementById('btn-parse-import');
    const btnAddImportRowTop = document.getElementById('btn-add-import-row-top');
    const btnAddImportRow = document.getElementById('btn-add-import-row');
    const btnSaveImport = document.getElementById('btn-save-import');
    const btnFillToForm = document.getElementById('btn-fill-to-form');
    const importTextArea = document.getElementById('import-text-area');
    const modalImportBuyer = document.getElementById('modal-import-buyer');
    const modalImportDate = document.getElementById('modal-import-date');
    const btnApplyDateToAll = document.getElementById('btn-apply-date-to-all');
    const modalImportStatus = document.getElementById('modal-import-status');
    const importPreviewContainer = document.getElementById('import-preview-container');
    const importPreviewBody = document.getElementById('import-preview-body');
    const importCountSpan = document.getElementById('import-count');

    // Tab buttons and wrappers
    const tabImportText = document.getElementById('tab-import-text');
    const tabImportImage = document.getElementById('tab-import-image');
    const importTextWrapper = document.getElementById('import-text-wrapper');
    const importImageWrapper = document.getElementById('import-image-wrapper');

    // Image upload elements
    const importImageFile = document.getElementById('import-image-file');
    const importImageDropzone = document.getElementById('import-image-dropzone');
    const importImageStatus = document.getElementById('import-image-status');
    const importImagePreviewWrapper = document.getElementById('import-image-preview-wrapper');
    const importImageList = document.getElementById('import-image-list');
    const importImageCountTitle = document.getElementById('import-image-count-title');
    const btnClearAllImages = document.getElementById('btn-clear-all-images');

    if (tabImportText && tabImportImage && importTextWrapper && importImageWrapper) {
        tabImportText.addEventListener('click', () => {
            activeImportTab = 'text';
            tabImportText.style.borderBottom = '3px solid var(--primary-color)';
            tabImportText.style.color = 'var(--primary-color)';
            tabImportImage.style.borderBottom = 'none';
            tabImportImage.style.color = '#64748b';
            importTextWrapper.style.display = 'block';
            importImageWrapper.style.display = 'none';
        });

        tabImportImage.addEventListener('click', () => {
            activeImportTab = 'image';
            tabImportImage.style.borderBottom = '3px solid var(--primary-color)';
            tabImportImage.style.color = 'var(--primary-color)';
            tabImportText.style.borderBottom = 'none';
            tabImportText.style.color = '#64748b';
            importTextWrapper.style.display = 'none';
            importImageWrapper.style.display = 'block';
        });
    }

    const handleMultipleImageFiles = (files) => {
        if (!files || files.length === 0) return;
        const validFiles = Array.from(files).filter(file => file && file.type && file.type.startsWith('image/'));
        if (validFiles.length === 0) {
            alert('Vui lòng chọn hoặc dán tệp hình ảnh hợp lệ!');
            return;
        }

        let loadedCount = 0;
        validFiles.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const base64Url = e.target.result;
                const base64Data = base64Url.split(',')[1];
                uploadedImages.push({
                    id: Date.now() + "_" + Math.random().toString(36).substr(2, 9),
                    name: file.name || `Ảnh ${uploadedImages.length + 1}`,
                    mimeType: file.type || 'image/png',
                    base64Data: base64Data,
                    previewUrl: base64Url
                });
                loadedCount++;
                if (loadedCount === validFiles.length) {
                    renderUploadedImagesPreview();
                }
            };
            reader.readAsDataURL(file);
        });
    };

    const renderUploadedImagesPreview = () => {
        if (!importImagePreviewWrapper || !importImageList || !importImageCountTitle) return;

        if (uploadedImages.length === 0) {
            importImagePreviewWrapper.style.display = 'none';
            importImageList.innerHTML = '';
            if (importImageStatus) {
                importImageStatus.innerText = 'Kéo thả, chọn nhiều ảnh hoặc bấm Ctrl+V để dán ảnh từ bộ nhớ tạm';
            }
            return;
        }

        importImagePreviewWrapper.style.display = 'block';
        if (importImageStatus) {
            importImageStatus.innerText = `Đã chọn ${uploadedImages.length} hình ảnh`;
        }
        importImageCountTitle.innerText = `Ảnh đã chọn (${uploadedImages.length}):`;

        importImageList.innerHTML = '';
        uploadedImages.forEach((imgObj) => {
            const card = document.createElement('div');
            card.style.cssText = 'position: relative; width: 85px; height: 85px; border-radius: 8px; overflow: hidden; border: 1px solid #cbd5e1; box-shadow: 0 2px 6px rgba(0,0,0,0.1); background: white; display: flex; align-items: center; justify-content: center; flex-shrink: 0;';
            card.innerHTML = `
                <img src="${imgObj.previewUrl}" style="width: 100%; height: 100%; object-fit: cover;" title="${imgObj.name}" />
                <button type="button" class="btn-remove-single-image" data-id="${imgObj.id}" style="position: absolute; top: 3px; right: 3px; background: rgba(239, 68, 68, 0.9); color: white; border: none; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.2s;" title="Xóa ảnh này">
                    <i class="fa-solid fa-xmark" style="font-size: 0.75rem;"></i>
                </button>
            `;
            importImageList.appendChild(card);
        });

        importImageList.querySelectorAll('.btn-remove-single-image').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idToRemove = btn.getAttribute('data-id');
                uploadedImages = uploadedImages.filter(img => img.id !== idToRemove);
                renderUploadedImagesPreview();
            });
        });
    };

    if (btnClearAllImages) {
        btnClearAllImages.addEventListener('click', () => {
            uploadedImages = [];
            if (importImageFile) importImageFile.value = '';
            renderUploadedImagesPreview();
        });
    }

    if (importImageFile) {
        importImageFile.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length > 0) {
                handleMultipleImageFiles(e.target.files);
            }
        });
    }

    if (importImageDropzone) {
        ['dragenter', 'dragover'].forEach(eventName => {
            importImageDropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                importImageDropzone.style.background = 'rgba(59, 130, 246, 0.1)';
            }, false);
        });
        ['dragleave', 'drop'].forEach(eventName => {
            importImageDropzone.addEventListener(eventName, (e) => {
                e.preventDefault();
                importImageDropzone.style.background = 'rgba(59, 130, 246, 0.02)';
            }, false);
        });
        importImageDropzone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files && files.length > 0) {
                handleMultipleImageFiles(files);
            }
        }, false);
    }

    // Clipboard Paste Listener for multiple screenshots/images (Ctrl + V)
    document.addEventListener('paste', (e) => {
        if (importTextModal && importTextModal.style.display === 'flex' && activeImportTab === 'image') {
            const items = (e.clipboardData || e.originalEvent.clipboardData).items;
            const pastedFiles = [];
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (item.kind === 'file' && item.type.startsWith('image/')) {
                    const blob = item.getAsFile();
                    const file = new File([blob], `Screenshot_${new Date().toISOString().replace(/[:.]/g, '-')}_${i}.png`, { type: blob.type });
                    pastedFiles.push(file);
                }
            }
            if (pastedFiles.length > 0) {
                handleMultipleImageFiles(pastedFiles);
                e.preventDefault();
            }
        }
    });

    function openImportModal(target = 'farm') {
        currentImportTarget = target;
        let buyer = '';
        let status = '';
        const todayStr = formatDateInput(new Date());

        if (target === 'vua') {
            buyer = (document.getElementById('vua-buyer')?.value || '').trim();
            status = document.getElementById('vua-status')?.value || '';
            const vuaDateEl = document.getElementById('vua-date');
            if (vuaDateEl && !vuaDateEl.value) vuaDateEl.value = todayStr;
        } else {
            buyer = (document.getElementById('farm-buyer')?.value || document.getElementById('buyer-input')?.value || '').trim();
            status = document.getElementById('farm-status')?.value || document.getElementById('status-input')?.value || '';
            const farmDateEl = document.getElementById('farm-date');
            if (farmDateEl && !farmDateEl.value) farmDateEl.value = todayStr;
        }

        if (modalImportBuyer && buyer) {
            modalImportBuyer.value = buyer;
        }
        if (modalImportDate) {
            // Mặc định luôn set ngày hôm nay liền, không cần biết có refresh page hay không
            modalImportDate.value = todayStr;
        }
        if (modalImportStatus) {
            modalImportStatus.value = (status === 'Xong' ? 'Xong' : 'Chưa Xong');
        }

        if (btnFillToForm) {
            btnFillToForm.innerHTML = `<i class="fa-solid fa-file-pen"></i> Điền Vào Form ${target === 'vua' ? 'Vựa' : 'Farm'}`;
        }

        if (importTextModal) {
            importTextModal.style.display = 'flex';
            // Default to image tab for visual convenience
            if (tabImportImage) {
                tabImportImage.click();
            }
        }
    }
    window.openImportModal = openImportModal;

    if (importTextBtn && importTextModal) {
        importTextBtn.addEventListener('click', () => {
            openImportModal('farm');
        });
    }

    if (btnFillToForm) {
        btnFillToForm.addEventListener('click', () => {
            if (!parsedImportRows || parsedImportRows.length === 0) return;

            const buyerVal = modalImportBuyer ? modalImportBuyer.value.trim() : '';
            const dateVal = modalImportDate ? modalImportDate.value : '';
            const statusVal = modalImportStatus ? modalImportStatus.value : 'Chưa Xong';

            if (currentImportTarget === 'vua') {
                const vuaBuyer = document.getElementById('vua-buyer');
                const vuaDate = document.getElementById('vua-date');
                const vuaStatus = document.getElementById('vua-status');
                const vuaFlowersContainer = document.getElementById('vua-flowers-container');

                if (vuaBuyer && buyerVal) vuaBuyer.value = buyerVal;
                if (vuaDate && dateVal) vuaDate.value = dateVal;
                if (vuaStatus) vuaStatus.value = (statusVal === 'Xong' ? 'Xong' : '');

                if (vuaFlowersContainer) {
                    vuaFlowersContainer.innerHTML = '';
                    parsedImportRows.forEach(row => {
                        if (typeof window.addVuaFlower === 'function') {
                            window.addVuaFlower();
                            const lastItem = vuaFlowersContainer.lastElementChild;
                            if (lastItem) {
                                const typeInput = lastItem.querySelector('.vua-type');
                                const qtyInput = lastItem.querySelector('.vua-qty');
                                const priceInput = lastItem.querySelector('.vua-price');
                                if (typeInput) typeInput.value = row.type || 'Bông';
                                if (qtyInput) qtyInput.value = row.qty || 0;
                                if (priceInput && row.price !== '' && row.price !== null && row.price !== undefined) {
                                    priceInput.value = new Intl.NumberFormat('vi-VN').format(row.price);
                                }
                            }
                        }
                    });
                    if (typeof window.recalcVua === 'function') window.recalcVua();
                }
            } else {
                const farmBuyer = document.getElementById('farm-buyer');
                const farmDate = document.getElementById('farm-date');
                const farmStatus = document.getElementById('farm-status');
                const farmFlowersContainer = document.getElementById('farm-flowers-container');

                if (farmBuyer && buyerVal) farmBuyer.value = buyerVal;
                if (farmDate && dateVal) farmDate.value = dateVal;
                if (farmStatus) farmStatus.value = (statusVal === 'Xong' ? 'Xong' : '');

                if (farmFlowersContainer) {
                    farmFlowersContainer.innerHTML = '';
                    parsedImportRows.forEach(row => {
                        if (typeof window.addFarmFlower === 'function') {
                            window.addFarmFlower();
                            const lastItem = farmFlowersContainer.lastElementChild;
                            if (lastItem) {
                                const typeInput = lastItem.querySelector('.farm-type');
                                const qtyInput = lastItem.querySelector('.farm-qty');
                                const priceInput = lastItem.querySelector('.farm-price');
                                if (typeInput) typeInput.value = row.type || 'Bông';
                                if (qtyInput) qtyInput.value = row.qty || 0;
                                if (priceInput && row.price !== '' && row.price !== null && row.price !== undefined) {
                                    priceInput.value = new Intl.NumberFormat('vi-VN').format(row.price);
                                }
                            }
                        }
                    });
                    if (typeof window.calcFarmTotals === 'function') window.calcFarmTotals();
                }
            }

            closeImportModal();
            const toastMsg = `Đã điền ${parsedImportRows.length} mặt hàng từ ảnh vào Form ${currentImportTarget === 'vua' ? 'Vựa' : 'Farm'} thành công!`;
            if (typeof showToast === 'function') {
                showToast(toastMsg, 'success');
            } else if (window.showToast) {
                window.showToast(toastMsg, 'success');
            }
        });
    }

    if (btnApplyDateToAll && modalImportDate) {
        btnApplyDateToAll.addEventListener('click', () => {
            const chosenDateStr = modalImportDate.value;
            if (!chosenDateStr) {
                alert("Vui lòng chọn ngày giao ở ô trên trước!");
                return;
            }
            const parts = chosenDateStr.split('-');
            const newDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            parsedImportRows.forEach(row => {
                row.date = new Date(newDate);
            });
            renderImportPreview();
            if (window.showToast) window.showToast(`Đã áp dụng ngày ${formatDateVietnamese(newDate)} cho tất cả các dòng!`, "success");
        });
    }

    const closeImportModal = () => {
        if (importTextModal) importTextModal.style.display = 'none';
        if (importTextArea) importTextArea.value = '';
        if (importPreviewContainer) importPreviewContainer.style.display = 'none';
        if (importPreviewBody) importPreviewBody.innerHTML = '';
        if (btnSaveImport) btnSaveImport.disabled = true;
        if (btnFillToForm) btnFillToForm.disabled = true;
        if (importImageFile) importImageFile.value = '';
        uploadedImages = [];
        renderUploadedImagesPreview();

        // Reset to text tab by default
        if (tabImportText) tabImportText.click();

        parsedImportRows = [];
    };

    if (closeImportBtn) closeImportBtn.addEventListener('click', closeImportModal);
    if (closeImportBtn2) closeImportBtn2.addEventListener('click', closeImportModal);
    window.closeImportModal = closeImportModal;
    if (importTextModal) {
        importTextModal.addEventListener('click', (e) => {
            if (e.target === importTextModal) closeImportModal();
        });
    }

    const handleAddImportRow = () => {
        let lastDate = new Date();
        if (modalImportDate && modalImportDate.value) {
            const p = modalImportDate.value.split('-');
            lastDate = new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2]));
        } else if (parsedImportRows.length > 0) {
            lastDate = new Date(parsedImportRows[parsedImportRows.length - 1].date);
        }
        parsedImportRows.push({
            date: lastDate,
            type: "Bông",
            qty: 100,
            price: "",
            total: ""
        });
        renderImportPreview();
    };

    if (btnAddImportRow) {
        btnAddImportRow.addEventListener('click', handleAddImportRow);
    }
    if (btnAddImportRowTop) {
        btnAddImportRowTop.addEventListener('click', handleAddImportRow);
    }

    if (btnParseImport) {
        btnParseImport.addEventListener('click', async () => {
            if (activeImportTab === 'text') {
                const text = importTextArea ? importTextArea.value : '';
                if (!text.trim()) {
                    alert('Vui lòng nhập nội dung tin nhắn cần phân tích!');
                    return;
                }
                const newRows = parseImportText(text);
                parsedImportRows = [...parsedImportRows, ...newRows];
                renderImportPreview();
            } else {
                if (uploadedImages.length === 0) {
                    alert('Vui lòng kéo thả, chọn hoặc dán (Ctrl+V) ít nhất một hình ảnh tin nhắn / hóa đơn trước!');
                    return;
                }

                const originalBtnText = btnParseImport.innerHTML;
                btnParseImport.disabled = true;

                let allRowsExtracted = [];
                try {
                    for (let i = 0; i < uploadedImages.length; i++) {
                        btnParseImport.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Đang phân tích ảnh ${i + 1}/${uploadedImages.length} bằng Gemini 4 AI...`;
                        const img = uploadedImages[i];
                        const rows = await parseImportImageWithAI(img.base64Data, img.mimeType);
                        if (Array.isArray(rows)) {
                            allRowsExtracted.push(...rows);
                        }
                    }
                    if (allRowsExtracted.length === 0) {
                        alert('Không nhận diện được dữ liệu từ các hình ảnh đã chọn!');
                    } else {
                        parsedImportRows = [...parsedImportRows, ...allRowsExtracted];
                        renderImportPreview();
                        if (typeof showToast === 'function') {
                            showToast(`Đã nhận diện thành công ${allRowsExtracted.length} dòng hoa từ hình ảnh!`, 'success');
                        } else if (window.showToast) {
                            window.showToast(`Đã nhận diện thành công ${allRowsExtracted.length} dòng hoa từ hình ảnh!`, 'success');
                        }
                    }
                } catch (err) {
                    console.error("Gemini AI OCR error:", err);
                    alert("Lỗi khi phân tích hình ảnh bằng AI: " + err.message);
                } finally {
                    btnParseImport.disabled = false;
                    btnParseImport.innerHTML = originalBtnText;
                }
            }
        });
    }

    const flowerMap = {
        'ôhg': 'Ô Hồng',
        'ohg': 'Ô Hồng',
        'ô hg': 'Ô Hồng',
        'o hg': 'Ô Hồng',
        'ôhy': 'Ô Hồng',
        'ô-hy': 'Ô Hồng',
        'đhy': 'Ô Hồng',
        'ông': 'Ô Hồng',
        'ong': 'Ô Hồng',
        'hly': 'Ô Hồng',
        'ô hồng': 'Ô Hồng',
        'o hong': 'Ô Hồng',
        'ôh': 'Ô Hồng',
        'oh': 'Ô Hồng',
        'xô ngoại': 'Xô ngoại',
        'xo ngoai': 'Xô ngoại',
        'xngoai': 'Xô ngoại',
        'ngoại': 'Xô ngoại',
        'xô nội': 'Xô nội',
        'xo noi': 'Xô nội',
        'xnoi': 'Xô nội',
        'nội': 'Xô nội',
        'ecu': 'Ecuador',
        'ecuador': 'Ecuador',
        'e cu': 'Ecuador',
        'ecou': 'Ecuador',
        'pháp': 'Pháp',
        'phap': 'Pháp',
        'trắng ủ': 'Trắng ủ',
        'trang u': 'Trắng ủ',
        'trắng': 'Trắng ủ',
        'trang': 'Trắng ủ',
        'trắm': 'Trắng ủ',
        'tram': 'Trắng ủ',
        'trảy': 'Trắng ủ',
        'trày': 'Trắng ủ',
        'tray': 'Trắng ủ',
        'trăy': 'Trắng ủ',
        'qv': 'Quốc Vương',
        'qv,': 'Quốc Vương',
        'quốc vương': 'Quốc Vương',
        'quoc vuong': 'Quốc Vương',
        'vàng hà lan': 'Vàng Hà Lan',
        'vang ha lan': 'Vàng Hà Lan',
        'vhl': 'Vàng Hà Lan',
        'hl': 'Vàng Hà Lan',
        'hlan': 'Vàng Hà Lan',
        'hlam': 'Vàng Hà Lan',
        'h lan': 'Vàng Hà Lan',
        'h lam': 'Vàng Hà Lan',
        'hà lan': 'Vàng Hà Lan',
        'ha lan': 'Vàng Hà Lan',
        'kem': 'Kem',
        'simmo': 'Simmo',
        'simo': 'Simmo',
        'simô': 'Simmo',
        'sin': 'Simmo',
        'sino': 'Simmo',
        'victor vàng': 'Victor Vàng',
        'victor vang': 'Victor Vàng',
        'victor': 'Victor Vàng',
        'lạc': 'Lạc Thần',
        'lac': 'Lạc Thần',
        'lại': 'Lạc Thần',
        'lae': 'Lạc Thần',
        'lai': 'Lạc Thần',
        'lạc thần': 'Lạc Thần',
        'lac than': 'Lạc Thần',
        'lac t': 'Lạc Thần',
        'lạc t': 'Lạc Thần',
        'hỷ trứng': 'Hỷ Trứng',
        'hy trung': 'Hỷ Trứng',
        'hỷ trùng': 'Hỷ Trứng',
        'hỷ': 'Hỷ Trứng',
        'hý': 'Hỷ Trứng',
        'kỷ': 'Hỷ Trứng',
        'hy': 'Hỷ Trứng',
        'hỷ s': 'Hỷ Trứng',
        'hy s': 'Hỷ Trứng',
        'capu': 'Capu',
        'caipu': 'Capu',
        'xô đỏ': 'Xô Đỏ',
        'xo do': 'Xô Đỏ',
        'ô đỏ': 'Xô Đỏ',
        'o do': 'Xô Đỏ',
        'ô do': 'Xô Đỏ',
        'o đỏ': 'Xô Đỏ',
        'vitto': 'Vitto',
        'vit to': 'Vitto',
        'vito': 'Vitto',
        'v.tổ': 'Vitto',
        'vit': 'Vitto',
        'vịt': 'Vitto',
        'vijo': 'Vitto',
        'vịto': 'Vitto',
        'keo': 'Keo',
        'kẹo': 'Keo',
        'bày': 'Bày',
        'bay': 'Bày'
    };

    function resolveFlowerType(raw) {
        if (!raw) return "Bông";
        const trimmed = String(raw).trim();
        const lower = trimmed.toLowerCase();
        if (lower === 'vịt' || lower === 'vit' || lower === 'vitto' || lower === 'vito' || lower === 'vit to' || lower === 'vijo' || lower === 'vịto') {
            return 'Vitto';
        }
        if (flowerMap[lower]) {
            return flowerMap[lower];
        }
        const clean = lower.replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\s]/gi, '').trim();
        if (flowerMap[clean]) {
            return flowerMap[clean];
        }
        return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    }

    async function parseImportImageWithAI(base64Data, mimeType) {
        const apiKey = (typeof CONFIG !== 'undefined' ? CONFIG.GEMINI_API_KEY : "") || "";
        if (!apiKey) {
            throw new Error("Chưa cấu hình GEMINI_API_KEY trong file config.js!");
        }

        const currentYear = (modalImportDate && modalImportDate.value)
            ? (parseInt(modalImportDate.value.split('-')[0], 10) || new Date().getFullYear())
            : new Date().getFullYear();

        const prompt = `Bạn là trợ lý AI chuyên nghiệp phân tích hóa đơn, sổ tay ghi chép giao bông và tin nhắn đặt hàng nông sản (đặc biệt là hoa tươi Đà Lạt).
Năm hiện tại là ${currentYear}. Hãy trích xuất tên khách hàng (nếu có ở đầu giấy), ngày giao và tất cả các dòng giao bông từ hình ảnh thành một JSON Object chuẩn.

Cấu trúc JSON trả về:
{
  "buyer": "Tên khách hàng nếu có ghi ở đầu trang (ví dụ: Dương, Quân, Ngọc...), hoặc null nếu không có",
  "date": "YYYY-MM-DD", // Ngày giao bông chung trên phiếu (ví dụ: "23/12" -> "${currentYear}-12-23"). Nếu ảnh chỉ ghi ngày/tháng không ghi năm, BẮT BUỘC dùng năm ${currentYear}. Nếu không có ngày, để null.
  "items": [
    {
      "date": "YYYY-MM-DD", // Ngày riêng của dòng (nếu có nhiều ngày trên cùng trang), hoặc cùng ngày chung, hoặc null
      "type": "tên loại hoa chuẩn hóa",
      "qty": số lượng, // Dạng số nguyên hoặc thập phân
      "price": đơn giá // Đơn giá thực tế trên mỗi bông (VNĐ) hoặc số ghi tắt sau dấu x
    }
  ]
}

HƯỚNG DẪN QUAN TRỌNG VỀ NHẬN DIỆN CHỮ VIẾT TAY & CÔNG THỨC:
1. Tên loại hoa phổ biến và ký hiệu viết tắt viết tay:
   - "pháp", "phap" -> "Pháp"
   - "Vitto", "vitto", "Vit to", "Vit", "Vito", "Vijo", "Vịto" -> "Vitto" (Tuyệt đối KHÔNG nhận diện thành "Vịt")
   - "Lạc", "Lạc Thần", "Lac", "Lac T", "Lae", "Lại" -> "Lạc Thần"
   - "Quốc Vương", "QV", "qv", "QV," -> "Quốc Vương"
   - "Trắng", "Trắng ủ", "Trắm", "Trang", "Trảy", "Trày" -> "Trắng ủ"
   - "Hỷ", "Hý", "Hỷ s", "hỷ s", "Hỷ Trứng", "Hy" -> "Hỷ Trứng"
   - "Ô Đỏ", "Xô Đỏ", "ô do", "o do", "ô đỏ" -> "Xô Đỏ"
   - "Keo", "kẹo", "keo" -> "Keo"
   - "Capu", "Caipu", "capu" -> "Capu"
   - "Ecu", "Equ", "Ecou" -> "Ecuador"
   - "HL", "HLan", "Hlam", "Hà Lan", "Vàng Hà Lan" -> "Vàng Hà Lan"
   - "Kem" -> "Kem"
   - "Simô", "Simo", "Simmo", "Sin" -> "Simmo"
   - "Ô Hồng", "ohg", "ôhg", "ô hg", "ôhy", "ôh" -> "Ô Hồng"
   - "Xô", "Xô ngoại", "xo" -> "Xô ngoại"
   - "Xô nội" -> "Xô nội"
   - "Victor Vàng" -> "Victor Vàng"

2. Quy tắc dòng tiêu đề & bảng viết tay:
   - Dòng đầu tiên trên giấy thường ghi: [Tên khách hàng] [Ngày/Tháng] (ví dụ: "Dương 23/12" -> buyer: "Dương", date: "${currentYear}-12-23"). KHÔNG đưa dòng tiêu đề tên khách này vào danh sách items.
   - Các dòng bên dưới có cấu trúc: [Tên hoa] | [Số lượng] x [Đơn giá].
     Ví dụ:
     * "Kem 150 x 18" -> type: "Kem", qty: 150, price: 1800
     * "HLan 100 x 25" -> type: "Vàng Hà Lan", qty: 100, price: 2500
     * "Vito 100 x 26" -> type: "Vitto", qty: 100, price: 2600
     * "Pháp 100 x 25" -> type: "Pháp", qty: 100, price: 2500
     * "Lạc 250 x 26" -> type: "Lạc Thần", qty: 250, price: 2600
     * "Trắng 200 x 16" -> type: "Trắng ủ", qty: 200, price: 1600
     * "Ecu 300 x 32" -> type: "Ecuador", qty: 300, price: 3200
     * "Ô hg 100 x 29" -> type: "Ô Hồng", qty: 100, price: 2900
     * "Hỷ 100 x 19" -> type: "Hỷ Trứng", qty: 100, price: 1900
   - Phần viết sau dấu "x" là ĐƠN GIÁ (đơn vị trăm đồng: "x 18" -> 1800, "x 25" -> 2500, "x 32" -> 3200).
   - Lưu ý chữ viết tay: chữ số "1" đầu của "100", "150" đôi khi có nét hất lên trông hơi giống chữ A hoặc số 2, hãy quan sát kỹ nét thẳng đứng của số 1 (100, 150, 200, 250, 300...). Khi tên hoa viết lệch dòng hơi thấp xuống giữa 2 dòng số lượng, hãy ghép đúng theo thứ tự từng dòng từ trên xuống dưới.

Chỉ trả về JSON thuần túy theo đúng cấu trúc trên. Không bao quanh bởi markdown formatting.`;

        const payload = {
            contents: [{
                parts: [
                    { text: prompt },
                    {
                        inline_data: {
                            mime_type: mimeType || "image/png",
                            data: base64Data
                        }
                    }
                ]
            }],
            generationConfig: {
                responseMimeType: "application/json"
            }
        };

        const result = await callGeminiAPI(payload, apiKey);
        let text = "";
        const parts = result?.candidates?.[0]?.content?.parts || [];
        const textPart = parts.find(p => !p.thought && p.text) || parts[0];
        if (textPart && textPart.text) {
            text = textPart.text.trim();
        }

        text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        let parsedJson;
        try {
            parsedJson = JSON.parse(text);
        } catch (_) {
            const objMatch = text.match(/\{[\s\S]*\}/);
            const arrMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
            if (objMatch) parsedJson = JSON.parse(objMatch[0]);
            else if (arrMatch) parsedJson = JSON.parse(arrMatch[0]);
            else throw new Error("Không đọc được cấu trúc JSON từ phản hồi AI.");
        }

        let items = [];
        let headerBuyer = null;
        let headerDateStr = null;

        if (Array.isArray(parsedJson)) {
            items = parsedJson;
        } else if (parsedJson && typeof parsedJson === 'object') {
            items = Array.isArray(parsedJson.items) ? parsedJson.items : [];
            headerBuyer = parsedJson.buyer || null;
            headerDateStr = parsedJson.date || null;
        }

        if (!Array.isArray(items)) {
            throw new Error("Dữ liệu AI trả về không phải là một danh sách hợp lệ.");
        }

        // Tự động điền tên khách hàng nếu AI đọc được từ đầu trang và ô Khách Hàng đang trống
        if (headerBuyer && typeof headerBuyer === 'string' && headerBuyer.trim() && modalImportBuyer) {
            if (!modalImportBuyer.value.trim()) {
                modalImportBuyer.value = headerBuyer.trim();
            }
        }

        const getFallbackDate = () => {
            if (modalImportDate && modalImportDate.value) {
                const parts = modalImportDate.value.split('-');
                if (parts.length >= 3) {
                    return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
                }
            }
            return new Date();
        };

        const parseAiDateString = (dStr) => {
            if (!dStr || typeof dStr !== 'string' || !dStr.trim()) return null;
            const dateParts = dStr.trim().split('-');
            if (dateParts.length >= 3) {
                let yr = parseInt(dateParts[0]) || currentYear;
                // Nếu ảnh chỉ ghi ngày/tháng (không ghi năm), một số model mặc định năm cũ (2023/2024) -> chuẩn hóa về currentYear
                if (yr < currentYear - 1) yr = currentYear;
                const mo = parseInt(dateParts[1]) || 1;
                const dy = parseInt(dateParts[2]) || 1;
                return new Date(yr, mo - 1, dy);
            }
            return null;
        };

        let detectedDate = parseAiDateString(headerDateStr);
        const mappedRows = items.map(item => {
            let parsedDate = parseAiDateString(item.date) || detectedDate || getFallbackDate();
            if (!detectedDate && item.date) {
                detectedDate = parseAiDateString(item.date);
            }

            const qtyVal = parseFloat(item.qty) || 0;
            const rawPrice = (item.price !== undefined && item.price !== null && item.price !== '') ? parseFloat(item.price) : '';
            const priceVal = normalizeUnitPrice(rawPrice);
            const itemType = resolveFlowerType(item.type);

            return {
                date: parsedDate,
                qty: qtyVal,
                type: itemType,
                price: priceVal,
                total: priceVal !== '' ? qtyVal * priceVal : ''
            };
        });

        if (detectedDate && modalImportDate) {
            modalImportDate.value = formatDateInput(detectedDate);
        }

        return mappedRows;
    }

    function normalizeUnitPrice(val) {
        if (val === '' || val === null || val === undefined || isNaN(val)) return '';
        let p = parseFloat(val);
        if (p <= 0) return p;
        // Quy tắc: Đơn giá thực tế cho mỗi bông PHẢI luôn dao động trong khoảng từ 500đ đến 15.000đ
        // Nếu số ghi tắt như 19, 16, 25, 22, 12, 10, 8, 15, 6.5, 120, 100... thì tự động nhân 10 cho đến khi p >= 500
        while (p < 500 && p > 0) {
            p = p * 10;
        }
        return p;
    }

    function parseImportText(text) {
        const lines = text.split('\n');
        let currentDate = (modalImportDate && modalImportDate.value) ? (() => {
            const p = modalImportDate.value.split('-');
            return new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2]));
        })() : new Date();
        const parsedRows = [];
        const currentYear = new Date().getFullYear();
        let lastParsedType = "Bông";

        function evaluateQtyExpression(expr) {
            if (!expr) return 0;
            const sanitized = expr.replace(/[^0-9\+\-\s\.]/g, '');
            const parts = sanitized.split('+');
            let sum = 0;
            parts.forEach(part => {
                const val = parseFloat(part.trim());
                if (!isNaN(val)) {
                    sum += val;
                }
            });
            return sum;
        }

        lines.forEach(line => {
            const trimmed = line.trim();
            if (!trimmed) return;

            const cleanLine = trimmed.replace(/^ngày\s+/i, '').trim();
            const dateMatch = cleanLine.match(/^(\d{1,2})[\s\-\/]+(\d{1,2})(?:[\s\-\/]+(\d{4}))?$/);
            if (dateMatch) {
                const day = parseInt(dateMatch[1]);
                const month = parseInt(dateMatch[2]);
                const year = dateMatch[3] ? parseInt(dateMatch[3]) : currentYear;
                currentDate = new Date(year, month - 1, day);
                return;
            }

            let parsedQty = 0;
            let parsedType = "";
            let parsedPrice = "";
            let matched = false;

            // 1. Khớp định dạng chuẩn: qty type x price (ví dụ: "50 ôhg x 10")
            const itemMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s+([^x\d]+)\s*[xX]\s*(\d+(?:\.\d+)?k?)/);
            if (itemMatch) {
                const qty = parseFloat(itemMatch[1]);
                let priceRaw = itemMatch[3].trim().toLowerCase();
                let resolvedType = resolveFlowerType(itemMatch[2]);

                let priceVal = 0;
                if (priceRaw.endsWith('k')) {
                    priceVal = parseFloat(priceRaw.slice(0, -1)) * 1000;
                } else {
                    priceVal = parseFloat(priceRaw);
                }
                priceVal = normalizeUnitPrice(priceVal);

                parsedQty = qty;
                parsedType = resolvedType;
                parsedPrice = priceVal;
                matched = true;
            }

            // 2. Khớp định dạng: [Tên hoa] [Số lượng] (ví dụ: "phap 100", "lac T 100 + 100")
            if (!matched) {
                const nameThenQtyMatch = trimmed.match(/^([^\d\+\-\*\/]+?)\s+([\+\-]?\s*\d+[\d\s\+\-\.]*)$/);
                if (nameThenQtyMatch) {
                    let resolvedType = resolveFlowerType(nameThenQtyMatch[1]);
                    if (resolvedType.endsWith(' X') || resolvedType.endsWith(' x')) {
                        resolvedType = resolvedType.slice(0, -2).trim();
                    }

                    parsedQty = evaluateQtyExpression(nameThenQtyMatch[2].trim());
                    parsedType = resolvedType;
                    parsedPrice = "";
                    matched = true;
                }
            }

            // 3. Khớp định dạng chỉ có biểu thức số lượng (kế thừa loại hoa trước đó, ví dụ: "50")
            if (!matched) {
                const qtyOnlyMatch = trimmed.match(/^([\+\-]?\s*\d+[\d\s\+\-\.]*)$/);
                if (qtyOnlyMatch) {
                    parsedQty = evaluateQtyExpression(qtyOnlyMatch[1].trim());
                    parsedType = lastParsedType || "Bông";
                    parsedPrice = "";
                    matched = true;
                }
            }

            // 4. Khớp định dạng chỉ có tên hoa (số lượng mặc định = 0, ví dụ: "keo")
            if (!matched) {
                const nameOnlyMatch = trimmed.match(/^([^\d\+\-\*\/]+)$/);
                if (nameOnlyMatch) {
                    parsedQty = 0;
                    parsedType = resolveFlowerType(nameOnlyMatch[1]);
                    parsedPrice = "";
                    matched = true;
                }
            }

            if (matched && currentDate) {
                if (parsedType) {
                    lastParsedType = parsedType;
                }
                parsedRows.push({
                    date: new Date(currentDate),
                    qty: parsedQty,
                    type: parsedType || "Bông",
                    price: parsedPrice,
                    total: parsedPrice !== "" ? parsedQty * parsedPrice : ""
                });
            }
        });

        return parsedRows;
    }

    function renderImportPreview() {
        if (!importPreviewBody || !importPreviewContainer || !btnSaveImport || !importCountSpan) return;

        importPreviewBody.innerHTML = '';
        importPreviewContainer.style.display = 'block';
        importCountSpan.innerText = parsedImportRows.length;
        btnSaveImport.disabled = parsedImportRows.length === 0;
        if (btnFillToForm) btnFillToForm.disabled = parsedImportRows.length === 0;

        if (parsedImportRows.length === 0) {
            const emptyTr = document.createElement('tr');
            emptyTr.innerHTML = `
                <td colspan="6" style="padding: 2rem; text-align: center; color: #94a3b8; font-weight: 600;">
                    Chưa có dòng dữ liệu nào. Bấm nút "Thêm Dòng Thủ Công" ở trên để thêm dòng mới.
                </td>
            `;
            importPreviewBody.appendChild(emptyTr);
            return;
        }

        parsedImportRows.forEach((row, idx) => {
            const tr = document.createElement('tr');
            tr.style.borderBottom = '1px solid #e2e8f0';
            tr.innerHTML = `
                <td style="padding: 6px 6px; width: 135px;">
                    <input type="date" class="import-row-date-input input-modern" data-idx="${idx}" value="${formatDateInput(row.date)}" style="padding: 6px 6px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; font-size: 0.85rem; color: #334155; outline: none; background: white; width: 100%; max-width: 135px; box-sizing: border-box;" />
                </td>
                <td style="padding: 6px 6px; min-width: 110px; max-width: 150px;">
                    <input type="text" class="import-row-type-input input-modern" data-idx="${idx}" value="${row.type || 'Bông'}" list="flower-suggestions" placeholder="Tên loại hoa" style="padding: 6px 6px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; font-size: 0.85rem; color: #334155; outline: none; background: white; width: 100%; box-sizing: border-box;" />
                </td>
                <td style="padding: 6px 6px; text-align: right; width: 90px;">
                    <input type="number" class="import-row-qty-input input-modern" data-idx="${idx}" value="${row.qty}" style="padding: 6px 6px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; font-size: 0.85rem; color: #334155; outline: none; background: white; width: 100%; min-width: 75px; text-align: right; box-sizing: border-box;" min="0" step="any" />
                </td>
                <td style="padding: 6px 6px; text-align: right; width: 105px;">
                    <input type="number" class="import-row-price-input input-modern" data-idx="${idx}" value="${row.price !== undefined && row.price !== null && row.price !== '' ? row.price : ''}" placeholder="Chưa có giá" style="padding: 6px 6px; border: 1px solid #cbd5e1; border-radius: 8px; font-family: inherit; font-size: 0.85rem; color: #334155; outline: none; background: white; width: 100%; min-width: 85px; text-align: right; box-sizing: border-box;" min="0" step="any" />
                </td>
                <td style="padding: 8px 10px; text-align: right; font-weight: 700; color: var(--secondary-color); white-space: nowrap; width: 105px;" class="import-row-total-cell">${row.total !== undefined && row.total !== null && row.total !== '' ? formatCurrency(row.total) : ''}</td>
                <td style="padding: 8px 6px; text-align: center; width: 50px;">
                    <button type="button" class="action-btn delete-import-row" data-idx="${idx}" style="color: var(--danger); background: none; border: none; cursor: pointer;" title="Xóa dòng này">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            importPreviewBody.appendChild(tr);
        });

        // Calculate and display summary row
        let totalQty = 0;
        let totalAmount = 0;
        parsedImportRows.forEach(row => {
            totalQty += row.qty || 0;
            totalAmount += parseFloat(row.total) || 0;
        });

        const summaryTr = document.createElement('tr');
        summaryTr.style.background = '#f8fafc';
        summaryTr.style.fontWeight = 'bold';
        summaryTr.style.borderTop = '2px solid #cbd5e1';
        summaryTr.style.borderBottom = '2px solid #cbd5e1';
        summaryTr.innerHTML = `
            <td style="padding: 8px 12px; font-weight: 800; color: #1e293b;" colspan="2">Tổng cộng</td>
            <td style="padding: 8px 12px; text-align: right; font-weight: 800; color: #1e293b;" class="import-summary-qty">${totalQty.toLocaleString()}</td>
            <td style="padding: 8px 12px;"></td>
            <td style="padding: 8px 12px; text-align: right; font-weight: 800; color: var(--secondary-color);" class="import-summary-total">${formatCurrency(totalAmount)}</td>
            <td style="padding: 8px 12px;"></td>
        `;
        importPreviewBody.appendChild(summaryTr);

        const updateTotals = () => {
            let currentTotalQty = 0;
            let currentTotalAmount = 0;
            parsedImportRows.forEach(row => {
                currentTotalQty += row.qty || 0;
                currentTotalAmount += parseFloat(row.total) || 0;
            });
            const summaryQtyTd = importPreviewBody.querySelector('.import-summary-qty');
            const summaryTotalTd = importPreviewBody.querySelector('.import-summary-total');
            if (summaryQtyTd) {
                summaryQtyTd.innerText = currentTotalQty.toLocaleString();
            }
            if (summaryTotalTd) {
                summaryTotalTd.innerHTML = formatCurrency(currentTotalAmount);
            }
        };

        importPreviewBody.querySelectorAll('.delete-import-row').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-idx'));
                parsedImportRows.splice(idx, 1);
                renderImportPreview();
            });
        });

        importPreviewBody.querySelectorAll('.import-row-date-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const idx = parseInt(input.getAttribute('data-idx'));
                const val = e.target.value;
                if (val) {
                    const parts = val.split('-');
                    const yr = parseInt(parts[0]);
                    const mo = parseInt(parts[1]);
                    const dy = parseInt(parts[2]);
                    parsedImportRows[idx].date = new Date(yr, mo - 1, dy);
                }
            });
        });

        importPreviewBody.querySelectorAll('.import-row-type-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const idx = parseInt(input.getAttribute('data-idx'));
                parsedImportRows[idx].type = e.target.value.trim() || 'Bông';
            });
        });

        importPreviewBody.querySelectorAll('.import-row-qty-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const idx = parseInt(input.getAttribute('data-idx'));
                const qtyVal = parseFloat(e.target.value) || 0;
                parsedImportRows[idx].qty = qtyVal;

                const currentPrice = parsedImportRows[idx].price;
                if (currentPrice === '' || currentPrice === null || currentPrice === undefined) {
                    parsedImportRows[idx].total = '';
                } else {
                    parsedImportRows[idx].total = qtyVal * currentPrice;
                }

                const rowTr = input.closest('tr');
                const totalTd = rowTr.querySelector('.import-row-total-cell');
                if (totalTd) {
                    totalTd.innerHTML = parsedImportRows[idx].total !== '' ? formatCurrency(parsedImportRows[idx].total) : '';
                }

                updateTotals();
            });
        });

        importPreviewBody.querySelectorAll('.import-row-price-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const idx = parseInt(input.getAttribute('data-idx'));
                const valStr = e.target.value;
                if (valStr === '') {
                    parsedImportRows[idx].price = '';
                    parsedImportRows[idx].total = '';
                } else {
                    const priceVal = parseFloat(valStr) || 0;
                    parsedImportRows[idx].price = priceVal;
                    parsedImportRows[idx].total = parsedImportRows[idx].qty * priceVal;
                }

                const rowTr = input.closest('tr');
                const totalTd = rowTr.querySelector('.import-row-total-cell');
                if (totalTd) {
                    totalTd.innerHTML = parsedImportRows[idx].total !== '' ? formatCurrency(parsedImportRows[idx].total) : '';
                }

                updateTotals();
            });
        });
    }

    if (btnSaveImport) {
        btnSaveImport.addEventListener('click', async () => {
            if (parsedImportRows.length === 0) return;

            if (!isAuthorizedForEntry()) {
                alert("Bạn không có quyền nhập liệu!");
                return;
            }

            if (!confirm(`Xác nhận lưu ${parsedImportRows.length} dòng dữ liệu giao bông này?`)) {
                return;
            }

            const buyerVal = modalImportBuyer ? modalImportBuyer.value : '';
            const statusVal = modalImportStatus ? modalImportStatus.value : 'Chưa Xong';

            let payloadRowsStr = [];
            let payloadRowsParsed = [];

            parsedImportRows.forEach((row, index) => {
                const dateStr = formatDateVietnamese(row.date);
                const noteVal = appendEntryTimestamp(statusVal === 'Xong' ? `Đã thu tiền ngày ${dateStr}` : "");

                const hasPrice = row.price !== '' && row.price !== null && row.price !== undefined;
                const dtBong = hasPrice ? row.total : "";

                payloadRowsStr.push({
                    "Ngày": dateStr,
                    "Status": statusVal,
                    "Người Mua": buyerVal,
                    "Số lượng": row.qty.toString(),
                    "Giá": hasPrice ? row.price.toString() : "",
                    "Doanh Thu Bông": dtBong.toString(),
                    "Phân Loại Bông": row.type,
                    "Ghi Chú": noteVal,
                    "Đã Thu": (statusVal === 'Xong' && hasPrice) ? dtBong.toString() : "",
                    "Tiền Phải Thu": "", "Ghi Chú Vựa thu": "", "Doanh Thu Khác": "",
                    "Loại DT": "Farm", "Chi Phí": "", "Loại CP": "", "Ghi Chú Chi Phí": ""
                });

                payloadRowsParsed.push({
                    "Ngày": dateStr, "Status": statusVal, "Người Mua": buyerVal, "Phân Loại Bông": row.type, "Ghi Chú": noteVal,
                    parsedDate: row.date, "Số lượng": row.qty,
                    "Giá": hasPrice ? row.price : "",
                    "Doanh Thu Bông": dtBong !== "" ? dtBong : 0,
                    "Đã Thu": (statusVal === 'Xong' && hasPrice) ? dtBong : 0,
                    "Chi Phí": 0, "Tiền Phải Thu": 0, "Doanh Thu Khác": 0, "Loại DT": "Farm"
                });
            });

            if (!isConfigured()) {
                alert("Vui lòng cấu hình WEB_APP_URL! Dữ liệu hiện tại chỉ lưu tạm.");
                payloadRowsParsed.forEach(p => farmData.unshift(p));
                applyFiltersAndRender();
                closeImportModal();
                return;
            }

            let queue = JSON.parse(localStorage.getItem('harvest_sync_queue') || '[]');
            const timestampId = "OFFLINE_" + Date.now() + "_" + Math.floor(Math.random() * 1000);

            payloadRowsStr.forEach((p, pIdx) => {
                if (payloadRowsParsed[pIdx]) {
                    payloadRowsParsed[pIdx]._sheetRowNumber = `${timestampId}_${pIdx}`;
                }
            });
            if (payloadRowsStr.length >= 2) {
                queue.push({
                    action: 'batchAdd',
                    payload: { action: 'batchAdd', items: payloadRowsStr.map(p => ({ action: 'add', data: p })) },
                    clientId: timestampId
                });
            } else if (payloadRowsStr.length === 1) {
                queue.push({ action: 'add', payload: { action: 'add', data: payloadRowsStr[0] }, clientId: timestampId + '_0' });
            }

            localStorage.setItem('harvest_sync_queue', JSON.stringify(queue));

            payloadRowsParsed.forEach(p => farmData.unshift(p));
            applyFiltersAndRender();
            populateYears();
            if (typeof updateConnectionStatus === 'function') updateConnectionStatus();
            if (document.getElementById('view-report').style.display === 'block') updateDashboard();

            showToast(`Đang lưu ${parsedImportRows.length} giao dịch vào danh sách chờ...`, "success");

            closeImportModal();
            processSyncQueue();
        });
    }

    window.updateConnectionStatus = updateConnectionStatus;
    window.processSyncQueue = processSyncQueue;
});


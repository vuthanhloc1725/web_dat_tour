import { renderPagination } from "../../../../utils/pagination.js";
const pagination = document.querySelector("#pagination");
const API_URL = "http://localhost:8080/api";
const accessToken = localStorage.getItem("adminAccessToken");

let query = {
    page: 1,
    limit: 10,
    status: "pending",
    keyword: ""
};
// load tin nhắn theo tab
const loadMessages = async (override = {}) => {
    try {
        query = { ...query, ...override };

        const url = new URL(`${API_URL}/admin/message`);

        Object.entries(query).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                url.searchParams.set(key, value);
            }
        });

        const res = await fetch(url, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        const data = await res.json();
        const messages = data.messages || [];

        query.page = data.currentPage;

        const statsRes = await fetch(`${API_URL}/admin/message/stat`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const stats = await statsRes.json();

        renderStats(stats);
        renderTabs(stats);
        renderMessages(messages);

        renderPagination(pagination, data.totalPages, query.page, (action) => {
            handlePageClick(action, data.totalPages);
        });

    } catch (err) {
        console.error("Lỗi khi load messages:", err);
    }
};

// click đổi trang
const handlePageClick = (action, totalPages) => {
    if (action === "prev" && query.page > 1) query.page--;
    else if (action === "next" && query.page < totalPages) query.page++;
    else if (action === "first") query.page = 1;
    else if (action === "last") query.page = totalPages;
    else if (!isNaN(action)) query.page = Number(action);

    loadMessages({ page: query.page });
    window.scrollTo(0, 0);
};

// thống kê
const renderStats = ({ total, pending, replied }) => {
    const statBox = document.getElementById("stat-box");
    statBox.innerHTML = `
        <div class="col-xl-4">
            <div class="stat-box">
                <p class="stat-box__title">Tổng tin nhắn</p>
                <p class="stat-box__content">${total}</p>
            </div>
        </div>
        <div class="col-xl-4">
            <div class="stat-box">
                <p class="stat-box__title">Chưa trả lời</p>
                <p class="stat-box__content">${pending}</p>
            </div>
        </div>
        <div class="col-xl-4">
            <div class="stat-box">
                <p class="stat-box__title">Đã trả lời</p>
                <p class="stat-box__content">${replied}</p>
            </div>
        </div>
    `;
};

// tab
const renderTabs = ({ pending, replied }) => {
    const tabs = document.querySelector(".message-tabs");

    tabs.innerHTML = `
        <button class="tab-btn ${query.status === "pending" ? "active" : ""}" data-filter="pending">
            Chưa trả lời (${pending})
        </button>
        <button class="tab-btn ${query.status === "replied" ? "active" : ""}" data-filter="replied">
            Đã trả lời (${replied})
        </button>
    `;

    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.onclick = () => {
            loadMessages({
                status: btn.dataset.filter,
                page: 1
            });
        };
    });
};

// render tin nhắn
const renderMessages = (messages) => {
    const container = document.querySelector(".message-list");

    if (!messages.length) {
        container.innerHTML = `<p>Không có tin nhắn</p>`;
        return;
    }

    container.innerHTML = messages.map(m => {
        const statusLabel = m.status === "pending"
            ? `<span class="status pending">Chưa trả lời</span>`
            : `<span class="status replied">Đã trả lời</span>`;

        const date = new Date(m.createdAt).toLocaleString("vi-VN");

        return `
            <div class="message-card" data-id="${m.id}">
                <div class="message-header">
                    <h3>${m.fullName}</h3>
                    ${statusLabel}
                </div>
                <p class="message-subject">${m.subject}</p>
                <div class="message-meta">
                    <span><i class="fa-regular fa-clock"></i> ${date}</span>
                    <span><i class="fa-regular fa-envelope"></i> ${m.email}</span>
                </div>
                <p class="message-content">${m.content}</p>
            </div>
        `;
    }).join("");

    document.querySelectorAll(".message-card").forEach(card => {
        card.addEventListener("click", () => openMessage(card.dataset.id));
    });
};

// tìm kiếm
let debounceTimer;
const searchInput = document.querySelector(".search-bar");

if (searchInput) {
    searchInput.addEventListener("input", () => {
        clearTimeout(debounceTimer);

        debounceTimer = setTimeout(() => {
            loadMessages({
                keyword: searchInput.value.trim(),
                page: 1
            });
        }, 400);
    });
}

// mở modal tin nhắn
const openMessage = async (id) => {
    try {
        const res = await fetch(`${API_URL}/admin/message/${id}`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const msg = await res.json();
        if (!msg) return;

        const modal = document.getElementById("messageModal");
        const body = document.getElementById("modalBody");
        const btnMark = document.getElementById("markReplied");
        const btnDelete = document.getElementById("deleteMessage");

        const date = new Date(msg.createdAt).toLocaleString("vi-VN");

        body.innerHTML = `
            <p><b>Tên:</b> ${msg.fullName}</p>
            <p><b>Email:</b> ${msg.email}</p>
            <p><b>SĐT:</b> ${msg.phone || "Không có"}</p>
            <p><b>Thời gian:</b> ${date}</p>
            <hr>
            <p><b>Chủ đề:</b> ${msg.subject}</p>
            <p>${msg.content}</p>
        `;

        btnMark.innerText = msg.status === "pending" ? "Đánh dấu đã trả lời" : "Đánh dấu chưa trả lời";
        btnMark.onclick = () => toggleStatus(msg.id, msg.status);
        btnDelete.onclick = () => deleteMessage(msg.id);

        modal.style.display = "flex";

    } catch (err) {
        console.error("Lỗi khi mở message:", err);
    }
};

// đổi trạng thái
const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "pending" ? "replied" : "pending";

    try {
        await fetch(`${API_URL}/admin/message/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        document.getElementById("messageModal").style.display = "none";

        loadMessages({
            status: query.status,
            page: query.page
        });

    } catch (err) {
        console.error(err);
    }
};

// xóa tin nhắn
const deleteMessage = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa tin nhắn này?")) return;
    try {
        await fetch(`${API_URL}/admin/message/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        document.getElementById("messageModal").style.display = "none";
        loadMessages({ status: query.status, page: query.page });
    } catch (err) {
        console.error(err);
    }
};

// đóng modal
document.addEventListener("click", (e) => {
    const modal = document.getElementById("messageModal");
    if (e.target.classList.contains("close-btn") || e.target === modal) {
        modal.style.display = "none";
    }
});

// load khi đổi tab
const messageTab = document.querySelector(".message-tabs");
messageTab.addEventListener("click", (e) => {
    const replied = e.target.closest(".replied-tab");
    const pending = e.target.closest(".pending-tab");

    if (replied) {
        loadMessages({
            status: "replied",
            page: 1
        });
    }

    if (pending) {
        loadMessages({
            status: "pending",
            page: 1
        });
    }
});

loadMessages();
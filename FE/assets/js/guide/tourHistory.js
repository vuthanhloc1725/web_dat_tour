const API_BASE = "http://localhost:8080";

const accessToken = localStorage.getItem("guideAccessToken");
let toursData = [];

document.addEventListener("DOMContentLoaded", load);

async function load() {
    const grid = document.getElementById("toursGrid");

    try {
        grid.innerHTML = `<div>Đang tải...</div>`;

        const res = await fetch(`${API_BASE}/api/guide/tour-led`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        if (!res.ok) throw new Error("Fetch failed");

        const data = await res.json();
        toursData = data.tours || [];

        renderTours();

    } catch (err) {
        console.error(err);
        grid.innerHTML = `<div style="color:red">Không thể tải dữ liệu</div>`;
    }
}
function formatDate(d) {
    if (!d) return "-";
    const dt = new Date(d);
    if (isNaN(dt)) return d;

    const dd = String(dt.getDate()).padStart(2, "0");
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const yy = dt.getFullYear();

    return `${dd}/${mm}/${yy}`;
}

// ---------- UI ----------
function createCardElement(item) {

    return `
<div class="tour-card">

    <div class="tour-image-wrap">
        <img class="tour-image"
            src="${item.Tour?.image}"
            alt="${item.Tour?.tourName}">
    </div>

    <div class="tour-content">

        <div class="tour-top">
            <span class="badge-upcoming">
                Đã kết thúc
            </span>

            <div class="tour-name">
                ${item.Tour?.tourName || "-"}
            </div>
        </div>

        <div class="tour-meta">
            <div>📍 ${item.Tour?.destination || "-"}</div>
            <div>📅 ${formatDate(item.startDate)}</div>
            <div>⏱ ${item.Tour?.durationDays || 0} ngày ${item.Tour?.nights || 0} đêm</div>
        </div>

        <div class="tour-actions">
            <button class="btn-view"
                onclick="openCustomersModal('${item.id}','${item.Tour?.tourName}','${item.startDate}')">
                Xem danh sách khách
            </button>
        </div>

    </div>

</div>
`;
}

function renderTours() {

    const grid = document.getElementById("toursGrid");

    if (!toursData.length) {
        grid.innerHTML = `<div>Không có tour nào</div>`;
        return;
    }

    grid.innerHTML = toursData.map(item => {
        return createCardElement(item);
    }).join("");
}

// ---------- Modal ----------
async function openCustomersModal(departureId, tourName, startDate) {

    const modalEl = document.getElementById("customersModal");
    const titleEl = document.getElementById("customersModalLabel");
    const container = document.getElementById("customersListContainer");

    titleEl.textContent =
        `Danh sách khách — ${tourName} (${formatDate(startDate)})`;

    try {

        container.innerHTML = `<div>Đang tải...</div>`;

        const res = await fetch(`${API_BASE}/api/guide/client/${departureId}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        const clients = await res.json();

        if (!clients.length) {
            container.innerHTML = `<div>Chưa có khách</div>`;
            return;
        }

        container.innerHTML = clients.map(c => `
            <div class="customer-row">
                <div>${c.fullName}</div>
                <div>Số lượng: ${c.quantityPeople}</div>
                <div>${c.phone || "-"}</div>
            </div>
        `).join("");

    } catch (err) {
        console.error(err);
        container.innerHTML = `<div style="color:red">Lỗi tải khách</div>`;
    }

    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

window.openCustomersModal = openCustomersModal;
const API_BASE = "http://localhost:8080";
const accessToken = localStorage.getItem("guideAccessToken");

let toursData = [];

document.addEventListener("DOMContentLoaded", load);

async function load() {
    const grid = document.getElementById("toursGrid");

    try {
        grid.innerHTML = `<div>Đang tải...</div>`;

        const res = await fetch(`${API_BASE}/api/guide/upcoming-tour`, {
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

// ---------- RENDER ----------
function renderTours() {
    const grid = document.getElementById("toursGrid");

    if (!toursData.length) {
        grid.innerHTML = `<div>Không có tour nào</div>`;
        return;
    }

    grid.innerHTML = toursData.map(item => `
        <div class="tour-card">

            <div class="tour-image-wrap">
                <img class="tour-image"
                    src="${item.Tour?.image || 'https://via.placeholder.com/400x300'}"
                    alt="${item.Tour?.tourName}">
            </div>

            <div class="tour-content">

                <div class="tour-top">
                    <span class="badge-upcoming">
                        ${item.status === "open" ? "Sắp tới" : "Đã đóng"}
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
                        onclick="openCustomersModal('${item.id}')">
                        Xem danh sách khách
                    </button>
                </div>

            </div>
        </div>
    `).join("");
}

// ---------- MODAL ----------
async function openCustomersModal(departureId) {

    const modalEl = document.getElementById("customersModal");
    const titleEl = document.getElementById("customersModalLabel");
    const container = document.getElementById("customersListContainer");

    const item = toursData.find(
        x => String(x.id) === String(departureId)
    );

    if (!item) return;

    titleEl.textContent =
        `Danh sách khách — ${item.Tour.tourName} (${formatDate(item.startDate)})`;

    try {
        container.innerHTML = `<div>Đang tải khách...</div>`;

        const res = await fetch(`${API_BASE}/api/guide/client/${departureId}`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        if (!res.ok) throw new Error("Fetch clients failed");

        const clients = await res.json();

        if (!Array.isArray(clients) || clients.length === 0) {
            container.innerHTML = `
            <div class="no-customers">
                Chuyến này chưa có khách
            </div>
        `;
        } else {
            container.innerHTML = clients.map(c => `
                <div class="customer-row">

                    <div>
                        <div class="customer-name">
                            ${c.fullName || "Khách"}
                        </div>

                        <div class="customer-qty">
                            Số lượng: ${c.quantityPeople}
                        </div>
                    </div>

                    <div class="customer-phone">
                        SĐT: ${c.phone || "-"}
                    </div>

                </div>
            `).join("");
        }

    } catch (err) {
        console.error(err);
        container.innerHTML = `<div style="color:red">Không tải được khách</div>`;
    }

    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}


window.openCustomersModal = openCustomersModal;
import { departureList, pagination, updateModal } from "./dom.js";
import { accesToken, query } from "./state.js";
import { renderPagination } from "../../../../utils/pagination.js";

export const renderDepartures = async (tourId, override = {}) => {
    departureList.innerHTML = `<div class="text-center w-100"><p>Đang tải lịch khởi hành...</p></div>`;

    try {
        Object.assign(query, override);

        const url = new URL(`http://localhost:8080/api/admin/tour/${tourId}/departure`);

        Object.entries(query).forEach(([key, value]) => {
            url.searchParams.set(key, value);
        });

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accesToken}`
            }
        });

        const data = await response.json();

        query.page = data.currentPage;
        window.totalPages = data.totalPages;

        const departures = data.departures;

        renderPagination(pagination, window.totalPages, query.page, handlePageClick);

        if (!departures || departures.length === 0) {
            departureList.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-calendar-xmark"></i>
                    <p>Tour này hiện chưa có lịch khởi hành nào.</p>
                </div>`;
            return;
        }

        const htmls = departures.map(item => `
            <div class="col-md-4">
                <div class="departure-item 
                    ${item.status === 'open' ? 'status-open' : 'status-close'}"
                    data-id="${item.id}">
                    
                    <div class="dep-date">
                        <i class="fa-regular fa-calendar-check"></i> 
                        ${new Date(item.startDate).toLocaleDateString('vi-VN')}
                    </div>

                    <div class="mb-2 text-muted">
                        Đến ngày: ${new Date(item.endDate).toLocaleDateString('vi-VN')}
                    </div>

                    <div class="dep-duration text-muted mb-2">
                        <i class="fa-solid fa-clock"></i>
                        ${item.Tour.durationDays} ngày ${item.Tour.nights} đêm
                    </div>

                    <div class="dep-slots text-muted mb-2">
                        <i class="fa-solid fa-user"></i> Chỗ trống: ${item.availableSlots ?? "N/A"}
                    </div>

                    <span class="dep-status ${item.status === 'open' ? 'status-open' : 'status-close'}">
                        ${item.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                    </span>

                    <div class="action">
                        <button class="deleteBtn"><i class="fa-regular fa-trash-can"></i>Xóa</button>
                        <button class="updateBtn"><i class="fa-regular fa-pen-to-square"></i>Sửa</button>
                    </div>
                </div>                
            </div>
        `).join("");

        departureList.innerHTML = htmls;

    } catch (error) {
        departureList.innerHTML = `<p class="text-danger text-center">Lỗi hệ thống: ${error.message}</p>`;
    }
};

const handlePageClick = (action) => {
    let newPage = query.page;

    if (action === "prev" && newPage > 1) newPage--;
    else if (action === "next" && newPage < window.totalPages) newPage++;
    else if (action === "first") newPage = 1;
    else if (action === "last") newPage = window.totalPages;
    else if (!isNaN(action)) newPage = Number(action);

    renderDepartures(window.currentTourId, { page: newPage });

    window.scrollTo(0, 0);
};

departureList.addEventListener("click", async (e) => {
    const deleteBtn = e.target.closest(".deleteBtn");
    const updateBtn = e.target.closest(".updateBtn");

    const item = e.target.closest(".departure-item");
    if (!item) return;

    const departureId = item.dataset.id;

    if (deleteBtn) {
        const confirmDelete = confirm("Bạn có chắc muốn xóa?");
        if (!confirmDelete) return;

        try {
            const res = await fetch(
                `http://localhost:8080/api/admin/departure/${departureId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${accesToken}`
                    }
                }
            );

            if (!res.ok) throw new Error("Xóa thất bại");

            alert("Xóa thành công!");

            renderDepartures(window.currentTourId);

        } catch (error) {
            console.error(error);
        }
    }

    if (updateBtn) {
        try {
            const res = await fetch(
                `http://localhost:8080/api/admin/departure/${departureId}`,
                {
                    headers: {
                        Authorization: `Bearer ${accesToken}`
                    }
                }
            );

            if (!res.ok) throw new Error("Không lấy được dữ liệu");

            const data = await res.json();

            fillUpdateForm(data);

            updateModal.dataset.id = departureId;

            updateModal.classList.remove("d-none");

        } catch (err) {
            console.error(err);
            alert("Lỗi khi tải dữ liệu!");
        }
    }
});

const fillUpdateForm = (data) => {
    const form = document.getElementById("updateForm");

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toISOString().split("T")[0];
    };

    form.querySelector('[name="startDate"]').value = formatDate(data.startDate);

    form.querySelector('[name="availableSlots"]').value = data.availableSlots ?? "";

    if (data) {
        document.querySelector(".guideNameUpdate").value = data.User.UserProfile.fullName;
        document.getElementById("guideIdHiddenUpdate").value = data.id;
    } else {
        document.querySelector(".guideNameUpdate").value = "";
        document.getElementById("guideIdHiddenUpdate").value = "";
    }
};
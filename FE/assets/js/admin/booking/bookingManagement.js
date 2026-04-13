import { renderPagination } from "../../../../utils/pagination.js";

const bookingList = document.querySelector("#booking-list");
const searchInput = document.querySelector(".search-bar");
const statusFilter = document.querySelector(".status-filter");
const typeFilter = document.querySelector(".type-filter");
const pagination = document.querySelector("#pagination");

const accessToken = localStorage.getItem('adminAccessToken');
let bookings = [];
let query = {
    page: 1,
    limit: 10,
    keyword: "",
    status: "all",
    sort: "",
    type: "allType"
};

const loadBookings = async (override = {}) => {
    try {
        query = { ...query, ...override };

        const url = new URL("http://localhost:8080/api/admin/booking");

        Object.entries(query).forEach(([key, value]) => {
            if (value && value !== "all" && value !== "allType") {
                url.searchParams.set(key, value);
            }
        });

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        const data = await response.json();

        bookings = data.bookings;

        renderBookings(bookings);

        renderPagination(pagination, data.totalPages, query.page, (action) => {
            handlePageClick(action, data.totalPages);
        });

    } catch (error) {
        console.error("Lỗi load booking:", error);
    }
};

const renderBookings = (data) => {
    if (!data.length) {
        bookingList.innerHTML = `
            <tr>
                <td colspan="9" class="text-center">Không có dữ liệu</td>
            </tr>
        `;
        return;
    }
    const html = data.map(item => `
        <tr>
            <td>${item.orderCode}</td>
            <td>
                <strong>${item.fullName}</strong><br>
                <small>${item.phone}</small>
            </td>
            <td>${item.TourDeparture.Tour.tourName}</td>
            <td>${formatDate(item.TourDeparture.startDate)}</td>
            <td>${item.quantityPeople}</td>
            <td class="money">${Number(item.totalPrice).toLocaleString("vi-VN")} <i class="fa-solid fa-dong-sign"></i></td>
            <td>${item.TourDeparture.Tour.vip ? `<p class="vip-badge"><i class="fa-solid fa-crown"></i> VIP</p>` : `Thường`}</td>
            <td>
                <div class="status-wrapper">
                    <span class="status-badge ${getStatusClass(item.status)}"
                        data-id="${item.id}">
                        ${translateStatus(item.status)}
                    </span>

                    <select class="status-select d-none" data-id="${item.id}">
                        <option value="pending" ${item.status === "pending" ? "selected" : ""}>Chờ xác nhận</option>
                        <option value="confirmed" ${item.status === "confirmed" ? "selected" : ""}>Đã xác nhận</option>
                        <option value="cancelled" ${item.status === "cancelled" ? "selected" : ""}>Đã hủy</option>
                    </select>
                </div>
            </td>
            <td>${formatDate(item.bookingDate)}</td>
            
        </tr>
    `).join("");

    bookingList.innerHTML = html;
}
const handlePageClick = (action, totalPages) => {
    let newPage = query.page;

    if (action === "prev" && newPage > 1) newPage--;
    else if (action === "next" && newPage < totalPages) newPage++;
    else if (action === "first") newPage = 1;
    else if (action === "last") newPage = totalPages;
    else if (!isNaN(action)) newPage = Number(action);

    loadBookings({ page: newPage });
};
//<td>
//    <button class="btn btn-sm btn-danger btn-delete" data-id="${item.id}">
//        Xóa
//    </button>
//</td>

const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("vi-VN");
};

const translateStatus = (status) => {
    switch (status) {
        case "confirmed": return "Đã xác nhận";
        case "pending": return "Chờ xác nhận";
        case "cancelled": return "Đã hủy";
        default: return status;
    }
};

const getStatusClass = (status) => {
    switch (status) {
        case "confirmed": return "status-confirmed";
        case "pending": return "status-pending";
        case "completed": return "status-completed";
        case "cancelled": return "status-cancelled";
        default: return "";
    }
};

// xóa và click badge
bookingList.addEventListener("click", async (e) => {

    // ===== DELETE =====
    // const deleteBtn = e.target.closest(".btn-delete");
    // if (deleteBtn) {
    //     const id = Number(deleteBtn.dataset.id);

    //     if (!confirm("Bạn có chắc muốn xóa đơn này?")) return;
    //     //goi api delete
    //     bookings = bookings.filter(item => item.id !== id);
    //     renderBookings(bookings);
    //     return;
    // }

    // ===== CLICK STATUS BADGE =====
    const badge = e.target.closest(".status-badge");
    if (!badge) return;

    const wrapper = badge.parentElement;
    const select = wrapper.querySelector(".status-select");

    document.querySelectorAll(".status-select").forEach(s => {
        if (s !== select) s.classList.add("d-none");
    });
    document.querySelectorAll(".status-badge").forEach(b => {
        if (b !== badge) b.classList.remove("d-none");
    });

    select.classList.remove("d-none");
    badge.classList.add("d-none");
});
// thay đổi status
bookingList.addEventListener("change", async (e) => {
    const select = e.target.closest(".status-select");
    if (!select) return;

    const id = select.dataset.id;
    const newStatus = select.value;

    // lấy trạng thái cũ đang hiển thị trên badge
    const wrapper = select.parentElement;
    const badge = wrapper.querySelector(".status-badge");
    const oldStatus = badge.textContent.trim();

    const reverseTranslateStatus = (text) => {
        switch (text) {
            case "Chờ xác nhận": return "pending";
            case "Đã xác nhận": return "confirmed";
            case "Đã hủy": return "cancelled";
            default: return "";
        }
    };

    const oldStatusValue = reverseTranslateStatus(oldStatus);

    if (newStatus === oldStatusValue) {
        select.classList.add("d-none");
        badge.classList.remove("d-none");
        return;
    }


    try {
        const res = await fetch(`http://localhost:8080/api/admin/booking/${id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({ status: newStatus })
        });
        const result = await res.json();

        if (!res.ok) throw new Error(result.message);
        alert("cập nhật thành công");

        // Update UI
        badge.className = "status-badge " + getStatusClass(newStatus);
        badge.textContent = translateStatus(newStatus);

        // Ẩn dropdown, hiện badge
        select.classList.add("d-none");
        badge.classList.remove("d-none");

    } catch (err) {
        console.error(err);
        alert("Cập nhật trạng thái thất bại! " + err.message);
    }
});
// tìm kiếm
let debounceTimer;
searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        loadBookings({
            keyword: searchInput.value.trim(),
            page: 1
        });
    }, 400);
});
// lọc trạng thái
statusFilter.addEventListener("change", () => {
    loadBookings({
        status: statusFilter.value,
        page: 1
    });
});
// lọc loại
typeFilter.addEventListener("change", () => {
    loadBookings({
        type: typeFilter.value,
        page: 1
    });
});

loadBookings();
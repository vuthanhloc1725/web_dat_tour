import { renderPagination } from "../../../utils/pagination.js";

const bklist = document.getElementById("booking-list");
const approach = document.querySelector(".upcoming");
const done = document.querySelector(".completed");
const cancel = document.querySelector(".cancelled");
const searchInput = document.querySelector(".search-bar");
const pagination = document.querySelector("#pagination");

const accessToken = localStorage.getItem("userAccessToken");

if (!accessToken) {
    window.location.href = "../auth/login.html";
}
let currentData = [];

const query = {
    tab: "upcoming",
    page: 1,
    limit: 5
};


const loadBookings = async (override = {}) => {
    Object.assign(query, override);

    try {
        const params = new URLSearchParams();
        Object.entries(query).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                params.set(key, value);
            }
        });

        const response = await fetch(
            `http://localhost:8080/api/booking-history?${params.toString()}`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        );

        const data = await response.json();

        currentData = data.bookings || [];
        console.log(currentData)
        query.page = data.currentPage || query.page;

        renderPagination(pagination, data.totalPages || 1, query.page,
            (action) => handlePageClick(action, data.totalPages || 1)
        );

        renderBookings(currentData, query.tab);
    } catch (error) {
        console.error("fetch error: ", error);
        renderBookings([], query.tab);
    }
};
// click đỏi trang
const handlePageClick = (action, totalPages) => {
    let newPage = query.page;

    if (action === "prev" && newPage > 1) newPage--;
    else if (action === "next" && newPage < totalPages) newPage++;
    else if (action === "first") newPage = 1;
    else if (action === "last") newPage = totalPages;
    else if (!isNaN(action)) newPage = Number(action);

    loadBookings({ page: newPage });
    window.scrollTo(0, 0);
};
// load các tab
done.addEventListener("click", () => {
    approach.classList.remove("active");
    cancel.classList.remove("active");
    done.classList.add("active");

    loadBookings({ tab: "completed", page: 1 });
});

approach.addEventListener("click", () => {
    done.classList.remove("active");
    cancel.classList.remove("active");
    approach.classList.add("active");

    loadBookings({ tab: "upcoming", page: 1 });
});

cancel.addEventListener("click", () => {
    done.classList.remove("active");
    approach.classList.remove("active");
    cancel.classList.add("active");

    loadBookings({ tab: "cancelled", page: 1 });
});
// render
const renderBookings = (data, type = "upcoming") => {
    const htmls = data.map(item => {
        // Xử lý logic hiển thị trạng thái (status text)
        let statusDisplay = "";
        let statusClass = "";

        if (type === "upcoming") {
            statusDisplay = item.status === "confirmed" ? "Sắp diễn ra" : "Chờ duyệt";
            statusClass = item.status === "confirmed" ? "comming" : "pending";
        } else if (type === "completed") {
            statusDisplay = "Đã hoàn thành";
            statusClass = "done";
        } else {
            statusDisplay = "Đã hủy";
            statusClass = "cancelled-status";
        }

        let actionButtons = "";
        if (type === "upcoming") {
            actionButtons = `
                <div class="approa">
                    <a href="./tourDetail.html?id=${item.TourDeparture.Tour.id}" class="btn1 detail">Xem chi tiết</a>
                    <button class="btn1 cancel" data-id="${item.id}"><i class="fa-regular fa-circle-xmark"></i>Hủy tour</button>
                </div>`;
        } else if (type === "completed") {
            actionButtons = `
                <div class="book-again">
                    <a href="./tourDetail.html?id=${item.TourDeparture.Tour.id}" class="btn1 book">Đặt lại tour này</a>
                </div>`;
        } else {
            actionButtons = `
                <div class="book-again">
                    <a href="./tourDetail.html?id=${item.TourDeparture.Tour.id}" class="btn1 book">Đặt lại tour này</a>
                </div>`;
        }

        return `
            <div class="bk-box">
                <div class="tour__image">
                    <img src="${item.TourDeparture.Tour.image}" alt="${item.TourDeparture.Tour.tourName}">
                    ${item.TourDeparture.Tour.vip ? `<p class="vip-badge"><i class="fa-solid fa-crown"></i> VIP</p>` : ``}
                </div>
                <div class="content">                    
                    <div class="title">
                        <p class="nameTour">${item.TourDeparture.Tour.tourName}</p>
                        <p class="destination"><i class="fa-solid fa-location-dot"></i>${item.TourDeparture.Tour.destination}</p>
                    </div>
                    <ul class="list">
                        <li><i class="fa-regular fa-calendar"></i>
                            <div class="list-item">
                                <span class="infor">Khởi hành:</span>
                                <span>${new Date(item.TourDeparture.startDate).toLocaleDateString("vi-VN")}</span>
                            </div>
                        </li>
                        <li>
                            <i class="fa-regular fa-clock"></i>
                            <div class="list-item">
                                <span class="infor">Thời gian:</span>
                                <span>${item.TourDeparture.Tour.durationDays} ngày ${item.TourDeparture.Tour.nights} đêm</span>
                            </div>
                        </li>
                        <li>
                            <i class="fa-solid fa-people-group"></i>
                            <div class="list-item">
                                <span class="infor">Số người:</span>
                                <span>${item.quantityPeople}</span>
                            </div>
                        </li>
                        <li>
                            <div class="list-item">
                                <span class="infor">Mã đặt:</span>
                                <span>${item.orderCode}</span>
                            </div>
                        </li>
                    </ul>
                    <div class="cost-box">
                        <p>Tổng tiền:</p>
                        <p class="money">${Number(item.totalPrice).toLocaleString("vi-VN")} <i class="fa-solid fa-dong-sign"></i></p>
                    </div>

                    <p class="status ${statusClass}">${statusDisplay}</p>
                    ${actionButtons}
                </div>
            </div>
        `;
    });

    bklist.innerHTML = htmls.join("");
};
loadBookings();
// s
searchInput.addEventListener("input", () => {
    const keyword = searchInput.value.toLowerCase();

    const filtered = currentData.filter(item =>
        item.TourDeparture.Tour.tourName.toLowerCase().includes(keyword) ||
        item.TourDeparture.Tour.destination.toLowerCase().includes(keyword)
    );

    renderBookings(filtered, query.tab);
});

bklist.addEventListener("click", async (e) => {
    const cancelBtn = e.target.closest(".cancel");
    if (!cancelBtn) return;
    if (!confirm("Bạn có chắc muốn hủy đơn đặt này không ?"));
    try {
        const bookingId = cancelBtn.dataset.id;
        await fetch(`http://localhost:8080/api/booking/${bookingId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });
        alert("Hủy đơn thành công!");
        loadBookings({ tab: "upcoming", page: 1 });
    } catch (error) {
        console.log(error);
    }
});
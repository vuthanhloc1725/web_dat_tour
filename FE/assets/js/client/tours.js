import { renderPagination } from "../../../utils/pagination.js";

const toursContainer = document.querySelector("#tour-row");
const filter = document.querySelector(".price-filter");
const categoryFilter = document.querySelector(".region-filter");
const searchInput = document.querySelector(".search-bar");
const pagination = document.querySelector("#pagination");

const params = new URLSearchParams(window.location.search);
let keyword = params.get("search")?.toLowerCase() || ""; // lay tu home

let query = {
    page: 1,
    limit: 9,
    keyword: "",
    sortBy: "",
    sortOrder: "",
    category: ""
};

const loadTours = async (override = {}) => {
    Object.assign(query, override);
    try {
        const url = new URL("http://localhost:8080/api/tour");

        Object.keys(query).forEach(key => {
            if (query[key] !== "" && query[key] !== null) {
                url.searchParams.append(key, query[key]);
            }
        });

        const response = await fetch(url);
        if (!response.ok) throw new Error();

        const result = await response.json();

        renderTourList(result.tours);
        renderPagination(pagination, result.totalPages || 1, query.page,
            (action) => handlePageClick(action, result.totalPages || 1)
        );

    } catch (error) {
        console.error(error);
        toursContainer.innerHTML = `<div class="col-12 text-center">Không thể kết nối dữ liệu</div>`;
        pagination.innerHTML = "";
    }
};

// Render tour
const renderTourList = (tours) => {
    if (!tours.length) {
        toursContainer.innerHTML = `<div class="col-12 text-center">Không tìm thấy tour nào phù hợp</div>`;
        return;
    }

    const htmls = tours.map(item => `
        <div class="col-xl-4 mb-3">
            <div class="tour">
                <div class="image">
                    <a href="tourDetail.html?id=${item.id}" class="tour__image">
                        <img src="${item.image}" alt="${item.tourName}">
                    </a>
                    ${item.vip ? `<p class="vip-badge"><i class="fa-solid fa-crown"></i> VIP</p>` : ``}
                </div>
                <div class="tour__content">
                    <h3 class="tour__title">
                        <a href="tourDetail.html?id=${item.id}">${item.tourName}</a>
                    </h3>
                    <p class="tour__destination">
                        <i class="fa-solid fa-location-dot"></i>
                        <span>${item.destination}</span>
                    </p>
                    <p class="tour__desc">${item.description || ""}</p>
                    <div class="tour__timeQuantity">
                        <div class="tour__time">
                            <i class="fa-regular fa-calendar"></i>
                            <span class="days">${item.durationDays} Ngày ${item.nights} đêm</span>
                        </div>
                        <div class="tour__quantity">
                            <i class="fa-solid fa-people-group"></i>
                            <span class="num">${item.maxPeople} khách</span>
                        </div>
                    </div>
                    <div class="tour__priceBook">
                        <div class="tour__price">
                            ${Number(item.price).toLocaleString('vi-VN')} <i class="fa-solid fa-dong-sign"></i>
                        </div>
                        <div class="tour__book">
                            <a href="tourDetail.html?id=${item.id}" class="btn btn-two">Đặt ngay</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `);

    toursContainer.innerHTML = htmls.join("");
};

//click đổi trang
const handlePageClick = (action, totalPages) => {
    let newPage = query.page;

    if (action === "prev" && newPage > 1) newPage--;
    else if (action === "next" && newPage < totalPages) newPage++;
    else if (action === "first") newPage = 1;
    else if (action === "last") newPage = totalPages;
    else if (!isNaN(action)) newPage = Number(action);

    loadTours({ page: newPage });
    window.scrollTo(0, 0);
};


// Tìm kiếm
let debounceTimer;
searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        loadTours({
            keyword: searchInput.value.trim().toLowerCase(),
            page: 1
        });
    }, 700);
});

// Filter giá
filter.addEventListener("change", () => {
    const value = filter.value;

    switch (value) {
        case "lth":
            loadTours({ sortBy: "price", sortOrder: "asc", page: 1 });
            break;
        case "htl":
            loadTours({ sortBy: "price", sortOrder: "desc", page: 1 });
            break;
        default:
            loadTours({ sortBy: "", sortOrder: "", page: 1 });
            break;
    }
});

// Filter vùng
categoryFilter.addEventListener("change", () => {
    const value = categoryFilter.value;
    loadTours({
        category: value === "default" ? "" : value,
        page: 1
    });
});

// Load lần đầu
if (keyword) {
    searchInput.value = keyword;

    loadTours({
        keyword: keyword,
        page: 1
    });
} else
    loadTours();

window.history.replaceState({}, document.title, "tours.html");
import { renderPagination } from "../../../../utils/pagination.js";

const searchInput = document.querySelector(".search-bar");
const searchResults = document.querySelector("#search-results");
const selectedTourInfo = document.querySelector("#selected-tour-info");
const departureList = document.querySelector("#departure-list");

const displayTourName = document.querySelector("#display-tour-name");
const displayTourDest = document.querySelector("#display-tour-dest");
const btnClearSelection = document.querySelector(".btn-clear-selection");
const btnAddDeparture = document.querySelector(".btn-add-departure");
const addModal = document.getElementById("addModal");
const updateModal = document.getElementById("updateModal");


const pagination = document.querySelector("#pagination");

const accesToken = localStorage.getItem("adminAccessToken");

let currentTourId = null;
let totalPages = 1;
let query = {
    page: 1,
    limit: 6,
    sort: "startDate_desc"
};
let debounceTimer;
searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    const keyword = searchInput.value.trim();

    if (!keyword) {
        searchResults.style.display = "none";
        return;
    }

    debounceTimer = setTimeout(async () => {
        try {

            searchResults.innerHTML = `<div class="search-item">Đang tìm...</div>`;
            searchResults.style.display = "block";

            const res = await fetch(
                `http://localhost:8080/api/tour?keyword=${encodeURIComponent(keyword)}`
            );

            if (!res.ok) throw new Error("API lỗi");

            const data = await res.json();

            renderSearchResults(data.tours || []);

        } catch (err) {
            console.error("Lỗi search:", err);
            searchResults.innerHTML = `<div class="search-item">Lỗi khi tìm kiếm</div>`;
        }
    }, 500); // khi ngừng gõ sau 500ms giây thì gọi API
});

const renderSearchResults = (data) => {
    if (data.length === 0) {
        searchResults.innerHTML = `<div class="search-item">Không tìm thấy tour nào</div>`;
    } else {
        const htmls = data.map(tour => `
            <div class="search-item" data-id="${tour.id}" data-name="${tour.tourName}" data-dest="${tour.destination}" data-vip="${tour.vip}">
                ${tour.vip ? `<span class="vip-badge"><i class="fa-solid fa-crown"></i> VIP</span>` : ``}
                <strong>${tour.tourName}</strong>
                <small class="dest-search"><i class="fa-solid fa-location-dot"></i> ${tour.destination}</small>
            </div>
        `).join("");
        searchResults.innerHTML = htmls;
    }
    searchResults.style.display = "block";
};

searchResults.addEventListener("click", (e) => {
    const item = e.target.closest(".search-item");
    if (!item || !item.dataset.id) return;

    if (item.dataset.vip === "true")
        document.querySelector(".vip-badge-result").classList.remove("d-none");
    else document.querySelector(".vip-badge-result").classList.add("d-none");

    currentTourId = item.dataset.id;

    displayTourName.textContent = item.dataset.name;
    displayTourDest.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${item.dataset.dest}`;

    selectedTourInfo.classList.remove("d-none");
    btnAddDeparture.classList.remove("d-none");

    searchResults.style.display = "none";
    searchInput.value = "";

    query.page = 1;

    renderDepartures(currentTourId);
});

const renderDepartures = async (tourId, override = {}) => {
    departureList.innerHTML = `<div class="text-center w-100"><p>Đang tải lịch khởi hành...</p></div>`;

    try {
        query = { ...query, ...override };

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
        totalPages = data.totalPages;

        const departures = data.departures;

        renderPagination(pagination, totalPages, query.page, handlePageClick);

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
    else if (action === "next" && newPage < totalPages) newPage++;
    else if (action === "first") newPage = 1;
    else if (action === "last") newPage = totalPages;
    else if (!isNaN(action)) newPage = Number(action);

    renderDepartures(currentTourId, { page: newPage });

    window.scrollTo(0, 0);
};

btnClearSelection.addEventListener("click", () => {
    currentTourId = null;
    selectedTourInfo.classList.add("d-none");
    btnAddDeparture.classList.add("d-none");
    departureList.innerHTML = `
        <div class="empty-state">
            <i class="fa-solid fa-calendar-days"></i>
            <p>Vui lòng chọn một tour để hiển thị các ngày khởi hành.</p>
        </div>`;
});
// mở modal
btnAddDeparture.addEventListener("click", () => {
    createForm.reset();

    document.getElementById("guideIdHidden").value = "";

    inputSearchGuide.dataset.id = "";

    guideSearchResults.style.display = "none";

    addModal.classList.remove("d-none");
});
departureList.addEventListener("click", async (e) => {
    const deleteBtn = e.target.closest(".deleteBtn");
    const updateBtn = e.target.closest(".updateBtn");

    const item = e.target.closest(".departure-item");
    if (!item) return;

    const departureId = item.dataset.id;

    // DELETE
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

            renderDepartures(currentTourId);

        } catch (error) {
            console.error(error);
        }
    }

    // UPDATE (mở modal)
    if (updateBtn) {
        updateModal.classList.remove("d-none");
        updateModal.dataset.id = departureId;
    }
});

// đóng modal
document.addEventListener("click", (e) => {
    if (e.target.classList.contains("cancelBtn") || e.target === addModal || e.target.classList.contains("closeIcon"))
        addModal.classList.add("d-none");

    else if (e.target.classList.contains("cancelUpdateBtn") || e.target === updateModal || e.target.classList.contains("closeUpdateIcon"))
        updateModal.classList.add("d-none");
});

const inputSearchGuide = document.querySelector(".guideName");
const guideSearchResults = document.querySelector("#guide-search-results");

const renderGuideSearchResults = (data) => {
    if (data.length === 0) {
        guideSearchResults.innerHTML = `<div class="search-item">Không tìm thấy hướng dẫn viên</div>`;
    } else {
        const htmls = data.map(guide => `
            <div class="search-item" data-id="${guide.id}" data-name="${guide.UserProfile.fullName}">
                <strong>${guide.UserProfile.fullName}</strong>                
            </div>
        `).join("");
        guideSearchResults.innerHTML = htmls;
    }
    guideSearchResults.style.display = "block";
};

//tìm hdv
inputSearchGuide.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    document.getElementById("guideIdHidden").value = "";
    const keyword = inputSearchGuide.value.trim();

    if (!keyword) {
        guideSearchResults.style.display = "none";
        return;
    }

    debounceTimer = setTimeout(async () => {
        try {

            guideSearchResults.innerHTML = `<div class="search-item">Đang tìm...</div>`;
            guideSearchResults.style.display = "block";

            const res = await fetch(`http://localhost:8080/api/admin/user?role=guide&keyword=${encodeURIComponent(keyword)}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accesToken}`
                }
            });

            if (!res.ok) throw new Error("API lỗi");

            const data = await res.json();

            renderGuideSearchResults(data.guides || []);

        } catch (err) {
            console.error("Lỗi search:", err);
            guideSearchResults.innerHTML = `<div class="search-item">Lỗi khi tìm kiếm</div>`;
        }
    }, 500); // khi ngừng gõ sau 500ms giây thì gọi API
});

guideSearchResults.addEventListener("click", (e) => {
    const item = e.target.closest(".search-item");
    if (!item) return;

    inputSearchGuide.value = item.dataset.name;

    document.getElementById("guideIdHidden").value = item.dataset.id;

    guideSearchResults.style.display = "none";
});



// thêm
const createForm = document.getElementById("createForm");
createForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
        const formData = new FormData(createForm);
        const payload = {
            startDate: formData.get("startDate"),
            guideId: formData.get("guideId") || null
        };

        await fetch(`http://localhost:8080/api/admin/tour/${currentTourId}/departure`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accesToken}`
            },
            body: JSON.stringify(payload)
        });
        alert("thêm thành công!");

        addModal.classList.add("d-none");
        createForm.reset();
        document.getElementById("guideIdHidden").value = "";
        guideSearchResults.style.display = "none";

        renderDepartures(currentTourId);
    } catch (error) {
        console.log(error);
    }
});

//update
const updateForm = document.getElementById("updateForm");
updateForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
        const formData = new FormData(updateForm);

        const payload = {
            startDate: formData.get("startDate"),
            availableSlots: formData.get("availableSlots"),
            guideId: formData.get("guideId") || null
        };

        const departureId = updateModal.dataset.id;

        const res = await fetch(
            `http://localhost:8080/api/admin/departure/${departureId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accesToken}`
                },
                body: JSON.stringify(payload)
            }
        );

        if (!res.ok) throw new Error("Cập nhật thất bại");

        alert("Cập nhật thành công!");

        updateModal.classList.add("d-none");

        renderDepartures(currentTourId);

    } catch (error) {
        console.error(error);
    }
});

const inputSearchGuideUpdate = document.querySelector(".guideNameUpdate");
const guideSearchResultsUpdate = document.querySelector("#guide-search-results-update");

//API tìm hdv
inputSearchGuideUpdate.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    document.getElementById("guideIdHiddenUpdate").value = ""; // reset mỗi khi gõ

    const keyword = inputSearchGuideUpdate.value.trim();
    if (!keyword) {
        guideSearchResultsUpdate.style.display = "none";
        return;
    }

    debounceTimer = setTimeout(async () => {
        try {
            guideSearchResultsUpdate.innerHTML = `<div class="search-item">Đang tìm...</div>`;
            guideSearchResultsUpdate.style.display = "block";

            const res = await fetch(`http://localhost:8080/api/admin/user?role=guide&keyword=${encodeURIComponent(keyword)}`, {
                headers: { Authorization: `Bearer ${accesToken}` }
            });
            if (!res.ok) throw new Error("API lỗi");

            const data = await res.json();

            if (!data.guides || data.guides.length === 0) {
                guideSearchResultsUpdate.innerHTML = `<div class="search-item">Không tìm thấy hướng dẫn viên</div>`;
            } else {
                guideSearchResultsUpdate.innerHTML = data.guides.map(guide => `
                    <div class="search-item" data-id="${guide.id}" data-name="${guide.UserProfile.fullName}">
                        <strong>${guide.UserProfile.fullName}</strong>
                    </div>
                `).join("");
            }
        } catch (err) {
            console.error(err);
            guideSearchResultsUpdate.innerHTML = `<div class="search-item">Lỗi khi tìm kiếm</div>`;
        }
    }, 500);
});

guideSearchResultsUpdate.addEventListener("click", (e) => {
    const item = e.target.closest(".search-item");
    if (!item) return;

    inputSearchGuideUpdate.value = item.dataset.name;
    document.getElementById("guideIdHiddenUpdate").value = item.dataset.id;
    guideSearchResultsUpdate.style.display = "none";
});
import { renderPagination } from "../../../../utils/pagination.js";

const tourList = document.querySelector("#tour-list");
const searchInput = document.querySelector(".search-bar");
const avail = document.querySelector(".availableTour");
const del = document.querySelector(".deletedTour");
const pagination = document.querySelector("#pagination");

const accessToken = localStorage.getItem("adminAccessToken");

let query = {
    page: 1,
    limit: 12,
    keyword: "",
    deleted: false
};


let debounceTimer;
const loadTours = async (override = {}) => {
    try {

        query = { ...query, ...override };

        const url = new URL("http://localhost:8080/api/tour");


        Object.entries(query).forEach(([key, value]) => {
            url.searchParams.append(key, value);
        });

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        if (!response.ok) throw new Error(`Lỗi HTTP: ${response.status}`);

        const result = await response.json();


        renderPagination(
            pagination,
            result.totalPages,
            result.currentPage,
            (action) => handlePageClick(action, result.totalPages)
        );

        renderTourManagement(
            result.tours,
            query.deleted ? "deleted" : "active"
        );

    } catch (error) {
        console.error("Lỗi load tour:", error);
        tourList.innerHTML = `<p class="text-danger text-center">Không thể tải dữ liệu</p>`;
    }
};

const renderTourManagement = (data, type = "active") => {
    if (!data.length) {
        tourList.innerHTML = `<p class="text-center w-100">Không có dữ liệu</p>`;
        return;
    }

    const htmls = data.map(item => {
        return `
                <div class="col-xl-2">
                    <div class="tour">
                        <div class="image">
                            <a href="tourDetail.html?id=${item.id}" class="tour__image">
                                <img src="${item.image}" alt="${item.tourName}">
                            </a>
                            ${item.vip ? `<p class="vip-badge"><i class="fa-solid fa-crown"></i> VIP</p>` : ``}
                        </div>
                        <div class="tour__content">                    
                            <h3 class="tour__title">
                                <a href="#" data-id="${item.id}">${item.tourName}</a>
                            </h3>
                            <p class="tour__destination">
                                <i class="fa-solid fa-location-dot"></i>
                                <span>${item.destination}</span>
                            </p>                         
                            <div class="tour__timeQuantity">
                                <div class="tour__time">
                                    <i class="fa-regular fa-calendar"></i>
                                    <span>${item.durationDays} ngày ${item.nights} đêm</span>  
                                </div>
                                <div class="tour__quantity">
                                    <i class="fa-solid fa-people-group"></i>
                                    <span>${item.maxPeople}</span>
                                </div>
                            </div>

                            <div class="tour__priceBook">
                                <div class="tour__price">
                                    ${Number(item.price).toLocaleString('vi-VN')}
                                    <i class="fa-solid fa-dong-sign"></i>
                                </div>
                                <div class="tour__crud">
                                    ${type === "active"
                ? `
                                        <button class="btn-update" data-id="${item.id}"><i class="fa-regular fa-pen-to-square"></i>Sửa</button>
                                        <button class="btn-delete" data-id="${item.id}"><i class="fa-regular fa-trash-can"></i>Xóa</button>
                                        `
                :
                `
                                    <button class="btn-restore" data-id="${item.id}"><i class="fa-solid fa-rotate-left"></i>Khôi phục</button>
                                    `
            }

                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
    });

    tourList.innerHTML = htmls.join("");
}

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
loadTours();

searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
        loadTours({
            keyword: searchInput.value.trim(),
            page: 1
        });
    }, 400);
});


avail.addEventListener("click", () => {
    del.classList.remove("active");
    avail.classList.add("active");

    loadTours({
        deleted: false,
        page: 1
    });
});

del.addEventListener("click", () => {
    avail.classList.remove("active");
    del.classList.add("active");

    loadTours({
        deleted: true,
        page: 1
    });
});

// Xóa, khôi phục Tour
tourList.addEventListener("click", async (e) => {
    const deleteBtn = e.target.closest(".btn-delete");
    const restoreBtn = e.target.closest(".btn-restore");

    if (!deleteBtn && !restoreBtn) return;

    const id = deleteBtn?.dataset.id || restoreBtn?.dataset.id;

    try {

        if (deleteBtn) {
            if (!confirm("Bạn có chắc muốn xóa?")) return;

            await fetch(`http://localhost:8080/api/admin/tour/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${accessToken}` }
            });

            alert("Xóa thành công!");
        }


        if (restoreBtn) {
            if (!confirm("Bạn có chắc muốn khôi phục tour này?")) return;

            await fetch(`http://localhost:8080/api/admin/tour/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`
                },
                body: JSON.stringify({
                    deleted: false,
                    status: "active",
                    deletedAt: null
                })
            });

            alert("Khôi phục thành công!");
        }

        loadTours();

    } catch (err) {
        console.error(err);
        alert("Có lỗi xảy ra!");
    }
});

// Open , Close Modal
const addTourModal = document.getElementById('addTourModal');
const btnCloseIcon = document.getElementById('closeAddTourModal');
const btnCancel = document.getElementById('cancelAddTourBtn');
const btnAdd = document.querySelector('.add-tour');

const closeModal = () => {
    addTourModal.classList.add('d-none');
};
const openModal = () => {
    addTourModal.classList.remove('d-none');
};


btnCloseIcon.addEventListener('click', closeModal);
btnCancel.addEventListener('click', closeModal);
btnAdd.addEventListener('click', () => {
    const form = document.getElementById("createTourForm");

    form.reset();

    document.getElementById("include-container").innerHTML = "";
    document.getElementById("schedule-container").innerHTML = "";

    const saveBtn = document.getElementById("saveTourBtn");
    delete saveBtn.dataset.id;

    openModal();
});


addTourModal.addEventListener('click', (e) => {
    if (e.target === addTourModal) {
        closeModal();
    }
});
// Open , Close Modal



// INCLUDE
const addIncludeBtn = document.getElementById('addIncludeBtn');
const includeContainer = document.getElementById('include-container');

const createIncludeItem = () => {
    const div = document.createElement('div');
    div.className = 'include-item d-flex align-items-center bg-light border rounded px-2 py-1 mb-2';

    div.innerHTML = `
        <input type="text" class="form-control form-control-sm border-0 bg-transparent include-input" placeholder="Ví dụ: Ăn sáng">
        <button type="button" class="btn btn-sm text-danger border-0 p-0 ms-2 remove-include">
            <i class="fa-solid fa-circle-xmark"></i>
        </button>
    `;

    return div;
};

addIncludeBtn.addEventListener('click', () =>
    includeContainer.appendChild(createIncludeItem())
);

includeContainer.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.remove-include');
    if (removeBtn) {
        const itemToRemove = removeBtn.closest('.include-item');
        itemToRemove.remove();
    }
});
// SCHEDULE
const scheduleContainer = document.getElementById('schedule-container');


const reorderDays = () => {
    const days = scheduleContainer.querySelectorAll('.day-box');
    days.forEach((dayBox, index) => {
        const currentDay = index + 1;

        dayBox.querySelector('.day-number').innerText = `Ngày ${currentDay}`;

        dayBox.dataset.day = currentDay;
    });
};

document.getElementById('addDayBtn').addEventListener('click', () => {
    const dayBox = document.createElement('div');
    dayBox.className = 'day-box mb-3';
    // Chèn cấu trúc HTML cho một ngày
    dayBox.innerHTML = `
        <div class="card card-body shadow-sm">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <strong class="day-number text-primary">Ngày ...</strong>
                <button type="button" class="btn btn-sm btn-outline-danger remove-day">
                    <i class="fa-solid fa-trash-can"></i> Xóa ngày
                </button>
            </div>
            <input type="text" class="form-control mb-2 day-title" placeholder="Tiêu đề ngày (ví dụ: Khám phá Vịnh Hạ Long)">
            <div class="activities-list ms-3">
                </div>
            <button type="button" class="btn btn-sm btn-link mt-2 add-activity-btn text-decoration-none">
                <i class="fa-solid fa-plus-circle"></i> Thêm hoạt động
            </button>
        </div>
    `;
    scheduleContainer.appendChild(dayBox);
    reorderDays();
});


document.addEventListener('click', (e) => {
    // 1. Xóa ngày
    if (e.target.closest('.remove-day')) {
        e.target.closest('.day-box').remove();
        reorderDays();
    }

    // 2. Thêm hoạt động
    if (e.target.closest('.add-activity-btn')) {
        const list = e.target.closest('.day-box').querySelector('.activities-list');
        const div = document.createElement('div');
        div.className = 'activity-item d-flex gap-2 mb-2';
        div.innerHTML = `
            <input type="text" class="form-control form-control-sm activity-input" placeholder="Nhập hoạt động...">
            <button type="button" class="btn btn-sm text-danger remove-activity"><i class="fa-solid fa-xmark"></i></button>
        `;
        list.appendChild(div);
    }

    // 3. Xóa hoạt động
    if (e.target.closest('.remove-activity')) {
        e.target.closest('.activity-item').remove();
    }
});

// Tổng hợp dữ liệu và thêm/cập nhật
document.getElementById('saveTourBtn').addEventListener('click', async () => {
    const form = document.getElementById('createTourForm');
    const saveBtn = document.getElementById("saveTourBtn");

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const formData = new FormData(form);
    const tourData = Object.fromEntries(formData.entries());

    tourData.vip = formData.get("tour__type") === 'true';

    delete tourData.image;

    const file = form.querySelector('input[name="image"]').files[0];

    if (file) {
        const cloudData = new FormData();
        cloudData.append("file", file);
        cloudData.append("upload_preset", "upload_image");

        try {
            const res = await fetch(
                "https://api.cloudinary.com/v1_1/ddhmtxevu/image/upload",
                {
                    method: "POST",
                    body: cloudData
                }
            );

            const data = await res.json();

            tourData.image = data.secure_url;

        } catch (err) {
            console.error("Upload ảnh lỗi:", err);
            alert("Upload ảnh thất bại");
            return;
        }
    }

    // Gom dữ liệu "Include" (mảng string)
    const includes = Array.from(document.querySelectorAll('.include-input'))
        .map(input => input.value)
        .filter(val => val.trim() !== "");
    tourData.include = JSON.stringify(includes);

    // Gom dữ liệu "Schedule" (mảng object lồng nhau)
    const schedule = [];
    document.querySelectorAll('.day-box').forEach((box, index) => {
        const activities = Array.from(box.querySelectorAll('.activity-input'))
            .map(input => input.value)
            .filter(val => val.trim() !== "");
        schedule.push({
            day: index + 1,
            title: box.querySelector('.day-title').value,
            activities: activities
        });
    });
    tourData.schedule = JSON.stringify(schedule);

    console.log("Dữ liệu gửi đi:", tourData);

    // gọi API
    const id = saveBtn.dataset.id; // nếu sửa sẽ có id
    const isEdit = Boolean(id);
    const url = isEdit
        ? `http://localhost:8080/api/admin/tour/${id}`
        : "http://localhost:8080/api/admin/tour";
    const method = isEdit ? "PATCH" : "POST";

    try {
        const res = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify(tourData)
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.message || "Lỗi lưu tour");

        alert(`Tour ${isEdit ? "cập nhật" : "thêm"} thành công!`);
        location.reload();

    } catch (err) {
        console.error(err);
        alert("Lưu tour thất bại: " + err.message);
    }
});


document.addEventListener("click", async (e) => {
    const btnUpdate = e.target.closest(".btn-update");
    if (!btnUpdate) return;

    const tourId = btnUpdate.dataset.id;

    // 1. Mở modal
    openModal();

    // 2. Lấy dữ liệu tour từ backend
    try {
        const res = await fetch(`http://localhost:8080/api/tour/${tourId}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });
        const tour = await res.json();

        // 3. Fill form
        const form = document.getElementById("createTourForm");
        form.tourName.value = tour.tourName || "";
        form.durationDays.value = tour.durationDays || "";
        form.price.value = tour.price || "";
        form.maxPeople.value = tour.maxPeople || "";
        form.departurePlace.value = tour.departurePlace || "";
        form.destination.value = tour.destination || "";
        form.description.value = tour.description || "";

        // 4. Fill include
        const includeContainer = document.getElementById("include-container");
        includeContainer.innerHTML = "";

        // tour.include có thể là string JSON hoặc array
        let includes = [];
        try {
            includes = Array.isArray(tour.include) ? tour.include : JSON.parse(tour.include);
        } catch {
            includes = [];
        }

        includes.forEach(text => {
            const div = createIncludeItem();
            div.querySelector(".include-input").value = text;
            includeContainer.appendChild(div);
        });

        // 5. Fill schedule
        const scheduleContainer = document.getElementById("schedule-container");
        scheduleContainer.innerHTML = "";

        let schedule = [];
        try {
            schedule = Array.isArray(tour.schedule) ? tour.schedule : JSON.parse(tour.schedule);
        } catch {
            schedule = [];
        }

        schedule.forEach(day => {
            const dayBox = document.createElement("div");
            dayBox.className = "day-box mb-3";
            dayBox.dataset.day = day.day;

            dayBox.innerHTML = `
        <div class="card card-body shadow-sm">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <strong class="day-number text-primary">Ngày ${day.day}</strong>
                <button type="button" class="btn btn-sm btn-outline-danger remove-day">
                    <i class="fa-solid fa-trash-can"></i> Xóa ngày
                </button>
            </div>
            <input type="text" class="form-control mb-2 day-title" placeholder="Tiêu đề ngày" value="${day.title}">
            <div class="activities-list"></div>
            <button type="button" class="btn btn-sm btn-link mt-2 add-activity-btn text-decoration-none">
                <i class="fa-solid fa-plus-circle"></i> Thêm hoạt động
            </button>
        </div>
    `;

            const activitiesList = dayBox.querySelector(".activities-list");
            (day.activities || []).forEach(act => {
                const div = document.createElement("div");
                div.className = "activity-item d-flex gap-2 mb-2";
                div.innerHTML = `
            <input type="text" class="form-control form-control-sm activity-input" placeholder="Nhập hoạt động..." value="${act}">
            <button type="button" class="btn btn-sm text-danger remove-activity"><i class="fa-solid fa-xmark"></i></button>
        `;
                activitiesList.appendChild(div);
            });

            scheduleContainer.appendChild(dayBox);
        });


        // 6. Thay đổi nút lưu
        const saveBtn = document.getElementById("saveTourBtn");
        saveBtn.dataset.id = tourId;

    } catch (err) {
        console.error("Lỗi load tour:", err);
    }
});

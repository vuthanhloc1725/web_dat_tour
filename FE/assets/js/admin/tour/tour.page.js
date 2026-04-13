// tour.page.js
import { renderPagination } from "../../../../utils/pagination.js";
import { getTours, query } from "./tour.service.js";
import { renderTourManagement } from "./tour.ui.js";
import { deleteTour, restoreTour, getTourById } from "./tour.api.js";
import { openModal, closeModal, createIncludeItem, initScheduleEvents } from "./tour.modal.js";

const tourList = document.querySelector("#tour-list");
const searchInput = document.querySelector(".search-bar");
const avail = document.querySelector(".availableTour");
const del = document.querySelector(".deletedTour");
const pagination = document.querySelector("#pagination");

const addTourModal = document.getElementById('addTourModal');
const btnCloseIcon = document.getElementById('closeAddTourModal');
const btnCancel = document.getElementById('cancelAddTourBtn');
const btnAdd = document.querySelector('.add-tour');
const saveBtn = document.getElementById('saveTourBtn');

const includeContainer = document.getElementById('include-container');
const scheduleContainer = document.getElementById('schedule-container');

const token = localStorage.getItem('adminAccessToken');

let debounceTimer;

// ===== INIT SCHEDULE EVENTS =====
initScheduleEvents();

// ===== LOAD =====
const loadTours = async (override = {}) => {
    try {
        const result = await getTours(override, token);
        renderPagination(pagination, result.totalPages, result.currentPage, action => handlePageClick(action, result.totalPages));
        renderTourManagement(result.tours, query.deleted ? 'deleted' : 'active');
    } catch (err) {
        console.error(err);
        tourList.innerHTML = `<p class="text-danger text-center">Không thể tải dữ liệu</p>`;
    }
};

// ===== PAGINATION =====
const handlePageClick = (action, totalPages) => {
    let page = query.page;
    if (action === 'prev' && page > 1) page--;
    else if (action === 'next' && page < totalPages) page++;
    else if (action === 'first') page = 1;
    else if (action === 'last') page = totalPages;
    else if (!isNaN(action)) page = Number(action);

    loadTours({ page });
    window.scrollTo(0, 0);
};

// ===== SEARCH =====
searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        loadTours({ keyword: searchInput.value.trim(), page: 1 });
    }, 400);
});

// ===== FILTER =====
avail.addEventListener('click', () => {
    avail.classList.add('active');
    del.classList.remove('active');
    loadTours({ deleted: false, page: 1 });
});

del.addEventListener('click', () => {
    del.classList.add('active');
    avail.classList.remove('active');
    loadTours({ deleted: true, page: 1 });
});

// ===== DELETE / RESTORE =====
tourList.addEventListener('click', async (e) => {
    const deleteBtn = e.target.closest('.btn-delete');
    const restoreBtn = e.target.closest('.btn-restore');
    if (!deleteBtn && !restoreBtn) return;

    const id = deleteBtn?.dataset.id || restoreBtn?.dataset.id;

    try {
        if (deleteBtn) {
            if (!confirm('Bạn có chắc muốn xóa tour này?')) return;
            await deleteTour(id, token);
            alert('Xóa tour thành công!');
        }

        if (restoreBtn) {
            if (!confirm('Bạn có chắc muốn khôi phục tour này?')) return;
            await restoreTour(id, token);
            alert('Khôi phục tour thành công!');
        }

        loadTours();
    } catch (err) {
        console.error(err);
        alert('Có lỗi xảy ra, vui lòng thử lại!');
    }
});

// ===== MODAL OPEN / CLOSE =====
btnAdd.addEventListener('click', () => {
    const form = document.getElementById('createTourForm');
    form.reset();
    includeContainer.innerHTML = '';
    scheduleContainer.innerHTML = '';
    delete saveBtn.dataset.id;
    openModal();
});

btnCloseIcon.addEventListener('click', closeModal);
btnCancel.addEventListener('click', closeModal);
addTourModal.addEventListener('click', e => { if (e.target === addTourModal) closeModal(); });

// ===== ADD / UPDATE TOUR =====
tourList.addEventListener('click', async (e) => {
    const btnUpdate = e.target.closest('.btn-update');
    if (!btnUpdate) return;

    const tourId = btnUpdate.dataset.id;
    openModal();

    try {
        const tour = await getTourById(tourId, token);

        const form = document.getElementById('createTourForm');
        form.tourName.value = tour.tourName || '';
        form.durationDays.value = tour.durationDays || '';
        form.price.value = tour.price || '';
        form.maxPeople.value = tour.maxPeople || '';
        form.departurePlace.value = tour.departurePlace || '';
        form.destination.value = tour.destination || '';
        form.description.value = tour.description || '';

        // Include
        includeContainer.innerHTML = '';
        let includes = [];
        try { includes = Array.isArray(tour.include) ? tour.include : JSON.parse(tour.include); } catch { }
        includes.forEach(text => {
            const div = createIncludeItem();
            div.querySelector('.include-input').value = text;
            includeContainer.appendChild(div);
        });

        // Schedule
        scheduleContainer.innerHTML = '';
        let schedule = [];
        try { schedule = Array.isArray(tour.schedule) ? tour.schedule : JSON.parse(tour.schedule); } catch { }
        schedule.forEach(day => {
            const dayBox = document.createElement('div');
            dayBox.className = 'day-box mb-3';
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
            const activitiesList = dayBox.querySelector('.activities-list');
            (day.activities || []).forEach(act => {
                const div = document.createElement('div');
                div.className = 'activity-item d-flex gap-2 mb-2';
                div.innerHTML = `
                    <input type="text" class="form-control form-control-sm activity-input" placeholder="Nhập hoạt động..." value="${act}">
                    <button type="button" class="btn btn-sm text-danger remove-activity">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                `;
                activitiesList.appendChild(div);
            });
            scheduleContainer.appendChild(dayBox);
        });

        saveBtn.dataset.id = tourId;

    } catch (err) {
        console.error('Lỗi load tour:', err);
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const saveBtn = document.getElementById("saveTourBtn");
    saveBtn.addEventListener("click", async () => {
        const form = document.getElementById("createTourForm");

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const formData = new FormData(form);
        const tourData = Object.fromEntries(formData.entries());
        delete tourData.image;

        const file = form.querySelector('input[name="image"]').files[0];
        if (file) {
            const cloudData = new FormData();
            cloudData.append("file", file);
            cloudData.append("upload_preset", "upload_image");
            try {
                const res = await fetch(
                    "https://api.cloudinary.com/v1_1/ddhmtxevu/image/upload",
                    { method: "POST", body: cloudData }
                );
                const data = await res.json();
                tourData.image = data.secure_url;
            } catch (err) {
                console.error(err);
                alert("Upload ảnh thất bại");
                return;
            }
        }

        // Gom dữ liệu include
        const includes = Array.from(document.querySelectorAll(".include-input"))
            .map(input => input.value)
            .filter(val => val.trim() !== "");
        tourData.include = JSON.stringify(includes);

        // Gom dữ liệu schedule
        const schedule = [];
        document.querySelectorAll(".day-box").forEach((box, index) => {
            const activities = Array.from(box.querySelectorAll(".activity-input"))
                .map(input => input.value)
                .filter(val => val.trim() !== "");
            schedule.push({
                day: index + 1,
                title: box.querySelector(".day-title").value,
                activities
            });
        });
        tourData.schedule = JSON.stringify(schedule);

        // Xác định thêm hay sửa
        const id = saveBtn.dataset.id;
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
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(tourData)
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message || "Lỗi lưu tour");

            alert(`Tour ${isEdit ? "cập nhật" : "thêm"} thành công!`);
            closeModal();
            loadTours();
        } catch (err) {
            console.error(err);
            alert("Lưu tour thất bại: " + err.message);
        }
    });
});


const addIncludeBtn = document.getElementById('addIncludeBtn');


// gắn listener luôn (không bị mất khi modal reset)
addIncludeBtn.addEventListener('click', () => {
    includeContainer.appendChild(createIncludeItem());
});

// xóa include
includeContainer.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.remove-include');
    if (removeBtn) removeBtn.closest('.include-item').remove();
});

// ===== INITIAL LOAD =====
loadTours();
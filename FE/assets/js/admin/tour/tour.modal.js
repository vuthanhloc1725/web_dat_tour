// tour.modal.js
export const openModal = () => {
    document.getElementById('addTourModal').classList.remove('d-none');
};

export const closeModal = () => {
    document.getElementById('addTourModal').classList.add('d-none');
};

// Include
export const createIncludeItem = () => {
    const div = document.createElement('div');
    div.className = 'include-item d-flex align-items-center bg-light border rounded px-2 py-1 mb-2';
    div.innerHTML = `
        <input type="text" class="form-control form-control-sm border-0 bg-transparent include-input" placeholder="Ví dụ: Ăn sáng">
        <button type="button" class="btn btn-sm text-danger border-0 remove-include">
            <i class="fa-solid fa-circle-xmark"></i>
        </button>
    `;
    return div;
};

// Schedule
export const initScheduleEvents = () => {
    const scheduleContainer = document.getElementById('schedule-container');

    const reorderDays = () => {
        const days = scheduleContainer.querySelectorAll('.day-box');
        days.forEach((dayBox, index) => {
            dayBox.querySelector('.day-number').innerText = `Ngày ${index + 1}`;
            dayBox.dataset.day = index + 1;
        });
    };

    document.addEventListener('click', (e) => {
        // Remove day
        if (e.target.closest('.remove-day')) {
            e.target.closest('.day-box').remove();
            reorderDays();
        }

        // Add activity
        if (e.target.closest('.add-activity-btn')) {
            const list = e.target.closest('.day-box').querySelector('.activities-list');
            const div = document.createElement('div');
            div.className = 'activity-item d-flex gap-2 mb-2';
            div.innerHTML = `
                <input type="text" class="form-control form-control-sm activity-input" placeholder="Nhập hoạt động...">
                <button type="button" class="btn btn-sm text-danger remove-activity">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            `;
            list.appendChild(div);
        }

        // Remove activity
        if (e.target.closest('.remove-activity')) {
            e.target.closest('.activity-item').remove();
        }
    });

    document.getElementById('addDayBtn').addEventListener('click', () => {
        const dayBox = document.createElement('div');
        dayBox.className = 'day-box mb-3';
        dayBox.innerHTML = `
        <div class="card card-body shadow-sm">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <strong class="day-number text-primary">Ngày 0</strong>
                <button type="button" class="btn btn-sm btn-outline-danger remove-day">
                    <i class="fa-solid fa-trash-can"></i> Xóa ngày
                </button>
            </div>
            <input type="text" class="form-control mb-2 day-title" placeholder="Tiêu đề ngày">
            <div class="activities-list"></div>
            <button type="button" class="btn btn-sm btn-link mt-2 add-activity-btn text-decoration-none">
                <i class="fa-solid fa-plus-circle"></i> Thêm hoạt động
            </button>
        </div>
    `;
        scheduleContainer.appendChild(dayBox);
        reorderDays();
    });
};
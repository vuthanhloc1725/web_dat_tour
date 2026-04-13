// tour.ui.js
export const renderTourManagement = (data, type = "active") => {
    const tourList = document.querySelector("#tour-list");

    if (!data.length) {
        tourList.innerHTML = `<p class="text-center w-100">Không có dữ liệu</p>`;
        return;
    }

    const htmls = data.map(item => `
        <div class="col-xl-2">
            <div class="tour">
                <a href="#" class="tour__image" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.description}">
                </a>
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
                            ${Number(item.price).toLocaleString('vi-VN')} <i class="fa-solid fa-dong-sign"></i>
                        </div>
                        <div class="tour__crud">
                            ${type === "active"
            ? `<button class="btn-update" data-id="${item.id}"><i class="fa-regular fa-pen-to-square"></i>Sửa</button>
                                   <button class="btn-delete" data-id="${item.id}"><i class="fa-regular fa-trash-can"></i>Xóa</button>`
            : `<button class="btn-restore" data-id="${item.id}"><i class="fa-solid fa-rotate-left"></i>Khôi phục</button>`}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `);

    tourList.innerHTML = htmls.join("");
};
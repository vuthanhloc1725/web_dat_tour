const tours = document.querySelector("#tour-list");
const searchInput = document.querySelector(".search-input");
const searchBtn = document.querySelector(".search-btn");


const loadTours = async () => {
    try {
        const response = await fetch("http://localhost:8080/api/popular-tour");

        if (!response.ok) {
            throw new Error(`Lỗi HTTP! Trạng thái: ${response.status}`);
        }

        const data = await response.json();
        // console.log(data);
        // const tourList = data.tours;
        renderTourList(data);

    } catch (error) {
        console.error("Không thể lấy dữ liệu tour:", error);
        tours.innerHTML = `<div class="col-12 text-center text-danger">Không thể kết nối với máy chủ.</div>`;
    }
}
// Render
const renderTourList = (data) => {
    if (!data.length) {
        tours.innerHTML = `
            <div class="col-12 text-center">
                Không có dữ liệu
            </div>
        `;
        return;
    }
    const htmls = data.map(item => {
        return `
                <div class="col-xl-4 mb-3">
                    <div class="tour">
                        <div class="image">
                            <a href="tourDetail.html?id=${item.id}" class="tour__image">
                                <img src="${item.image}" alt="${item.tourName}">
                            </a>
                            ${item.vip ? `<p class="vip-badge"><i class="fa-solid fa-crown"></i> VIP</p>` : ``}
                        </div>
                        <div class="tour__content">
                            <h3 class="tour__title"><a href="tourDetail.html?id=${item.id}">${item.tourName}</a></h3>
                            <p class="tour__destination"><i class="fa-solid fa-location-dot"></i><span>${item.destination}</span></p>
                            <p class="tour__desc">${item.description}</p>
                            <div class="tour__timeQuantity">
                                <div class="tour__time">
                                    <i class="fa-regular fa-calendar"></i>
                                    <span class="days">${item.durationDays} Ngày</span>
                                </div>
                                <div class="tour__quantity">
                                    <i class="fa-solid fa-people-group"></i>
                                    <span class="num">${item.maxPeople}</span>
                                </div>
                            </div>
                            <div class="tour__priceBook">
                                <div class="tour__price">${Number(item.price).toLocaleString('vi-VN')}<i class="fa-solid fa-dong-sign"></i></div>
                                <div class="tour__book">
                                    <a href="tourDetail.html?id=${item.id}" class="btn btn-two">Đặt ngay</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `
    })
    tours.innerHTML = htmls.join("");
}
// End Render
loadTours();
searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        const keyword = searchInput.value.trim();

        if (keyword) {
            window.location.href = `tours.html?search=${encodeURIComponent(keyword)}`;
        } else {
            window.location.href = "tours.html";
        }
    }
});
searchBtn.addEventListener("click", (e) => {
    const keyword = searchInput.value.trim();
    if (keyword) {
        window.location.href = `tours.html?search=${encodeURIComponent(keyword)}`;
    } else {
        window.location.href = "tours.html";
    }
});
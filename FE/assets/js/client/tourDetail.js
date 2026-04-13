const params = new URLSearchParams(window.location.search);
const id = params.get("id");
const confirmBtn = document.querySelector(".confirm-btn");

const accessToken = localStorage.getItem("userAccessToken");

export const loadDetail = async () => {
  try {
    const response = await fetch(`http://localhost:8080/api/tour/${id}`);
    const tour = await response.json();
    // console.log(tour)
    const departures = tour.TourDepartures || [];

    renderHero(tour);
    renderMainContent(tour);
    renderDepartures(departures);


    initDepartureSelect(departures);

  } catch (err) {
    console.error("Load error:", err);
  }
};
// title
const renderHero = (tour) => {
  const hero = document.getElementById("tour-hero");
  const imgUrl = tour.image || "/assets/images/default-tour.jpg";
  hero.style.backgroundImage = `url('${imgUrl}')`;

  document.getElementById("hero-title").innerText = tour.tourName || "";
  document.getElementById("hero-destination").innerHTML = `<i class="fa-solid fa-location-dot"></i> ${tour.destination || ""}`;
};

const renderMainContent = (tour) => {
  const left = document.getElementById("left-content");
  const right = document.getElementById("right-sidebar");


  const parseData = (field) => {
    try {
      return typeof field === 'string' ? JSON.parse(field) : field;
    } catch (e) { return []; }
  };

  const includes = parseData(tour.include);
  const schedule = parseData(tour.schedule);

  left.innerHTML = `
      <div class="tour-box">
        <h5>Về chuyến đi này</h5>
        <p id="tour-description">${tour.description || "Đang cập nhật nội dung..."}</p>

        <div class="row mt-4">
          <div class="col-md-4">
            <div class="info-box">
              <i class="fa-regular fa-clock"></i>
              <p>Thời gian</p>
              <strong>${tour.durationDays || "-"} ngày ${tour.nights} đêm</strong>
            </div>
          </div>
          <div class="col-md-4">
            <div class="info-box">
              <i class="fa-solid fa-users"></i>
              <p>Nhóm</p>
              <strong>Tối đa ${tour.maxPeople || "-"} người</strong>
            </div>
          </div>
          <div class="col-md-4">
            <div class="info-box">
              <i class="fa-solid fa-location-dot"></i>
              <p>Điểm đến</p>
              <strong>${tour.destination || ""}</strong>
            </div>
          </div>
        </div>

        <div class="mt-4">
          <h6>Bao gồm</h6>
          <div id="includes-list" class="d-flex flex-wrap gap-2">
            ${(includes || []).map(i => `<span class="badge bg-light text-dark p-2 border">${i}</span>`).join("")}
          </div>
        </div>

        <div class="mt-4">
          <h6>Lịch trình chi tiết</h6>
          <div id="schedule-list">
            ${(schedule || []).map(s => `
              <div class="mb-3 border-start ps-3">
                <strong>Ngày ${s.day}: ${s.title}</strong>
                <div class="text-muted small">${(s.activities || []).map(a => `<div>• ${a}</div>`).join("")}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

  right.innerHTML = `
      <div class="booking-box p-3 border rounded shadow-sm">
        <p class="price-label mb-0">Giá từ</p>
        <h3 id="tour-price" class="text-danger mb-0">${(tour.price || 0).toLocaleString("vi-VN")}đ</h3>
        <span class="text-muted">/ người</span>

        <button id="bookBtn" class="btn btn-primary w-100 mt-3 py-2 fw-bold">ĐẶT TOUR NGAY</button>
        <hr>

        <p><i class="fa-regular fa-clock me-2"></i> ${tour.durationDays || "-"} ngày ${tour.nights || "-"} đêm</p>
        <p><i class="fa-solid fa-location-arrow me-2"></i>Xuất phát: ${tour.departurePlace || "Liên hệ"}</p>
        <p><i class="fa-solid fa-users me-2"></i> Tối đa: ${tour.maxPeople || "-"} khách</p>

        <hr>
        <h6>Lịch khởi hành gần nhất</h6>
        <div id="departure-list" class="mt-2">Đang tải lịch...</div>
        
        <div class="refund-note mt-3 p-2 bg-light small text-center rounded">
          🎯 Miễn phí hủy trong vòng 24h
        </div>
      </div>
    `;
};

const renderDepartures = (data) => {
  const list = document.getElementById("departure-list");
  if (!data || data.length === 0) {
    list.innerHTML = `<div class="text-muted small">Chưa có lịch khởi hành mới</div>`;
    return;
  }

  list.innerHTML = data.map(item => {

    const start = item.startDate ? new Date(item.startDate).toLocaleDateString('vi-VN') : "Liên hệ";
    const badgeClass = item.status === "open" ? "text-success" : "text-danger";
    const badgeText = item.status === "open" ? "Còn chỗ" : "Hết chỗ";

    return `
        <div class="departure-item d-flex justify-content-between align-items-center mb-2 p-2 border-bottom">
          <span class="small fw-bold">${start}</span>
          <span class="small ${badgeClass}">${badgeText}</span>
        </div>
      `;
  }).join("");
};

loadDetail();


const initDepartureSelect = (departures) => {
  const wrapper = document.getElementById("departure-select");
  const trigger = wrapper.querySelector(".custom-select-trigger");
  const optionsContainer = document.getElementById("departure-options");
  const selectedText = document.getElementById("selected-date-text");
  const hiddenInput = document.getElementById("selected-departure-id");


  trigger.addEventListener("click", () => {
    wrapper.classList.toggle("open");
  });

  optionsContainer.innerHTML = departures.map(item => {
    const date = new Date(item.startDate);
    const dateStr = date.toLocaleDateString('vi-VN', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });

    let statusClass = "status-open";
    let statusText = "Còn chỗ";
    let isDisabled = "";

    if (item.status !== "open") {
      statusClass = "status-full";
      statusText = "Hết chỗ";
      isDisabled = "disabled";
    } else if (item.availableSlots < 5) {
      statusClass = "status-warning";
      statusText = `Còn ${item.availableSlots} chỗ`;
    }

    return `
              <div class="custom-option ${isDisabled}" data-id="${item.id}" data-val="${dateStr}">
                  <span class="date-label">${dateStr}</span>
                  <span class="status-badge ${statusClass}">${statusText}</span>
              </div>
          `;
  }).join("");



  wrapper.querySelectorAll(".custom-option").forEach(option => {
    option.addEventListener("click", function () {
      if (this.classList.contains("disabled")) return;

      const val = this.getAttribute("data-val");
      const id = this.getAttribute("data-id");

      selectedText.innerText = val;
      hiddenInput.value = id;
      wrapper.classList.remove("open");

      selectedText.style.color = "#000";
    });
  });


  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target)) wrapper.classList.remove("open");
  });
};

// điền thông tin người dùng
const fillUserInfo = async () => {
  try {
    const res = await fetch("http://localhost:8080/api/admin/user/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });

    const user = await res.json();

    document.querySelector("#name").value = user.UserProfile.fullName || "";
    document.querySelector("#sdt").value = user.UserProfile.phone || "";
    document.querySelector("#email").value = user.UserProfile.email || "";
    document.querySelector("#address").value = user.UserProfile.address || "";

  } catch (err) {
    console.error("Không lấy được user", err);
  }
};

// đóng/mở modal
document.addEventListener("click", (e) => {

  if (e.target.closest("#bookBtn")) {
    const modal = document.querySelector(".modalDialog");
    modal.classList.remove("d-none");
    fillUserInfo();
    updateTotalAmount();
  }


  if (e.target.closest(".cancel-btn") || e.target.closest(".closeIcon")) {
    const modal = document.querySelector(".modalDialog");
    modal.classList.add("d-none");
  }
});


// update TotalAmount
document.addEventListener("input", (e) => {
  if (e.target.id === "customers") {
    updateTotalAmount();
  }
});
const updateTotalAmount = () => {
  const priceText = document.getElementById("tour-price").innerText;
  const price = parseInt(priceText.replace(/\D/g, ''));
  const customers = document.getElementById("customers").value || 1;
  const totalElement = document.querySelector(".totalAmount");
  if (totalElement) {
    totalElement.innerText = (price * customers).toLocaleString("vi-VN") + "đ";
  }
};

confirmBtn.addEventListener("click", async (e) => {
  const name = document.querySelector("input#name").value;
  const sdt = document.querySelector("input#sdt").value;
  const email = document.querySelector("input#email").value;
  const address = document.querySelector("input#address").value;
  const customers = document.querySelector("input#customers").value;
  const totalAmount = Number(document.querySelector(".totalAmount").textContent.replace(/\D/g, ""));

  const departureInput = document.querySelector("input#selected-departure-id");
  const departureId = departureInput ? departureInput.value : null;

  if (!departureId || departureId.trim() === "") {
    alert("Vui lòng chọn ngày khởi hành");
    return;
  }

  const bookingInfor = {
    fullName: name,
    phone: sdt,
    email: email,
    address: address,
    quantityPeople: parseInt(customers),
    totalPrice: totalAmount,
    departureId: parseInt(departureId)
  }
  console.log(bookingInfor);

  try {
    const response = await fetch("http://localhost:8080/api/booking", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(bookingInfor)
    });

    if (response.ok) {
      const data = await response.json();

      alert("Đặt tour thành công");

      document.querySelector(".modalDialog").classList.add("d-none");

      console.log("Booking:", data);
    } else {
      const error = await response.text();
      alert("Đặt thất bại: " + error);
    }

  } catch (err) {
    console.error(err);
    alert("Không thể kết nối server!");
  }
});
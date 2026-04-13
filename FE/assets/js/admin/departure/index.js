import { initTourSearch } from "./tourSearch.js";
import { initGuideSearch } from "./guideSearch.js";
import { initModal } from "./modal.js";
import { btnClearSelection, selectedTourInfo, btnAddDeparture, departureList } from "./dom.js";

initTourSearch();
initGuideSearch();
initModal();

// giữ nguyên clear selection
btnClearSelection.addEventListener("click", () => {
    window.currentTourId = null;
    selectedTourInfo.classList.add("d-none");
    btnAddDeparture.classList.add("d-none");
    departureList.innerHTML = `
        <div class="empty-state">
            <i class="fa-solid fa-calendar-days"></i>
            <p>Vui lòng chọn một tour để hiển thị các ngày khởi hành.</p>
        </div>`;
});
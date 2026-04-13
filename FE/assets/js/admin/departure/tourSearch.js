import {
    searchInput, searchResults, selectedTourInfo,
    displayTourName, displayTourDest, btnAddDeparture
} from "./dom.js";

import { currentTourId, query } from "./state.js";
import { renderDepartures } from "./departureList.js";

let debounceTimer;

export const initTourSearch = () => {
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
        }, 500);
    });

    searchResults.addEventListener("click", (e) => {
        const item = e.target.closest(".search-item");
        if (!item || !item.dataset.id) return;

        // giữ nguyên cách gốc (gán trực tiếp)
        window.currentTourId = item.dataset.id;

        displayTourName.textContent = item.dataset.name;
        displayTourDest.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${item.dataset.dest}`;

        selectedTourInfo.classList.remove("d-none");
        btnAddDeparture.classList.remove("d-none");

        searchResults.style.display = "none";
        searchInput.value = "";

        query.page = 1;

        renderDepartures(window.currentTourId);
    });
};

const renderSearchResults = (data) => {
    if (data.length === 0) {
        searchResults.innerHTML = `<div class="search-item">Không tìm thấy tour nào</div>`;
    } else {
        const htmls = data.map(tour => `
            <div class="search-item" data-id="${tour.id}" data-name="${tour.tourName}" data-dest="${tour.destination}">
                <strong>${tour.tourName}</strong>
                ${tour.vip ? `<p class="vip-badge"><i class="fa-solid fa-crown"></i> VIP</p>` : ``}
                <small><i class="fa-solid fa-location-dot"></i> ${tour.destination}</small>
            </div>
        `).join("");
        searchResults.innerHTML = htmls;
    }
    searchResults.style.display = "block";
};
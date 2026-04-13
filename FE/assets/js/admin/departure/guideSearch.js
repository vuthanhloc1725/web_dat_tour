import {
    inputSearchGuide, guideSearchResults,
    inputSearchGuideUpdate, guideSearchResultsUpdate
} from "./dom.js";

import { accesToken } from "./state.js";

let debounceTimer;

export const initGuideSearch = () => {

    // CREATE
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
        }, 500);
    });

    guideSearchResults.addEventListener("click", (e) => {
        const item = e.target.closest(".search-item");
        if (!item) return;

        inputSearchGuide.value = item.dataset.name;
        document.getElementById("guideIdHidden").value = item.dataset.id;
        guideSearchResults.style.display = "none";
    });

    // UPDATE
    inputSearchGuideUpdate.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        document.getElementById("guideIdHiddenUpdate").value = "";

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
};

const renderGuideSearchResults = (data) => {
    if (data.length === 0) {
        guideSearchResults.innerHTML = `<div class="search-item">Không tìm thấy hướng dẫn viên</div>`;
    } else {
        guideSearchResults.innerHTML = data.map(guide => `
            <div class="search-item" data-id="${guide.id}" data-name="${guide.UserProfile.fullName}">
                <strong>${guide.UserProfile.fullName}</strong>                
            </div>
        `).join("");
    }
    guideSearchResults.style.display = "block";
};
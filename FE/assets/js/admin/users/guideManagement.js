import { renderPagination } from "../../../../utils/pagination.js";

const API = "http://localhost:8080";
const accessToken = localStorage.getItem("adminAccessToken");
const pagination = document.querySelector("#pagination");

let guides = [];

let query = {
    page: 1,
    limit: 10,
    role: "guide"
};

const loadGuides = async (override = {}) => {
    query = { ...query, ...override };

    try {
        const url = new URL(`${API}/api/admin/user`);

        Object.entries(query).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                url.searchParams.set(key, value);
            }
        });

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        if (!response.ok) {
            const text = await response.text();
            console.error("Server error:", text);
            throw new Error("Lỗi load guide");
        }

        const data = await response.json();

        guides = data.guides;
        query.page = data.currentPage;

        renderGuides(guides);

        renderPagination(pagination, data.totalPages, query.page, (action) => {
            handlePageClick(action, data.totalPages);
        });

        window.scrollTo(0, 0);

    } catch (err) {
        console.error(err);
        alert(err.message);
    }
};

const renderGuides = (guides) => {
    const tbody = document.getElementById("guide-list");

    if (!guides.length) {
        tbody.innerHTML = `<tr><td colspan="6">Không có dữ liệu</td></tr>`;
        return;
    }

    tbody.innerHTML = guides.map(guide => `
        <tr>
            <td class="guide-avatar">
                <img src="${guide.UserProfile?.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png"}">
            </td>

            <td>${guide.UserProfile?.fullName || "N/A"}</td>

            <td>
                <div class="contact">
                    <span class="email">${guide.UserProfile?.email || ""}</span>
                    <span class="phone">${guide.UserProfile?.phone || ""}</span>
                </div>
            </td>

            <td>
                <span class="tour-count">${guide.tourLead || 0}</span>
            </td>

            <td>${guide.UserProfile?.address || ""}</td>

            <td>
                <div class="action-btn">
                    <i class="fa-solid fa-eye btn-view" data-id="${guide.id}"></i>
                    <i class="fa-solid fa-trash btn-delete" data-id="${guide.id}"></i>
                </div>
            </td>
        </tr>
    `).join("");
};

const handlePageClick = (action, totalPages) => {
    if (action === "prev" && query.page > 1) query.page--;
    else if (action === "next" && query.page < totalPages) query.page++;
    else if (action === "first") query.page = 1;
    else if (action === "last") query.page = totalPages;
    else if (!isNaN(action)) query.page = Number(action);

    loadGuides({ page: query.page });
};

const searchInput = document.querySelector(".search-bar");

let debounceTimer;
searchInput?.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        loadGuides({
            keyword: searchInput.value.trim(),
            page: 1
        });
    }, 400);
});
const modal = document.querySelector('.profile-container');
const guideList = document.querySelector('.guide-table');
guideList.addEventListener('click', async (e) => {
    const btn = e.target.closest('.btn-view');
    if (!btn) return;

    modal.style.display = 'flex';

    const guideId = btn.dataset.id;
    const response = await fetch(`http://localhost:8080/api/admin/profile/${guideId}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });
    const guide = await response.json();
    // console.log(guide);
    document.getElementById('fullName').innerText = guide.fullName;
    document.getElementById('username').innerText = guide.User.username;
    document.getElementById('email').innerText = guide.email || "chưa cập nhật";
    document.getElementById('phone').innerText = guide.phone;
    document.getElementById('address').innerText = guide.address || "chưa cập nhật";

    document.getElementById('avatar').src =
        guide.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// thêm , xóa tài khoản
document.addEventListener("DOMContentLoaded", () => {
    const addGuideModal = document.getElementById("addGuideModal");
    const addGuideForm = document.getElementById("addGuideForm");
    const addCancelBtn = document.getElementById("addCancelBtn");
    const btnAddGuide = document.querySelector(".add-account");
    const guideList = document.getElementById("guide-list");

    if (btnAddGuide) {
        btnAddGuide.addEventListener("click", () => {
            addGuideForm.reset();
            addGuideModal.classList.remove("d-none");
            document.body.style.overflow = "hidden";
        });
    }


    if (addCancelBtn) {
        addCancelBtn.addEventListener("click", () => {
            addGuideModal.classList.add("d-none");
            document.body.style.overflow = "";
        });
    }

    addGuideModal.addEventListener("click", (e) => {
        if (e.target === addGuideModal) {
            addGuideModal.classList.add("d-none");
            document.body.style.overflow = "";
        }
    });

    // Them tai khoan guide
    if (addGuideForm) {
        addGuideForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const formData = new FormData(addGuideForm);

            const payload = {
                username: formData.get("username"),
                fullName: formData.get("fullName"),
                role: "guide",
                email: formData.get("email") || null,
                phone: formData.get("phone"),
                address: formData.get("address"),
                password: formData.get("password"),
                confirmPassword: formData.get("confirmPassword")
            };
            // console.log("THÔNG TIN GỬI ĐI", payload);

            try {
                const res = await fetch("http://localhost:8080/api/admin/staff",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${accessToken}`
                        },
                        body: JSON.stringify(payload)
                    }
                );
                const data = await res.json();

                if (!res.ok) throw new Error(data.message);

                alert("Thêm thành công");
                addGuideModal.classList.add("d-none");
                loadGuides();
            } catch (err) {
                console.log(err);
            }
        });
    }

    // Xoa tai khoan guide
    guideList.addEventListener("click", async (e) => {
        const deleteBtn = e.target.closest(".btn-delete");
        if (!deleteBtn) return;
        const id = deleteBtn.dataset.id;
        if (!confirm("Bạn có chắc muốn xóa hướng dẫn viên này ?")) return;
        try {
            await fetch(`http://localhost:8080/api/admin/user/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            );
            alert("Xóa thành công");
            loadGuides();
        } catch (err) {
            console.log(err);
        }
    });
});
loadGuides();
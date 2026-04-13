import { renderPagination } from "../../../../utils/pagination.js";
const API = "http://localhost:8080/api/admin";

// DOM
const adminsTbody = document.getElementById("adminsTbody");
const searchInput = document.getElementById("searchInput");
const btnAddAdmin = document.getElementById("btnAddAdmin");

const adminModal = document.getElementById("adminModal");
const adminForm = document.getElementById("adminForm");
const modalTitle = document.getElementById("modalTitle");
const formUserId = document.getElementById("formUserId");
const formUsername = document.getElementById("formUsername");
const formFullName = document.getElementById("formFullName");
const formEmail = document.getElementById("formEmail");
const formPhone = document.getElementById("formPhone");
const formAddress = document.getElementById("formAddress");
const viewAvatar = document.getElementById("viewAvatar");
const cancelBtn = document.getElementById("cancelBtn");
const saveBtn = document.getElementById("saveBtn");

const pagination = document.querySelector("#pagination");

const accessToken = localStorage.getItem("adminAccessToken");

(function checkAuth() {
    const payload = JSON.parse(atob(accessToken.split(".")[1]));
    if (!payload || (payload.role !== "superadmin")) {
        window.location.href = "../../pages/auth/loginAdmin.html";
    }
})();

let query = {
    page: 1,
    limit: 10,
    role: "admin",
    keyword: ""
};

const loadAdmins = async (override = {}) => {
    try {
        query = { ...query, ...override };

        const url = new URL(`${API}/user`);

        Object.entries(query).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                url.searchParams.set(key, value);
            }
        });

        const response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        const returnValue = await response.json();

        query.page = returnValue.currentPage;

        renderPagination(pagination, returnValue.totalPages, query.page, (action) => {
            handlePageClick(action, returnValue.totalPages);
        });

        renderAdmins(returnValue.admins);

    } catch (err) {
        console.error("Lỗi khi fetch admins:", err);
    }
};
// click đổi trang
const handlePageClick = (action, totalPages) => {
    if (action === "prev" && query.page > 1) query.page--;
    else if (action === "next" && query.page < totalPages) query.page++;
    else if (action === "first") query.page = 1;
    else if (action === "last") query.page = totalPages;
    else if (!isNaN(action)) query.page = Number(action);

    loadAdmins({ page: query.page }); // ✅ FIX
    window.scrollTo(0, 0);
};

// Render table rows
const renderAdmins = (list) => {
    adminsTbody.innerHTML = "";

    if (!list || list.length === 0) {
        adminsTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:18px">Không có quản trị viên</td></tr>`;
        return;
    }

    list.forEach(admin => {

        const avatarUrl = admin.UserProfile.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";
        const tr = document.createElement("tr");

        tr.innerHTML = `
      <td>${admin.id}</td>
      <td class="admin-avatar">
        <img src="${avatarUrl}">
      </td>
      <td>
        <div style="display:flex; align-items:center;">
          ${admin.UserProfile.avatar ? `<img src="${admin.UserProfile.avatar}" class="avatar" alt="avatar">` : ''}
          <div>
            <div style="font-weight:600">${admin.username}</div>
            <div style="font-size:12px; color:#666">${admin.UserProfile.phone || ''}</div>
          </div>
        </div>
      </td>
      <td>${admin.UserProfile.fullName || ''}</td>
      <td>${admin.UserProfile.email || ''}</td>
      <td>${admin.createdAt ? new Date(admin.createdAt).toLocaleString("vi-vn") : ''}</td>
      <td>
        <button class="btn-action btn-view" title="Xem"> <i class="fa-solid fa-eye"></i> </button>
        <button class="btn-action btn-delete" data-id="${admin.id}" title="Xoá"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;

        tr.querySelector(".btn-view").adminData = admin;

        adminsTbody.appendChild(tr);
    });

    document.querySelectorAll(".btn-view").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const admin = e.currentTarget.adminData;
            openViewModal(admin);
        });
    });

    document.querySelectorAll(".btn-delete").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const id = e.currentTarget.dataset.id;
            onDeleteAdmin(id);
        });
    });
}

// Search
let debounceTimer;
if (searchInput) {
    searchInput.addEventListener("input", () => {
        clearTimeout(debounceTimer);

        debounceTimer = setTimeout(() => {
            loadAdmins({
                keyword: searchInput.value.trim(),
                page: 1
            });
        }, 400);
    });
}


if (cancelBtn) cancelBtn.addEventListener("click", () => {
    adminModal.style.display = "none";
    document.body.style.overflow = "";
});


if (adminForm) {
    adminForm.addEventListener("submit", (ev) => {
        ev.preventDefault();
    });
}

// Delete admin
const onDeleteAdmin = async (id) => {
    if (!confirm("Bạn có chắc muốn xoá quản trị viên này?")) return;
    try {
        const delUserRes = await fetch(`${API}/user/${id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }

            });
        if (!delUserRes.ok) throw new Error("Lỗi xoá user");

        alert("Xoá thành công.");
        await loadAdmins({ page: 1 });
    } catch (err) {
        console.error(err);
        alert("Lỗi khi xoá.");
    }
}

const openViewModal = (admin) => {
    if (!admin) return alert("Không tìm thấy admin.");

    const p = admin.UserProfile || {};
    const avatarUrl = p.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";
    modalTitle.textContent = "Thông tin Admin";

    formUserId.value = admin.id || "";
    formUsername.value = admin.username || "";
    formFullName.value = p.fullName || "";
    formEmail.value = p.email || "";
    formPhone.value = p.phone || "";
    formAddress.value = p.address || "";

    if (adminForm) adminForm.querySelectorAll("input").forEach(i => i.setAttribute("readonly", true));

    if (viewAvatar) {
        viewAvatar.src = avatarUrl;
        viewAvatar.style.display = "block";
    }

    if (saveBtn) saveBtn.style.display = "none";

    adminModal.style.display = "flex";
    document.body.style.overflow = "hidden";
}

window.onclick = (event) => {

    if (event.target === adminModal) {
        adminModal.style.display = "none";
    }

    if (event.target === addAdminModal) {
        addAdminModal.style.display = "none";
        document.body.style.overflow = "";
    }
}



const addAdminModal = document.getElementById("addAdminModal");
const addAdminForm = document.getElementById("addAdminForm");
const addCancelBtn = document.getElementById("addCancelBtn");

// Mở modal thêm
if (btnAddAdmin) {
    btnAddAdmin.addEventListener("click", () => {
        addAdminModal.style.display = "flex";
        document.body.style.overflow = "hidden";
        addAdminForm.reset();
    });
}

// Huỷ modal thêm
if (addCancelBtn) {
    addCancelBtn.addEventListener("click", () => {
        addAdminModal.style.display = "none";
        document.body.style.overflow = "";
    });
}

// thêm admin
if (addAdminForm) {
    addAdminForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = new FormData(addAdminForm);

        const payload = {
            username: formData.get("username"),
            fullName: formData.get("fullName"),
            role: "admin",
            email: formData.get("email") || null,
            phone: formData.get("phone"),
            address: formData.get("address"),
            password: formData.get("password"),
            confirmPassword: formData.get("confirmPassword")
        };

        // console.log("THÔNG TIN GỬI ĐI", payload);

        const res = await fetch(`${API}/staff`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || "Lỗi server");
            return;
        }

        alert("Thêm thành công");
        addAdminModal.style.display = "none";
        loadAdmins();
    });
}
loadAdmins();
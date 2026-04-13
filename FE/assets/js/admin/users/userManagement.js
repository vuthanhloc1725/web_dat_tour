import { renderPagination } from "../../../../utils/pagination.js";

const customerList = document.getElementById("user-table");
const accessToken = localStorage.getItem('adminAccessToken');
const pagination = document.querySelector("#pagination");


let customers = [];
let query = {
    page: 1,
    limit: 10,
    keyword: ""
};


const loadCustomers = async (override = {}) => {
    query = { ...query, ...override };

    try {
        const url = new URL("http://localhost:8080/api/admin/user");
        Object.entries(query).forEach(([key, value]) => {
            if (value !== undefined && value !== null) url.searchParams.set(key, value);
        });

        const res = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        if (!res.ok) {
            const text = await res.text();
            console.error("Server error:", text);
            throw new Error("Server lỗi, check backend");
        }
        const data = await res.json();
        customers = data.users;
        query.page = data.currentPage;

        renderCustomers(customers);

        renderPagination(pagination, data.totalPages, query.page, (action) => {
            handlePageClick(action, data.totalPages);
        });
        window.scrollTo(0, 0);
    } catch (err) {
        console.error("Lỗi load customer:", err);
        alert(err.message);
    }
};

const renderCustomers = (users) => {

    const htmls = users.map(user => {
        return `
            <tr>
                <td class="user-avatar">
                    <img src="${user.UserProfile?.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png"}">
                </td>
                <td>${user.UserProfile.fullName}</td>
                <td>
                    <b>điện thoại:</b> ${user.UserProfile.phone} <br>
                    <b>email:</b> ${user.UserProfile.email || "chưa cập nhật"}
                </td>
                <td>${user.Bookings ? user.Bookings.length : 0}</td>
                <td class="total-spent">${Number(user.totalSpent || 0).toLocaleString("vi-VN")} <i class="fa-solid fa-dong-sign"></i></td>
                <td>${new Date(user.createdAt).toLocaleDateString("vi-VN")}</td>
                <td>
                    <button class="btn btn-light btn-sm view-user" data-id="${user.id}">
                        <i class="fa-solid fa-eye"></i> Xem
                    </button>
                </td>
            </tr>`;
    });
    customerList.innerHTML = htmls.join("");
};

const handlePageClick = (action, totalPages) => {
    if (action === "prev" && query.page > 1) query.page--;
    else if (action === "next" && query.page < totalPages) query.page++;
    else if (action === "first") query.page = 1;
    else if (action === "last") query.page = totalPages;
    else if (!isNaN(action)) query.page = Number(action);

    loadCustomers({ page: query.page });
};

//search
const searchInput = document.querySelector(".search-bar");
let debounceTimer;
if (searchInput) {
    searchInput.addEventListener("input", () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            loadCustomers({ keyword: searchInput.value.trim(), page: 1 });
        }, 400);
    });
}

const modal = document.querySelector('.profile-container');
// xem profile
customerList.addEventListener('click', async (e) => {
    const btn = e.target.closest('.view-user');
    if (!btn) return;

    modal.style.display = 'flex';

    const userId = btn.dataset.id;
    const response = await fetch(`http://localhost:8080/api/admin/profile/${userId}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );
    const user = await response.json();
    // console.log(user);
    document.getElementById('fullName').innerText = user.fullName;
    document.getElementById('username').innerText = user.User.username;
    document.getElementById('email').innerText = user.email || "chưa cập nhật";
    document.getElementById('phone').innerText = user.phone;
    document.getElementById('address').innerText = user.address || "chưa cập nhật";

    document.getElementById('avatar').src =
        user.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";

    document.getElementById("deleteBtn").dataset.id = userId;
});
// đóng modal
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// xóa 
const deleteBtn = document.getElementById("deleteBtn");
deleteBtn.addEventListener("click", async () => {
    const id = deleteBtn.dataset.id;
    if (!confirm("Bạn có chắc muốn xóa người dùng này không?")) return;

    try {
        const res = await fetch(`http://localhost:8080/api/admin/user/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.message || "Xóa thất bại");
        }

        alert("Xóa thành công");
        modal.style.display = 'none';
        loadCustomers({ page: 1 });
    } catch (err) {
        console.error(err);
        alert(err.message);
    }
});
loadCustomers();
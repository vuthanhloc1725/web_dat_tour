const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get("id");

const accessToken =
    localStorage.getItem("adminAccessToken") ||
    localStorage.getItem("guideAccessToken") ||
    localStorage.getItem("userAccessToken");
// tam thoi khong vao profile duoc neu dang nhap nhieu tab role != nhau
let profileId = null;

const avatar = document.getElementById("avatar");
const fullName = document.getElementById("fullName");
const username = document.getElementById("username");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const address = document.getElementById("address");

const editBtn = document.getElementById("editBtn");
const editForm = document.getElementById("editForm");
const saveBtn = document.getElementById("saveBtn");

async function loadProfile() {

    try {
        const profileRes = await fetch(`http://localhost:8080/api/admin/user/me`, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });
        const user = await profileRes.json();

        username.textContent = user.username;

        fullName.textContent = user.UserProfile.fullName || "Chưa cập nhật";
        email.textContent = user.UserProfile.email || "Chưa cập nhật";
        phone.textContent = user.UserProfile.phone || "Chưa cập nhật";
        address.textContent = user.UserProfile.address || "Chưa cập nhật";

        avatar.src = user.UserProfile.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";

    } catch (error) {
        console.log("Error:", error);
    }

}

loadProfile();
// mở form
editBtn.addEventListener("click", () => {

    editForm.style.display = "flex";

    document.getElementById("editName").value = fullName.textContent;
    document.getElementById("editEmail").value = email.textContent === "Chưa cập nhật" ? "" : email.textContent;
    document.getElementById("editPhone").value = phone.textContent;
    document.getElementById("editAddress").value = address.textContent === "Chưa cập nhật" ? "" : address.textContent;

});


// save update
saveBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const formData = new FormData(editForm);
    const payload = {

        fullName: formData.get("fullName"),
        email: formData.get("email") || "",
        phone: formData.get("phone"),
        address: formData.get("address")
    };
    const file = editForm.querySelector('input[name="avatar"]').files[0];

    if (file) {
        const cloudData = new FormData();
        cloudData.append("file", file);
        cloudData.append("upload_preset", "upload_image");

        try {
            const res = await fetch(
                "https://api.cloudinary.com/v1_1/ddhmtxevu/image/upload",
                {
                    method: "POST",
                    body: cloudData
                }
            );

            const data = await res.json();

            payload.avatar = data.secure_url;

        } catch (err) {
            console.error("Upload ảnh lỗi:", err);
            alert("Upload ảnh thất bại");
            return;
        }
    }
    try {
        await fetch(`http://localhost:8080/api/admin/profile`, {

            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify(payload)

        });

        alert("Cập nhật thành công");
        location.reload();
    } catch (err) {
        console.log(err);
    }


});
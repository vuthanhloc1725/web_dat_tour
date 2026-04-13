const form = document.getElementById("login-form");

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    try {
        const response = await fetch("http://localhost:8080/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                username,
                password
            })
        });

        const responseValue = await response.json();
        const admin = responseValue.data;
        if (admin) {

            if (admin.role === "admin" || admin.role === "superadmin") {
                alert("Đăng nhập thành công!");
                window.location.href = "../admin/overView.html";

                localStorage.setItem("adminAccessToken", responseValue.accessToken);
            } else {
                alert("Sai tài khoản hoặc mật khẩu!");
            }
        } else {
            alert("Sai tài khoản hoặc mật khẩu!");
        }
    } catch (error) {
        console.error("Lỗi:", error);
        alert("Không thể kết nối server!");
    }
});
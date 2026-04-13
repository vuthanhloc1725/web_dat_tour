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
        const response = await fetch(`http://localhost:8080/api/auth/login`,
            {
                method: "POST",
                headers:
                {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    username,
                    password
                })
            }
        );

        const responseValue = await response.json();
        const guide = responseValue.data;
        console.log(guide);
        if (guide.role === "guide") {
            alert("Đăng nhập thành công!");

            localStorage.setItem("guideAccessToken", responseValue.accessToken);

            window.location.href = "../guide/myTours.html";
        } else {
            alert("Sai tài khoản hoặc mật khẩu!");
        }
    }
    catch (error) {
        console.error("Lỗi:", error);
        alert("Không thể kết nối server!");
    }
});
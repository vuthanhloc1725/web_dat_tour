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

        if (response.ok) {

            localStorage.setItem("userAccessToken", responseValue.accessToken);

            alert("Đăng nhập thành công!");

            window.location.href = "../client/index.html";

        } else {
            alert(responseValue.message);
        }

    } catch (error) {
        console.error("Lỗi:", error);
        alert("Không thể kết nối server!");
    }
});
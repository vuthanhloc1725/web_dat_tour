export const initAuthAdmin = async () => {
    const accessToken = localStorage.getItem("adminAccessToken");

    const headerLogo = document.querySelector(".headerLogo");
    const usernameDisplay = document.getElementById("usernameDisplay");
    const logoutBtn = document.getElementById("logoutBtn");
    const avatarBtn = document.getElementById("avatarBtn");



    if (headerLogo) {
        headerLogo.addEventListener("click", (e) => {
            e.preventDefault();
            window.location.href = "./overview.html";
        });
    }

    //neu da dang nhap
    if (accessToken) {


        const response = await fetch("http://localhost:8080/api/admin/user/me", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });
        const admin = await response.json();

        avatarBtn.src = admin.UserProfile?.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";

        usernameDisplay.textContent = admin.username;
        avatarBtn.addEventListener("click", () => {
            window.location.href = `../client/profile.html?id=${admin.id}`;
        });

        if (logoutBtn) {
            logoutBtn.addEventListener("click", () => {
                localStorage.removeItem("adminAccessToken");
                window.location.href = "../auth/loginAdmin.html";
            });
        }
    }
};  
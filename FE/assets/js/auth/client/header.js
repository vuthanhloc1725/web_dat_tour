export const initAuth = async () => {
    const accessToken = localStorage.getItem("userAccessToken");

    const bookingHisBtn = document.getElementById("bookingHistory");
    const guest = document.querySelector(".auth");
    const userMenu = document.getElementById("userMenu");
    const usernameDisplay = document.getElementById("usernameDisplay");
    const logoutBtn = document.getElementById("logoutBtn");
    const profileBtn = document.getElementById("profileBtn");



    if (bookingHisBtn) {
        bookingHisBtn.addEventListener("click", (e) => {
            if (!accessToken) {
                e.preventDefault();
                window.location.href = "../auth/login.html";
            }
        });
    }

    //neu da dang nhap
    if (accessToken) {

        guest.style.display = "none";
        userMenu.style.display = "flex";

        const response = await fetch("http://localhost:8080/api/admin/user/me", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });
        const user = await response.json();
        usernameDisplay.textContent = user.username;

        profileBtn.src = user.UserProfile?.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";

        profileBtn.addEventListener("click", () => {
            window.location.href = `profile.html?id=${user.id}`;
        });

        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("userAccessToken");
            window.location.href = "index.html";
        });
    }
};  
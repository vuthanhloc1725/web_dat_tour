export const initAuthGuide = async () => {
    const accessToken = localStorage.getItem("guideAccessToken");


    const headerLogo = document.querySelector(".headerLogo");
    const usernameDisplay = document.getElementById("usernameDisplay");
    const logoutBtn = document.getElementById("logoutBtn");
    const avatarBtn = document.getElementById("avatarBtn");



    headerLogo.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "./myTours.html";
    });
    //neu da dang nhap
    if (accessToken) {
        try {
            const response = await fetch("http://localhost:8080/api/admin/user/me", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            });

            if (!response.ok) {
                throw new Error("Token het han hoac khong hop le");
            }

            const guide = await response.json();
            // console.log(guide);

            usernameDisplay.textContent = guide.username;

            avatarBtn.src = guide.UserProfile?.avatar || "https://cdn-icons-png.flaticon.com/512/847/847969.png";
            avatarBtn.addEventListener("click", () => {
                window.location.href = `../client/profile.html?id=${guide.id}`;
            });



            if (logoutBtn) {
                logoutBtn.addEventListener("click", () => {
                    localStorage.removeItem("guideAccessToken");
                    window.location.href = "../auth/loginGuide.html";
                });
            }

        } catch (error) {
            console.error(error);
        }
    }


};  
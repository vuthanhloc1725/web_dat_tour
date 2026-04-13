import { fetchFile } from "./fetchFile.js";

export async function loadAdminLayout() {

    await fetchFile("../../component/admin/headerAdmin.html", "headerAdmin");
    await fetchFile("../../component/admin/dashboard.html", "dashboard");

    const token = localStorage.getItem("adminAccessToken");

    if (token) {
        const payload = JSON.parse(atob(token.split(".")[1]));

        if (payload.role === "superadmin") {
            const adminMenu = document.getElementById("adminManagement");
            if (adminMenu) {
                adminMenu.style.display = "block";
            }
        }
    }
}
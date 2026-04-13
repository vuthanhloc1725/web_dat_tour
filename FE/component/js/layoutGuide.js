import { fetchFile } from "./fetchFile.js";

export async function loadGuideLayout() {

    await fetchFile("../../component/admin/headerAdmin.html", "headerGuide");
    await fetchFile("../../component/guide/dashboardGuide.html", "dashboardGuide");

}
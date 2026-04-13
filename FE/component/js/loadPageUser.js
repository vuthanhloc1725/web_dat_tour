import { fetchFile } from "./fetchFile.js";

export const loadLayout = async () => {
    await fetchFile("../../component/client/header.html", "header");
    await fetchFile("../../component/client/footer.html", "footer");
};
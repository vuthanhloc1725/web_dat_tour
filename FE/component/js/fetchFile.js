export const fetchFile = async (url, id) => {
    try {
        const response = await fetch(url);
        console.log(response.status);
        const data = await response.text();
        document.getElementById(id).innerHTML = data;
    } catch (error) {
        console.error(error);
    }
}   
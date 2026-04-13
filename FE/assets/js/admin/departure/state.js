export let currentTourId = null;
export let totalPages = 1;

export let query = {
    page: 1,
    limit: 6,
    sort: "startDate_desc"
};

export const accesToken = localStorage.getItem("adminAccessToken");
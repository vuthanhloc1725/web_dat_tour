const BASE_URL = "http://localhost:8080/api";
const accesToken = localStorage.getItem("adminAccessToken");

export const searchTour = (keyword) =>
    fetch(`${BASE_URL}/tour?keyword=${encodeURIComponent(keyword)}`)
        .then(res => res.json());

export const getDepartures = (tourId, query) => {
    const url = new URL(`${BASE_URL}/admin/tour/${tourId}/departure`);
    Object.entries(query).forEach(([k, v]) => url.searchParams.set(k, v));

    return fetch(url, {
        headers: { Authorization: `Bearer ${accesToken}` }
    }).then(res => res.json());
};

export const getDepartureById = (id) =>
    fetch(`http://localhost:8080/api/admin/departure/${id}`, {
        headers: {
            Authorization: `Bearer ${accesToken}`
        }
    }).then(res => res.json());

export const deleteDeparture = (id) =>
    fetch(`${BASE_URL}/admin/departure/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accesToken}` }
    });

export const createDeparture = (tourId, payload) =>
    fetch(`${BASE_URL}/admin/tour/${tourId}/departure`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accesToken}`
        },
        body: JSON.stringify(payload)
    });

export const updateDeparture = (id, payload) =>
    fetch(`${BASE_URL}/admin/departure/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accesToken}`
        },
        body: JSON.stringify(payload)
    });

export const searchGuide = (keyword) =>
    fetch(`${BASE_URL}/admin/user?role=guide&keyword=${encodeURIComponent(keyword)}`, {
        headers: { Authorization: `Bearer ${accesToken}` }
    }).then(res => res.json());
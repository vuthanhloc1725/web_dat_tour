// const BASE_URL = "http://localhost:8080/api";

// export const fetchTours = async (query, token) => {
//     const url = new URL(`${BASE_URL}/tour`);

//     Object.entries(query).forEach(([key, value]) => {
//         url.searchParams.append(key, value);
//     });

//     const res = await fetch(url, {
//         headers: { Authorization: `Bearer ${token}` }
//     });

//     if (!res.ok) throw new Error("Fetch tours failed");
//     return res.json();
// };

// export const deleteTour = (id, token) => {
//     return fetch(`${BASE_URL}/admin/tour/${id}`, {
//         method: "DELETE",
//         headers: { Authorization: `Bearer ${token}` }
//     });
// };

// export const restoreTour = (id, token) => {
//     return fetch(`${BASE_URL}/admin/tour/${id}`, {
//         method: "PATCH",
//         headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`
//         },
//         body: JSON.stringify({
//             deleted: false,
//             status: "active",
//             deletedAt: null
//         })
//     });
// };

// export const getTourById = async (id, token) => {
//     const res = await fetch(`${BASE_URL}/tour/${id}`, {
//         headers: { Authorization: `Bearer ${token}` }
//     });

//     return res.json();
// };
// tour.api.js
const BASE_URL = "http://localhost:8080/api";

export const fetchTours = async (query, token) => {
    const url = new URL(`${BASE_URL}/tour`);
    Object.entries(query).forEach(([key, value]) => url.searchParams.append(key, value));
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Fetch tours failed");
    return res.json();
};

export const deleteTour = (id, token) => {
    return fetch(`${BASE_URL}/admin/tour/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });
};

export const restoreTour = (id, token) => {
    return fetch(`${BASE_URL}/admin/tour/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ deleted: false, status: "active", deletedAt: null })
    });
};

export const getTourById = async (id, token) => {
    const res = await fetch(`${BASE_URL}/tour/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
};
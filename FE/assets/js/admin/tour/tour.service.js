// import { fetchTours } from "./tour.api.js";

// export let query = {
//     page: 1,
//     limit: 12,
//     keyword: "",
//     deleted: false
// };

// export const getTours = async (override, token) => {
//     query = { ...query, ...override };
//     return fetchTours(query, token);
// };

// tour.service.js
import { fetchTours } from "./tour.api.js";

export let query = {
    page: 1,
    limit: 12,
    keyword: "",
    deleted: false
};

export const getTours = async (override = {}, token) => {
    query = { ...query, ...override };
    return fetchTours(query, token);
};
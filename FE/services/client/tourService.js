import { get, post, del, patch } from "../../utils/request.js";
export const getTours = async () => {
    const result = await get("tours");
    return result;
}
export const getDetailTour = async (id) => {
    const result = await get(`tours/${id}`);
    return result;
}
export const getDeparturesByTour = async (tourId) => {
    const result = await get(`departures?tour_id=${tourId}`);
    return result;
}

export const addTour = async (options) => {
    const result = await post("tours", options);
    return result;
}
export const deleteTour = async (id, options) => {
    const result = await del(`tours/${id}`, options);
    return result;
}
export const editTour = async (id, options) => {
    const result = await patch(`tours/${id}`, options);
    return result;
}
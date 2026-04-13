import { get, post, del, patch } from "../../utils/request.js";


export const getBM = async () => {
    const result = await get("bookingManagement");
    return result;
}
export const getBookingsUser = async (id) => {
    const result = await get(`bookingManagement?user_id=${id}`);
    return result;
}
export const addBM = async (options) => {
    const result = await post("bookingManagement", options);
    return result;
}
export const deleteBM = async (id, options) => {
    const result = await del(`bookingManagement/${id}`, options);
    return result;
}
export const editBM = async (id, options) => {
    const result = await patch(`bookingManagement/${id}`, options);
    return result;
}
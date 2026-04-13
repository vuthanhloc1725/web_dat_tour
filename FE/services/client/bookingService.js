import { get, post, del, patch } from "../../utils/request.js";


export const getBookings = async () => {
    const result = await get("bookings");
    return result;
}
export const addBookings = async (options) => {
    const result = await post("bookings", options);
    return result;
}
export const deleteBookings = async (id, options) => {
    const result = await del(`bookings/${id}`, options);
    return result;
}
export const editBookings = async (id, options) => {
    const result = await patch(`bookings/${id}`, options);
    return result;
}
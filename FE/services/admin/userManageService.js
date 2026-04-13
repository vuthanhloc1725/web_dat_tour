import { get, post, del, patch } from "../../utils/request.js";


export const getUsers = async () => {
    const result = await get("users");
    return result;
}
export const getCustomers = async () => {
    const result = await get(`customers`);
    return result;
}
export const addUser = async (options) => {
    const result = await post("users", options);
    return result;
}
export const deleteUsers = async (id, options) => {
    const result = await del(`users/${id}`, options);
    return result;
}
export const editUsers = async (id, options) => {
    const result = await patch(`profiles/${id}`, options);
    return result;
}
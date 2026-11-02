import request from './request.js'

export const commitAdminId = (adminId, userId) => request.post("/admin-bind/commitAdminId", { adminId, userId })
export const getAdminAndStatus = (id) => request.get("/admin-bind/getAdminAndStatus?id=" + id)
export const cancelBindAdmin = (userId) => request.post(`/admin-bind/cancelBindAdmin?userId=${userId}`)

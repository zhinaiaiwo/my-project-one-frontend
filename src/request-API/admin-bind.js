import request from './request.js'

export const commitAdminId = (adminId, userId) => request.post("/admin-bind/commitAdminId", { adminId, userId })
export const getAdminAndStatus = (id) => request.get("/admin-bind/getAdminAndStatus?id=" + id)
export const cancelBindAdmin = (userId) => request.post(`/admin-bind/cancelBindAdmin?userId=${userId}`)
export const auditBind = (requestId, agree) => request.put('/admin-bind/audit', { requestId, agree })
export const getUserBindSatus = (data, adminId) => request.post(`/admin-bind/getBindUsers?adminId=${adminId}`, data)
export const getUserS = (data, adminId) => request.post(`/admin-bind/getUserS?adminId=${adminId}`, data)
export const getAdminBindUser = (adminId) => request.get(`/admin-bind/getAdminBindUser?adminId=${adminId}`)

import request from './request.js'

export const commitAdminId = (id, userId) => request.post("/admin-bind/commitAdminId", id, userId , { headers: { "Content-Type": "application/json" } })
export const getAdminAndStatus = (id) => request.get("/admin-bind/getAdminAndStatus?id=" + id)
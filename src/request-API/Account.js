import request from './request.js'

export const UserLogin = (LoginFrom) => request.post("/user/login", LoginFrom)
export const userRegister = (registerForm) => request.put("/user/register", registerForm)
export const getCodeBack = (email) => request.get(`/code/GetLoginCode?email=${encodeURIComponent(email)}`)
export const getCdoeRegister = (email) => request.get(`/code/GetRegisterCode?email=${encodeURIComponent(email)}`)
export const getAdminList = () => request.get("/user/getAdminList")
export const getAdminListByName = (name) => request.get(`/user/getAdminListByName?name=${encodeURIComponent(name)}`)
export const getUserProFile = (userId) => request.get(`/user/getUserProFile?userId=${userId}`)
export const updateUsers = (data) => request.post("/user/updateUsers", data)
export const updatePassword = (userId, data) => request.post(`/user/updatePassword?userId=${userId}`, data)
export const getAllInvites = (adminId) => request.get(`/admin-invite/getAllCode?adminId=${adminId}`)
export const createCode = (adminId) => request.post(`/admin-invite/create-invite?adminId=${adminId}`)

import request from './request.js'
import qs from 'qs'

export const UserLogin = (LoginFrom) => request.post("/user/login", LoginFrom)
export const userRegister = (registerForm) => request.put("/user/register", registerForm)
export const getCodeBack = (email) => request.get(`/code/GetLoginCode?email=${email}`)
export const getCdoeRegister = (email) => request.get(`/code/GetRegisterCode?email=${email}`)
export const getAdminList = () => request.get("/user/getAdminList")
export const getAdminListByName = (name) => request.get(`/user/getAdminListByName?name=${name}`)
export const getUserProFile = (userId) => request.get(`/user/getUserProFile?userId=${userId}`)
export const updateUsers = (data) => request.post("/user/updateUsers", data)
export const updatePassword = (userId, data) => request.post(`/user/updatePassword?userId=${userId}`, data)
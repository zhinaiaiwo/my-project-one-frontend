import request from './request.js'
import qs from 'qs'

export const UserLogin = (LoginFrom) => request.post("/account/login", qs.stringify(LoginFrom), { headers: { "Content-Type": "application/x-www-from-urlencoded" } })
import request from './request.js'

export const getMsgList = (userId, adminId) => request.get(`/health-suggestion/getMsgList?userId=${userId}&adminId=${adminId}`)
export const getMsgListAll = (userId) => request.get(`/health-suggestion/getMsgListAll?userId=${userId}`)
export const getMsgById = (id) => request.get(`/health-suggestion/getMsgById?id=${id}`)
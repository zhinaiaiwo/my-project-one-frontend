import request from './request.js'

export const getMsgList = (userId, adminId) => request.get(`/health-suggestion/getMsgList?userId=${userId}&adminId=${adminId}`)
export const getMsgListAll = (userId) => request.get(`/health-suggestion/getMsgListAll?userId=${userId}`)
export const getMsgById = (id) => request.get(`/health-suggestion/getMsgById?id=${id}`)
export const getAiMsgList = (userId) => request.get(`/health-summary/getAiMsgList?userId=${userId}`)
export const getAIMsgDetails = (msgId) => request.get(`/health-summary/getAIMsgDetails?msgId=${msgId}`)
export const generateAiSummary = (userId, force = false) => request.put(`/health-summary/ai-summary?userId=${userId}&force=${force}`)
export const sendMessage = (data, adminId) => request.put(`/health-suggestion/sendMessage?adminId=${adminId}`, data)
export const getListSendMsg = (adminId) => request.get(`/health-suggestion/getListSendMsg?adminId=${adminId}`)

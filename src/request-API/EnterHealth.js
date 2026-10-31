import request from './request.js'

export const submitHealthInformation = (healthInformation) => request.post("/health/submit", healthInformation)
export const EnterHealthDatalist = (userId) => request.get(`/health/getHealthData?userId=${userId}`)
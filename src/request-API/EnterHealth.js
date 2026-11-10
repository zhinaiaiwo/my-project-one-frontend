import request from './request.js'

export const submitHealthInformation = (healthInformation) => request.post("/health/submit", healthInformation)
export const EnterHealthDatalist = (userId) => request.get(`/health/getHealthData?userId=${userId}`)
export const getHealthDataMonth = (userId) => request.get(`/health/getHealthDataMonth?userId=${userId}`)
export const deleteInformation = (informationId) => request.delete(`/health/deleteHealthInformation?informationId=${informationId}`)
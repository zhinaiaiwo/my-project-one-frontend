import request from './request.js'

export const getFamilyUsersByUserId = (userId) => request.get(`/family/getFamilyUsersByUserId?userId=${userId}`)
export const createFamilyMe = (data) => request.put(`/family-group/create-family`, data)
export const JoinFamilyByCode = (code, userId) => request.put(`/family/join-family-by-code?code=${code}&userId=${userId}`)
export const getFamilyDataByUserId = (userId) => request.get(`/family/getFamilyDataByUserId?userId=${userId}`)
export const getNewFamilyInvitationCode = (userId) => request.get(`/family-group/getNewFamilyInvitationCode?userId=${userId}`)
export const getFamilyInvitationCode = (userId) => request.get(`/family-group/getFamilyInvitationCode?userId=${userId}`)
export const updateFamilyUserType = (userId, userType) => request.post("/family/updateFamilyUserType", { userId, userType })
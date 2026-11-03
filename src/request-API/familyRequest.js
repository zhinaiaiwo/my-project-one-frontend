import request from './request.js'

export const getFamilyUsersByUserId = (userId) => request.get(`/family/getFamilyUsersByUserId?userId=${userId}`)
export const createFamilyMe = (data) => request.put(`/family-group/create-family`, data)
export const JoinFamilyByCode = (code) => request.put(`/family-group/join-family-by-code?code=${code}`)
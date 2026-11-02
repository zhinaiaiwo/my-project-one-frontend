import request from './request.js'

export const getFamilyUsersByUserId = (userId) => request.get(`/family/getFamilyUsersByUserId?userId=${userId}`)
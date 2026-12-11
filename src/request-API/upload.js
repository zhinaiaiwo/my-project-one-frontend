import request from './request.js'

/** 上传头像 / 证件照，返回 { url }。 */
export const uploadAvatar = (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return request.post('/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
    })
}

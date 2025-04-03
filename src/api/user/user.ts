import request from '@/utils/request'

/**
 * 获取用户信息
 */
export function getUserInfo() {
    return request.get('/user/info')
}

/**
 * 更新用户信息
 * @param data 用户信息
 */
export function updateUserInfo(data: any) {
    return request.put('/user/info', data)
}

/**
 * 修改密码
 * @param data 密码表单
 */
export function changePassword(data: any) {
    return request.post('/user/change-password', data)
}

/**
 * 上传头像
 * @param data FormData
 */
export function uploadAvatar(data: FormData) {
    return request.post('/user/avatar', data, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}
import request from '@/utils/request'


/**
 * 用户登出
 */
export function logout() {
    return request.post('/auth/logout')
}

/**
 * 重置密码
 * @param data 重置密码表单
 */
export function resetPassword(data: any) {
    return request.post('/auth/reset-password', data)
}

/**
 * 注册发送验证码
 */
export function sendRegisterCaptcha(email: string) {
    return request.post('/auth/captcha', {
        email,
        operation: '注册'
    })
}
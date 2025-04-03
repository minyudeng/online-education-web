// src/api/auth.ts
import request from '@/utils/request'
import type { LoginForm, RegisterForm } from '@/types/user.ts'

/**
 * 用户登录
 * @param data 登录表单
 */
export function login(data: LoginForm) {
    return request.post('/auth/login', data)
}

/**
 * 用户注册
 * @param data 注册表单
 */
export function register(data: RegisterForm) {
    return request.post('/auth/register', data)
}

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
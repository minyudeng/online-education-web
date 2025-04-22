// 基础用户信息
export interface BaseUserInfo {
    id: string
    userName: string
    status?: string
    createTime?: string
}

// 用户个人资料
export interface UserProfile {
    userId: string
    nickName: string
    realName?: string
    gender?: string
    birthday?: string
    email?: string
    phonenumber?: string
    avatar?: string
    address?: string
    education?: string
    introduction?: string
    createTime?: string
    updateTime?: string
}

// 完整用户信息 (基础信息 + 个人资料)
export interface UserInfo {
    id: string
    userName: string
    status?: string
    createTime?: string
    nickName: string
    email?: string
    phonenumber?: string
    avatar?: string
    introduction?: string
    realName?: string
    gender?: string
    birthday?: string
    address?: string
    education?: string
    loginTime?: string
    loginIp?: string
    roles?: string[]
}

// 登录响应
export interface LoginResponse {
    token: string
    tokenType: string
    expiresIn: number
    userId: string
    userName: string
    nickName: string
    avatar?: string
    roles: string[]
    permissions: string[]
}

// 登录请求
export interface LoginRequest {
    userName: string
    password: string
    captcha?: string
}

// 注册请求
export interface RegisterRequest {
    userName: string
    password: string
    confirmPassword: string
    nickName: string
    email?: string
    phoneNumber?: string
    captcha?: string
}
// 登录表单
export interface LoginForm {
    userName: string
    password: string
    captcha?: string
    rememberMe?: boolean
}
// 注册表单
export interface RegisterForm {
    userName: string
    nickName: string
    password: string
    confirmPassword: string
    email: string
    phone?: string
    captcha?: string
}
// 用户信息
export interface UserInfo {
    id: string
    userName: string
    nickName: string
    avatar?: string
    email?: string
    phone?: string
    introduction?: string
    createTime?: string
    LoginTime?: string,
    LoginIp?: string
}

// 登录响应
export interface LoginResponse {
    userId: number
    userName: string | null
    nickName: string
    avatar: string | null
    token: string
    tokenType: string
    expiresIn: number
    roles: string[]
    permissions: string[]
}
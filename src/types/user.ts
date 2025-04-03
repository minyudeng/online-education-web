export interface LoginForm {
    username: string
    password: string
    captcha?: string
    remember?: boolean
}

export interface RegisterForm {
    username: string
    nickname: string
    password: string
    confirmPassword: string
    email: string
    phone?: string
    captcha?: string
}

export interface UserInfo {
    id: string
    username: string
    nickname: string
    avatar?: string
    email?: string
    phone?: string
    gender?: number
    birthday?: string
    introduction?: string
    createTime?: string
}
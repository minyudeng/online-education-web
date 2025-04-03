import { defineStore } from 'pinia'
import { ref } from 'vue'
import { request } from '@/utils/request'
import type { LoginForm, RegisterForm, UserInfo } from '@/types/user.ts'

const useUserStore = defineStore('user', () => {
    // 状态
    const token = ref<string>(localStorage.getItem('token') || '')
    const userInfo = ref<UserInfo | null>(null)
    const roles = ref<string[]>([])

    // 登录
    const login = async (loginForm: LoginForm) => {
        try {
            const res = await request.post('/auth/login', loginForm)
            token.value = res.token
            localStorage.setItem('token', res.token)
            return res
        } catch (error) {
            return Promise.reject(error)
        }
    }

    // 获取用户信息
    const getUserInfo = async () => {
        try {
            const res = await request.get('/user/info')
            userInfo.value = res.user
            roles.value = res.roles
            return res
        } catch (error) {
            return Promise.reject(error)
        }
    }

    // 登出
    const logout = () => {
        token.value = ''
        userInfo.value = null
        roles.value = []
        localStorage.removeItem('token')
    }

    // 注册
    const register = async (registerForm: RegisterForm) => {
        return await request.post('/auth/register', registerForm)
    }

    return {
        token,
        userInfo,
        roles,
        login,
        getUserInfo,
        logout,
        register
    }
})

export default useUserStore
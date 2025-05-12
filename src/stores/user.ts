import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import request from '@/utils/request'
import type { UserInfo, LoginResponse } from '@/types/user'
import {ElMessage} from "element-plus";
import { getUserInfo } from '@/api/user/user.ts'

const useUserStore = defineStore('user', () => {
    // 状态
    const token = ref(localStorage.getItem('token') || '')
    const userInfo = ref<any>(JSON.parse(localStorage.getItem('userInfo') || '{}'))
    const roles = ref<string[]>(JSON.parse(localStorage.getItem('roles') || '[]'))
    const permissions = ref<string[]>([])

    // 计算属性 - 判断用户是否登录
    const isLoggedIn = computed(() => !!token.value && Object.keys(userInfo.value).length > 0)

    // 登录
    const login = async (loginForm : FormData) => {
        try {
            const res = await request.post<LoginResponse>('/auth/login', loginForm)
            token.value = res.token
            roles.value = res.roles || []
            permissions.value = res.permissions || []
            
            // 保存用户信息
            userInfo.value = {
                id: res.userId.toString(),
                userName: res.userName || '',
                nickName: res.nickName || '',
                avatar: res.avatar || ''
            }
            
            // 存储到本地存储
            localStorage.setItem('token', res.token)
            localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
            localStorage.setItem('roles', JSON.stringify(roles.value))
            localStorage.setItem('permissions', JSON.stringify(permissions.value))
            
            return res
        } catch (error) {
            ElMessage.error("账号或密码错误")
            return Promise.reject(error)
        }
    }

    // 登出
    const logout = () => {
        token.value = ''
        userInfo.value = {}
        roles.value = []
        permissions.value = []
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        localStorage.removeItem('roles')
        localStorage.removeItem('permissions')
    }

    // 注册
    const register = async (registerForm: FormData) => {
        return await request.post('/auth/register', registerForm)
    }

    // 更新用户信息
    const updateUser = async () => {
        const res = await getUserInfo()
        console.log(res)
        // 保存用户信息
        userInfo.value = {
            id: res.id.toString(),
            userName: res.userName || '',
            nickName: res.nickName || '',
            avatar: res.avatar || ''
        }
        // 存储到本地存储
        localStorage.setItem('token', res.token)
        localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
        localStorage.setItem('roles', JSON.stringify(roles.value))
        localStorage.setItem('permissions', JSON.stringify(permissions.value))
    }
    
    // 更新用户角色
    const updateUserRole = (roleKey: string) => {
        roles.value = [roleKey]
        localStorage.setItem('roles', JSON.stringify(roles.value))
    }

    function setToken(newToken: string) {
        token.value = newToken
        localStorage.setItem('token', newToken)
    }
    
    function setUserInfo(info: any) {
        userInfo.value = info
        localStorage.setItem('userInfo', JSON.stringify(info))
    }

    return {
        token,
        userInfo,
        roles,
        permissions,
        isLoggedIn,
        login,
        logout,
        register,
        updateUser,
        updateUserRole,
    }
})

export default useUserStore
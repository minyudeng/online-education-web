import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage, ElLoading } from 'element-plus'
import useUserStore from '@/stores/user'

// 环境变量中的API基础URL
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// 创建axios实例
const service: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 60000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// 请求拦截器
service.interceptors.request.use(
    (config) => {
        // 从Pinia获取token
        const userStore = useUserStore()
        const token = userStore.token || localStorage.getItem('token')
        
        if (token) {
            // 设置token到请求头
            config.headers['Authorization'] = `Bearer ${token}`
        }

        // 请求loading
        if (config.headers?.showLoading !== false) {
            ElLoading.service({
                lock: true,
                text: '加载中...',
                background: 'rgba(0, 0, 0, 0.7)'
            })
        }

        return config
    },
    (error) => {
        ElLoading.service().close()
        return Promise.reject(error)
    }
)

// 响应拦截器
service.interceptors.response.use(
    (response: AxiosResponse) => {
        ElLoading.service().close()
        const res = response.data
        
        // 检查响应URL是否为支付相关接口
        const url = response.config.url || ''
        // 对于支付接口，直接返回响应数据，不做额外处理
        if (url.includes('/payment/')) {
            return res
        }
        
        // 根据后端接口规范定义错误处理
        if (res.code !== 200) {
            ElMessage.error(res.message || '请求出错')
            
            // 处理401未授权（token过期）
            if (res.code === 401) {
                const userStore = useUserStore()
                // 清除用户信息
                userStore.logout()
                
                // 添加标记防止循环跳转
                const loginRedirectFlag = localStorage.getItem('loginRedirect')
                if (!loginRedirectFlag) {
                    // 使用localStorage和sessionStorage双重保证
                    localStorage.setItem('loginRedirect', 'true')
                    sessionStorage.setItem('loginRedirect', 'true')
                    
                    // 显示提示信息
                    ElMessage.warning('登录已过期，请重新登录')
                    
                    // 重定向到登录页
                    window.location.href = '/'
                    
                    // 设置即时清除和备份清除
                    try {
                        setTimeout(() => {
                            localStorage.removeItem('loginRedirect')
                            sessionStorage.removeItem('loginRedirect')
                        }, 5000)
                    } catch (e) {
                        console.error('无法设置清除定时器', e)
                    }
                }
            }

            return Promise.reject(new Error(res.message || '请求出错'))
        } else {
            return res.data
        }
    },
    (error) => {
        ElLoading.service().close()
        
        // 处理网络错误或后端返回的HTTP错误
        if (error.response) {
            const status = error.response.status
            if (status === 401) {
                ElMessage.error('登录已过期，请重新登录')
                const userStore = useUserStore()
                userStore.logout()
                
                // 添加标记防止循环跳转
                const loginRedirectFlag = localStorage.getItem('loginRedirect')
                if (!loginRedirectFlag) {
                    // 使用localStorage和sessionStorage双重保证
                    localStorage.setItem('loginRedirect', 'true')
                    sessionStorage.setItem('loginRedirect', 'true')
                    
                    // 重定向到登录页
                    window.location.href = '/'
                    
                    // 设置即时清除和备份清除
                    try {
                        setTimeout(() => {
                            localStorage.removeItem('loginRedirect')
                            sessionStorage.removeItem('loginRedirect')
                        }, 5000)
                    } catch (e) {
                        console.error('无法设置清除定时器', e)
                    }
                }
            } else {
                ElMessage.error(error.response.data?.message || '请求失败')
            }
        } else {
            ElMessage.error('网络错误，请检查您的网络连接')
        }
        
        return Promise.reject(error)
    }
)

// 封装请求方法
const request = {
    get<T = any>(url: string, params?: object, config?: AxiosRequestConfig): Promise<T> {
        return service.get(url, { params, ...config })
    },
    post<T = any>(url: string, data?: object, config?: AxiosRequestConfig): Promise<T> {
        return service.post(url, data, config)
    },
    put<T = any>(url: string, data?: object, config?: AxiosRequestConfig): Promise<T> {
        return service.put(url, data, config)
    },
    delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return service.delete(url, config)
    }
}

export default request
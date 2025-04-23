import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig, AxiosError } from 'axios'
import { ElMessage, ElLoading } from 'element-plus'
import useUserStore from '@/stores/user'

// 环境变量中的API基础URL
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// 创建axios实例
const service: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// 请求拦截器
service.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // 从Pinia获取token
        const userStore = useUserStore()
        const token = userStore.token || localStorage.getItem('token')
        
        if (token) {
            // 设置token到请求头
            config.headers.Authorization = `Bearer ${token}`
        } else {
            console.warn('请求未携带token: ', config.url)
        }

        // 请求loading
        if (config.headers.showLoading !== false) {
            ElLoading.service({
                lock: true,
                text: '加载中...',
                background: 'rgba(0, 0, 0, 0.7)'
            })
        }

        return config
    },
    (error: AxiosError) => {
        ElLoading.service().close()
        return Promise.reject(error)
    }
)

// 响应拦截器
service.interceptors.response.use(
    (response: AxiosResponse) => {
        ElLoading.service().close()
        const res = response.data
        console.log(response)
        // 根据后端接口规范定义错误处理
        if (res.code !== 200) {
            // 不在这里显示错误消息，而是返回Promise.reject，让调用处决定如何处理错误
            // 这样错误信息就可以在组件中显示，而不是只用ElMessage弹出
            
            // 处理401未授权（token过期）
            if (res.code === 401) {
                const userStore = useUserStore()
                // 清除用户信息
                userStore.logout()
                // 重定向到首页
                window.location.href = '/'
                ElMessage.warning("登录已过期，请重新登录")
            }

            return Promise.reject(new Error(res.message || '请求出错'))
        } else {
            return res.data
        }
    },
    (error: AxiosError) => {
        ElLoading.service().close()

        // 处理取消请求的情况
        if (axios.isCancel(error)) {
            return Promise.reject(error)
        }
        
        // 处理401未授权状态
        if (error.response && error.response.status === 401) {
            const userStore = useUserStore()
            // 清除用户信息
            userStore.logout()
            // 重定向到首页
            window.location.href = '/'
            ElMessage.warning("登录已过期，请重新登录")
            return Promise.reject("登录已过期，请重新登录")
        }

        // 处理网络错误
        let errorMessage = '网络错误，请稍后重试'
        
        // 如果有响应数据
        if (error.response && error.response.data) {
            const data = error.response.data as any
            return Promise.reject(data.message || errorMessage)
        }
        
        return Promise.reject(errorMessage)
    }
)

// 封装请求方法
export const request = {
    get<T = any>(url: string, params?: object, config?: AxiosRequestConfig): Promise<T> {
        return service.get(url, { params, ...config })
    },
    post<T = any>(url: string, data?: object, config?: AxiosRequestConfig): Promise<T> {
        return service.post(url, data, config)
    },
    put<T = any>(url: string, data?: object, config?: AxiosRequestConfig): Promise<T> {
        return service.put(url, data, config)
    },
    delete<T = any>(url: string, params?: object, config?: AxiosRequestConfig): Promise<T> {
        return service.delete(url, { params, ...config })
    }
}

export default request
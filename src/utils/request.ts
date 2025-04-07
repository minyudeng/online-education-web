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
        const token = userStore.token

        if (token) {
            // 设置token到请求头
            config.headers.Authorization = `Bearer ${token}`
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

        // 根据后端接口规范定义错误处理
        if (res.code !== 200) {
            ElMessage({
                message: res.message || '请求出错',
                type: 'error',
                duration: 3000
            })

            // 处理401未授权（token过期）
            if (res.code === 401) {
                const userStore = useUserStore()
                // 清除用户信息
                userStore.logout()
                // 重定向到登录页
                window.location.href = '/login'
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

        // TODO 处理网络错误
        let message = '网络错误，请稍后重试'
        // if (error.response) {
        //     switch (error.response.status) {
        //         case 400:
        //             message = '请求错误'
        //             break
        //         case 401:
        //             message = '未授权，请登录'
        //             const userStore = useUserStore()
        //             userStore.logout()
        //             window.location.href = '/login'
        //             break
        //         case 403:
        //             message = '拒绝访问'
        //             break
        //         case 404:
        //             message = '请求地址出错'
        //             break
        //         case 408:
        //             message = '请求超时'
        //             break
        //         case 500:
        //             message = '服务器内部错误'
        //             break
        //         case 501:
        //             message = '服务未实现'
        //             break
        //         case 502:
        //             message = '网关错误'
        //             break
        //         case 503:
        //             message = '服务不可用'
        //             break
        //         case 504:
        //             message = '网关超时'
        //             break
        //         default:
        //             message = `连接错误${error.response.status}`
        //     }
        // }

        ElMessage({
            message,
            type: 'error',
            duration: 5000
        })

        return Promise.reject(error)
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
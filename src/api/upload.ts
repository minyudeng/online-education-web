import request from '@/utils/request'
import type { AxiosRequestConfig } from 'axios'

/**
 * 上传文件
 * @param file 文件对象
 * @param bizType 业务类型，默认为course
 * @returns 包含文件URL的对象
 */
export const uploadFile = (file: File, bizType: string = 'course') => {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('bizType', bizType)
  
  return request.post<{url: string}>('/file/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 上传用户头像
 * @param file 头像文件
 * @returns 包含文件URL的对象
 */
export const uploadAvatar = (file: File) => {
  const formData = new FormData()
  formData.append('avatar', file)
  
  return request.post<{url: string}>('/file/avatar/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
} 
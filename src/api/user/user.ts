import { request } from '@/utils/request'

// 获取用户个人资料
export const getUserProfile = () => {
  return request.get('/user/profile')
}

// 更新用户头像
export const updateUserAvatar = (formData: FormData) => {
  return request.post('/user/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 更新用户基本信息
export interface UserProfileUpdateParams {
  nickName: string
  email: string
  phone?: string
  introduction?: string
}

export const updateUserProfile = (data: UserProfileUpdateParams) => {
  return request.put('/user/profile', data)
}

// 更新用户密码
export interface PasswordUpdateParams {
  oldPassword: string
  newPassword: string
}

export const updateUserPassword = (data: PasswordUpdateParams) => {
  return request.put('/user/password', data)
}

// 更新通知设置
export interface NotificationSettings {
  emailCourseUpdates: boolean
  emailPromotions: boolean
  emailNewsletter: boolean
  systemComments: boolean
  systemMessages: boolean
}

export const updateNotificationSettings = (data: NotificationSettings) => {
  return request.put('/user/notifications', data)
}

// 获取用户列表 (管理员)
export const getUserList = (params: any) => {
  return request.get('/admin/users', { params })
}

// 获取用户详情 (管理员)
export const getUserDetail = (userId: number) => {
  return request.get(`/admin/users/${userId}`)
}

// 禁用/启用用户账号 (管理员)
export const toggleUserStatus = (userId: number, status: string) => {
  return request.put(`/admin/users/${userId}/status`, { status })
}
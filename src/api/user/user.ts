import request from '@/utils/request'

// 获取用户个人资料
export const getUserProfile = () => {
  return request.get('/user/profile/current')
}

// 获取用户信息
export const getUserInfo = () => {
  return request.get('/user/info')
}

// 更新用户头像
export const updateUserAvatar = (formData: FormData) => {
  return request.post('/user/profile/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 更新用户基本信息
export interface UserProfileUpdateParams {
  userId: string
  nickName?: string
  realName?: string
  gender?: string
  birthday?: string
  education?: string
  introduction?: string
}

export const updateUserProfile = (data: UserProfileUpdateParams) => {
  return request.put('/user/profile', data)
}


export const updateUserPassword = (params:{
  oldPassword: string;
  newPassword: string;
}) => {
  return request.put('/user/password', undefined, {params})
}

// 更新用户角色
export const updateUserRole = (userId: string, roleId: number) => {
  return request.put(`/user/role/${userId}`, { roleId })
}
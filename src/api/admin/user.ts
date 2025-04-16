import { request } from '@/utils/request'

// 获取用户列表
export const getUserList = (params: {pageNum: number, pageSize: number, userName: string, status: string}) => {
  const url = `/user?pageNum=${params.pageNum}&pageSize=${params.pageSize}` +
      `&userName=${params.userName || ''}&status=${params.status || ''}`
  return request.get(url)
}

// 获取用户详情
export const getUserDetail = (userId: string) => {
  return request.get(`/user/${userId}`)
}

// 修改用户状态
export const changeUserStatus = (userId: string, data: { status: number }) => {
  return request.put(`/user/${userId}/status`, data)
}

// 分配用户角色
export const assignUserRoles = (userId: string, roleIds: string[]) => {
  return request.put(`/user/${userId}/roles`, { roleIds })
}

// 获取用户角色
export const getUserRoles = (userId: string) => {
  return request.get(`/user/${userId}/roles`)
}
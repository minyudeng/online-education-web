import { request } from '@/utils/request'

// 获取所有角色
export const getAllRoles = () => {
  return request.get('/user/roles')
}

// 获取角色列表
export const getRoleList = (params: {pageNum: number, pageSize: number, name: string, status: string}) => {
  const url = `/user/roles?pageNum=${params.pageNum}&pageSize=${params.pageSize}` +
      `&name=${params.name || ''}&status=${params.status || ''}`
  return request.get(url)
}

// 获取角色详情
export const getRoleDetail = (roleId: string) => {
  return request.get(`/user/roles/${roleId}`)
}

// 分配角色
export interface RoleAssignForm {
  roleId: string
  menuIds: number[]
}

// 获取所有角色，用于下拉选择
export const listRoles = () => {
  return request.get('/user/roles/list')
}
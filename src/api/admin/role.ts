import { request } from '@/utils/request'

// 获取所有角色
export const getAllRoles = () => {
  return request.get('/user/roles')
}
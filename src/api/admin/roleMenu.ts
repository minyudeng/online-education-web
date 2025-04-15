import { request } from '@/utils/request'

// 获取角色拥有的菜单权限ID列表
export const getRoleMenus = (roleId: string) => {
  return request.get(`/user/roles/${roleId}/menus`)
}

// 更新角色的菜单权限
export const updateRoleMenus = (roleId: string, menuIds: number[]) => {
  return request.put(`/user/roles/${roleId}/menus`, { menuIds })
}
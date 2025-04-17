import request from '@/utils/request'

// 响应类型接口
interface ApiResponse {
  code: number;
  message: string;
}

interface Role {
  id: number;
  name: string;
  roleKey: string;
  status: number;
  createTime: string;
  createBy: number;
}

interface Menu {
  id: number;
  parentId: number;
  menuName: string;
  path: string;
  visible: number;
  status: number;
  perms: string;
  orderNum: number;
  type: string;
  createTime: string;
  createBy: number;
  updateTime: string;
  updateBy: number;
  children?: Menu[];
}

/**
 * 获取所有角色列表
 * @returns 角色列表
 */
export function getRoleList() {
  return request.get<Role[]>('/user/role-menu/roles')
}

/**
 * 获取所有菜单列表
 * @returns 菜单列表
 */
export function getMenuList() {
  return request.get<Menu[]>('/user/role-menu/menus')
}

/**
 * 获取角色的菜单ID列表
 * @param roleId 角色ID
 * @returns 菜单ID列表
 */
export function getRoleMenuIds(roleId: string | number) {
  return request.get<number[]>(`/user/role-menu/role/${roleId}/menus`)
}

/**
 * 为角色分配菜单
 * @param roleId 角色ID
 * @param menuIds 菜单ID列表
 * @returns 操作结果
 */
export function assignRoleMenus(roleId: string | number, menuIds: number[]) {
  return request.put<string>(`/user/role-menu/role/${roleId}/menus`, {
    menuIds
  })
}
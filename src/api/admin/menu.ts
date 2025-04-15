import { request } from '@/utils/request'

// 获取菜单列表
export const getMenuList = () => {
  return request.get('/user/menus')
}

// 添加菜单
export interface MenuForm {
  parentId: number
  menuName: string
  path: string
  perms: string
  type: string
  orderNum: number
  status: number
}

export const addMenu = (data: MenuForm) => {
  return request.post('/user/menus', data)
}

// 更新菜单
export interface MenuUpdateForm extends MenuForm {
  id: number
}

export const updateMenu = (data: MenuUpdateForm) => {
  return request.put(`/user/menus/${data.id}`, data)
}

// 删除菜单
export const deleteMenu = (menuId: number) => {
  return request.delete(`/user/menus/${menuId}`)
}

// 切换菜单状态
export const toggleMenuStatus = (menuId: number, status: number) => {
  return request.put(`/user/menus/${menuId}/status`, { status })
}
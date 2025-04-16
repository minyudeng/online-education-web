import { request } from '@/utils/request'

// 获取菜单树
export const getMenuList = () => {
  return request.get('/user/menus')
}

// 获取菜单详情
export const getMenuDetail = (menuId: string) => {
  return request.get(`/user/menus/${menuId}`)
}

// 添加菜单
export const addMenu = (data: any) => {
  return request.post('/user/menus', data)
}

// 更新菜单
export const updateMenu = (menuId: string, data: any) => {
  return request.put(`/user/menus/${menuId}`, data)
}

// 删除菜单
export const deleteMenu = (menuId: string) => {
  return request.delete(`/user/menus/${menuId}`)
}

// 切换菜单状态
export const toggleMenuStatus = (menuId: number, status: number) => {
  return request.put(`/user/menus/${menuId}/status`, { status })
}
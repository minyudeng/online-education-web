import request from '@/utils/request'
import type { AxiosProgressEvent } from 'axios'

/**
 * 课程分类数据结构
 */
export interface CourseCategory {
  id: number
  name: string
  parentId: number
  sort: number
  isShow: number
  createTime: string
  updateTime: string
  isDeleted: number
  children?: CourseCategory[]
}

/**
 * API响应接口
 */
export interface ApiResponse<T> {
  code: number
  message: string
  data?: T
}

/**
 * 获取课程分类树
 */
export function getCategoryTree() {
  return request.get<CourseCategory[]>('/course/categories/tree')
}

/**
 * 获取特定父分类下的子分类
 * @param parentId 父分类ID
 */
export function getChildCategories(parentId: number) {
  return request.get<CourseCategory[]>(`/course/categories/children/${parentId}`)
}

/**
 * 获取分类详情
 * @param id 分类ID
 */
export function getCategoryById(id: number) {
  return request.get<CourseCategory>(`/course/categories/${id}`)
}

/**
 * 添加新分类
 * @param category 分类信息
 */
export function addCategory(category: Partial<CourseCategory>) {
  return request.post<CourseCategory>('/course/categories', category)
}

/**
 * 更新分类
 * @param id 分类ID
 * @param category 分类信息
 */
export function updateCategory(id: number, category: Partial<CourseCategory>) {
  return request.put<boolean>(`/course/categories/${id}`, category)
}

/**
 * 删除分类
 * @param id 分类ID
 */
export function deleteCategory(id: number) {
  return request.delete<boolean>(`/course/categories/${id}`)
} 
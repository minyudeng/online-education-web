import request from '@/utils/request'
import type { LearningProgress } from '@/types/learning'

/**
 * 学习进度相关API
 */

/**
 * 获取学习进度
 * @param courseId 课程ID
 * @param sectionId 小节ID
 * @returns 学习进度对象
 */
export function getProgress(courseId: number, sectionId: number) {
  return request.get<any>('/course/progress/get', { courseId, sectionId })
}

/**
 * 保存学习进度
 * @param progressData 学习进度数据
 * @returns 操作结果
 */
export function saveProgress(progressData: LearningProgress) {
  return request.post<any>('/course/progress/save', progressData)
}

/**
 * 获取课程学习进度列表
 * @param courseId 课程ID
 * @returns 学习进度列表
 */
export function getProgressList(courseId: number) {
  return request.get<any>('/course/progress/list', { courseId })
}

/**
 * 计算课程总体进度
 * @param courseId 课程ID
 * @returns 进度百分比
 */
export function calculateCourseProgress(courseId: number) {
  return request.get<any>('/course/progress/calculate', { courseId })
}

/**
 * 标记小节为已完成
 * @param courseId 课程ID
 * @param sectionId 小节ID
 * @returns 操作结果
 */
export function markSectionCompleted(courseId: number, sectionId: number) {
  return request.post<any>('/course/progress/complete', { params: { courseId, sectionId } })
} 
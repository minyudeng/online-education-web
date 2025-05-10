import request from '@/utils/request'

/**
 * 获取学习进度记录列表（分页）
 * @param {Number} pageNum 页码
 * @param {Number} pageSize 每页条数
 */
export function getLearningProgressList(pageNum = 1, pageSize = 10) {
  return request.get(`/course/progress/progress/list`, {pageNum:pageNum, pageSize:pageSize})
} 
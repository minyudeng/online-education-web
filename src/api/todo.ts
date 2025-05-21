import request from '@/utils/request'

/**
 * 分页获取待办事项列表
 * @param page 页码
 * @param size 每页大小
 * @param keyword 关键词
 * @param status 状态
 * @returns 待办事项分页列表
 */
export function getTodoList(page = 1, size = 5, keyword?: string, status?: number) {
  return request.get('/analytics/todo/list', {
    page,
    size,
    keyword,
    status
  })
} 
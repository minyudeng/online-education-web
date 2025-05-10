import request from '@/utils/request'

/**
 * 获取学习进度记录列表（分页）
 * @param {Number} pageNum 页码
 * @param {Number} pageSize 每页条数
 */
export function getLearningProgressList(pageNum = 1, pageSize = 10) {
  return request({
    url: '/course/progress/progress/list',
    method: 'get',
    params: { pageNum, pageSize }
  })
}

/**
 * 获取用户信息
 */
export function getUserInfo() {
  return request({
    url: '/user/info',
    method: 'get'
  })
} 
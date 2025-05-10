import request from '@/utils/request'

// 获取最近学习进度
export const getLearningProgress = () => {
  return request.get('/course/progress/progress')
} 
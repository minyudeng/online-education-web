import request from '@/utils/request'

// 获取消息列表
export function getMessages(params?: any) {
  return request.get('/message/list', params)
}

// 获取未读消息数量
export function getUnreadCount() {
  return request.get('/message/unread/count')
}

// 获取消息详情
export function getMessageDetail(id: string | number) {
  return request.get(`/message/${id}`)
}

// 标记消息为已读
export function markAsRead(id: string | number) {
  return request.put(`/message/${id}/read`)
}

// 标记所有消息为已读
export function markAllAsRead() {
  return request.put('/message/read/all')
} 
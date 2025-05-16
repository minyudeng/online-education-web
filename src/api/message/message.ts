import request from '@/utils/request'

// 获取未读消息数量
export function getUnreadCount() {
  return request.get<number>('/user/message/unread/count')
}

// 获取消息列表
export function getMessageList(params: {
  page: number
  size: number
  status?: string // 'read' | 'unread' | 'all'
}) {
  return request.get('/user/message/list', params)
}

// 获取消息详情
export function getMessageDetail(id: string) {
  return request.get(`/user/message/${id}`)
}

// 标记消息为已读
export function markAsRead(id: string) {
  return request.put(`/user/message/${id}/read`)
}

// 标记所有消息为已读
export function markAllAsRead() {
  return request.put('/user/message/read/all')
} 
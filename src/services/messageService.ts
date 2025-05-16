import { getUnreadCount, getMessageList, getMessageDetail, markAsRead, markAllAsRead } from '@/api/message/message'
import type { Message, MessageListResponse } from '@/types/message'

class MessageService {
  // 获取未读消息数量
  async getUnreadCount(): Promise<number> {
    try {
      return await getUnreadCount()
    } catch (error) {
      console.error('获取未读消息数量失败:', error)
      return 0
    }
  }

  // 获取消息列表
  async getMessageList(page: number = 1, size: number = 10, status: string = 'all'): Promise<MessageListResponse> {
    try {
      return await getMessageList({ page, size, status })
    } catch (error) {
      console.error('获取消息列表失败:', error)
      return {
        records: [],
        total: 0,
        size,
        current: page
      }
    }
  }

  // 获取消息详情
  async getMessageDetail(id: string): Promise<Message | null> {
    try {
      return await getMessageDetail(id)
    } catch (error) {
      console.error('获取消息详情失败:', error)
      return null
    }
  }

  // 标记消息为已读
  async markAsRead(id: string): Promise<boolean> {
    try {
      await markAsRead(id)
      return true
    } catch (error) {
      console.error('标记消息已读失败:', error)
      return false
    }
  }

  // 标记所有消息为已读
  async markAllAsRead(): Promise<boolean> {
    try {
      await markAllAsRead()
      return true
    } catch (error) {
      console.error('标记所有消息已读失败:', error)
      return false
    }
  }
}

export default new MessageService() 
// 消息类型
export interface Message {
  id: string
  title: string
  content: string
  isRead: boolean
  createTime: string
  type: MessageType
  link?: string // 可选的跳转链接
  senderId?: number // 发送者ID，系统消息值为-1
  avatarUrl?: string // 发送者头像URL
  senderName?: string // 发送者姓名
}

// 消息类型枚举
export enum MessageType {
  SYSTEM = 'SYSTEM',     // 系统消息
  COURSE = 'COURSE',     // 课程相关
  COMMENT = 'DISCUSSION',   // 讨论相关
  PAYMENT = 'PAYMENT'    // 支付相关
}

// 消息列表响应
export interface MessageListResponse {
  records: Message[]
  total: number
  size: number
  current: number
} 
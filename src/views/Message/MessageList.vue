<template>
  <div class="message-container">
    <div class="message-layout">
      <!-- 左侧消息列表 -->
      <div class="message-list-panel">
        <div class="message-filter">
          <el-radio-group v-model="messageStatus" @change="handleStatusChange">
            <el-radio-button label="all">全部</el-radio-button>
            <el-radio-button label="unread">未读</el-radio-button>
            <el-radio-button label="read">已读</el-radio-button>
          </el-radio-group>
          <el-button type="primary" @click="handleMarkAllAsRead" :disabled="!hasUnread">全部标为已读</el-button>
        </div>

        <div class="message-list">
          <el-empty v-if="messages.length === 0" description="暂无消息" />
          
          <div v-else>
            <div 
              v-for="message in messages" 
              :key="message.id" 
              class="message-item"
              :class="{ 'unread': !message.isRead, 'active': currentMessage && currentMessage.id === message.id }"
              @click="handleMessageClick(message)"
            >
              <div class="message-icon">
                <el-avatar
                  :src="message.avatarUrl"
                  :size="34"
                  class="message-avatar"
                ></el-avatar>
              </div>
              <div class="message-content">
                <div class="message-title">
                  {{ message.title }}
                  <span v-if="!message.isRead" class="unread-indicator"></span>
                </div>
                <div class="message-preview">{{ message.content }}</div>
                <div class="message-time">{{ formatTime(message.createTime) }}</div>
              </div>
            </div>
          </div>
          
          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              background
              layout="prev, pager, next"
              :total="total"
              :page-size="pageSize"
              :current-page="currentPage"
              @current-change="handlePageChange"
            />
          </div>
        </div>
      </div>

      <!-- 右侧消息详情 -->
      <div class="message-detail-panel" v-if="currentMessage">
        <div class="message-detail">
          <div class="message-detail-header">
            <h3 class="message-detail-title">{{ currentMessage.title }}</h3>
            <div class="message-sender">
              <el-avatar 
                :src="currentMessage.avatarUrl" 
                :size="40" 
                class="sender-avatar"
              />
              <div class="sender-info">
                <div class="sender-name">{{ currentMessage.senderName }}</div>
                <div class="message-detail-time">{{ formatTime(currentMessage.createTime) }}</div>
              </div>
            </div>
          </div>
          
          <div class="message-type-tag" :style="{ backgroundColor: getMessageTypeColor(currentMessage.type) }">
            {{ getMessageTypeName(currentMessage.type) }}
          </div>
          
          <div class="message-detail-content">
            {{ currentMessage.content }}
          </div>
          
          <div v-if="currentMessage.link" class="message-detail-link">
            <el-button type="primary" @click="handleNavigate(currentMessage.link)">查看详情</el-button>
          </div>

          <!-- 如果有回复记录，显示回复历史 -->
          <div class="message-reply-history" v-if="messageReplies.length > 0">
            <div class="reply-history-title">回复记录</div>
            <div class="reply-list">
              <div v-for="reply in messageReplies" :key="reply.id" class="reply-item">
                <div class="reply-sender">
                  <el-avatar 
                    :src="reply.avatarUrl" 
                    :size="30" 
                    class="reply-avatar"
                  />
                  <span class="reply-sender-name">{{ reply.senderName }}</span>
                  <span class="reply-time">{{ formatTime(reply.createTime) }}</span>
                </div>
                <div class="reply-content">{{ reply.content }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 右侧无消息选中状态 -->
      <div class="message-detail-empty" v-else>
        <el-empty description="请选择一条消息查看详情" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, ChatDotRound, ShoppingCart, Setting } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { Message } from '@/types/message'
import { MessageType } from '@/types/message'
import messageService from '@/services/messageService'

const router = useRouter()

// 消息状态过滤（全部/未读/已读）
const messageStatus = ref('all')
// 消息列表
const messages = ref<Message[]>([])
// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
// 当前选中的消息
const currentMessage = ref<Message | null>(null)
// 消息回复记录
const messageReplies = ref<Message[]>([])

// 是否有未读消息
const hasUnread = computed(() => {
  return messages.value.some(message => !message.isRead)
})

// 加载消息列表
const loadMessages = async () => {
  try {
    const response = await messageService.getMessageList(
      currentPage.value,
      pageSize.value,
      messageStatus.value
    )
    
    messages.value = response.records
    total.value = response.total
    
    // 如果有消息且未选中任何消息，则默认选中第一条
    if (messages.value.length > 0 && !currentMessage.value) {
      handleMessageClick(messages.value[0])
    }
  } catch (error) {
    ElMessage.error('获取消息列表失败')
    console.error(error)
  }
}

// 获取消息回复记录
const loadMessageReplies = async (parentId: string) => {
  // 实际项目中应该有专门的API获取回复记录
  // 这里先清空回复
  messageReplies.value = []
}

// 根据消息类型获取图标
const getMessageTypeIcon = (type: MessageType) => {
  switch (type) {
    case MessageType.SYSTEM:
      return Setting
    case MessageType.COURSE:
      return ChatDotRound
    case MessageType.COMMENT:
      return Bell
    case MessageType.PAYMENT:
      return ShoppingCart
    default:
      return Bell
  }
}

// 根据消息类型获取颜色
const getMessageTypeColor = (type: MessageType) => {
  switch (type) {
    case MessageType.SYSTEM:
      return '#909399'
    case MessageType.COURSE:
      return '#67C23A'
    case MessageType.COMMENT:
      return '#E6A23C'
    case MessageType.PAYMENT:
      return '#409EFF'
    default:
      return '#909399'
  }
}

// 获取消息类型名称
const getMessageTypeName = (type: MessageType) => {
  switch (type) {
    case MessageType.SYSTEM:
      return '系统通知'
    case MessageType.COURSE:
      return '课程消息'
    case MessageType.COMMENT:
      return '评论消息'
    case MessageType.PAYMENT:
      return '支付消息'
    default:
      return '通知'
  }
}

// 格式化时间显示
const formatTime = (timeStr: string) => {
  if (!timeStr) return ''
  
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  // 不到一天显示相对时间
  if (diff < 24 * 60 * 60 * 1000) {
    if (diff < 60 * 1000) {
      return '刚刚'
    } else if (diff < 60 * 60 * 1000) {
      return `${Math.floor(diff / (60 * 1000))}分钟前`
    } else {
      return `${Math.floor(diff / (60 * 60 * 1000))}小时前`
    }
  } 
  // 今年内显示月日
  else if (date.getFullYear() === now.getFullYear()) {
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  } 
  // 其他显示年月日
  else {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }
}

// 处理消息点击
const handleMessageClick = async (message: Message) => {
  try {
    const detailMessage = await messageService.getMessageDetail(message.id)
    
    if (detailMessage) {
      currentMessage.value = detailMessage
      
      // 如果是未读消息，标记为已读
      if (!message.isRead) {
        await handleMarkAsRead(message.id)
      }
      
      // 加载消息回复记录
      await loadMessageReplies(message.id)
    }
  } catch (error) {
    ElMessage.error('获取消息详情失败')
    console.error(error)
  }
}

// 标记消息为已读
const handleMarkAsRead = async (id: string) => {
  const success = await messageService.markAsRead(id)
  
  if (success) {
    // 更新本地状态
    const index = messages.value.findIndex(msg => msg.id === id)
    if (index !== -1) {
      messages.value[index].isRead = true
    }
    
    // 如果当前消息是选中的消息，也更新它
    if (currentMessage.value && currentMessage.value.id === id) {
      currentMessage.value.isRead = true
    }
  }
}

// 处理所有消息标为已读
const handleMarkAllAsRead = async () => {
  const success = await messageService.markAllAsRead()
  
  if (success) {
    // 更新本地状态
    messages.value.forEach(message => {
      message.isRead = true
    })
    
    if (currentMessage.value) {
      currentMessage.value.isRead = true
    }
    
    ElMessage.success('已将全部消息标为已读')
  }
}

// 处理状态变更
const handleStatusChange = () => {
  currentPage.value = 1
  currentMessage.value = null
  loadMessages()
}

// 处理分页变更
const handlePageChange = (page: number) => {
  currentPage.value = page
  currentMessage.value = null
  loadMessages()
}

// 处理导航至指定链接
const handleNavigate = (link: string) => {
  if (link.startsWith('http')) {
    window.open(link, '_blank')
  } else {
    router.push(link)
  }
}

// 组件挂载时加载消息
onMounted(() => {
  loadMessages()
})
</script>

<style scoped>
.message-container {
  padding-top: 120px;
  max-width: 1200px;
  margin: 0 auto;
}

.message-layout {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  min-height: 550px;
  max-height: 650px;
}

/* 左侧消息列表面板 */
.message-list-panel {
  width: 35%;
  border-right: 1px solid #ebeef5;
  display: flex;
  flex-direction: column;
}

.message-filter {
  padding: 12px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.message-item {
  display: flex;
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.message-item:last-child {
  border-bottom: none;
}

.message-item:hover {
  background-color: #f5f7fa;
}

.message-item.unread {
  background-color: rgba(64, 158, 255, 0.08);
}

.message-item.active {
  background-color: #ecf5ff;
  border-left: 4px solid #409EFF;
}

.message-icon {
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
}

.message-avatar {
  border: 1px solid #ebeef5;
}

.message-content {
  flex: 1;
  overflow: hidden;
}

.message-title {
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 5px;
  color: #303133;
  display: flex;
  align-items: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.unread-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #f56c6c;
  margin-left: 8px;
  flex-shrink: 0;
}

.message-preview {
  font-size: 13px;
  color: #606266;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.message-time {
  font-size: 12px;
  color: #909399;
}

.pagination-container {
  margin-top: 15px;
  display: flex;
  justify-content: center;
  padding-bottom: 8px;
}

/* 右侧消息详情面板 */
.message-detail-panel {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.message-detail-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-detail {
  padding: 10px;
}

.message-detail-header {
  margin-bottom: 20px;
}

.message-detail-title {
  font-size: 22px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 15px;
}

.message-sender {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.sender-info {
  margin-left: 10px;
}

.sender-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.message-detail-time {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.message-type-tag {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  color: white;
  font-size: 12px;
  margin-bottom: 15px;
}

.message-detail-content {
  font-size: 16px;
  line-height: 1.6;
  color: #303133;
  margin-bottom: 20px;
  white-space: pre-line;
}

.message-detail-link {
  margin-top: 20px;
  margin-bottom: 20px;
}

/* 回复记录样式 */
.message-reply-history {
  margin-top: 30px;
  border-top: 1px solid #ebeef5;
  padding-top: 20px;
}

.reply-history-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 15px;
  color: #303133;
}

.reply-item {
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.reply-item:last-child {
  border-bottom: none;
}

.reply-sender {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.reply-avatar {
  margin-right: 10px;
}

.reply-sender-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.reply-time {
  font-size: 12px;
  color: #909399;
  margin-left: 10px;
}

.reply-content {
  font-size: 14px;
  line-height: 1.6;
  color: #303133;
  padding-left: 40px;
}

.sender-avatar {
  border: 1px solid #ebeef5;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .message-layout {
    flex-direction: column;
  }
  
  .message-list-panel {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #ebeef5;
  }
}
</style> 
<template>
  <div class="messages-container h-[calc(100vh-8rem)] flex flex-col">
    <div class="header flex items-center justify-between mb-4">
      <div>
        <h1 class="main-title">消息中心</h1>
        <p class="title-desc">与学生和课程群组交流</p>
      </div>
    </div>

    <div class="message-grid">
      <!-- 会话列表 -->
      <el-card class="chat-list-card">
        <template #header>
          <div class="card-header">
            <h3 class="card-title">会话</h3>
            <el-button circle text>
              <message-square class="icon-small" />
            </el-button>
          </div>
          <div class="search-container">
            <el-input
              v-model="searchQuery"
              placeholder="搜索会话..."
              :prefix-icon="Search"
              clearable
            />
          </div>
        </template>
        
        <el-tabs v-model="activeTab" class="chat-tabs">
          <el-tab-pane name="groups">
            <template #label>
              <div class="tab-label">
                <users class="icon-small" />
                <span>课程群组</span>
              </div>
            </template>
            
            <div class="chat-list">
              <div
                v-for="group in courseGroups"
                :key="group.id"
                :class="[
                  'chat-item',
                  selectedChat.id === group.id && activeTab === 'groups' ? 'active-chat' : ''
                ]"
                @click="selectChat(group, 'groups')"
              >
                <el-avatar :size="40" :src="group.avatar">
                  {{ group.name[0] }}
                </el-avatar>
                <div class="chat-info">
                  <div class="chat-header">
                    <span class="chat-name">{{ group.name }}</span>
                    <span class="chat-time">{{ group.lastMessageTime }}</span>
                  </div>
                  <div class="chat-preview">
                    <span class="preview-text">{{ group.lastMessage }}</span>
                    <el-badge v-if="group.unread > 0" :value="group.unread" class="unread-badge" />
                  </div>
                </div>
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane name="private">
            <template #label>
              <div class="tab-label">
                <user class="icon-small" />
                <span>私聊</span>
              </div>
            </template>
            
            <div class="chat-list">
              <div
                v-for="chat in privateChats"
                :key="chat.id"
                :class="[
                  'chat-item',
                  selectedChat.id === chat.id && activeTab === 'private' ? 'active-chat' : ''
                ]"
                @click="selectChat(chat, 'private')"
              >
                <div class="avatar-container">
                  <el-avatar :size="40" :src="chat.avatar">
                    {{ chat.name[0] }}
                  </el-avatar>
                  <div v-if="chat.online" class="online-indicator"></div>
                </div>
                <div class="chat-info">
                  <div class="chat-header">
                    <span class="chat-name">{{ chat.name }}</span>
                    <span class="chat-time">{{ chat.lastMessageTime }}</span>
                  </div>
                  <div class="chat-preview">
                    <span class="preview-text">{{ chat.lastMessage }}</span>
                    <el-badge v-if="chat.unread > 0" :value="chat.unread" class="unread-badge" />
                  </div>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </el-card>

      <!-- 消息内容 -->
      <el-card class="message-card">
        <template #header>
          <div class="message-header">
            <div class="current-chat-info">
              <el-avatar :size="40" :src="selectedChat.avatar">
                {{ selectedChat.name[0] }}
              </el-avatar>
              <div class="chat-title">
                <h3 class="chat-name">{{ selectedChat.name }}</h3>
                <p class="chat-type">{{ activeTab === 'groups' ? '课程群组' : '私人会话' }}</p>
              </div>
            </div>
            <div class="header-actions">
              <el-button 
                v-if="activeTab === 'groups'" 
                plain 
                size="small" 
                class="members-btn"
              >
                <users class="icon-small" />
                查看成员
              </el-button>
              <el-dropdown trigger="click">
                <el-button circle text>
                  <more-horizontal class="icon-small" />
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item>
                      <file-text class="dropdown-icon" />
                      查看共享文件
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <clock class="dropdown-icon" />
                      查看消息历史
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </template>

        <div class="message-content">
  <div class="messages-container">
            <div
              v-for="message in messages"
              :key="message.id"
              :class="['message', message.isMe ? 'message-sent' : 'message-received']"
            >
              <el-avatar 
                v-if="!message.isMe" 
                :size="32" 
                :src="message.avatar" 
                class="message-avatar"
              >
                {{ message.sender[0] }}
              </el-avatar>
              <div :class="['message-bubble', message.isMe ? 'sent-bubble' : 'received-bubble']">
                <div class="message-info">
                  <span class="message-sender">{{ message.sender }}</span>
                  <span class="message-time">{{ message.time }}</span>
                </div>
                <p class="message-text">{{ message.content }}</p>
              </div>
              <el-avatar 
                v-if="message.isMe" 
                :size="32" 
                :src="message.avatar" 
                class="message-avatar"
              >
                我
              </el-avatar>
            </div>
          </div>
          
          <div class="message-input-container">
            <div class="input-actions">
              <el-button circle text>
                <smile class="icon-medium" />
              </el-button>
              <el-button circle text>
                <paperclip class="icon-medium" />
              </el-button>
              <el-button circle text>
                <image-icon class="icon-medium" />
              </el-button>
            </div>
            <div class="input-wrapper">
              <el-input
                v-model="newMessage"
                placeholder="输入消息..."
                class="message-input"
                @keyup.enter.native="handleSendMessage"
              />
              <el-button 
                circle 
                text 
                class="send-button" 
                @click="handleSendMessage"
              >
                <send class="icon-medium send-icon" />
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  Clock,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Search,
  Send,
  Smile,
  User,
  Users
} from 'lucide-vue-next'

// 路由参数
const route = useRoute()

// 搜索
const searchQuery = ref('')

// 标签页
const activeTab = ref('groups')

// 新消息
const newMessage = ref('')

// 课程群组数据
const courseGroups = ref([
  {
    id: 1,
    name: "Python 数据分析入门",
    unread: 5,
    lastMessage: "李明: 老师，我在第三章的练习中遇到了问题",
    lastMessageTime: "10:23",
    avatar: "/placeholder.svg",
  },
  {
    id: 2,
    name: "Web 前端开发实战",
    unread: 2,
    lastMessage: "张华: 请问CSS Grid和Flexbox的主要区别是什么？",
    lastMessageTime: "昨天",
    avatar: "/placeholder.svg",
  },
  {
    id: 3,
    name: "机器学习基础",
    unread: 0,
    lastMessage: "王芳: 谢谢老师的解答！",
    lastMessageTime: "周一",
    avatar: "/placeholder.svg",
  },
])

// 私聊数据
const privateChats = ref([
  {
    id: 1,
    name: "李明",
    unread: 1,
    lastMessage: "老师，我想请教一个问题",
    lastMessageTime: "09:45",
    avatar: "/placeholder.svg",
    online: true,
  },
  {
    id: 2,
    name: "张华",
    unread: 0,
    lastMessage: "谢谢老师的建议，我会继续努力的！",
    lastMessageTime: "昨天",
    avatar: "/placeholder.svg",
    online: false,
  },
  {
    id: 3,
    name: "王芳",
    unread: 0,
    lastMessage: "老师，我已经完成了本周的作业",
    lastMessageTime: "周二",
    avatar: "/placeholder.svg",
    online: true,
  },
])

// 消息数据
const messages = ref([
  {
    id: 1,
    sender: "李明",
    content: "老师，我在第三章的NumPy练习中遇到了一个问题，能帮我解答一下吗？",
    time: "10:23",
    isMe: false,
    avatar: "/placeholder.svg",
  },
  {
    id: 2,
    sender: "我",
    content: "当然可以，请问是哪个具体的问题呢？",
    time: "10:25",
    isMe: true,
    avatar: "/placeholder.svg",
  },
  {
    id: 3,
    sender: "李明",
    content: "就是关于数组切片的问题，我不太理解为什么arr[1:3]会返回第2和第3个元素，而不包括第4个元素。",
    time: "10:28",
    isMe: false,
    avatar: "/placeholder.svg",
  },
  {
    id: 4,
    sender: "我",
    content:
      "这是因为在Python中，切片操作是左闭右开的，也就是说，arr[1:3]表示从索引1开始，到索引3之前（不包括索引3）的所有元素。所以你会得到索引1和索引2的元素，也就是第2和第3个元素。",
    time: "10:30",
    isMe: true,
    avatar: "/placeholder.svg",
  },
  {
    id: 5,
    sender: "李明",
    content: "原来如此！我明白了，谢谢老师的解答！",
    time: "10:32",
    isMe: false,
    avatar: "/placeholder.svg",
  },
  {
    id: 6,
    sender: "我",
    content: "不客气！如果你有任何其他问题，随时可以问我。",
    time: "10:33",
    isMe: true,
    avatar: "/placeholder.svg",
  },
])

// 当前选中的聊天对象
const selectedChat = ref(courseGroups.value[0])

// 选择聊天
const selectChat = (chat: any, type: string) => {
  selectedChat.value = chat
  activeTab.value = type
}

// 发送消息
const handleSendMessage = () => {
  if (newMessage.value.trim()) {
    // 在实际应用中，这里会发送消息到服务器
    console.log('发送消息:', newMessage.value)
    
    // 添加消息到本地
    messages.value.push({
      id: messages.value.length + 1,
      sender: '我',
      content: newMessage.value,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
      avatar: '/placeholder.svg'
    })
    
    // 清空输入框
    newMessage.value = ''
    
    // 滚动到底部
    setTimeout(() => {
      const messagesContainer = document.querySelector('.messages-container')
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight
      }
    }, 0)
  }
}

// 当路由参数包含 studentId 时，自动切换到对应学生的私聊
onMounted(() => {
  if (route.query.student) {
    const studentId = Number(route.query.student)
    const student = privateChats.value.find(chat => chat.id === studentId)
    
    if (student) {
      selectChat(student, 'private')
    }
  }
  
  // 首次加载时滚动到底部
  setTimeout(() => {
    const messagesContainer = document.querySelector('.messages-container')
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight
    }
  }, 0)
})

// 监听路由变化
watch(
  () => route.query,
  (query) => {
    if (query.student) {
      const studentId = Number(query.student)
      const student = privateChats.value.find(chat => chat.id === studentId)
      
      if (student) {
        selectChat(student, 'private')
      }
    }
  },
  { deep: true }
)
</script>

<style scoped>
.messages-container {
  padding: 24px;
}

.main-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
}

.title-desc {
  color: #909399;
  margin: 0;
}

.message-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  height: 100%;
  overflow: hidden;
}

@media (min-width: 768px) {
  .message-grid {
    grid-template-columns: 1fr 2fr;
  }
}

@media (min-width: 1024px) {
  .message-grid {
    grid-template-columns: 1fr 3fr;
  }
}

/* 会话列表卡片 */
.chat-list-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.search-container {
  margin-top: 12px;
}

.icon-small {
  width: 16px;
  height: 16px;
}

.icon-medium {
  width: 20px;
  height: 20px;
}

/* 标签页 */
.chat-tabs {
  height: 100%;
  display: flex;
  flex-direction: column;
}

:deep(.el-tabs__content) {
  flex: 1;
  overflow: hidden;
}

:deep(.el-tab-pane) {
  height: 100%;
  overflow-y: auto;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 会话列表 */
.chat-list {
  padding: 4px;
}

.chat-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 4px;
}

.chat-item:hover {
  background-color: #f5f7fa;
}

.active-chat {
  background-color: #ecf5ff;
}

.avatar-container {
  position: relative;
}

.online-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #67c23a;
  border: 2px solid #fff;
}

.chat-info {
  flex: 1;
  min-width: 0;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-time {
  font-size: 12px;
  color: #909399;
}

.chat-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}

.preview-text {
  font-size: 13px;
  color: #606266;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 消息卡片 */
.message-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.current-chat-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-title {
  display: flex;
  flex-direction: column;
}

.chat-name {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.chat-type {
  font-size: 13px;
  color: #909399;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.members-btn {
  display: none;
}

@media (min-width: 768px) {
  .members-btn {
    display: flex;
  }
}

.dropdown-icon {
  width: 16px;
  height: 16px;
  margin-right: 8px;
}

/* 消息内容 */
.message-content {
  display: flex;
  flex-direction: column;
  height: calc(100% - 72px);
  overflow: hidden;
}

.messages-container {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.message {
  display: flex;
  gap: 12px;
  max-width: 80%;
}

.message-received {
  align-self: flex-start;
}

.message-sent {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message-avatar {
  align-self: flex-start;
}

.message-bubble {
  border-radius: 12px;
  padding: 12px;
}

.received-bubble {
  background-color: #f2f3f5;
}

.sent-bubble {
  background-color: #409eff;
  color: white;
}

.message-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.message-sender {
  font-weight: 500;
}

.message-time {
  font-size: 12px;
  opacity: 0.7;
}

.message-text {
  margin: 0;
  white-space: pre-wrap;
}

/* 输入区域 */
.message-input-container {
  border-top: 1px solid #ebeef5;
  padding: 16px;
}

.input-actions {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.input-wrapper {
  position: relative;
}

.message-input {
  padding-right: 40px;
}

.send-button {
  position: absolute;
  right: 0;
  top: 0;
  height: 100%;
}

.send-icon {
  color: #409eff;
}
</style>

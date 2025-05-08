<template>
  <div class="live-teacher-container">
    <div class="live-controls-panel">
      <h3>直播管理</h3>
      
      <!-- 直播状态展示 -->
      <div class="live-status-panel">
        <div class="status-header">
          <span>直播状态：</span>
          <el-tag :type="liveInfo.isLive ? 'danger' : 'info'" size="small">
            {{ liveInfo.isLive ? '直播中' : '未开播' }}
          </el-tag>
          
          <div class="viewers" v-if="liveInfo.isLive">
            <User class="icon" />
            <span>{{ liveInfo.viewers }} 人观看</span>
          </div>
        </div>
        
        <!-- 直播操作按钮 -->
        <div class="action-buttons">
          <template v-if="!liveInfo.isLive">
            <el-button type="primary" size="small" @click="startLive">开始直播</el-button>
          </template>
          <template v-else>
            <el-button type="danger" size="small" @click="endLive">结束直播</el-button>
          </template>
          
          <el-button size="small" @click="editLiveInfo">编辑直播信息</el-button>
        </div>
      </div>
      
      <!-- 直播表单 -->
      <el-form v-if="showLiveForm" class="live-form" label-position="top" size="small">
        <el-form-item label="直播标题">
          <el-input v-model="liveInfo.title" placeholder="请输入直播标题"/>
        </el-form-item>
        
        <el-form-item label="直播描述">
          <el-input 
            v-model="liveInfo.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入直播描述"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" size="small" @click="saveLiveInfo">保存</el-button>
          <el-button size="small" @click="showLiveForm = false">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 直播预览 -->
    <div class="live-preview-container">
      <div class="preview-header">
        <h3>直播预览</h3>
        <el-button size="small" type="primary" plain class="full-screen-btn">全屏预览</el-button>
      </div>
      
      <div class="video-monitor">
        <div class="video-wrapper">
          <img src="" alt="视频预览" class="video-placeholder" />
          <div v-if="!liveInfo.isLive" class="offline-overlay">
            <div>未开始直播</div>
          </div>
        </div>
        
        <!-- 弹幕预览 -->
        <div class="danmu-preview">
          <div class="danmu-container">
            <div 
              v-for="danmu in visibleDanmu" 
              :key="danmu.id" 
              :style="{ top: danmu.position + '%' }"
              class="danmu-item"
            >
              {{ danmu.user }}: {{ danmu.message }}
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 聊天区域 -->
    <div class="chat-container">
      <div class="chat-title">
        <span>聊天互动</span>
        <el-switch
          v-model="chatSettings.allowChat"
          active-text="允许聊天"
          inactive-text="禁用聊天"
          size="small"
        />
      </div>
      
      <div class="chat-messages" ref="chatMessagesRef">
        <div v-for="msg in chatMessages" :key="msg.id" class="chat-message">
          <span class="user-name">{{ msg.user }}:</span>
          <span class="message-content">{{ msg.message }}</span>
          <span class="message-time">{{ msg.time }}</span>
        </div>
      </div>
      
      <div class="chat-input-container">
        <el-input 
          v-model="chatMessage" 
          placeholder="发送消息..." 
          :disabled="!chatSettings.allowChat"
          @keyup.enter="sendMessage"
          size="small"
        />
        <el-button 
          type="primary" 
          @click="sendMessage" 
          :disabled="!chatSettings.allowChat"
          size="small"
        >
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue';
import { User } from 'lucide-vue-next';
import { ElMessage } from 'element-plus';

// 定义Props
const props = defineProps<{
  courseId: string
}>();

// 直播信息
const liveInfo = ref({
  isLive: false,
  title: '',
  startTime: '',
  endTime: '',
  description: '',
  viewers: 0
});

// 表单显示状态
const showLiveForm = ref(false);

// 聊天设置
const chatSettings = ref({
  allowChat: true
});

// 聊天消息
const chatMessage = ref('');
const chatMessagesRef = ref<HTMLElement | null>(null);
const chatMessages = ref([
  { id: 1, user: "学生1", message: "老师好！", time: "19:01" },
  { id: 2, user: "学生2", message: "请问今天会讲哪些内容？", time: "19:02" },
  { id: 3, user: "学生3", message: "老师能分享课件吗？", time: "19:03" }
]);

// 弹幕相关
interface Danmu {
  id: number;
  user: string;
  message: string;
  position: number;
}

const visibleDanmu = ref<Danmu[]>([]);

// 发送消息
const sendMessage = () => {
  if (!chatMessage.value.trim()) return;
  
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  const newMessage = {
    id: Date.now(),
    user: "老师",
    message: chatMessage.value,
    time: timeStr
  };
  
  chatMessages.value.push(newMessage);
  chatMessage.value = '';
  
  // 添加弹幕
  const newDanmu = {
    id: Date.now(),
    user: "老师",
    message: newMessage.message,
    position: Math.floor(Math.random() * 80) + 10 // 10-90% 容器高度
  };
  
  visibleDanmu.value.push(newDanmu);
  
  // 动画结束后移除弹幕
  setTimeout(() => {
    visibleDanmu.value = visibleDanmu.value.filter(d => d.id !== newDanmu.id);
  }, 8000);
  
  // 滚动到底部
  scrollToBottom();
};

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick();
  if (chatMessagesRef.value) {
    chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight;
  }
};

// 开始直播
const startLive = async () => {
  // TODO: 调用API开始直播
  liveInfo.value.isLive = true;
  liveInfo.value.startTime = new Date().toLocaleString();
  ElMessage.success('直播已开始');
  
  // 模拟直播开始后的观看人数增长
  startViewerSimulation();
};

// 结束直播
const endLive = async () => {
  // TODO: 调用API结束直播
  liveInfo.value.isLive = false;
  liveInfo.value.endTime = new Date().toLocaleString();
  ElMessage.success('直播已结束');
  
  // 停止观看人数增长模拟
  if (viewerInterval.value) {
    clearInterval(viewerInterval.value);
    viewerInterval.value = null;
  }
};

// 编辑直播信息
const editLiveInfo = () => {
  showLiveForm.value = true;
};

// 保存直播信息
const saveLiveInfo = async () => {
  // TODO: 调用API保存直播信息
  ElMessage.success('直播信息已更新');
  showLiveForm.value = false;
};

// 监听聊天消息变化，自动滚动到底部
watch(chatMessages, () => {
  scrollToBottom();
});

// 模拟观看人数增长
const viewerInterval = ref<number | null>(null);
const startViewerSimulation = () => {
  if (viewerInterval.value) clearInterval(viewerInterval.value);
  
  // 每10秒随机增加1-5个观众
  viewerInterval.value = window.setInterval(() => {
    if (liveInfo.value.isLive) {
      liveInfo.value.viewers += Math.floor(Math.random() * 5) + 1;
    }
  }, 10000);
};

// 加载直播信息
const loadLiveInfo = async () => {
  // TODO: 从API获取直播信息
  // 模拟数据
  liveInfo.value = {
    isLive: false,
    title: 'Python数据可视化实战课程',
    startTime: '',
    endTime: '',
    description: '本次直播将深入讲解Python数据可视化的实战技巧，包括Matplotlib和Seaborn库的高级用法，以及如何创建交互式数据可视化。',
    viewers: 0
  };
};

onMounted(() => {
  // 加载直播信息
  loadLiveInfo();
  // 初始滚动到底部
  scrollToBottom();
});
</script>

<style scoped>
.live-teacher-container {
  display: grid;
  grid-template-columns: 250px 1fr 250px;
  gap: 15px;
  height: calc(100vh - 300px);
  min-height: 500px;
  max-height: 700px;
}

.live-controls-panel {
  background-color: var(--el-bg-color);
  border-radius: 8px;
  padding: 15px;
  border: 1px solid var(--el-border-color);
  display: flex;
  flex-direction: column;
  gap: 15px;
  overflow-y: auto;
}

.live-controls-panel h3 {
  margin-top: 0;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--el-border-color-light);
  font-size: 16px;
}

.live-status-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.status-header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.viewers {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--el-text-color-secondary);
}

.icon {
  width: 16px;
  height: 16px;
}

.action-buttons {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.live-form {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed var(--el-border-color);
}

/* 减少表单间距 */
:deep(.el-form-item) {
  margin-bottom: 12px;
}

:deep(.el-form-item__label) {
  padding-bottom: 4px;
  line-height: 1.2;
}

.live-preview-container {
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--el-border-color);
}

.preview-header {
  padding: 10px 15px;
  background-color: var(--el-bg-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--el-border-color);
}

.preview-header h3 {
  margin: 0;
  font-size: 16px;
}

.full-screen-btn {
  color: white;
  border-color: rgba(255, 255, 255, 0.5);
  background-color: rgba(0, 0, 0, 0.3);
}

.full-screen-btn:hover {
  color: white;
  border-color: white;
  background-color: rgba(0, 0, 0, 0.5);
}

.video-monitor {
  position: relative;
  flex: 1;
  background-color: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.video-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
}

.video-placeholder {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.offline-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 20px;
}

.danmu-preview {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.danmu-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.danmu-item {
  position: absolute;
  white-space: nowrap;
  color: white;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
  padding: 2px 6px;
  right: -100%;
  background-color: transparent;
  animation: danmu 8s linear forwards;
}

@keyframes danmu {
  from {
    right: -100%;
  }
  to {
    right: 100%;
  }
}

.chat-container {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow: hidden;
}

.chat-title {
  padding: 10px 15px;
  background-color: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background-color: var(--el-bg-color-page);
}

.chat-message {
  padding: 10px;
  border-radius: 4px;
  background-color: transparent;
}

.user-name {
  font-weight: 500;
  margin-right: 5px;
  color: var(--el-color-primary);
}

.message-content {
  word-break: break-word;
}

.message-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  float: right;
}

.chat-input-container {
  padding: 10px;
  display: flex;
  gap: 10px;
  background-color: var(--el-bg-color);
  border-top: 1px solid var(--el-border-color);
}
</style> 
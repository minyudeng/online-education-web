<template>
  <div class="live-container">
    <h2>课程直播间</h2>
    <div class="live-status">
      <el-tag :type="liveStatus.isLive ? 'danger' : 'info'">
        {{ liveStatus.isLive ? '直播中' : '未开播' }}
      </el-tag>
      <span class="live-info">
        {{ liveStatus.isLive 
          ? `${liveStatus.viewers} 人正在观看` 
          : `直播时间: ${liveStatus.startTime}` 
        }}
      </span>
    </div>
    
    <!-- 根据用户角色切换不同的直播界面 -->
    <div v-if="isTeacher">
      <LiveTeacher :courseId="courseId" />
    </div>
    <div v-else class="live-content">
      <!-- 直播视频区域 -->
      <div class="live-video-container">
        <div class="video-wrapper">
          <video 
            ref="videoPlayer" 
            autoplay 
            playsinline 
            controls
            class="video-stream"
            v-show="isStreamConnected"
          ></video>
          
          <!-- 弹幕容器 -->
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
          
          <!-- 未连接或未开播遮罩 -->
          <div v-if="!isStreamConnected" class="live-offline-mask">
            <div class="offline-info">
              <h3>{{ liveStatus.isLive ? '连接中...' : '直播未开始' }}</h3>
              <p v-if="!liveStatus.isLive">预计开始时间: {{ liveStatus.startTime }}</p>
              <p v-else>
                <el-button type="primary" @click="connectToLiveStream">连接直播</el-button>
              </p>
            </div>
          </div>
          
          <!-- 直播控制栏 -->
          <div class="live-controls" v-if="isStreamConnected">
            <div class="streamer-info">
              <el-avatar :size="32" :src="liveStatus.instructorAvatar">
                {{ liveStatus.instructor.charAt(0) }}
              </el-avatar>
              <div class="streamer-details">
                <div class="streamer-name">{{ liveStatus.instructor }}</div>
                <div class="stream-title">{{ liveStatus.title }}</div>
              </div>
            </div>
            
            <div class="live-viewer-count">
              <el-badge :value="liveStatus.viewers" :max="999" type="danger">
                <User class="icon" />
              </el-badge>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 弹幕区域 - 移到右侧 -->
      <div class="chat-container">
        <div class="chat-title">直播互动</div>
        
        <!-- 弹幕记录 -->
        <div class="chat-messages" ref="chatMessagesRef">
          <div v-for="msg in chatMessages" :key="msg.id" class="chat-message">
            <span class="user-name">{{ msg.user }}:</span>
            <span class="message-content">{{ msg.message }}</span>
            <span class="message-time">{{ msg.time }}</span>
          </div>
        </div>
        
        <!-- 发送弹幕 -->
        <div class="danmu-input-container">
          <el-form @submit.prevent="sendDanmu" class="danmu-form">
            <el-input 
              v-model="danmuMessage" 
              placeholder="发送弹幕..." 
              class="danmu-input"
              @keyup.enter="sendDanmu"
            />
            <el-button type="primary" @click="sendDanmu">发送</el-button>
          </el-form>
        </div>
      </div>
    </div>
    
    <!-- 直播内容说明 -->
    <div class="live-description">
      <h3>直播内容</h3>
      <p>{{ liveDescription }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { User } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import useUserStore from '@/stores/user'
import { ElMessage } from 'element-plus'
import LiveTeacher from './LiveTeacher.vue'

// 获取课程ID
const route = useRoute()
const courseId = computed(() => route.params.courseId as string)

// 获取拉流地址
const getStreamUrl = computed(() => {
  return `http://124.71.70.84:1985/rtc/v1/whep/?app=live&stream=${courseId.value}`;
});

// 获取用户信息
const userStore = useUserStore()

// 视频播放器引用
const videoPlayer = ref<HTMLVideoElement | null>(null)
const chatMessagesRef = ref<HTMLElement | null>(null)

// 流连接状态
const isStreamConnected = ref(false)
const peerConnection = ref<RTCPeerConnection | null>(null)

// TODO: 替换为 API 调用，判断当前用户是否是该课程的教师
const isTeacher = ref(false)

onMounted(async () => {
  // TODO: 调用API检查用户是否是当前课程的教师
  // 模拟数据，用于演示
  isTeacher.value = userStore.roles.includes('TEACHER')
  
  // TODO: 获取直播状态和聊天记录
  loadChatHistory()
  
  // 如果当前是直播状态，自动连接直播
  if (liveStatus.value.isLive) {
    connectToLiveStream()
  }
})

// 自动连接到直播流
const connectToLiveStream = async () => {
  if (isStreamConnected.value) return;
  
  try {
    await connectSrsWhep();
    
    if (!isStreamConnected.value) {
      ElMessage.warning('无法连接到直播，请稍后再试');
    }
  } catch (error) {
    console.error('连接直播失败:', error);
    ElMessage.error('连接直播失败，请稍后重试');
  }
}

// 在组件销毁前清理资源
onBeforeUnmount(() => {
  // 关闭WebRTC连接
  if (peerConnection.value) {
    peerConnection.value.close()
    peerConnection.value = null
  }
})

// 连接SRS WHEP拉流
const connectSrsWhep = async () => {
  try {
    // 关闭已有连接
    if (peerConnection.value) {
      peerConnection.value.close()
    }
    
    // 创建新连接
    peerConnection.value = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    })
    
    // 监听远程流
    peerConnection.value.ontrack = (event) => {
      if (videoPlayer.value && event.streams[0]) {
        videoPlayer.value.srcObject = event.streams[0]
        isStreamConnected.value = true
        ElMessage.success('视频流连接成功')
      }
    }
    
    // 监听连接状态
    peerConnection.value.onconnectionstatechange = () => {
      console.log('连接状态:', peerConnection.value?.connectionState)
      
      if (peerConnection.value?.connectionState === 'disconnected' ||
          peerConnection.value?.connectionState === 'failed') {
        ElMessage.error('WebRTC连接已断开')
        isStreamConnected.value = false
      }
    }
    
    // SRS WHEP 协议处理
    try {
      // 1. 创建一个接收offer
      const offer = await peerConnection.value.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      })
      
      // 2. 设置本地描述
      await peerConnection.value.setLocalDescription(offer)
      
      // 等待ICE收集完成
      await waitForIceGathering(peerConnection.value);
      
      // 3. 发送POST请求到WHEP端点获取SDP应答
      const response = await fetch(getStreamUrl.value, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/sdp',
          'Accept': 'application/sdp'
        },
        body: peerConnection.value.localDescription?.sdp
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      // 4. 获取SDP应答
      const sdpAnswer = await response.text()
      
      // 5. 应用远程描述
      await peerConnection.value.setRemoteDescription({
        type: 'answer',
        sdp: sdpAnswer
      })
      
      console.log('SRS WHEP 连接建立成功')
      
    } catch (err) {
      console.error('WHEP 握手失败:', err)
      ElMessage.error('WHEP 连接失败: ' + (err as Error).message)
      throw err
    }
    
  } catch (error) {
    console.error('SRS WHEP 连接失败:', error)
    ElMessage.error('连接SRS流失败，请检查地址是否正确')
    isStreamConnected.value = false
  }
}

// 等待ICE候选收集完成
const waitForIceGathering = (pc: RTCPeerConnection) => {
  return new Promise<void>(resolve => {
    // 如果ICE收集已经完成，直接返回
    if (pc.iceGatheringState === 'complete') {
      resolve();
      return;
    }
    
    // 监听ICE收集状态变化
    const checkState = () => {
      if (pc.iceGatheringState === 'complete') {
        pc.removeEventListener('icegatheringstatechange', checkState);
        resolve();
      }
    };
    
    pc.addEventListener('icegatheringstatechange', checkState);
    
    // 超时处理，最多等待5秒
    setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', checkState);
      resolve();
    }, 5000);
  });
};

// 直播状态 - TODO: 替换为API调用
const liveStatus = ref({
  isLive: true,
  title: "Python数据可视化实战",
  startTime: "2023-11-18 19:00",
  viewers: 128,
  instructor: "王老师",
  instructorAvatar: "/placeholder.svg",
})

// 直播描述
const liveDescription = ref(
  `${liveStatus.value.title} - 本次直播将深入讲解Python数据可视化的实战技巧，包括Matplotlib和Seaborn库的高级用法，` +
  `以及如何创建交互式数据可视化。直播结束后，录制视频将上传至课程资料中供学习。`
)

// 弹幕相关
const danmuMessage = ref('')
const visibleDanmu = ref([
  { id: 1, user: "学生1", message: "老师好！", position: 20 },
  { id: 2, user: "学生2", message: "期待今天的直播内容", position: 50 },
])

// 聊天记录 - 模拟数据
const chatMessages = ref([
  { id: 1, user: "学生1", message: "老师好！", time: "19:01" },
  { id: 2, user: "学生2", message: "期待今天的直播内容", time: "19:02" },
  { id: 3, user: "学生3", message: "请问今天会讲Seaborn吗？", time: "19:03" },
  { id: 4, user: "王老师", message: "大家好，今天我们会详细讲解Python数据可视化", time: "19:04" },
  { id: 5, user: "王老师", message: "是的，会讲到Seaborn的高级用法", time: "19:04" },
])

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (chatMessagesRef.value) {
    chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight
  }
}

// 加载聊天历史
const loadChatHistory = () => {
  // TODO: 从API获取聊天历史
  console.log('加载聊天历史')
  scrollToBottom()
}

// 发送弹幕
const sendDanmu = () => {
  if (!danmuMessage.value.trim()) return
  
  const newDanmu = {
    id: Date.now(),
    user: "我",
    message: danmuMessage.value,
    position: Math.floor(Math.random() * 80) + 10 // 10-90% 容器高度
  }
  
  visibleDanmu.value.push(newDanmu)
  
  // 添加到聊天记录
  const now = new Date()
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  
  chatMessages.value.push({
    id: Date.now(),
    user: "我",
    message: danmuMessage.value,
    time: timeStr
  })
  
  // 滚动到底部
  scrollToBottom()
  
  danmuMessage.value = ''
  
  // 动画结束后移除弹幕
  setTimeout(() => {
    visibleDanmu.value = visibleDanmu.value.filter(d => d.id !== newDanmu.id)
  }, 8000)
}
</script>

<style scoped>
.live-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 30px 20px;
}

h2 {
  font-size: 24px;
  margin-bottom: 10px;
}

.live-status {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.live-info {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.live-content {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.live-video-container {
  flex: 1;
}

.video-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
}

.video-stream {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.danmu-container {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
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

.live-offline-mask {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.offline-info {
  text-align: center;
}

.offline-info h3 {
  font-size: 20px;
  margin-bottom: 10px;
}

.live-controls {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), transparent);
  padding: 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.streamer-info {
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
}

.streamer-details {
  display: flex;
  flex-direction: column;
}

.streamer-name {
  font-weight: 500;
}

.stream-title {
  font-size: 12px;
  opacity: 0.8;
}

.live-viewer-count {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
  color: white;
}

.icon {
  width: 16px;
  height: 16px;
}

/* 聊天区域样式 */
.chat-container {
  width: 320px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow: hidden;
}

.chat-title {
  padding: 10px;
  background-color: var(--el-color-primary-light-9);
  font-weight: 500;
  border-bottom: 1px solid var(--el-border-color);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 350px;
  background-color: var(--el-bg-color-page);
}

.chat-message {
  padding: 8px;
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

.danmu-input-container {
  padding: 10px;
  background-color: var(--el-bg-color);
  border-top: 1px solid var(--el-border-color);
}

.danmu-form {
  display: flex;
  gap: 10px;
}

.danmu-input {
  flex: 1;
}

.live-description {
  margin-top: 30px;
}

.live-description h3 {
  font-size: 18px;
  margin-bottom: 10px;
}

.live-description p {
  line-height: 1.6;
  color: var(--el-text-color-regular);
}
</style> 
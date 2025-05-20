<template>
  <div class="live-container">
    <!-- 直播头部信息 -->
    <div class="live-header">
      <div class="live-title-section">
        <h2>
          <span class="title-text">{{ liveStatus.title || "课程直播间" }}</span>
          <el-tag :type="liveStatus.isLive ? 'danger' : 'info'" effect="dark" class="live-status-tag">
            {{ liveStatus.isLive ? '直播中' : '未开播' }}
          </el-tag>
        </h2>
        <div class="live-meta">
          <div class="live-viewers" v-if="liveStatus.isLive">
            <User class="icon" />
            <span>{{ liveStatus.viewers }} 人正在观看</span>
          </div>
        </div>
      </div>
      <div class="live-description" v-if="liveDescription">
        <el-tooltip :content="liveDescription" placement="top" :show-after="500">
          <p class="description-text">{{ liveDescription }}</p>
        </el-tooltip>
      </div>
    </div>
    
    <!-- 直播内容区域 -->
    <div class="live-content">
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
              <el-empty 
                :description="liveStatus.isLive ? '视频连接中...' : '直播未开始'" 
                :image-size="120"
              >
                <template #image>
                  <div class="offline-icon">
                    <i v-if="liveStatus.isLive" class="el-icon-loading"></i>
                    <el-icon v-else><VideoOff /></el-icon>
                  </div>
                </template>
                <template #extra>
                  <el-button type="primary" v-if="liveStatus.isLive" @click="connectToLiveStream">
                    连接直播
                  </el-button>
                </template>
              </el-empty>
            </div>
          </div>
          
          <!-- 直播控制栏 -->
          <div class="live-controls" v-if="isStreamConnected">
            <div class="live-viewer-count">
              <el-badge :value="liveStatus.viewers" :max="999" type="danger">
                <User class="icon" />
              </el-badge>
            </div>
            <div class="live-action-buttons">
              <el-button
                v-if="!isFullscreen"
                circle
                plain
                type="info"
                size="small"
                @click="toggleFullscreen"
                title="全屏观看"
              >
                <Maximize2 class="icon" />
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 聊天互动区域 -->
      <div class="chat-container">
        <div class="chat-header">
          <span class="chat-title">直播互动</span>
        </div>
        
        <!-- 聊天记录 -->
        <div class="chat-messages" ref="chatMessagesRef">
          <el-empty 
            description="暂无消息" 
            :image-size="80" 
            v-if="chatMessages.length === 0"
          />
          <div 
            v-for="msg in chatMessages" 
            :key="msg.id" 
            class="chat-message" 
            :class="{ 
              'is-danmu': msg.showAsDanmu,
              'is-self': msg._clientId && isSelfMessage(msg._clientId),
              'is-system': msg.user === '系统'
            }"
          >
            <span class="user-name">{{ msg.user }}:</span>
            <span class="message-content">{{ msg.message }}</span>
            <span v-if="msg.showAsDanmu" class="danmu-indicator">🔴</span>
          </div>
        </div>
        
        <!-- 发送消息 -->
        <div class="danmu-input-container">
          <el-form @submit.prevent="sendDanmu" class="danmu-form">
            <el-input 
              v-model="danmuMessage" 
              :placeholder="'发送弹幕...'" 
              class="danmu-input"
              @keyup.enter="sendDanmu"
              :suffix-icon="'el-icon-video-camera'"
              clearable
            />
            <el-button type="primary" @click="sendDanmu" class="send-button">
              发送
            </el-button>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { User, VideoOff, Maximize2 } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import useUserStore from '@/stores/user'
import { ElMessage } from 'element-plus'
import LiveWebSocket from '@/services/websocket/LiveWebSocket'
import type { ChatMessage, WebSocketMessage, LiveInfoMessage, LiveStatusMessage } from '@/services/websocket/LiveWebSocket'

// 修改聊天消息类型定义
interface DisplayMessage extends ChatMessage {
  id: number;
  _clientId?: string;
}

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
const isFullscreen = ref(false)

// 聊天设置
const chatSettings = ref({
  sendAsDanmu: true // 默认发送为弹幕
})

// 跟踪已发送的消息ID
const sentMessageIds = ref<string[]>([])

// 判断是否是自己发送的消息
const isSelfMessage = (clientId: string) => {
  return sentMessageIds.value.includes(clientId)
}

let liveWebSocket: LiveWebSocket | null = null

onMounted(async () => {
  // 监听全屏变化
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  
  // 加载聊天历史
  loadChatHistory()
  
  // WebSocket连接
  liveWebSocket = new LiveWebSocket(courseId.value)
  liveWebSocket.connect()

  // 添加欢迎消息
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  chatMessages.value.push({
    id: Date.now(),
    type: 'message',
    user: '系统',
    message: '欢迎进入直播间，请文明发言',
    time: timeStr
  });
  scrollToBottom();

  // 注册观看人数更新回调
  liveWebSocket.onViewers((count) => {
    liveStatus.value.viewers = count;
  });

  liveWebSocket.onMessage((msg: WebSocketMessage) => {
    // 处理消息
    if (typeof msg === 'string') {
      // 兼容纯文本
      chatMessages.value.push({
        id: Date.now(),
        type: 'message',
        user: '系统',
        message: msg,
        time: ''
      });
      scrollToBottom();
    } else if (msg.type === 'message') {
      // 处理聊天消息
      // 添加到聊天区域
      chatMessages.value.push({
        id: Date.now(),
        ...msg as ChatMessage
      });
      
      // 如果需要显示为弹幕，添加到弹幕区域
      if ((msg as ChatMessage).showAsDanmu) {
        const danmuId = Date.now();
        visibleDanmu.value.push({
          id: danmuId,
          user: (msg as ChatMessage).user,
          message: (msg as ChatMessage).message,
          position: Math.floor(Math.random() * 80) + 10
        });
        
        // 设置弹幕消失时间
        setTimeout(() => {
          visibleDanmu.value = visibleDanmu.value.filter(d => d.id !== danmuId);
        }, 8000);
      }
      
      scrollToBottom();
    } else if (msg.type === 'liveInfo') {
      // 处理直播信息更新
      const liveInfoMsg = msg as LiveInfoMessage;
      console.log('收到直播信息更新:', liveInfoMsg);
      
      // 更新直播标题和教师
      liveStatus.value.title = liveInfoMsg.title;
      liveStatus.value.instructor = liveInfoMsg.instructor;
      
      // 更新直播描述
      if (liveInfoMsg.description) {
        // 直接赋值描述，而不是拼接
        liveDescription.value = liveInfoMsg.description;
        console.log('更新后的直播描述:', liveDescription.value);
      }
      
      ElMessage.info('直播信息已更新');
    } else if (msg.type === 'liveStatus') {
      // 处理直播状态更新
      const liveStatusMsg = msg as LiveStatusMessage;
      liveStatus.value.isLive = liveStatusMsg.isLive;
      
      if (liveStatusMsg.isLive) {
        // 直播开始
        ElMessage.success('直播已开始，正在连接...');
        connectToLiveStream();
      } else {
        // 直播结束
        ElMessage.info('直播已结束');
        isStreamConnected.value = false;
        if (peerConnection.value) {
          peerConnection.value.close();
          peerConnection.value = null;
        }
      }
    }
    // 观看人数消息已在onViewers回调中处理
  });
  
  // 如果当前是直播状态，自动连接直播
  if (liveStatus.value.isLive) {
    connectToLiveStream();
  }
})

// 处理全屏变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
}

// 切换全屏
const toggleFullscreen = () => {
  const videoContainer = document.querySelector('.video-wrapper') as HTMLElement
  if (!videoContainer) return
  
  if (!document.fullscreenElement) {
    videoContainer.requestFullscreen().catch(err => {
      ElMessage.error(`全屏失败: ${err.message}`)
    })
  } else {
    document.exitFullscreen()
  }
}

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
  // 移除全屏监听
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  
  // 关闭WebRTC连接
  if (peerConnection.value) {
    peerConnection.value.close()
    peerConnection.value = null
  }
  
  if (liveWebSocket) {
    liveWebSocket.close()
    liveWebSocket = null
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
  isLive: false,
  title: "",
  startTime: "",
  viewers: 0,
  instructor: "",
  instructorAvatar: "/placeholder.svg",
})

// 直播描述
const liveDescription = ref("");

// 定义弹幕类型
interface DanmuItem {
  id: number;
  user: string;
  message: string;
  position: number;
}

// 弹幕相关
const danmuMessage = ref('')
// 使用正确的类型注解
const visibleDanmu = ref<DanmuItem[]>([])

// 聊天记录 - 清空固定数据
const chatMessages = ref<DisplayMessage[]>([])

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (chatMessagesRef.value) {
    chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight
  }
}

// 加载聊天历史
const loadChatHistory = () => {
  // 后续可以从API获取历史消息
  console.log('加载聊天历史')
  scrollToBottom()
}

// 发送弹幕
const sendDanmu = () => {
  if (!danmuMessage.value.trim()) return
  
  // 发送消息
  const user = userStore.userInfo.nickName || '学生'; // 使用用户昵称，如果没有则默认为"学生"
  const content = danmuMessage.value;
  const showAsDanmu = true; // 始终设置为弹幕
  
  // 生成一个唯一ID用于识别消息是否为自己发送的
  const messageId = Date.now().toString() + Math.random().toString(36).substring(2, 8);
  
  // 添加到已发送消息ID列表
  sentMessageIds.value.push(messageId);
  
  // 使用WebSocket发送
  liveWebSocket?.send(JSON.stringify({
    type: 'message',
    user,
    message: content,
    time: `${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}`,
    showAsDanmu,
    _clientId: messageId // 添加客户端ID标记
  }));
  
  // 清空输入框
  danmuMessage.value = '';
}
</script>

<style scoped>
.live-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 15px;
  color: var(--el-text-color-primary);
}

/* 头部样式 */
.live-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.live-title-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

h2 {
  font-size: 24px;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-text {
  word-break: break-word;
}

.live-status-tag {
  font-size: 12px;
  vertical-align: middle;
}

.live-meta {
  display: flex;
  align-items: center;
  gap: 15px;
  color: var(--el-text-color-secondary);
}

.live-viewers {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
}

.live-description {
  margin-top: 10px;
}

.description-text {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin: 0;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 内容区域样式 */
.live-content {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.live-video-container {
  flex: 1;
  min-width: 0;
  height: 550px;
}

.video-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.video-stream {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.danmu-container {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.danmu-item {
  position: absolute;
  white-space: nowrap;
  color: white;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.8);
  padding: 2px 6px;
  right: -100%;
  font-size: 16px;
  font-weight: 500;
  background-color: transparent;
  animation: danmu 8s linear forwards;
}

@keyframes danmu {
  from {
    right: -100%;
    transform: translateX(0);
  }
  to {
    right: 100%;
    transform: translateX(100%);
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
  width: 100%;
}

.offline-icon {
  font-size: 48px;
  margin-bottom: 15px;
  color: var(--el-color-info);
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
  opacity: 0.5;
  transition: opacity 0.3s;
}

.video-wrapper:hover .live-controls {
  opacity: 1;
}

.live-viewer-count {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 5px 10px;
  border-radius: 20px;
  color: white;
  display: flex;
  align-items: center;
  gap: 5px;
}

.live-action-buttons {
  display: flex;
  gap: 10px;
}

.icon {
  width: 16px;
  height: 16px;
}

/* 聊天区域样式 */
.chat-container {
  width: 350px;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow: hidden;
  height: 550px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.chat-header {
  padding: 12px 15px;
  background-color: var(--el-color-primary-light-9);
  font-weight: 500;
  border-bottom: 1px solid var(--el-border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-title {
  font-size: 16px;
}

.chat-messages {
  flex: 1 1 0%;
  overflow-y: auto;
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: var(--el-bg-color-page);
}

.chat-message {
  padding: 5px 0;
  line-height: 1.5;
}

.chat-message.is-danmu {
  color: var(--el-color-danger);
}

.chat-message.is-self {
  color: var(--el-color-primary);
}

.chat-message.is-system {
  color: var(--el-color-info);
}

.user-name {
  font-weight: 600;
  margin-right: 5px;
}

.chat-message.is-system .user-name {
  color: var(--el-color-info);
}

.message-content {
  word-break: break-word;
}

.danmu-indicator {
  margin-left: 5px;
  font-size: 12px;
}

.danmu-input-container {
  padding: 12px;
  background-color: var(--el-bg-color);
  border-top: 1px solid var(--el-border-color);
}

.danmu-form {
  display: flex;
  width: 100%;
  gap: 10px;
}

.danmu-input {
  flex: 1;
}

.send-button {
  min-width: 64px;
}

@media (max-width: 1024px) {
  .live-content {
    flex-direction: column;
  }
  
  .live-video-container, .chat-container {
    width: 100%;
  }
  
  .chat-container {
    height: 350px;
  }
}
</style> 
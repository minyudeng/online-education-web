<template>
  <div class="live-container">
    <h2>课程直播间</h2>
    <div class="live-status">
      <el-tag :type="liveStatus.isLive ? 'danger' : 'info'">
        {{ liveStatus.isLive ? '直播中' : '未开播' }}
      </el-tag>
      <span class="live-info" v-if="liveStatus.isLive">
        {{ `${liveStatus.viewers} 人正在观看` }}
      </span>
      <span class="live-description-text" v-if="liveDescription">
        - {{ liveDescription }}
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
              <div v-if="liveStatus.isLive">
                <el-button type="primary" @click="connectToLiveStream">连接直播</el-button>
              </div>
            </div>
          </div>
          
          <!-- 直播控制栏 -->
          <div class="live-controls" v-if="isStreamConnected">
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
          <div v-for="msg in chatMessages" :key="msg.id" class="chat-message" :class="{ 'is-danmu': msg.showAsDanmu }">
            <span class="user-name">{{ msg.user }}:</span>
            <span class="message-content">{{ msg.message }}</span>
            <span class="message-time">{{ msg.time }}</span>
            <el-tag v-if="msg.showAsDanmu" size="small" type="danger" class="danmu-tag">弹幕</el-tag>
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, onBeforeUnmount } from 'vue'
import { User } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import useUserStore from '@/stores/user'
import { ElMessage } from 'element-plus'
import LiveTeacher from './LiveTeacher.vue'
import LiveWebSocket from '@/services/websocket/LiveWebSocket'
import type { ChatMessage, WebSocketMessage, LiveInfoMessage, LiveStatusMessage } from '@/services/websocket/LiveWebSocket'

// 修改聊天消息类型定义
interface DisplayMessage extends ChatMessage {
  id: number;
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

// TODO: 替换为 API 调用，判断当前用户是否是该课程的教师
const isTeacher = ref(false)

let liveWebSocket: LiveWebSocket | null = null

onMounted(async () => {
  // TODO: 调用API检查用户是否是当前课程的教师
  // 模拟数据，用于演示
  isTeacher.value = userStore.roles.includes('TEACHER')
  
  // TODO: 获取直播状态和聊天记录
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
  const showAsDanmu = true;
  
  // 生成一个唯一ID用于识别消息是否为自己发送的
  const messageId = Date.now().toString() + Math.random().toString(36).substring(2, 8);
  
  // 使用WebSocket发送
  liveWebSocket?.send(JSON.stringify({
    type: 'message',
    user,
    message: content,
    time: `${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}`,
    showAsDanmu,
    _clientId: messageId // 添加客户端ID标记
  }));
  
  // 消息将在WebSocket回调中处理，这里不需要在本地添加
  
  // 清空输入框
  danmuMessage.value = '';
}
</script>

<style scoped>
.live-container {
  max-width: 1600px;
  margin: 0 auto;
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
  margin-right: 8px;
}

.live-description-text {
  font-size: 14px;
  color: var(--el-text-color-regular);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.live-content {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.live-video-container {
  width: 880px;
  height: 500px;
}

.video-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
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
  height: 500px; /* 新增：固定高度 */
}

.chat-title {
  padding: 10px;
  background-color: var(--el-color-primary-light-9);
  font-weight: 500;
  border-bottom: 1px solid var(--el-border-color);
}

.chat-messages {
  flex: 1 1 0%; /* 修改：自适应剩余空间 */
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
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
  width: 100%;
  gap: 8px;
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

.chat-message.is-danmu {
  background-color: rgba(255, 0, 0, 0.05);
  border-left: 2px solid var(--el-color-danger);
}

.danmu-tag {
  margin-left: 5px;
  font-size: 10px;
  padding: 0 4px;
  height: 16px;
  line-height: 16px;
}
</style>
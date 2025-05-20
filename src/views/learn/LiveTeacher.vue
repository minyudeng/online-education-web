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
          
          <span class="live-description-text" v-if="liveInfo.description">
            - {{ liveInfo.description }}
          </span>
        </div>
        
        <!-- WebRTC推流设置 -->
        <div class="webrtc-settings">
          <el-form label-position="top" size="small">
            <el-form-item label="推流源">
              <el-radio-group v-model="webrtcSettings.streamSource" :disabled="liveInfo.isLive">
                <el-radio label="camera">摄像头</el-radio>
                <el-radio label="screen">录屏</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item v-if="webrtcSettings.streamSource === 'camera' && availableDevices.video.length > 0" label="摄像头设备">
              <el-select v-model="webrtcSettings.selectedVideo" placeholder="请选择摄像头" :disabled="liveInfo.isLive">
                <el-option 
                  v-for="device in availableDevices.video" 
                  :key="device.deviceId" 
                  :label="device.label || `摄像头 ${device.deviceId.substring(0, 8)}...`" 
                  :value="device.deviceId"
                />
              </el-select>
            </el-form-item>
            
            <el-form-item v-if="availableDevices.audio.length > 0" label="音频设备">
              <el-select v-model="webrtcSettings.selectedAudio" placeholder="请选择麦克风" :disabled="liveInfo.isLive">
                <el-option 
                  v-for="device in availableDevices.audio" 
                  :key="device.deviceId" 
                  :label="device.label || `麦克风 ${device.deviceId.substring(0, 8)}...`" 
                  :value="device.deviceId"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 直播操作按钮 -->
        <div class="action-buttons">
          <template v-if="!liveInfo.isLive">
            <el-button type="primary" size="small" @click="startLive" :disabled="!isStreamSettingsValid">开始直播</el-button>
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
        <el-button size="small" type="primary" plain class="full-screen-btn" @click="toggleFullscreen">全屏预览</el-button>
      </div>
      
      <div class="video-monitor" ref="videoMonitorRef">
        <div class="video-wrapper">
          <video 
            ref="localVideoRef" 
            autoplay 
            muted 
            playsinline 
            class="local-video"
            v-show="localStream"
          ></video>
          <div v-if="!localStream" class="offline-overlay">
            <div>{{ liveInfo.isLive ? '加载中...' : '未开始直播' }}</div>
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
        <div class="chat-controls">
          <el-switch
            v-model="chatSettings.allowChat"
            active-text="允许聊天"
            inactive-text="禁用聊天"
            size="small"
          />
          <el-switch
            v-model="chatSettings.sendAsDanmu"
            active-text="发送为弹幕"
            inactive-text="仅聊天"
            size="small"
          />
        </div>
      </div>
      
      <div class="chat-messages" ref="chatMessagesRef">
        <div v-for="msg in chatMessages" :key="msg.id" class="chat-message" :class="{ 'is-danmu': msg.showAsDanmu }">
          <span class="user-name">{{ msg.user }}:</span>
          <span class="message-content">{{ msg.message }}</span>
          <span class="message-time">{{ msg.time }}</span>
          <el-tag v-if="msg.showAsDanmu" size="small" type="danger" class="danmu-tag">弹幕</el-tag>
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
import { ref, onMounted, nextTick, watch, computed, onBeforeUnmount } from 'vue';
import { User } from 'lucide-vue-next';
import { ElMessage } from 'element-plus';
import LiveWebSocket from '@/services/websocket/LiveWebSocket';
import type { ChatMessage, WebSocketMessage } from '@/services/websocket/LiveWebSocket';
import useUserStore from '@/stores/user';

// 获取用户信息
const userStore = useUserStore();

// 定义Props
const props = defineProps<{
  courseId: string
}>();

// 防止用户意外关闭页面
window.addEventListener('beforeunload', (event) => {
  if (liveInfo.value.isLive) {
    // 在Chrome中自定义消息不会显示，但会显示一个标准的"确认离开"对话框
    const message = '直播仍在进行中，确定要离开吗？';
    event.preventDefault();
    event.returnValue = message;
    return message;
  }
});

// 直播信息
const liveInfo = ref({
  isLive: false,
  title: '',
  startTime: '',
  endTime: '',
  description: '',
  viewers: 0
});

// WebRTC相关
const localVideoRef = ref<HTMLVideoElement | null>(null);
const videoMonitorRef = ref<HTMLElement | null>(null);
const localStream = ref<MediaStream | null>(null);
const peerConnection = ref<RTCPeerConnection | null>(null);

// 可用设备列表
const availableDevices = ref({
  video: [] as MediaDeviceInfo[],
  audio: [] as MediaDeviceInfo[]
});

// 获取推流地址
const getStreamUrl = computed(() => {
  return `http://124.71.70.84:1985/rtc/v1/whip/?app=live&stream=${props.courseId}`;
});

// WebRTC设置
const webrtcSettings = ref({
  streamSource: 'camera', // 'camera' 或 'screen'
  selectedVideo: '',
  selectedAudio: '',
});

// 表单显示状态
const showLiveForm = ref(false);

// 聊天设置
const chatSettings = ref({
  allowChat: true,
  sendAsDanmu: true // 默认发送为弹幕
});

// 聊天消息
const chatMessage = ref('');
const chatMessagesRef = ref<HTMLElement | null>(null);

// 定义弹幕类型
interface DanmuItem {
  id: number;
  user: string;
  message: string;
  position: number;
}

// 弹幕相关
interface DisplayMessage extends ChatMessage {
  id: number;
}

// 清空固定聊天消息
const chatMessages = ref<DisplayMessage[]>([]);

// 清空固定弹幕
const visibleDanmu = ref<DanmuItem[]>([]);

// 检查流设置是否有效
const isStreamSettingsValid = computed(() => {
  if (webrtcSettings.value.streamSource === 'camera') {
    return webrtcSettings.value.selectedVideo !== '' || availableDevices.value.video.length === 0;
  }
  
  return true;
});

// 获取可用设备
const getAvailableDevices = async () => {
  try {
    // 先请求一次权限，以便能够获取设备标签
    try {
      const tempStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      tempStream.getTracks().forEach(track => track.stop());
    } catch (err) {
      console.warn('无法获取初始媒体权限', err);
    }
    
    const devices = await navigator.mediaDevices.enumerateDevices();
    
    availableDevices.value.video = devices.filter(device => device.kind === 'videoinput');
    availableDevices.value.audio = devices.filter(device => device.kind === 'audioinput');
    
    if (availableDevices.value.video.length > 0 && !webrtcSettings.value.selectedVideo) {
      webrtcSettings.value.selectedVideo = availableDevices.value.video[0].deviceId;
    }
    
    if (availableDevices.value.audio.length > 0 && !webrtcSettings.value.selectedAudio) {
      webrtcSettings.value.selectedAudio = availableDevices.value.audio[0].deviceId;
    }
  } catch (error) {
    console.error('获取设备列表失败:', error);
    ElMessage.error('获取设备列表失败，请检查浏览器权限设置');
  }
};

// 获取媒体流
const getMediaStream = async () => {
  try {
    // 停止已有的媒体流
    if (localStream.value) {
      localStream.value.getTracks().forEach(track => track.stop());
      localStream.value = null;
    }
    
    // 根据选择获取不同类型的媒体流
    if (webrtcSettings.value.streamSource === 'camera') {
      // 摄像头模式
      const videoConstraints = webrtcSettings.value.selectedVideo ? 
        { deviceId: { exact: webrtcSettings.value.selectedVideo } } : 
        true;
        
      const audioConstraints = webrtcSettings.value.selectedAudio ? 
        { deviceId: { exact: webrtcSettings.value.selectedAudio } } : 
        true;
      
      localStream.value = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: audioConstraints
      });
    } else {
      // 屏幕共享模式
      // 先获取麦克风音频
      let audioStream;
      try {
        audioStream = await navigator.mediaDevices.getUserMedia({
          audio: webrtcSettings.value.selectedAudio ? 
            { deviceId: { exact: webrtcSettings.value.selectedAudio } } : 
            true,
          video: false
        });
      } catch (err) {
        console.warn('无法获取麦克风音频:', err);
        ElMessage.warning('未能获取麦克风音频，屏幕共享将无声音');
        // 继续流程，但没有麦克风音频
      }
      
      // 获取屏幕共享，提示用户共享系统音频
      try {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            frameRate: { ideal: 30 }
          },
          audio: true  // 简化为布尔值，避免类型错误
        });
        
        // 为SRS 5优化的音频合并策略
        // 创建新的MediaStream
        const combinedStream = new MediaStream();
        
        // 添加屏幕共享的视频轨道
        displayStream.getVideoTracks().forEach(track => {
          combinedStream.addTrack(track);
        });
        
        // 获取屏幕共享的音频轨道和麦克风音频轨道
        const displayAudioTracks = displayStream.getAudioTracks();
        const micAudioTracks = audioStream ? audioStream.getAudioTracks() : [];
        
        // 使用音频上下文创建混合音频
        if ((displayAudioTracks.length > 0 || micAudioTracks.length > 0) && 
            typeof AudioContext !== 'undefined') {
          try {
            // 创建音频上下文
            const audioContext = new AudioContext();
            
            // 创建音频目标节点 - 这将是我们混合后的输出
            const destination = audioContext.createMediaStreamDestination();
            
            // 如果有屏幕共享音频，添加到混音器
            if (displayAudioTracks.length > 0) {
              const displaySource = audioContext.createMediaStreamSource(
                new MediaStream([displayAudioTracks[0]])
              );
              displaySource.connect(destination);
              console.log('添加屏幕音频到混音器');
            }
            
            // 如果有麦克风音频，添加到混音器
            if (micAudioTracks.length > 0) {
              const micSource = audioContext.createMediaStreamSource(
                new MediaStream([micAudioTracks[0]])
              );
              micSource.connect(destination);
              console.log('添加麦克风音频到混音器');
            }
            
            // 将混合后的音频轨道添加到组合流
            destination.stream.getAudioTracks().forEach(track => {
              combinedStream.addTrack(track);
              console.log('添加混合音频轨道到最终流');
            });
          } catch (mixError) {
            console.error('音频混合失败，回退到基本方法:', mixError);
            
            // 回退策略：如果AudioContext失败，使用基本方法
            if (displayAudioTracks.length > 0) {
              combinedStream.addTrack(displayAudioTracks[0]);
              console.log('回退：添加屏幕音频轨道');
            }
            
            if (micAudioTracks.length > 0 && displayAudioTracks.length === 0) {
              combinedStream.addTrack(micAudioTracks[0]);
              console.log('回退：添加麦克风音频轨道');
            }
          }
        } else {
          // 不支持AudioContext或没有音频轨道时的回退处理
          if (displayAudioTracks.length > 0) {
            combinedStream.addTrack(displayAudioTracks[0]);
            console.log('添加屏幕音频轨道(无混合)');
          }
          
          if (micAudioTracks.length > 0 && displayAudioTracks.length === 0) {
            combinedStream.addTrack(micAudioTracks[0]);
            console.log('添加麦克风音频轨道(无混合)');
          }
        }
        
        localStream.value = combinedStream;
      } catch (err) {
        console.error('获取屏幕共享失败:', err);
        ElMessage.error('获取屏幕共享失败');
        return false;
      }
    }
    
    // 设置视频元素源
    if (localVideoRef.value && localStream.value) {
      localVideoRef.value.srcObject = localStream.value;
    }
    
    // 输出轨道信息用于调试
    if (localStream.value) {
      console.log('视频轨道数量:', localStream.value.getVideoTracks().length);
      console.log('音频轨道数量:', localStream.value.getAudioTracks().length);
    }
    
    return true;
  } catch (error) {
    console.error('获取媒体流失败:', error);
    ElMessage.error('获取媒体流失败，请检查设备权限');
    return false;
  }
};

// 初始化WebRTC
const initWebRTC = async () => {
  try {
    // 创建WebRTC连接
    peerConnection.value = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });
    
    // 添加本地流轨道到连接
    if (localStream.value) {
      localStream.value.getTracks().forEach(track => {
        peerConnection.value?.addTrack(track, localStream.value!);
      });
    }
    
    // 监听ICE候选
    peerConnection.value.onicecandidate = (event) => {
      if (event.candidate) {
        // 对于WHIP协议，我们不需要单独发送ICE候选，它们包含在SDP中
        console.log('ICE候选:', event.candidate);
      }
    };
    
    // 监听连接状态
    peerConnection.value.onconnectionstatechange = () => {
      console.log('连接状态:', peerConnection.value?.connectionState);
      
      if (peerConnection.value?.connectionState === 'connected') {
        ElMessage.success('推流连接已建立');
      } else if (peerConnection.value?.connectionState === 'disconnected' ||
                peerConnection.value?.connectionState === 'failed') {
        ElMessage.error('WebRTC连接已断开');
        endLive();
      }
    };
    
    // 创建offer
    const offer = await peerConnection.value.createOffer();
    
    await peerConnection.value.setLocalDescription(offer);
    
    // 等待ICE收集完成
    await waitForIceGathering(peerConnection.value);
    
    // 使用WHIP协议发送SDP到SRS服务器
    const response = await fetch(getStreamUrl.value, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/sdp',
        'Accept': 'application/sdp'
      },
      body: peerConnection.value.localDescription?.sdp
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // 获取SDP应答
    const sdpAnswer = await response.text();
    
    // 应用远程描述
    await peerConnection.value.setRemoteDescription({
      type: 'answer',
      sdp: sdpAnswer
    });
    
    console.log('SRS WHIP 连接建立成功');
    
    return true;
  } catch (error) {
    console.error('初始化WebRTC失败:', error);
    ElMessage.error('初始化WebRTC失败: ' + (error as Error).message);
    return false;
  }
};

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
    
    // 超时处理，增加等待时间到10秒，以确保收集更多候选
    setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', checkState);
      resolve();
    }, 10000);
  });
};

let liveWebSocket: LiveWebSocket | null = null

onMounted(() => {
  // 加载直播信息
  loadLiveInfo();
  // 获取可用设备
  getAvailableDevices();
  // 初始滚动到底部
  scrollToBottom();
  // WebSocket连接
  liveWebSocket = new LiveWebSocket(props.courseId)
  liveWebSocket.connect()

  // 添加教师端欢迎消息
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  chatMessages.value.push({
    id: Date.now(),
    type: 'message',
    user: '系统',
    message: '您已进入教师直播控制台，可以开始直播并与学生互动',
    time: timeStr
  });
  scrollToBottom();

  // 注册观看人数更新回调
  liveWebSocket.onViewers((count) => {
    liveInfo.value.viewers = count;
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
    }
    // 观看人数消息已在onViewers回调中处理
  })
});

onBeforeUnmount(() => {
  console.log('组件即将卸载，停止所有媒体流和连接');
  
  // 停止直播
  if (liveInfo.value.isLive) {
    endLive();
  } else {
    // 即使不在直播状态，也确保停止任何可能活跃的媒体流
    if (localStream.value) {
      console.log('停止组件销毁时存在的媒体流');
      localStream.value.getTracks().forEach(track => {
        console.log(`停止轨道: ${track.kind} - ${track.label || '未命名'}`);
        track.stop();
      });
      
      if (localVideoRef.value) {
        localVideoRef.value.srcObject = null;
      }
      
      localStream.value = null;
    }
  }
  
  // 关闭WebSocket连接
  if (liveWebSocket) {
    liveWebSocket.close();
    liveWebSocket = null;
  }
  
  console.log('组件资源清理完成');
});

// 修改发送消息函数
const sendMessage = () => {
  if (!chatMessage.value.trim()) return;
  
  // 是否作为弹幕发送
  const showAsDanmu = chatSettings.value.sendAsDanmu;
  const teacherName = userStore.userInfo.nickName || ''; // 获取教师昵称
  const user = teacherName ? `${teacherName}老师` : '老师'; // 添加"老师"标识
  const content = chatMessage.value;
  
  // 生成一个唯一ID用于识别消息
  const messageId = Date.now().toString() + Math.random().toString(36).substring(2, 8);
  
  // 使用WebSocket直接发送JSON对象
  liveWebSocket?.send(JSON.stringify({
    type: 'message',
    user,
    message: content,
    time: `${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}`,
    showAsDanmu,
    _clientId: messageId // 添加客户端ID标记
  }));
  
  // 消息将在WebSocket回调中处理
  
  // 清空输入框
  chatMessage.value = '';
}

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick();
  if (chatMessagesRef.value) {
    chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight;
  }
};

// 开始直播
const startLive = async () => {
  if (!isStreamSettingsValid.value) {
    ElMessage.warning('请选择摄像头或麦克风设备');
    return;
  }
  
  // 获取媒体流
  const streamSuccess = await getMediaStream();
  if (!streamSuccess) return;
  
  // 初始化WebRTC
  const webrtcSuccess = await initWebRTC();
  if (!webrtcSuccess) return;
  
  // 更新直播状态
  liveInfo.value.isLive = true;
  liveInfo.value.startTime = new Date().toLocaleString();
  
  // 发送直播状态更新消息
  sendLiveStatusUpdate(true);
  
  ElMessage.success('直播已开始');
};

// 结束直播
const endLive = async () => {
  try {
    // 记录媒体流类型，用于日志
    const isCamera = webrtcSettings.value.streamSource === 'camera';
    const streamType = isCamera ? '摄像头' : '屏幕共享';
    
    // 记录当前轨道数量
    const videoTracks = localStream.value?.getVideoTracks() || [];
    const audioTracks = localStream.value?.getAudioTracks() || [];
    console.log(`结束直播: 停止${streamType}流 (视频轨道: ${videoTracks.length}, 音频轨道: ${audioTracks.length})`);
    
    // 首先逐个停止媒体轨道
    if (localStream.value) {
      videoTracks.forEach(track => {
        console.log(`停止视频轨道: ${track.label || '未命名'}`);
        track.stop();
      });
      
      audioTracks.forEach(track => {
        console.log(`停止音频轨道: ${track.label || '未命名'}`);
        track.stop();
      });
      
      // 清除视频元素源
      if (localVideoRef.value) {
        localVideoRef.value.srcObject = null;
      }
      
      // 最后设置为null
      localStream.value = null;
    }
    
    // 关闭WebRTC连接
    if (peerConnection.value) {
      peerConnection.value.close();
      peerConnection.value = null;
    }
    
    // 更新直播状态
    liveInfo.value.isLive = false;
    liveInfo.value.endTime = new Date().toLocaleString();
    
    // 发送直播状态更新消息
    sendLiveStatusUpdate(false);
    
    ElMessage.success(`直播已结束，${streamType}已停止`);
  } catch (error) {
    console.error('结束直播时出错:', error);
    ElMessage.error('结束直播时出现问题，但直播已停止');
    
    // 确保状态更新
    liveInfo.value.isLive = false;
    sendLiveStatusUpdate(false);
  }
};

// 发送直播状态更新
const sendLiveStatusUpdate = (isLive: boolean) => {
  if (!liveWebSocket) return;
  
  const statusMessage = {
    type: 'liveStatus',
    isLive: isLive
  };
  
  liveWebSocket.send(JSON.stringify(statusMessage));
};

// 编辑直播信息
const editLiveInfo = () => {
  showLiveForm.value = true;
};

// 保存直播信息
const saveLiveInfo = async () => {
  // 检查字段是否为空
  if (!liveInfo.value.title.trim()) {
    ElMessage.warning('直播标题不能为空');
    return;
  }
  
  // 输出信息到控制台以便调试
  console.log('正在发送直播信息:', {
    title: liveInfo.value.title,
    description: liveInfo.value.description,
    instructor: userStore.userInfo.nickName || '老师'
  });
  
  // 构建直播信息消息
  const liveInfoMessage = {
    type: 'liveInfo',
    title: liveInfo.value.title,
    description: liveInfo.value.description,
    instructor: userStore.userInfo.nickName || '老师'
  };
  
  // 通过WebSocket发送
  if (liveWebSocket) {
    liveWebSocket.send(JSON.stringify(liveInfoMessage));
    ElMessage.success('直播信息已更新');
    showLiveForm.value = false;
  } else {
    ElMessage.error('WebSocket连接失败，无法更新直播信息');
  }
};

// 切换全屏
const toggleFullscreen = () => {
  if (!videoMonitorRef.value) return;
  
  if (!document.fullscreenElement) {
    videoMonitorRef.value.requestFullscreen().catch(err => {
      ElMessage.error(`全屏失败: ${err.message}`);
    });
  } else {
    document.exitFullscreen();
  }
};

// 监听聊天消息变化，自动滚动到底部
watch(chatMessages, () => {
  scrollToBottom();
});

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
  
  // 在加载完成后尝试发送一次初始直播信息
  setTimeout(() => {
    if (liveWebSocket && liveWebSocket.isConnected()) {
      const initialLiveInfoMessage = {
        type: 'liveInfo',
        title: liveInfo.value.title,
        description: liveInfo.value.description,
        instructor: userStore.userInfo.nickName || '老师'
      };
      liveWebSocket.send(JSON.stringify(initialLiveInfoMessage));
      console.log('已发送初始直播信息');
    }
  }, 1000); // 等待WebSocket连接建立
};
</script>

<style scoped>
.live-teacher-container {
  display: grid;
  grid-template-columns: 250px 1fr 250px;
  gap: 15px;
  height: calc(100vh - 300px);
  min-height: 500px;
  min-width: 1400px;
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

.live-description-text {
  font-size: 12px;
  color: var(--el-text-color-regular);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 200px;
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

.local-video {
  width: 100%;
  height: 100%;
  object-fit: contain;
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
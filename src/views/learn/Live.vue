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
    
    <!-- 直播视频区域 -->
    <div class="live-video-container">
      <div class="video-wrapper">
        <img src="" alt="直播视频" class="video-placeholder" />
        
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
        
        <!-- 未开播遮罩 -->
        <div v-if="!liveStatus.isLive" class="live-offline-mask">
          <div class="offline-info">
            <h3>直播未开始</h3>
            <p>预计开始时间: {{ liveStatus.startTime }}</p>
          </div>
        </div>
        
        <!-- 直播控制栏 -->
        <div class="live-controls">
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
    
    <!-- 直播内容说明 -->
    <div class="live-description">
      <h3>直播内容</h3>
      <p>{{ liveDescription }}</p>
    </div>
    
    <!-- 发送弹幕 -->
    <div class="danmu-input-container">
      <el-form @submit.prevent="sendDanmu" class="danmu-form">
        <el-input 
          v-model="danmuMessage" 
          placeholder="发送弹幕..." 
          class="danmu-input"
        />
        <el-button type="primary" @click="sendDanmu">发送</el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { User } from 'lucide-vue-next'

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
  danmuMessage.value = ''
  
  // 动画结束后移除
  setTimeout(() => {
    visibleDanmu.value = visibleDanmu.value.filter(d => d.id !== newDanmu.id)
  }, 8000)
}
</script>

<style scoped>
.live-container {
  max-width: 1000px;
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

.live-video-container {
  margin-bottom: 30px;
}

.video-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background-color: #000;
  border-radius: 8px;
  overflow: hidden;
}

.video-placeholder {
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

.live-description {
  margin-bottom: 30px;
}

.live-description h3 {
  font-size: 18px;
  margin-bottom: 10px;
}

.live-description p {
  line-height: 1.6;
  color: var(--el-text-color-regular);
}

.danmu-input-container {
  position: sticky;
  bottom: 0;
  background-color: var(--el-bg-color);
  padding: 15px 0;
  border-top: 1px solid var(--el-border-color);
}

.danmu-form {
  display: flex;
  gap: 10px;
}

.danmu-input {
  flex: 1;
}
</style> 
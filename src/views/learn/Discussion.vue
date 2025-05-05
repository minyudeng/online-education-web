<template>
  <div class="discussion-container">
    <div class="discussion-header">
      <div>
        <h2>课程讨论区</h2>
        <p class="section-description">与同学和老师交流学习心得和问题</p>
      </div>
      <el-button type="primary">发起讨论</el-button>
    </div>
    
    <div class="search-container">
      <el-input 
        v-model="searchQuery" 
        placeholder="搜索讨论..." 
        prefix-icon="Search"
      />
    </div>
    
    <div class="discussion-list">
      <el-card v-for="discussion in discussions" :key="discussion.id" class="discussion-card">
        <div class="discussion-content">
          <el-avatar :src="discussion.avatar" :alt="discussion.author">
            {{ discussion.author.charAt(0) }}
          </el-avatar>
          
          <div class="discussion-body">
            <div class="discussion-header-info">
              <h3 class="discussion-title">{{ discussion.title }}</h3>
              <span class="discussion-time">{{ discussion.time }}</span>
            </div>
            
            <p class="discussion-author">{{ discussion.author }}</p>
            <p class="discussion-text">{{ discussion.content }}</p>
            
            <div class="discussion-actions">
              <el-button size="small">
                <MessageSquare class="icon-sm" />
                回复 ({{ discussion.replies }})
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { MessageSquare, Search } from 'lucide-vue-next'

// 搜索
const searchQuery = ref('')

// 模拟数据 - TODO: 替换为API调用
const discussions = ref([
  {
    id: 1,
    author: "李明",
    avatar: "/placeholder.svg",
    title: "关于NumPy数组索引的问题",
    content: "我在使用NumPy数组的高级索引时遇到了一些问题，请问如何正确使用布尔索引？",
    time: "2天前",
    replies: 3,
  },
  {
    id: 2,
    author: "张华",
    avatar: "/placeholder.svg",
    title: "Pandas DataFrame合并的最佳实践",
    content: "在处理大型数据集时，有什么推荐的DataFrame合并方法可以提高效率？",
    time: "3天前",
    replies: 5,
  },
  {
    id: 3,
    author: "王芳",
    avatar: "/placeholder.svg",
    title: "数据可视化库的选择",
    content: "除了Matplotlib和Seaborn，还有哪些Python数据可视化库值得学习？",
    time: "1周前",
    replies: 8,
  },
])
</script>

<style scoped>
.discussion-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 30px 20px;
}

.discussion-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

h2 {
  font-size: 24px;
  margin-bottom: 10px;
}

.section-description {
  color: var(--el-text-color-secondary);
  margin: 0;
}

.search-container {
  margin-bottom: 20px;
}

.discussion-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.discussion-card {
  border-radius: 8px;
}

.discussion-content {
  display: flex;
  gap: 15px;
}

.discussion-body {
  flex: 1;
}

.discussion-header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.discussion-title {
  font-size: 18px;
  margin: 0;
}

.discussion-time {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

.discussion-author {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  margin: 0 0 10px 0;
}

.discussion-text {
  margin: 0 0 15px 0;
  color: var(--el-text-color-regular);
  line-height: 1.5;
}

.discussion-actions {
  display: flex;
  gap: 10px;
}

.icon-sm {
  width: 14px;
  height: 14px;
  margin-right: 5px;
}

@media (max-width: 768px) {
  .discussion-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .discussion-header > div:last-child {
    width: 100%;
    display: flex;
    justify-content: flex-end;
  }
}
</style> 
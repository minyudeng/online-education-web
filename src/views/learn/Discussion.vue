<template>
  <div class="discussion-container">
    <div class="discussion-header">
      <div>
        <h2>课程讨论区</h2>
        <p class="section-description">与同学和老师交流学习心得和问题</p>
      </div>
      <el-button type="primary" :icon="Plus">发起讨论</el-button>
    </div>
    
    <div class="filter-toolbar">
      <div class="search-container">
        <el-input 
          v-model="searchQuery" 
          placeholder="搜索讨论..." 
          :prefix-icon="Search"
        />
      </div>
      <div class="filter-buttons">
        <el-radio-group v-model="filterType" size="small">
          <el-radio-button label="all">全部</el-radio-button>
          <el-radio-button label="hot">热门</el-radio-button>
          <el-radio-button label="unanswered">未回复</el-radio-button>
        </el-radio-group>
      </div>
    </div>
    
    <el-row :gutter="20" class="discussion-grid">
      <el-col v-for="discussion in filteredDiscussions" :key="discussion.id" 
              :xs="24" :sm="24" :md="12" :lg="8" :xl="8">
        <el-card class="discussion-card" :class="{ 'hot-topic': discussion.isHot }">
          <div class="discussion-content">
            <div class="discussion-header-info">
              <div class="author-info">
                <el-avatar :size="40" :src="discussion.avatar">{{ discussion.author.charAt(0) }}</el-avatar>
                <div class="author-details">
                  <span class="author-name">{{ discussion.author }}</span>
                  <span class="discussion-time">{{ discussion.time }}</span>
                </div>
              </div>
              <div class="discussion-tags">
                <el-tag v-if="discussion.isHot" size="small" type="danger">热门</el-tag>
                <el-tag v-if="discussion.isSolved" size="small" type="success">已解决</el-tag>
              </div>
            </div>
            
            <h3 class="discussion-title">{{ discussion.title }}</h3>
            <p class="discussion-text">{{ discussion.content }}</p>
            
            <div class="discussion-meta">
              <div class="meta-item">
                <MessageSquare class="icon-sm" />
                <span>{{ discussion.replies }} 回复</span>
              </div>
              <div class="meta-item">
                <Eye class="icon-sm" />
                <span>{{ discussion.views }} 浏览</span>
              </div>
              <div class="meta-item">
                <ThumbsUp class="icon-sm" />
                <span>{{ discussion.likes }} 点赞</span>
              </div>
            </div>
            
            <div class="discussion-actions">
              <el-button size="small">查看详情</el-button>
              <el-button size="small" type="primary">回复</el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { MessageSquare, Search, Eye, ThumbsUp, Plus } from 'lucide-vue-next'

// 搜索和筛选
const searchQuery = ref('')
const filterType = ref('all')

// 模拟数据 - TODO: 替换为API调用
const discussions = ref([
  {
    id: 1,
    author: "李明",
    avatar: "/placeholder.svg",
    title: "关于NumPy数组索引的问题",
    content: "我在使用NumPy数组的高级索引时遇到了一些问题，请问如何正确使用布尔索引？在处理大型数据集时，布尔索引似乎工作得很慢。",
    time: "2天前",
    replies: 3,
    views: 56,
    likes: 7,
    isHot: false,
    isSolved: true
  },
  {
    id: 2,
    author: "张华",
    avatar: "/placeholder.svg",
    title: "Pandas DataFrame合并的最佳实践",
    content: "在处理大型数据集时，有什么推荐的DataFrame合并方法可以提高效率？我目前使用的是merge方法，但处理百万级数据时非常慢。",
    time: "3天前",
    replies: 5,
    views: 89,
    likes: 12,
    isHot: true,
    isSolved: false
  },
  {
    id: 3,
    author: "王芳",
    avatar: "/placeholder.svg",
    title: "数据可视化库的选择",
    content: "除了Matplotlib和Seaborn，还有哪些Python数据可视化库值得学习？特别是对于需要交互式图表的场景，有什么好的推荐吗？",
    time: "1周前",
    replies: 8,
    views: 145,
    likes: 23,
    isHot: true,
    isSolved: true
  },
  {
    id: 4,
    author: "赵伟",
    avatar: "/placeholder.svg",
    title: "如何处理数据中的异常值",
    content: "在做数据分析时，如何有效地检测和处理异常值？我尝试过使用Z-score方法，但感觉不太适合我的数据分布。",
    time: "4天前",
    replies: 2,
    views: 67,
    likes: 5,
    isHot: false,
    isSolved: false
  },
  {
    id: 5,
    author: "刘思",
    avatar: "/placeholder.svg",
    title: "Python与R语言在数据分析中的对比",
    content: "作为一名数据分析师，是否有必要同时掌握Python和R语言？它们各自在哪些场景下更有优势？期待有经验的同学分享。",
    time: "5天前",
    replies: 10,
    views: 203,
    likes: 31,
    isHot: true,
    isSolved: true
  },
  {
    id: 6,
    author: "陈静",
    avatar: "/placeholder.svg",
    title: "如何优化Pandas数据处理速度",
    content: "在处理大型CSV文件时，Pandas读取和处理速度很慢。有什么方法可以优化这个过程？我听说过Dask，但不确定是否适合我的场景。",
    time: "2周前",
    replies: 6,
    views: 112,
    likes: 18,
    isHot: false,
    isSolved: true
  },
])

// 根据筛选条件过滤讨论
const filteredDiscussions = computed(() => {
  let result = discussions.value

  // 搜索关键词
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(discussion => 
      discussion.title.toLowerCase().includes(query) ||
      discussion.content.toLowerCase().includes(query) ||
      discussion.author.toLowerCase().includes(query)
    )
  }

  // 根据类型筛选
  if (filterType.value === 'hot') {
    result = result.filter(discussion => discussion.isHot)
  } else if (filterType.value === 'unanswered') {
    result = result.filter(discussion => discussion.replies === 0 || !discussion.isSolved)
  }

  return result
})
</script>

<style scoped>
.discussion-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 20px;
}

.discussion-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 25px;
}

h2 {
  font-size: 24px;
  margin-bottom: 10px;
}

.section-description {
  color: var(--el-text-color-secondary);
  margin: 0;
}

.filter-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  flex-wrap: wrap;
  gap: 15px;
}

.search-container {
  flex: 1;
  min-width: 200px;
  max-width: 400px;
}

.filter-buttons {
  display: flex;
  gap: 10px;
}

.discussion-grid {
  margin-bottom: 30px;
}

.el-col {
  padding-bottom: 24px;
}

.discussion-card {
  height: 100%;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.discussion-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.hot-topic {
  border-left: 4px solid var(--el-color-danger);
}

.discussion-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 6px 0;
}

.discussion-header-info {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.author-details {
  display: flex;
  flex-direction: column;
}

.author-name {
  font-weight: 500;
  font-size: 14px;
}

.discussion-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.discussion-tags {
  display: flex;
  gap: 5px;
}

.discussion-title {
  font-size: 16px;
  margin: 0 0 12px 0;
  line-height: 1.4;
}

.discussion-text {
  margin: 0 0 15px 0;
  color: var(--el-text-color-regular);
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  flex-grow: 1;
}

.discussion-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 15px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.icon-sm {
  width: 14px;
  height: 14px;
}

.discussion-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: auto;
}

@media (max-width: 768px) {
  .discussion-header, .filter-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-container {
    max-width: none;
  }
  
  .discussion-header > div:last-child {
    margin-top: 15px;
  }
}
</style> 
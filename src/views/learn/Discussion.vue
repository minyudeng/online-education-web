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
          <el-radio-button label="solved">已解决</el-radio-button>
          <el-radio-button label="unsolved">未解决</el-radio-button>
        </el-radio-group>
      </div>
    </div>
    
    <el-row :gutter="20" class="discussion-grid">
      <el-col v-for="discussion in filteredDiscussions" :key="discussion.id" 
              :xs="24" :sm="24" :md="12" :lg="8" :xl="8">
        <el-card class="discussion-card" :class="{ 'solved-topic': discussion.isSolved }">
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
              <el-button size="small" type="primary" @click="openReplyDialog(discussion)">回复</el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 回复对话框 -->
    <el-dialog
      v-model="replyDialogVisible"
      :title="currentDiscussion?.title || '讨论详情'"
      width="60%"
      :before-close="handleDialogClose"
      :append-to-body="true"
      :lock-scroll="true"
      :modal-class="'discussion-dialog-modal'"
      class="discussion-dialog"
    >
      <div class="reply-dialog-content" v-if="currentDiscussion">
        <!-- 原始讨论部分 -->
        <div class="original-post">
          <div class="post-header">
            <div class="author-info">
              <el-avatar :size="40" :src="currentDiscussion.avatar">{{ currentDiscussion.author.charAt(0) }}</el-avatar>
              <div class="author-details">
                <span class="author-name">{{ currentDiscussion.author }}</span>
                <span class="post-time">{{ currentDiscussion.time }}</span>
              </div>
            </div>
            <div class="post-tags">
              <el-tag v-if="currentDiscussion.isSolved" size="small" type="success">已解决</el-tag>
            </div>
          </div>
          <div class="post-content">
            <p>{{ currentDiscussion.content }}</p>
          </div>
        </div>
        
        <!-- 回复列表 -->
        <div class="replies-section">
          <h4>全部回复 ({{ discussionReplies.length }})</h4>
          <div class="replies-list">
            <div v-for="reply in discussionReplies" :key="reply.id" class="reply-item">
              <div class="reply-header">
                <div class="author-info">
                  <el-avatar :size="32" :src="reply.avatar">{{ reply.author.charAt(0) }}</el-avatar>
                  <div class="author-details">
                    <div class="name-badge">
                      <span class="author-name">{{ reply.author }}</span>
                      <el-tag v-if="reply.isTeacher" size="small" type="warning">老师</el-tag>
                    </div>
                    <span class="post-time">{{ reply.time }}</span>
                  </div>
                </div>
              </div>
              <div class="reply-content">
                <p>{{ reply.content }}</p>
              </div>
              <div class="reply-actions">
                <el-button type="text" size="small" @click="handleNestedReply(reply)">回复</el-button>
                <el-button type="text" size="small" v-if="reply.nestedReplies && reply.nestedReplies.length > 0" @click="toggleNestedReplies(reply)">
                  {{ reply.showNestedReplies ? '收起回复' : `查看 ${reply.nestedReplies.length} 条回复` }}
                </el-button>
              </div>
              
              <!-- 嵌套回复 -->
              <div v-if="reply.showNestedReplies && reply.nestedReplies && reply.nestedReplies.length > 0" class="nested-replies">
                <div v-for="nestedReply in reply.nestedReplies" :key="nestedReply.id" class="nested-reply-item">
                  <div class="reply-header">
                    <div class="author-info">
                      <el-avatar :size="28" :src="nestedReply.avatar">{{ nestedReply.author.charAt(0) }}</el-avatar>
                      <div class="author-details">
                        <div class="name-badge">
                          <span class="author-name">{{ nestedReply.author }}</span>
                          <el-tag v-if="nestedReply.isTeacher" size="small" type="warning">老师</el-tag>
                        </div>
                        <span class="post-time">{{ nestedReply.time }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="reply-content">
                    <p><span class="reply-to">@{{ nestedReply.replyTo }}</span> {{ nestedReply.content }}</p>
                  </div>
                  <div class="reply-actions">
                    <el-button type="text" size="small" @click="handleNestedReply(nestedReply, reply)">回复</el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 回复编辑器 -->
        <div class="reply-editor">
          <h4>{{ replyingTo ? `回复 @${replyingTo}` : '添加回复' }}</h4>
          <el-input
            v-model="replyContent"
            type="textarea"
            :rows="4"
            placeholder="输入您的回复..."
          />
          <div class="editor-actions">
            <el-button v-if="replyingTo" @click="cancelNestedReply">取消回复</el-button>
            <el-button type="primary" @click="submitReply">发送回复</el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { MessageSquare, Search, Eye, ThumbsUp, Plus, X } from 'lucide-vue-next'

// 定义类型接口
interface NestedReply {
  id: number;
  author: string;
  avatar: string;
  content: string;
  time: string;
  isTeacher: boolean;
  replyTo: string;
}

interface Reply {
  id: number;
  author: string;
  avatar: string;
  content: string;
  time: string;
  isTeacher: boolean;
  showNestedReplies: boolean;
  nestedReplies: NestedReply[];
}

interface Discussion {
  id: number;
  author: string;
  avatar: string;
  title: string;
  content: string;
  time: string;
  replies: number;
  views: number;
  likes: number;
  isSolved: boolean;
}

// 搜索和筛选
const searchQuery = ref('')
const filterType = ref('all')

// 对话框状态
const replyDialogVisible = ref(false)
const currentDiscussion = ref<Discussion | null>(null)
const replyContent = ref('')
const replyingTo = ref('')
const currentReplyParent = ref<Reply | null>(null)

// 打开回复对话框
const openReplyDialog = (discussion: Discussion) => {
  currentDiscussion.value = discussion
  replyDialogVisible.value = true
  replyContent.value = ''
  replyingTo.value = ''
  currentReplyParent.value = null
  
  // 这里应该从API获取讨论的回复
  // 目前使用模拟数据
  loadDiscussionReplies(discussion.id)
}

// 处理关闭对话框
const handleDialogClose = () => {
  replyDialogVisible.value = false
  currentDiscussion.value = null
  replyContent.value = ''
  replyingTo.value = ''
  currentReplyParent.value = null
}

// 处理嵌套回复
const handleNestedReply = (reply: Reply | NestedReply, parent: Reply | null = null) => {
  replyingTo.value = reply.author
  currentReplyParent.value = parent || (reply as Reply)
  // 滚动到回复编辑器
  setTimeout(() => {
    document.querySelector('.reply-editor')?.scrollIntoView({ behavior: 'smooth' })
  }, 100)
}

// 取消嵌套回复
const cancelNestedReply = () => {
  replyingTo.value = ''
  currentReplyParent.value = null
}

// 切换显示嵌套回复
const toggleNestedReplies = (reply: Reply) => {
  reply.showNestedReplies = !reply.showNestedReplies
}

// 提交回复
const submitReply = () => {
  if (!replyContent.value.trim()) return
  
  const newReply: Reply | NestedReply = {
    id: Date.now(),
    author: '当前用户', // 应该从用户状态获取
    avatar: '/placeholder.svg',
    content: replyContent.value,
    time: '刚刚',
    isTeacher: false, // 应该从用户角色获取
    replyTo: replyingTo.value || '',
    ...(replyingTo.value ? {} : { nestedReplies: [], showNestedReplies: false })
  } as Reply | NestedReply
  
  if (replyingTo.value && currentReplyParent.value) {
    // 添加嵌套回复
    if (!currentReplyParent.value.nestedReplies) {
      currentReplyParent.value.nestedReplies = []
    }
    currentReplyParent.value.nestedReplies.push(newReply as NestedReply)
    currentReplyParent.value.showNestedReplies = true
  } else {
    // 添加顶级回复
    discussionReplies.value.push(newReply as Reply)
  }
  
  // 重置回复状态
  replyContent.value = ''
  replyingTo.value = ''
  currentReplyParent.value = null
}

// 模拟数据 - 回复列表
const discussionReplies = ref<Reply[]>([])

// 加载讨论回复
const loadDiscussionReplies = (discussionId: number) => {
  // 这里应该是API调用
  // 目前使用模拟数据
  discussionReplies.value = [
    {
      id: 101,
      author: "王教授",
      avatar: "/placeholder.svg",
      content: "关于NumPy数组索引问题，我建议你查看NumPy官方文档中的Advanced Indexing部分。布尔索引确实在大数据集上可能较慢，可以考虑使用numba或dask来优化性能。",
      time: "1天前",
      isTeacher: true,
      showNestedReplies: false,
      nestedReplies: [
        {
          id: 1001,
          author: "李明",
          avatar: "/placeholder.svg",
          content: "感谢您的建议，我会去查看文档。请问有没有好的numba入门资源推荐？",
          time: "1天前",
          isTeacher: false,
          replyTo: "王教授"
        },
        {
          id: 1002,
          author: "王教授",
          avatar: "/placeholder.svg",
          content: "numba官方文档很好，另外推荐《高性能Python》这本书的相关章节。",
          time: "23小时前",
          isTeacher: true,
          replyTo: "李明"
        }
      ]
    },
    {
      id: 102,
      author: "张三",
      avatar: "/placeholder.svg",
      content: "我也遇到过类似问题，使用masked_array可能会更高效，特别是在处理缺失值的情况下。",
      time: "2天前",
      isTeacher: false,
      showNestedReplies: false,
      nestedReplies: []
    },
    {
      id: 103,
      author: "李四",
      avatar: "/placeholder.svg",
      content: "除了性能问题，还要注意布尔索引和花式索引的区别，它们的行为有时会让人困惑。",
      time: "2天前",
      isTeacher: false,
      showNestedReplies: false,
      nestedReplies: []
    }
  ]
}

// 模拟数据 - TODO: 替换为API调用
const discussions = ref<Discussion[]>([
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
  if (filterType.value === 'solved') {
    result = result.filter(discussion => discussion.isSolved)
  } else if (filterType.value === 'unsolved') {
    result = result.filter(discussion => !discussion.isSolved)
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

.solved-topic {
  border-left: 4px solid var(--el-color-success);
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

/* 回复对话框样式 */
.discussion-dialog {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: -30px; /* 向上偏移，考虑顶栏 */
}

.discussion-dialog-modal {
  overflow: hidden;
}

:deep(.el-dialog) {
  margin: 0 auto;
  max-height: calc(100vh - 60px); /* 减去顶栏高度 */
  display: flex;
  flex-direction: column;
}

:deep(.el-dialog__body) {
  overflow-y: auto;
  flex: 1;
  padding: 20px;
}

.reply-dialog-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.original-post {
  padding: 20px;
  border-radius: 8px;
  background-color: var(--el-fill-color-light);
  margin-bottom: 10px;
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
}

.post-tags {
  display: flex;
  gap: 5px;
}

.post-content {
  line-height: 1.6;
}

.post-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.replies-section {
  margin-bottom: 20px;
}

.replies-section h4 {
  font-size: 16px;
  margin-bottom: 15px;
}

.replies-list {
  max-height: 300px;
  overflow-y: auto;
  padding-right: 10px;
}

.reply-item {
  padding: 15px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.reply-item:last-child {
  border-bottom: none;
}

.reply-header {
  margin-bottom: 10px;
}

.name-badge {
  display: flex;
  align-items: center;
  gap: 5px;
}

.reply-content {
  margin-bottom: 10px;
  line-height: 1.5;
}

.reply-actions {
  display: flex;
  gap: 15px;
}

.nested-replies {
  margin-top: 10px;
  margin-left: 30px;
  padding-left: 15px;
  border-left: 2px solid var(--el-border-color);
}

.nested-reply-item {
  padding: 10px 0;
}

.reply-to {
  font-weight: 500;
  color: var(--el-color-primary);
  margin-right: 5px;
}

.reply-editor {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--el-border-color);
}

.reply-editor h4 {
  font-size: 16px;
  margin-bottom: 10px;
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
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
  
  .replies-list {
    max-height: 300px;
  }
}
</style> 
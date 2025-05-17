<template>
  <div class="discussion-container">
    <div class="discussion-header">
      <div>
        <h2>课程讨论区</h2>
        <p class="section-description">与同学和老师交流学习心得和问题</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreateDialog">发起讨论</el-button>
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
        <el-card class="discussion-card" :class="{ 'solved-topic': discussion.isResolved === 1 }">
          <div class="discussion-content">
            <div class="discussion-header-info">
              <div class="author-info">
                <el-avatar :size="40" :src="discussion.avatarUrl">{{ discussion.nickName.charAt(0) }}</el-avatar>
                <div class="author-details">
                  <div class="name-badge">
                    <span class="author-name">{{ discussion.nickName }}</span>
                    <el-tag v-if="discussion.isTeacher" size="small" type="warning">老师</el-tag>
                  </div>
                  <span class="discussion-time">{{ discussion.createTime }}</span>
                </div>
              </div>
              <div class="discussion-tags">
                <el-tag v-if="discussion.isResolved === 1" size="small" type="success">已解决</el-tag>
                <!-- 只在用户自己发布且未解决的讨论中显示三个点图标 -->
                <el-dropdown v-if="Number(discussion.userId) === Number(userStore.userInfo.id) && discussion.isResolved === 0">
                  <span class="more-actions">
                    <el-icon><MoreFilled /></el-icon>
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="markAsResolved(discussion)">标记为已解决</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>
            
            <h3 class="discussion-title">{{ discussion.title }}</h3>
            <p class="discussion-text">{{ discussion.content }}</p>
            
            <div class="discussion-meta">
              <div class="meta-item">
                <MessageSquare class="icon-sm" />
                <span>{{ discussion.repliesCount }} 回复</span>
              </div>
              <div class="meta-item">
                <Eye class="icon-sm" />
                <span>{{ discussion.viewCount }} 浏览</span>
              </div>
              <div class="meta-item" @click.stop="handleLike(discussion)" :class="{ 'liked': discussion.isLiked }">
                <ThumbsUp class="icon-sm like-icon" />
                <span>{{ discussion.likeCount }} 点赞</span>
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
      width="60%"
      :before-close="handleDialogClose"
      :append-to-body="true"
      :lock-scroll="true"
      :modal-class="'discussion-dialog-modal'"
      class="discussion-dialog"
      :show-close="true"
      :title="' '"
    >
      <div class="reply-dialog-content" v-if="currentDiscussion">
        <!-- 原始讨论部分 -->
        <div class="original-post">
          <div class="post-header">
            <div class="author-info">
              <el-avatar :size="40" :src="currentDiscussion.avatarUrl">{{ currentDiscussion.nickName.charAt(0) }}</el-avatar>
              <div class="author-details">
                <div class="name-badge">
                  <span class="author-name">{{ currentDiscussion.nickName }}</span>
                  <el-tag v-if="currentDiscussion.isTeacher" size="small" type="warning">老师</el-tag>
                </div>
                <span class="post-time">{{ currentDiscussion.createTime }}</span>
              </div>
            </div>
            <div class="post-tags">
              <el-tag v-if="currentDiscussion.isResolved === 1" size="small" type="success">已解决</el-tag>
              <!-- 只在用户自己发布且未解决的讨论中显示三个点图标 -->
              <el-dropdown v-if="Number(currentDiscussion.userId) === Number(userStore.userInfo.id) && currentDiscussion.isResolved === 0">
                <span class="more-actions">
                  <el-icon><MoreFilled /></el-icon>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="markAsResolved(currentDiscussion)">标记为已解决</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
          
          <!-- 讨论标题 -->
          <h2 class="discussion-detail-title">{{ currentDiscussion.title }}</h2>
          
          <div class="post-content">
            <p>{{ currentDiscussion.content }}</p>
          </div>
          
          <!-- 添加点赞按钮 -->
          <div class="post-actions">
            <div 
              class="like-button" 
              @click="handleLike(currentDiscussion)" 
              :class="{ 'liked': currentDiscussion.isLiked }"
            >
              <ThumbsUp class="icon-md like-icon" />
              <span>{{ currentDiscussion.likeCount }} 点赞</span>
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
        
        <div class="discussion-main-content">
          <!-- 回复列表 -->
          <div class="replies-section">
            <h4>全部回复 ({{ discussionReplies.length }})</h4>
            <div class="replies-list">
              <div v-for="reply in discussionReplies" :key="reply.id" class="reply-item">
                <div class="reply-header">
                  <div class="author-info">
                    <el-avatar :size="32" :src="reply.userAvatar || reply.avatarUrl">{{ reply.nickName.charAt(0) }}</el-avatar>
                    <div class="author-details">
                      <div class="name-badge">
                        <span class="author-name">{{ reply.nickName }}</span>
                        <el-tag v-if="reply.isTeacher" size="small" type="warning">老师</el-tag>
                      </div>
                      <span class="post-time">{{ reply.createTime }}</span>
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
                        <el-avatar :size="28" :src="nestedReply.userAvatar || nestedReply.avatarUrl">{{ nestedReply.nickName.charAt(0) }}</el-avatar>
                        <div class="author-details">
                          <div class="name-badge">
                            <span class="author-name">{{ nestedReply.nickName }}</span>
                            <el-tag v-if="nestedReply.isTeacher" size="small" type="warning">老师</el-tag>
                          </div>
                          <span class="post-time">{{ nestedReply.createTime }}</span>
                        </div>
                      </div>
                    </div>
                    <div class="reply-content">
                      <p><span v-if="nestedReply.replyToName" class="reply-to">@{{ nestedReply.replyToName }}</span> {{ nestedReply.content }}</p>
                    </div>
                    <div class="reply-actions">
                      <el-button type="text" size="small" @click="handleNestedReply(nestedReply)">回复</el-button>
                      <el-button type="text" size="small" v-if="nestedReply.nestedReplies && nestedReply.nestedReplies.length > 0" @click="toggleNestedReplies(nestedReply)">
                        {{ nestedReply.showNestedReplies ? '收起回复' : `查看 ${nestedReply.nestedReplies.length} 条回复` }}
                      </el-button>
                    </div>
                    
                    <!-- 递归渲染更深层嵌套回复 -->
                    <div v-if="nestedReply.showNestedReplies && nestedReply.nestedReplies && nestedReply.nestedReplies.length > 0" class="nested-replies deeper">
                      <div v-for="deepReply in nestedReply.nestedReplies" :key="deepReply.id" class="nested-reply-item">
                        <div class="reply-header">
                          <div class="author-info">
                            <el-avatar :size="24" :src="deepReply.userAvatar || deepReply.avatarUrl">{{ deepReply.nickName.charAt(0) }}</el-avatar>
                            <div class="author-details">
                              <div class="name-badge">
                                <span class="author-name">{{ deepReply.nickName }}</span>
                                <el-tag v-if="deepReply.isTeacher" size="small" type="warning">老师</el-tag>
                              </div>
                              <span class="post-time">{{ deepReply.createTime }}</span>
                            </div>
                          </div>
                        </div>
                        <div class="reply-content">
                          <p><span v-if="deepReply.replyToName" class="reply-to">@{{ deepReply.replyToName }}</span> {{ deepReply.content }}</p>
                        </div>
                        <div class="reply-actions">
                          <el-button type="text" size="small" @click="handleNestedReply(deepReply)">回复</el-button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    
    <!-- 发起讨论对话框 -->
    <el-dialog
      v-model="createDialogVisible"
      title="发起新讨论"
      width="60%"
      :before-close="handleCreateDialogClose"
      :append-to-body="true"
      :lock-scroll="true"
      class="create-discussion-dialog"
    >
      <div class="create-discussion-content">
        <el-form :model="newDiscussion" label-position="top">
          <el-form-item label="讨论标题" required>
            <el-input 
              v-model="newDiscussion.title" 
              placeholder="请输入讨论标题，简明扼要描述您的问题或观点"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="讨论内容" required>
            <el-input
              v-model="newDiscussion.content"
              type="textarea"
              :rows="6"
              placeholder="请详细描述您的问题或想法，清晰的表述有助于获得更好的回复"
              maxlength="2000"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="handleCreateDialogClose">取消</el-button>
          <el-button type="primary" @click="submitNewDiscussion" :loading="submitting">
            发布讨论
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch } from 'vue'
import { MessageSquare, Search, Eye, ThumbsUp, Plus, X } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDiscussions, createDiscussion, viewDiscussion, likeDiscussion, getDiscussionReplies, replyDiscussion, resolveDiscussion } from '@/api/discussion'
import { getCourse } from '@/api/course'
import type { DiscussionItem, PageResult, ReplyItem } from "@/types/discussion.ts"
import useUserStore from "@/stores/user.ts"
import { MoreFilled } from '@element-plus/icons-vue'

// 获取路由参数
const route = useRoute();
const courseId = computed(() => route.params.courseId as string);

const userStore = useUserStore()

// 搜索和筛选
const searchQuery = ref('')
const filterType = ref('all')

// 对话框状态
const replyDialogVisible = ref(false)
const currentDiscussion = ref<DiscussionItem | null>(null)
const replyContent = ref('')
const replyingTo = ref('')
const currentReplyParent = ref<ReplyItem | null>(null)

// 讨论列表和分页
const discussions = ref<DiscussionItem[]>([])
const loading = ref(false)
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 新讨论对话框状态
const createDialogVisible = ref(false)
const submitting = ref(false)
const newDiscussion = reactive({
  title: '',
  content: ''
})

// 回复列表
const discussionReplies = ref<ReplyItem[]>([])

// 添加教师ID引用
const courseTeacherId = ref<number | null>(null)

// 获取课程教师信息
const fetchCourseTeacher = async () => {
  try {
    const res = await getCourse(Number(courseId.value))
    if (res && res.teacherId) {
      courseTeacherId.value = res.teacherId
    }
  } catch (error) {
    console.error('获取课程教师信息失败:', error)
  }
}

// 加载讨论列表
const loadDiscussions = async () => {
  loading.value = true
  try {
    // 构建查询参数
    const params: any = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      courseId: Number(courseId.value)
    }
    
    // 添加状态筛选
    if (filterType.value === 'solved') {
      params.status = 1
    } else if (filterType.value === 'unsolved') {
      params.status = 0
    }
    
    // 添加关键词搜索
    if (searchQuery.value) {
      params.keyword = searchQuery.value
    }
    
    const res = await getDiscussions(params)
    
    // 标记教师发布的讨论
    discussions.value = res.list.map(discussion => ({
      ...discussion,
      isTeacher: Boolean(courseTeacherId.value && discussion.userId === courseTeacherId.value)
    }))
    
    // 设置分页信息
    total.value = res.total
  } catch (error) {
    console.error('获取讨论列表失败:', error)
    ElMessage.error('获取讨论列表失败')
  } finally {
    loading.value = false
  }
}

// 监听筛选和搜索变化
const handleFilterChange = () => {
  pageNum.value = 1 // 重置到第一页
  loadDiscussions()
}

// 监听搜索关键词变化
const handleSearchChange = () => {
  pageNum.value = 1 // 重置到第一页
  loadDiscussions()
}

// 监听筛选条件变化
watch([filterType], () => {
  handleFilterChange()
}, { deep: true })

// 监听搜索关键词变化，添加防抖
let searchTimer: any = null
watch([searchQuery], () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    handleSearchChange()
  }, 500)
}, { deep: true })

// 页面加载时获取数据
onMounted(() => {
  loadDiscussions()
  fetchCourseTeacher() // 获取教师ID
})

// 打开回复对话框
const openReplyDialog = async (discussion: DiscussionItem) => {
  // 标记原始讨论是否来自教师
  currentDiscussion.value = {
    ...discussion,
    isTeacher: Boolean(courseTeacherId.value && discussion.userId === courseTeacherId.value)
  }
  replyDialogVisible.value = true
  replyContent.value = ''
  replyingTo.value = ''
  currentReplyParent.value = null
  
  // 记录用户查看讨论
  try {
    await viewDiscussion({
      discussionId: discussion.id,
      userId: userStore.userInfo.id
    })
  } catch (error) {
    console.error('记录查看讨论失败:', error)
  }
  
  // 加载讨论的回复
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
const handleNestedReply = (reply: ReplyItem, parent: ReplyItem | null = null) => {
  replyingTo.value = reply.nickName
  // 始终使用当前点击"回复"的那条评论作为父评论，无论它在嵌套结构中的位置
  currentReplyParent.value = reply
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
const toggleNestedReplies = (reply: ReplyItem) => {
  reply.showNestedReplies = !reply.showNestedReplies
}

// 加载讨论回复
const loadDiscussionReplies = async (discussionId: number) => {
  try {
    const res = await getDiscussionReplies({
      discussionId: discussionId,
      pageNum: 1,
      pageSize: 50 // 可以根据需要调整
    })
    
    // 为每个回复添加UI需要的属性并处理兼容性
    discussionReplies.value = res.list.map(processReplyData);
  } catch (error) {
    console.error('获取讨论回复失败:', error)
    ElMessage.error('获取讨论回复失败')
    discussionReplies.value = []
  }
}

// 修改处理回复数据的函数，标记教师回复
const processReplyData = (reply: any) => {
  const processedReply = {
    ...reply,
    showNestedReplies: true, // 默认展开回复
    avatarUrl: reply.userAvatar, // 兼容前端使用
    isTeacher: courseTeacherId.value && reply.userId === courseTeacherId.value // 根据教师ID标记教师回复
  };
  
  // 递归处理嵌套回复
  if (reply.nestedReplies && reply.nestedReplies.length > 0) {
    processedReply.nestedReplies = reply.nestedReplies.map((nested: any) => {
      return processReplyData({
        ...nested,
        replyToName: reply.nickName, // 设置回复目标名称
        isTeacher: courseTeacherId.value && nested.userId === courseTeacherId.value // 递归时也要标记教师回复
      });
    });
  } else {
    processedReply.nestedReplies = [];
  }
  
  return processedReply;
}

// 提交回复
const submitReply = async () => {
  if (!replyContent.value.trim()) return
  
  try {
    // 构建回复参数
    const params: {
      discussionId: number;
      userId: number;
      content: string;
      replyId?: number;
    } = {
      discussionId: currentDiscussion.value?.id || 0,
      userId: userStore.userInfo.id, // 始终使用当前登录用户ID
      content: replyContent.value
    }
    
    // 如果是回复某条回复，添加replyId
    if (replyingTo.value && currentReplyParent.value) {
      params.replyId = currentReplyParent.value.id
    }
    
    // 调用回复API
    const result = await replyDiscussion(params)
    
    if (result) {
      ElMessage.success('回复成功')
      
      // 重新加载讨论回复
      if (currentDiscussion.value) {
        await loadDiscussionReplies(currentDiscussion.value.id)
        
        // 更新讨论的回复计数
        currentDiscussion.value.repliesCount += 1
        
        // 更新原始讨论列表中的计数
        const discussion = discussions.value.find(d => d.id === currentDiscussion.value?.id)
        if (discussion) {
          discussion.repliesCount += 1
        }
      }
      
      // 重置回复状态
      replyContent.value = ''
      replyingTo.value = ''
      currentReplyParent.value = null
    } else {
      ElMessage.error('回复失败')
    }
  } catch (error) {
    console.error('提交回复失败:', error)
    ElMessage.error('提交回复失败')
  }
}

// 根据筛选条件过滤讨论
const filteredDiscussions = computed(() => {
  return discussions.value
})

// 打开发起讨论对话框
const openCreateDialog = () => {
  createDialogVisible.value = true
  // 重置表单
  newDiscussion.title = ''
  newDiscussion.content = ''
}

// 处理关闭发起讨论对话框
const handleCreateDialogClose = () => {
  createDialogVisible.value = false
}

// 提交新讨论
const submitNewDiscussion = async () => {
  // 表单验证
  if (!newDiscussion.title.trim()) {
    ElMessage.warning('请输入讨论标题')
    return
  }
  
  if (!newDiscussion.content.trim()) {
    ElMessage.warning('请输入讨论内容')
    return
  }
  
  submitting.value = true
  try {
    // 调用创建讨论API
    await createDiscussion({
      courseId: Number(courseId.value),
      userId: userStore.userInfo.id,
      title: newDiscussion.title,
      content: newDiscussion.content
    })
    
    // 关闭对话框
    createDialogVisible.value = false
    
    // 提示成功
    ElMessage.success('讨论发布成功')
    
    // 重新加载讨论列表
    loadDiscussions()
  } catch (error) {
    console.error('发布讨论失败:', error)
    ElMessage.error('发布讨论失败，请稍后再试')
  } finally {
    submitting.value = false
  }
}

// 处理点赞
const handleLike = async (discussion: DiscussionItem) => {
  try {
    // 禁用点赞按钮，防止重复点击
    const currentIsLiked = discussion.isLiked
    
    // 乐观更新UI
    if (currentIsLiked) {
      discussion.likeCount = Math.max(0, discussion.likeCount - 1)
    } else {
      discussion.likeCount++
    }
    discussion.isLiked = !currentIsLiked
    
    // 调用API
    await likeDiscussion({
      discussionId: discussion.id,
      userId: userStore.userInfo.id
    })
    
    // 如果API调用成功，状态已经更新，不需要其他操作
  } catch (error) {
    console.error('点赞操作失败:', error)
    ElMessage.error('点赞操作失败')
    
    // 恢复原状态（API失败回滚）
    if (discussion.isLiked) {
      discussion.likeCount = Math.max(0, discussion.likeCount - 1)
    } else {
      discussion.likeCount++
    }
    discussion.isLiked = !discussion.isLiked
  }
}

// 标记讨论为已解决
const markAsResolved = async (discussion: DiscussionItem) => {
  try {
    ElMessageBox.confirm('确定要将该讨论标记为已解决吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }).then(async () => {
        await resolveDiscussion(discussion.id)
    }
    ).catch(() => {
      // 用户取消操作
    }).finally(() => {
       loadDiscussions()
    })
  } catch (error) {
    console.error('标记讨论为已解决失败:', error)
    ElMessage.error('操作失败')
  } finally {
    await loadDiscussions()
  }
}
</script>

<style>
/* 全局样式，不使用scoped，确保能覆盖Element Plus的样式 */
.el-overlay {
  overflow: hidden !important;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000 !important;
}

body.el-popup-parent--hidden {
  overflow: hidden !important;
  position: static !important;
  width: auto !important;
  padding-right: 0 !important;
}

.discussion-dialog :deep(.el-dialog) {
  margin: 0 !important;
  position: absolute !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  max-width: 800px !important;
  width: 100% !important;
  height: 100% !important;
  border-radius: 0;
  display: flex;
  flex-direction: column;
}

.discussion-dialog :deep(.el-dialog__header) {
  padding: 12px 20px;
  margin: 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
  flex-shrink: 0;
}

.discussion-dialog :deep(.el-dialog__body) {
  padding: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.discussion-dialog :deep(.el-dialog__title) {
  display: none;
}

.create-discussion-dialog :deep(.el-dialog) {
  margin: 0 !important;
  position: absolute !important;
  top: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  left: 0 !important;
  max-width: 800px !important;
  width: 100% !important;
  height: 100% !important;
  border-radius: 0;
  display: flex;
  flex-direction: column;
}

.create-discussion-dialog :deep(.el-dialog__body) {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.create-discussion-dialog :deep(.el-dialog__title) {
  font-size: 18px;
  font-weight: 600;
}
</style>

<style scoped>
.discussion-container {
  max-width: 1600px;
  min-width: 1200px;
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
  cursor: pointer;
  transition: all 0.3s ease;
}

.meta-item:hover {
  color: var(--el-color-primary);
}

.meta-item.liked {
  color: var(--el-color-danger);
}

.like-icon {
  transition: transform 0.3s ease;
}

.liked .like-icon {
  transform: scale(1.2);
  fill: var(--el-color-danger);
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
  width: 100%;
  height: 100%;
}

.reply-dialog-content {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.original-post {
  padding: 20px;
  background-color: #fff;
  border-bottom: 1px solid var(--el-border-color);
  flex-shrink: 0;
  z-index: 10;
}

.discussion-main-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.replies-section {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px;
}

.replies-list {
  padding: 10px 0;
}

.reply-item {
  padding: 15px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.reply-editor {
  padding: 20px;
  background-color: #f7f9fc;
  border-top: 1px solid var(--el-border-color);
  flex-shrink: 0;
  z-index: 10;
}

.nested-replies {
  margin-left: 25px;
  padding-left: 15px;
  border-left: 2px solid var(--el-border-color-lighter);
  margin-top: 10px;
}

.nested-replies.deeper {
  margin-left: 20px;
  padding-left: 10px;
}

.nested-reply-item {
  padding: 10px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.reply-to {
  color: var(--el-color-primary);
  font-weight: 500;
  margin-right: 4px;
}

/* 创建讨论对话框样式 */
.create-discussion-content {
  padding: 0;
  width: 100%;
}

@media (max-width: 768px) {
  /* 移动设备上的对话框样式 */
  :deep(.el-dialog) {
    width: 100% !important;
    max-width: none !important;
  }
}

/* 回复对话框样式 */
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
  font-size: 15px;
  color: var(--el-text-color-primary);
  padding-right: 5px;
}

.post-time {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.post-actions {
  display: flex;
  margin-top: 16px;
  border-top: 1px solid var(--el-border-color-lighter);
  padding-top: 16px;
}

.replies-section h4 {
  font-size: 16px;
  margin: 15px 0;
  font-weight: 600;
}

.reply-editor h4 {
  font-size: 16px;
  margin-bottom: 8px;
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

/* 发起讨论对话框 */
.create-discussion-dialog {
  display: flex;
  width: 100%;
  height: 100%;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 点赞按钮样式 */
.like-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.like-button:hover {
  background-color: var(--el-fill-color-light);
}

.like-button.liked {
  color: var(--el-color-danger);
}

.icon-md {
  width: 18px;
  height: 18px;
}

.more-actions {
  cursor: pointer;
  color: var(--el-text-color-secondary);
  display: flex;
  align-items: center;
  margin-left: 8px;
  font-size: 18px;
  padding: 5px;
  border-radius: 50%;
  background-color: var(--el-fill-color-light);
}

.more-actions:hover {
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
}

.discussion-tags, .post-tags {
  display: flex;
  align-items: center;
}

/* 讨论卡片右上角的 dropdown 图标 */
.discussion-card .more-actions {
  padding: 4px;
}

/* 讨论详情中的 dropdown 图标 */
.post-header .more-actions {
  padding: 4px;
}

.discussion-detail-title {
  font-size: 20px;
  font-weight: 600;
  margin: 16px 0;
  color: var(--el-text-color-primary);
}

@media (max-width: 768px) {
  /* 调整移动设备上的样式 */
  .discussion-container {
    min-width: auto;
    width: 100%;
    padding: 15px;
  }
  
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
  
  .original-post {
    padding: 15px;
  }
  
  .replies-section {
    padding: 0 15px;
  }
  
  .reply-editor {
    padding: 15px;
  }
  
  .discussion-detail-title {
    font-size: 18px;
    margin: 12px 0;
  }
}
</style> 
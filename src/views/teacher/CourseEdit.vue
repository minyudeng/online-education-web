<template>
  <div class="course-edit">
    <div class="course-edit-header">
      <div class="course-basic-info">
        <div class="course-cover-large">
          <img :src="course.coverUrl" :alt="course.title" />
          <button class="btn btn-icon edit-cover" @click="triggerCoverUpload">
            <camera-icon />
          </button>
          <input
            type="file"
            ref="coverUploadInput"
            style="display: none"
            accept="image/*"
            @change="handleCoverUpload"
          />
        </div>
        <div class="course-title-section">
          <input
            type="text"
            v-model="course.title"
            class="course-title-input"
            placeholder="课程标题"
          />
          <textarea
            v-model="course.description"
            class="course-desc-input"
            placeholder="课程简介..."
            rows="3"
          ></textarea>
          <div class="course-status-controls">
            <span class="status-label" :class="course.status">
              {{ getStatusText(course.status) }}
            </span>
            <button
              v-if="course.status === 'draft'"
              class="btn btn-success"
              @click="publishCourse"
            >
              <send-icon class="icon-small" />
              发布课程
            </button>
            <button
              v-if="course.status === 'published'"
              class="btn btn-warning"
              @click="unpublishCourse"
            >
              <archive-icon class="icon-small" />
              下架课程
            </button>
            <button
              v-if="course.status === 'unpublished'"
              class="btn btn-success"
              @click="publishCourse"
            >
              <send-icon class="icon-small" />
              重新发布
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="course-edit-tabs">
      <div
        v-for="tab in courseTabs"
        :key="tab.key"
        class="tab"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </div>
    </div>

    <!-- 章节管理 -->
    <div v-if="activeTab === 'chapters'" class="chapters-container">
      <div class="chapters-header">
        <h3>课程章节</h3>
        <button class="btn btn-primary" @click="addNewChapter">
          <plus-icon class="icon-small" />
          添加章节
        </button>
      </div>

      <div class="chapters-list">
        <div v-for="(chapter, chapterIndex) in course.chapters" :key="chapter.id" class="chapter-item">
          <div class="chapter-header" @click="toggleChapter(chapter.id)">
            <div class="chapter-title">
              <chevron-down-icon v-if="expandedChapters.includes(chapter.id)" class="icon-small" />
              <chevron-right-icon v-else class="icon-small" />
              <span class="chapter-number">第{{ chapterIndex + 1 }}章</span>
              <input
                type="text"
                v-model="chapter.title"
                class="chapter-title-input"
                @click.stop
              />
            </div>
            <div class="chapter-actions">
              <button class="btn btn-icon" @click.stop="moveChapter(chapterIndex, -1)" :disabled="chapterIndex === 0">
                <arrow-up-icon class="icon-small" />
              </button>
              <button class="btn btn-icon" @click.stop="moveChapter(chapterIndex, 1)" :disabled="chapterIndex === course.chapters.length - 1">
                <arrow-down-icon class="icon-small" />
              </button>
              <button class="btn btn-icon" @click.stop="addSection(chapter.id)">
                <plus-icon class="icon-small" />
              </button>
              <button class="btn btn-icon text-danger" @click.stop="deleteChapter(chapter.id)">
                <trash-icon class="icon-small" />
              </button>
            </div>
          </div>

          <div v-if="expandedChapters.includes(chapter.id)" class="sections-list">
            <div
              v-for="(section, sectionIndex) in chapter.sections"
              :key="section.id"
              class="section-item"
            >
              <div class="section-info">
                <span class="section-number">{{ chapterIndex + 1 }}.{{ sectionIndex + 1 }}</span>
                <input
                  type="text"
                  v-model="section.title"
                  class="section-title-input"
                />
                <div class="section-type">
                  <video-icon v-if="section.type === 'video'" class="icon-small" />
                  <file-text-icon v-else-if="section.type === 'document'" class="icon-small" />
                  <file-icon v-else class="icon-small" />
                </div>
                <div class="section-paid-status">
                  <span
                    class="status-badge"
                    :class="section.isFree ? 'free' : 'paid'"
                    @click="toggleSectionPaidStatus(chapter.id, section.id)"
                  >
                    {{ section.isFree ? '免费' : '付费' }}
                  </span>
                </div>
              </div>
              <div class="section-actions">
                <button class="btn btn-icon" @click="moveSection(chapter.id, sectionIndex, -1)" :disabled="sectionIndex === 0">
                  <arrow-up-icon class="icon-small" />
                </button>
                <button class="btn btn-icon" @click="moveSection(chapter.id, sectionIndex, 1)" :disabled="sectionIndex === chapter.sections.length - 1">
                  <arrow-down-icon class="icon-small" />
                </button>
                <button class="btn btn-icon" @click="uploadSectionContent(chapter.id, section.id)">
                  <upload-icon class="icon-small" />
                </button>
                <button class="btn btn-icon text-danger" @click="deleteSection(chapter.id, section.id)">
                  <trash-icon class="icon-small" />
                </button>
              </div>
            </div>

            <div v-if="chapter.sections.length === 0" class="empty-sections">
              <file-plus-icon class="empty-icon" />
              <p>暂无小节，点击"+"添加小节</p>
            </div>
          </div>
        </div>

        <div v-if="course.chapters.length === 0" class="empty-chapters">
          <book-open-icon class="empty-icon" />
          <p>暂无章节，点击"添加章节"开始创建</p>
        </div>
      </div>
    </div>

    <!-- 这里可以添加其他标签页，例如学生管理、作业管理等 -->
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Camera as CameraIcon,
  Send as SendIcon,
  Archive as ArchiveIcon,
  ChevronDown as ChevronDownIcon,
  ChevronRight as ChevronRightIcon,
  ArrowUp as ArrowUpIcon,
  ArrowDown as ArrowDownIcon,
  Plus as PlusIcon,
  Trash as TrashIcon,
  Video as VideoIcon,
  FileText as FileTextIcon,
  File as FileIcon,
  Upload as UploadIcon,
  FilePlus as FilePlusIcon,
  BookOpen as BookOpenIcon
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const coverUploadInput = ref<HTMLInputElement | null>(null);

// 获取课程ID
const courseId = parseInt(route.params.id as string);

// 课程标签页
const courseTabs = ref([
  { key: 'chapters', label: '章节管理' },
  { key: 'students', label: '学生管理' },
  { key: 'assignments', label: '作业管理' },
  { key: 'chat', label: '课程群聊' },
  { key: 'settings', label: '课程设置' }
]);
const activeTab = ref('chapters');

// 章节展开状态
const expandedChapters = ref<number[]>([]);

// 模拟课程数据
const course = ref<any>({
  id: 0,
  title: '',
  description: '',
  coverUrl: '',
  status: 'draft',
  chapters: []
});

// 获取状态文本
const getStatusText = (status: string) => {
  if (status === 'draft') return '草稿';
  if (status === 'published') return '已发布';
  if (status === 'unpublished') return '已下架';
  return '';
};

// 在组件挂载时获取课程数据
onMounted(async () => {
  // 实际项目中，这里应该从API获取课程数据
  // 模拟数据
  if (courseId === 1) {
    course.value = {
      id: 1,
      title: 'Vue 3 从入门到精通',
      description: '全面学习Vue 3的核心概念和高级特性，掌握现代前端开发技能。',
      coverUrl: '/placeholder.svg?height=200&width=350',
      status: 'published',
      chapters: [
        {
          id: 101,
          title: 'Vue 3 基础入门',
          sections: [
            { id: 1001, title: 'Vue 3 介绍', type: 'video', isFree: true },
            { id: 1002, title: '安装与配置', type: 'document', isFree: true },
            { id: 1003, title: '组件基础', type: 'video', isFree: false }
          ]
        },
        {
          id: 102,
          title: '响应式系统',
          sections: [
            { id: 1004, title: 'Composition API', type: 'video', isFree: false },
            { id: 1005, title: 'Reactive 与 Ref', type: 'video', isFree: false }
          ]
        }
      ]
    };
  } else if (courseId === 2) {
    course.value = {
      id: 2,
      title: 'TypeScript 实战指南',
      description: '从零开始学习TypeScript，掌握类型系统，提升代码质量和开发效率。',
      coverUrl: '/placeholder.svg?height=200&width=350',
      status: 'draft',
      chapters: []
    };
  } else if (courseId === 3) {
    course.value = {
      id: 3,
      title: 'React 全栈开发',
      description: '学习React生态系统，从前端到后端，打造完整的全栈应用。',
      coverUrl: '/placeholder.svg?height=200&width=350',
      status: 'unpublished',
      chapters: []
    };
  }

  // 默认展开所有章节
  expandedChapters.value = course.value.chapters.map((chapter: any) => chapter.id);
});

// 添加新章节
const addNewChapter = () => {
  const newChapterId = Date.now();
  course.value.chapters.push({
    id: newChapterId,
    title: '新章节',
    sections: []
  });
  expandedChapters.value.push(newChapterId);
};

// 删除章节
const deleteChapter = (chapterId: number) => {
  const index = course.value.chapters.findIndex((chapter: any) => chapter.id === chapterId);
  if (index > -1) {
    course.value.chapters.splice(index, 1);
    const expandedIndex = expandedChapters.value.indexOf(chapterId);
    if (expandedIndex > -1) {
      expandedChapters.value.splice(expandedIndex, 1);
    }
  }
};

// 移动章节
const moveChapter = (index: number, direction: number) => {
  if ((direction < 0 && index === 0) || (direction > 0 && index === course.value.chapters.length - 1)) {
    return;
  }

  const newIndex = index + direction;
  const temp = course.value.chapters[index];
  course.value.chapters[index] = course.value.chapters[newIndex];
  course.value.chapters[newIndex] = temp;
};

// 添加小节
const addSection = (chapterId: number) => {
  const chapter = course.value.chapters.find((c: any) => c.id === chapterId);
  if (chapter) {
    chapter.sections.push({
      id: Date.now(),
      title: '新小节',
      type: 'video',
      isFree: false
    });
  }
};

// 删除小节
const deleteSection = (chapterId: number, sectionId: number) => {
  const chapter = course.value.chapters.find((c: any) => c.id === chapterId);
  if (chapter) {
    const index = chapter.sections.findIndex((section: any) => section.id === sectionId);
    if (index > -1) {
      chapter.sections.splice(index, 1);
    }
  }
};

// 移动小节
const moveSection = (chapterId: number, index: number, direction: number) => {
  const chapter = course.value.chapters.find((c: any) => c.id === chapterId);
  if (!chapter) return;

  if ((direction < 0 && index === 0) || (direction > 0 && index === chapter.sections.length - 1)) {
    return;
  }

  const newIndex = index + direction;
  const temp = chapter.sections[index];
  chapter.sections[index] = chapter.sections[newIndex];
  chapter.sections[newIndex] = temp;
};

// 切换小节付费状态
const toggleSectionPaidStatus = (chapterId: number, sectionId: number) => {
  const chapter = course.value.chapters.find((c: any) => c.id === chapterId);
  if (chapter) {
    const section = chapter.sections.find((s: any) => s.id === sectionId);
    if (section) {
      section.isFree = !section.isFree;
    }
  }
};

// 上传小节内容
const uploadSectionContent = (chapterId: number, sectionId: number) => {
  // 实际项目中，这里应该打开上传对话框
  alert('上传功能将在实际项目中实现');
};

// 切换章节展开状态
const toggleChapter = (chapterId: number) => {
  const index = expandedChapters.value.indexOf(chapterId);
  if (index > -1) {
    expandedChapters.value.splice(index, 1);
  } else {
    expandedChapters.value.push(chapterId);
  }
};

// 上传课程封面
const triggerCoverUpload = () => {
  if (coverUploadInput.value) {
    coverUploadInput.value.click();
  }
};

const handleCoverUpload = (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const file = input.files[0];
    // 实际项目中，这里应该上传文件到服务器
    // 这里仅做演示，使用本地URL
    course.value.coverUrl = URL.createObjectURL(file);
  }
};

// 发布课程
const publishCourse = () => {
  course.value.status = 'published';
};

// 下架课程
const unpublishCourse = () => {
  course.value.status = 'unpublished';
};
</script>

<style scoped>
.course-edit {
  padding: 30px;
}

.course-edit-header {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.course-basic-info {
  display: flex;
  gap: 20px;
}

.course-cover-large {
  width: 240px;
  height: 135px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.course-cover-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.edit-cover {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background-color: rgba(255, 255, 255, 0.8);
  color: #4a5568;
}

.course-title-section {
  flex: 1;
}

.course-title-input {
  width: 100%;
  font-size: 24px;
  font-weight: 600;
  border: none;
  outline: none;
  padding: 0;
  margin-bottom: 10px;
}

.course-desc-input {
  width: 100%;
  border: none;
  outline: none;
  resize: none;
  font-size: 14px;
  color: #718096;
  padding: 0;
  margin-bottom: 20px;
  font-family: inherit;
}

.course-status-controls {
  display: flex;
  align-items: center;
  gap: 15px;
}

.status-label {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.status-label.draft {
  background-color: #e2e8f0;
  color: #4a5568;
}

.status-label.published {
  background-color: #c6f6d5;
  color: #2f855a;
}

.status-label.unpublished {
  background-color: #fed7d7;
  color: #c53030;
}

.course-edit-tabs {
  display: flex;
  background: white;
  border-radius: 12px 12px 0 0;
  overflow: hidden;
  margin-bottom: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tab {
  padding: 15px 20px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  border-bottom: 2px solid transparent;
}

.tab:hover {
  background-color: #f7fafc;
}

.tab.active {
  border-bottom-color: #4fd1c5;
  color: #4fd1c5;
}

.chapters-container {
  background: white;
  border-radius: 0 0 12px 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.chapters-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chapters-header h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.chapters-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.chapter-item {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.chapter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background-color: #f7fafc;
  cursor: pointer;
}

.chapter-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chapter-number {
  font-weight: 600;
  color: #4a5568;
}

.chapter-title-input {
  border: none;
  background: transparent;
  font-size: 15px;
  font-weight: 500;
  outline: none;
  padding: 0;
  width: 300px;
}

.chapter-actions {
  display: flex;
  gap: 5px;
}

.sections-list {
  padding: 0 15px 15px 40px;
}

.section-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  border-bottom: 1px solid #eaeaea;
}

.section-item:last-child {
  border-bottom: none;
}

.section-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.section-number {
  font-size: 14px;
  color: #718096;
  width: 40px;
}

.section-title-input {
  border: none;
  background: transparent;
  font-size: 14px;
  outline: none;
  padding: 0;
  flex: 1;
}

.section-type {
  display: flex;
  align-items: center;
  color: #718096;
}

.section-paid-status {
  margin-left: 10px;
}

.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 12px;
  cursor: pointer;
}

.status-badge.free {
  background-color: #c6f6d5;
  color: #2f855a;
}

.status-badge.paid {
  background-color: #bee3f8;
  color: #2c5282;
}

.section-actions {
  display: flex;
  gap: 5px;
}

.empty-sections, .empty-chapters {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  color: #a0aec0;
}

.empty-icon {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  opacity: 0.5;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.3s;
  cursor: pointer;
  border: none;
  outline: none;
  background: none;
}

.btn-primary {
  background-color: #4fd1c5;
  color: white;
  padding: 0 16px;
  height: 40px;
}

.btn-primary:hover {
  background-color: #38b2ac;
}

.btn-success {
  background-color: #48bb78;
  color: white;
  padding: 0 16px;
  height: 36px;
}

.btn-success:hover {
  background-color: #38a169;
}

.btn-warning {
  background-color: #ed8936;
  color: white;
  padding: 0 16px;
  height: 36px;
}

.btn-warning:hover {
  background-color: #dd6b20;
}

.btn-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  position: relative;
}

.btn-icon:hover {
  background-color: #f7fafc;
}

.icon-small {
  width: 18px;
  height: 18px;
  margin-right: 6px;
}

.text-danger {
  color: #e53e3e;
}

/* 响应式样式 */
@media (max-width: 768px) {
  .course-basic-info {
    flex-direction: column;
  }

  .course-cover-large {
    width: 100%;
    height: 180px;
  }
}
</style>
</code_block_to_apply_changes_from>
</rewritten_file>
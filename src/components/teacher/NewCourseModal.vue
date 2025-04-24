<template>
  <div class="modal-overlay">
    <div class="modal">
      <div class="modal-header">
        <h3>创建新课程</h3>
        <button class="btn btn-icon" @click="$emit('close')">
          <x-icon />
        </button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>课程标题</label>
          <input type="text" v-model="newCourse.title" placeholder="输入课程标题" />
        </div>
        <div class="form-group">
          <label>课程简介</label>
          <textarea v-model="newCourse.description" placeholder="输入课程简介" rows="3"></textarea>
        </div>
        <div class="form-group">
          <label>课程封面</label>
          <div class="cover-upload">
            <div v-if="newCourse.coverUrl" class="cover-preview">
              <img :src="newCourse.coverUrl" alt="课程封面" />
              <button class="btn btn-icon btn-remove" @click="newCourse.coverUrl = ''">
                <x-icon />
              </button>
            </div>
            <div v-else class="cover-placeholder" @click="triggerCoverUpload">
              <upload-cloud-icon class="upload-icon" />
              <p>点击上传封面图片</p>
              <span>建议尺寸: 1280 x 720</span>
            </div>
            <input
              type="file"
              ref="coverUploadInput"
              style="display: none"
              accept="image/*"
              @change="handleCoverUpload"
            />
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-text" @click="$emit('close')">取消</button>
        <button class="btn btn-primary" @click="createCourse">创建</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { X as XIcon, UploadCloud as UploadCloudIcon } from 'lucide-vue-next';

// 定义事件
const emit = defineEmits(['close', 'course-created']);

// 新课程数据
const newCourse = ref({
  title: '',
  description: '',
  coverUrl: ''
});

// 文件上传相关
const coverUploadInput = ref<HTMLInputElement | null>(null);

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
    newCourse.value.coverUrl = URL.createObjectURL(file);
  }
};

// 创建课程
const createCourse = () => {
  if (!newCourse.value.title) {
    alert('请输入课程标题');
    return;
  }

  const courseId = Date.now();
  const course = {
    id: courseId,
    title: newCourse.value.title,
    description: newCourse.value.description || '暂无描述',
    coverUrl: newCourse.value.coverUrl || '/placeholder.svg?height=200&width=350',
    status: 'draft',
    chaptersCount: 0,
    studentsCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    chapters: [],
    students: [],
    assignments: []
  };

  // 发出创建课程事件
  // 实际项目中，这里应该调用API创建课程
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  emit('course-created', course as any);
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: white;
  border-radius: 12px;
  width: 500px;
  max-width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 8px;
}

.form-group input, .form-group textarea {
  width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 14px;
  outline: none;
  transition: all 0.3s;
}

.form-group input:focus, .form-group textarea:focus {
  border-color: #4fd1c5;
  box-shadow: 0 0 0 3px rgba(79, 209, 197, 0.2);
}

.cover-upload {
  border: 2px dashed #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.cover-preview {
  position: relative;
  height: 180px;
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.btn-remove {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(255, 255, 255, 0.8);
  color: #e53e3e;
}

.cover-placeholder {
  height: 180px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: #f7fafc;
}

.cover-placeholder:hover {
  background-color: #e6fffa;
}

.upload-icon {
  width: 48px;
  height: 48px;
  color: #4fd1c5;
  margin-bottom: 12px;
}

.cover-placeholder p {
  font-weight: 500;
  margin: 0 0 4px 0;
}

.cover-placeholder span {
  font-size: 12px;
  color: #718096;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid #e2e8f0;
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

.btn-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  position: relative;
}

.btn-icon:hover {
  background-color: #f7fafc;
}

.btn-text {
  color: #718096;
  padding: 8px 12px;
  font-size: 14px;
}

.btn-text:hover {
  background-color: #f7fafc;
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
</style>

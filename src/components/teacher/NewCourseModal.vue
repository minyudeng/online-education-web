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
          <div v-if="errors.title" class="error-msg">{{ errors.title }}</div>
        </div>
        <div class="form-group">
          <label>课程简介</label>
          <textarea v-model="newCourse.description" placeholder="输入课程简介" rows="3"></textarea>
          <div v-if="errors.description" class="error-msg">{{ errors.description }}</div>
        </div>
        <div class="form-group">
          <label>课程分类</label>
          <div class="category-select">
            <el-select 
              v-model="newCourse.categoryId" 
              :placeholder="loadingCategories ? '加载中...' : '输入关键词搜索分类'" 
              class="category-dropdown"
              filterable
              clearable
              :filter-method="filterCategories">
              <el-option 
                v-for="category in displayCategories" 
                :key="category.id" 
                :label="category.name" 
                :value="category.id"
              />
            </el-select>
          </div>
          <div v-if="errors.category" class="error-msg">{{ errors.category }}</div>
        </div>
        <div class="form-group">
          <label>课程价格</label>
          <input type="number" v-model="newCourse.price" placeholder="输入课程价格" min="0" />
          <div v-if="errors.price" class="error-msg">{{ errors.price }}</div>
        </div>
        <div class="form-group">
          <label>难度级别</label>
          <div class="level-options">
            <div class="level-option">
              <input type="radio" id="level-1" v-model="newCourse.level" :value="1" />
              <label for="level-1">入门</label>
            </div>
            <div class="level-option">
              <input type="radio" id="level-2" v-model="newCourse.level" :value="2" />
              <label for="level-2">初级</label>
            </div>
            <div class="level-option">
              <input type="radio" id="level-3" v-model="newCourse.level" :value="3" />
              <label for="level-3">中级</label>
            </div>
            <div class="level-option">
              <input type="radio" id="level-4" v-model="newCourse.level" :value="4" />
              <label for="level-4">高级</label>
            </div>
          </div>
          <div v-if="errors.level" class="error-msg">{{ errors.level }}</div>
        </div>
        <div class="form-group">
          <label>课程封面</label>
          <div class="cover-upload">
            <div v-if="newCourse.coverUrl" class="cover-preview">
              <img :src="newCourse.coverUrl" alt="课程封面" />
              <button class="btn btn-icon btn-remove" @click="removeCover">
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
          <div v-if="errors.cover" class="error-msg">{{ errors.cover }}</div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-text" @click="$emit('close')" :disabled="isSubmitting">取消</button>
        <button class="btn btn-primary" @click="createCourse" :disabled="isSubmitting">
          <span v-if="isSubmitting">创建中...</span>
          <span v-else>创建</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { X as XIcon, UploadCloud as UploadCloudIcon } from 'lucide-vue-next';
import {FileBizType, uploadFile} from '@/api/upload';
import { createCourseApi } from '@/api/course.ts';
import { getCategoryTree } from '@/api/course-category.ts';
import { ElMessage } from 'element-plus';
import type { createCourse } from '@/types/course';
import type { CourseCategory } from '@/api/course-category';

// 定义事件
const emit = defineEmits(['close', 'course-created']);

// 课程分类数据
const categoryOptions = ref<CourseCategory[]>([]);
const displayCategories = ref<CourseCategory[]>([]);
const loadingCategories = ref(false);
const searchQuery = ref('');

// 新课程数据
const newCourse = reactive({
  title: '',
  description: '',
  coverUrl: '',
  price: 0,
  categoryId: undefined as number | undefined,
  level: 1 // 默认为入门级别
});

// 表单验证错误
const errors = reactive({
  title: '',
  description: '',
  price: '',
  cover: '',
  level: '',
  category: ''
});

// 文件上传相关
const coverUploadInput = ref<HTMLInputElement | null>(null);
const coverFile = ref<File | null>(null);
const isSubmitting = ref(false);

// 根据输入筛选分类
const filterCategories = (query: string) => {
  searchQuery.value = query;
  if (query === '') {
    displayCategories.value = categoryOptions.value;
  } else {
    displayCategories.value = categoryOptions.value.filter(
      item => item.name.toLowerCase().includes(query.toLowerCase())
    );
  }
};

// 加载课程分类
const fetchCategories = async () => {
  loadingCategories.value = true;
  try {
    const data = await getCategoryTree();
    // 将树结构扁平化为选项列表
    categoryOptions.value = flattenCategoryTree(data);
    displayCategories.value = categoryOptions.value;
  } catch (error) {
    console.error('获取课程分类失败:', error);
    ElMessage.error('获取课程分类失败，请刷新重试');
  } finally {
    loadingCategories.value = false;
  }
};

// 扁平化分类树为一维数组，添加缩进标识符
const flattenCategoryTree = (categories: CourseCategory[], level: number = 0): CourseCategory[] => {
  let result: CourseCategory[] = [];
  
  categories.forEach(category => {
    // 添加前缀以显示层级关系
    const prefix = level > 0 ? '　'.repeat(level) + '└ ' : '';
    result.push({
      ...category,
      name: prefix + category.name
    });
    
    // 如果有子分类，递归添加
    if (category.children && category.children.length > 0) {
      result = result.concat(flattenCategoryTree(category.children, level + 1));
    }
  });
  
  return result;
};

// 初始化时加载分类
onMounted(() => {
  fetchCategories();
});

const triggerCoverUpload = () => {
  if (coverUploadInput.value) {
    coverUploadInput.value.click();
  }
};

const removeCover = () => {
  newCourse.coverUrl = '';
  coverFile.value = null;
};

const handleCoverUpload = (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files[0]) {
    const file = input.files[0];
    coverFile.value = file;
    
    // 显示图片预览
    newCourse.coverUrl = URL.createObjectURL(file);
    
    // 清除错误
    errors.cover = '';
  }
};

// 表单验证
const validateForm = (): boolean => {
  // 重置所有错误
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = '';
  });
  
  let isValid = true;
  
  // 验证标题
  if (!newCourse.title.trim()) {
    errors.title = '请输入课程标题';
    isValid = false;
  } else if (newCourse.title.trim().length > 50) {
    errors.title = '课程标题不能超过50个字符';
    isValid = false;
  }
  
  // 验证描述
  if (!newCourse.description.trim()) {
    errors.description = '请输入课程简介';
    isValid = false;
  }
  
  // 验证分类
  if (!newCourse.categoryId) {
    errors.category = '请选择课程分类';
    isValid = false;
  }
  
  // 验证价格
  if (newCourse.price < 0) {
    errors.price = '价格不能为负数';
    isValid = false;
  }
  
  // 验证难度级别
  if (!newCourse.level || newCourse.level < 1 || newCourse.level > 4) {
    errors.level = '请选择有效的难度级别';
    isValid = false;
  }
  
  // 验证封面
  if (!newCourse.coverUrl && !coverFile.value) {
    errors.cover = '请上传课程封面';
    isValid = false;
  }
  
  return isValid;
};

// 创建课程
const createCourse = async () => {
  // 表单验证
  if (!validateForm()) {
    return;
  }
  
  isSubmitting.value = true;
  
  try {
    // 1. 如果有新上传的封面，先上传文件
    let coverUrl = newCourse.coverUrl;
    
    if (coverFile.value) {
      const uploadResult = await uploadFile(coverFile.value, FileBizType.COURSE_COVER);
      coverUrl = uploadResult.url;
    }
    
    // 2. 创建课程
    const courseData : createCourse = {
      title: newCourse.title,
      description: newCourse.description,
      price: newCourse.price,
      coverUrl,
      level: newCourse.level,
      categoryId: newCourse.categoryId
    };
    
    const courseId = await createCourseApi(courseData);
    
    // 3. 成功后通知父组件
    ElMessage.success('课程创建成功');
    
    // 4. 通知父组件
    emit('course-created', {
      id: courseId,
      title: newCourse.title,
      description: newCourse.description,
      coverUrl,
      level: newCourse.level,
      categoryId: newCourse.categoryId
    });
    
    // 5. 关闭模态框
    emit('close');
  } catch (error) {
    console.error('创建课程失败:', error);
    ElMessage.error(typeof error === 'string' ? error : '创建课程失败，请重试');
  } finally {
    isSubmitting.value = false;
  }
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

/* 分类下拉样式 */
.category-select {
  width: 100%;
}

.category-dropdown {
  width: 100%;
}

/* 难度级别选择样式 */
.level-options {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}

.level-option {
  display: flex;
  align-items: center;
  margin-right: 16px;
}

.level-option input {
  margin-right: 6px;
  width: auto;
}

.level-option label {
  margin-bottom: 0;
  font-weight: normal;
  cursor: pointer;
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

.error-msg {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
}
</style>

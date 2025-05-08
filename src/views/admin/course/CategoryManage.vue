<template>
  <div class="category-manage">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>课程分类管理</span>
          <div>
            <el-button type="primary" @click="handleAddRootCategory">添加根分类</el-button>
            <el-button type="success" @click="handleAddSubCategory()">添加子分类</el-button>
            <el-button @click="loadCategoryData">刷新</el-button>
          </div>
        </div>
      </template>
      
      <!-- 分类树形表格 -->
      <el-table
        :data="categoryList"
        row-key="id"
        border
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="分类名称" width="220" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="isShow" label="显示状态" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.isShow === 1 ? 'success' : 'danger'">
              {{ scope.row.isShow === 1 ? '显示' : '隐藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="180">
          <template #default="scope">
            {{ formatDateTime(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleAddSubCategory(scope.row)">添加子分类</el-button>
            <el-button type="warning" size="small" @click="handleEditCategory(scope.row)">编辑</el-button>
            <el-popconfirm title="确定删除此分类吗？" @confirm="handleDeleteCategory(scope.row.id)">
              <template #reference>
                <el-button type="danger" size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加/编辑分类弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '添加分类' : '编辑分类'"
      width="500px"
    >
      <el-form :model="categoryForm" :rules="rules" ref="categoryFormRef" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="父级分类" prop="parentId" v-if="dialogType === 'add'">
          <el-cascader
            v-model="categoryForm.parentId"
            :options="cascaderOptions"
            :props="cascaderProps"
            placeholder="请选择父级分类"
            clearable
            :show-all-levels="true"
            @change="handleParentChange"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="categoryForm.sort" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="显示状态">
          <el-switch
            v-model="isShowStatus"
            :active-value="true"
            :inactive-value="false"
            active-text="显示"
            inactive-text="隐藏"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitCategoryForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { 
  getCategoryTree, 
  addCategory, 
  updateCategory, 
  deleteCategory,
  type CourseCategory 
} from '@/api/course-category'

// 分类列表
const categoryList = ref<CourseCategory[]>([])

// 级联选择器配置
const cascaderOptions = ref<any[]>([])
const cascaderProps = {
  value: 'id',
  label: 'name',
  children: 'children',
  checkStrictly: true,
  emitPath: false
}

// 对话框相关
const dialogVisible = ref(false)
const dialogType = ref<'add' | 'edit'>('add')
const isAddingRootCategory = ref(false)
const parentCategoryName = ref('')
const parentCategoryId = ref(0)
const categoryFormRef = ref<FormInstance>()

// 表单数据和验证规则
const categoryForm = reactive({
  id: 0,
  name: '',
  parentId: 0,
  sort: 0,
  isShow: 1
})

const isShowStatus = computed({
  get: () => categoryForm.isShow === 1,
  set: (val) => {
    categoryForm.isShow = val ? 1 : 0
  }
})

const rules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  sort: [
    { required: true, message: '请输入排序数字', trigger: 'blur' }
  ]
}

// 初始化获取分类数据
onMounted(async () => {
  await loadCategoryData()
})

// 加载分类数据
const loadCategoryData = async () => {
  try {
    const data = await getCategoryTree()
    
    // 确保数据是正确的树形结构
    categoryList.value = data.filter((item: CourseCategory) => item.parentId === 0)
    
    // 构建级联选择器数据
    const rootOption = { id: 0, name: '顶级分类', children: [] }
    cascaderOptions.value = [rootOption]
    
    // 深拷贝分类列表，避免影响原始数据
    const clonedData = JSON.parse(JSON.stringify(data))
    
    if (clonedData && clonedData.length > 0) {
      rootOption.children = clonedData.filter((item: CourseCategory) => item.parentId === 0)
    }
  } catch (error) {
    console.error('获取分类数据失败', error)
    ElMessage.error('获取分类数据失败')
  }
}

// 处理父级分类变化
const handleParentChange = (value: number) => {
  categoryForm.parentId = value
}

// 添加根分类
const handleAddRootCategory = () => {
  resetForm()
  dialogType.value = 'add'
  isAddingRootCategory.value = true
  categoryForm.parentId = 0
  dialogVisible.value = true
}

// 添加子分类
const handleAddSubCategory = (row?: CourseCategory) => {
  resetForm()
  dialogType.value = 'add'
  isAddingRootCategory.value = false
  
  if (row) {
    // 如果选择了特定行，设置为该行的子分类
    categoryForm.parentId = row.id
  } else {
    // 否则打开对话框让用户选择父分类
    categoryForm.parentId = 0
  }
  
  dialogVisible.value = true
}

// 编辑分类
const handleEditCategory = (row: CourseCategory) => {
  resetForm()
  dialogType.value = 'edit'
  categoryForm.id = row.id
  categoryForm.name = row.name
  categoryForm.parentId = row.parentId
  categoryForm.sort = row.sort
  categoryForm.isShow = row.isShow
  dialogVisible.value = true
}

// 删除分类
const handleDeleteCategory = async (id: number) => {
  try {
    const result = await deleteCategory(id)
    ElMessage.success('分类删除成功')
    await loadCategoryData()
  } catch (error) {
    console.error('删除分类失败', error)
    ElMessage.error('删除分类失败')
  }
}

// 重置表单
const resetForm = () => {
  if (categoryFormRef.value) {
    categoryFormRef.value.resetFields()
  }
  categoryForm.id = 0
  categoryForm.name = ''
  categoryForm.parentId = 0
  categoryForm.sort = 0
  categoryForm.isShow = 1
}

// 提交表单
const submitCategoryForm = async () => {
  if (!categoryFormRef.value) return
  
  await categoryFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (dialogType.value === 'add') {
          await addCategory(categoryForm)
          ElMessage.success('分类添加成功')
          dialogVisible.value = false
          await loadCategoryData()
        } else {
          await updateCategory(categoryForm.id, categoryForm)
          ElMessage.success('分类更新成功')
          dialogVisible.value = false
          await loadCategoryData()
        }
      } catch (error) {
        console.error('操作失败', error)
        ElMessage.error('操作失败')
      }
    }
  })
}

// 日期格式化
const formatDateTime = (dateTimeStr: string) => {
  if (!dateTimeStr) return '-'
  const date = new Date(dateTimeStr)
  return date.toLocaleString()
}
</script>

<style scoped>
.category-manage {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style> 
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
            <el-button @click="expandAll">展开全部</el-button>
            <el-button @click="collapseAll">收起全部</el-button>
          </div>
        </div>
      </template>
      
      <!-- 分类树形结构 -->
      <el-tree
        ref="treeRef"
        :data="categoryList"
        node-key="id"
        :default-expand-all="false"
        :expand-on-click-node="false"
        :props="{ children: 'children', label: 'name' }"
        @node-expand="handleNodeExpand"
      >
        <template #default="{ node, data }">
          <div class="custom-tree-node">
            <div class="node-content">
              <span class="label">{{ data.name }}</span>
              <div class="node-info">
                <span class="info-item"><strong>ID:</strong> {{ data.id }}</span>
                <span class="info-item"><strong>排序:</strong> {{ data.sort }}</span>
                <span class="info-item">
                  <strong>状态:</strong> 
                  <el-tag :type="data.isShow === 1 ? 'success' : 'danger'" size="small">
                    {{ data.isShow === 1 ? '显示' : '隐藏' }}
                  </el-tag>
                </span>
                <span class="info-item"><strong>创建时间:</strong> {{ formatDateTime(data.createTime) }}</span>
              </div>
            </div>
            <div class="node-actions">
              <el-button type="primary" size="small" @click.stop="handleAddSubCategory(data)">添加子分类</el-button>
              <el-button type="warning" size="small" @click.stop="handleEditCategory(data)">编辑</el-button>
              <el-popconfirm title="确定删除此分类吗？" @confirm="handleDeleteCategory(data.id)">
                <template #reference>
                  <el-button type="danger" size="small" @click.stop>删除</el-button>
                </template>
              </el-popconfirm>
            </div>
          </div>
        </template>
      </el-tree>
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
import { ref, reactive, computed, onMounted, nextTick as vueNextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { 
  getCategoryTree, 
  addCategory, 
  updateCategory, 
  deleteCategory,
  type CourseCategory 
} from '@/api/course-category'

// 定义树节点类型
interface TreeNode {
  data: any;
  expanded: boolean;
  expand: () => void;
  collapse: () => void;
  level: number;
  parent: TreeNode | null;
}

// 分类列表
const categoryList = ref<CourseCategory[]>([])
const treeRef = ref()

// 记录展开的节点
const expandedKeys = ref<number[]>([])
// 需要定位的节点ID
const targetNodeId = ref<number | null>(null)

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
    
    // 直接使用后端返回的树形结构数据
    categoryList.value = data
    
    // 构建级联选择器数据
    const rootOption = { id: 0, name: '顶级分类', children: [] }
    cascaderOptions.value = [rootOption]
    
    // 深拷贝分类列表，避免影响原始数据
    const clonedData = JSON.parse(JSON.stringify(data))
    
    if (clonedData && clonedData.length > 0) {
      rootOption.children = clonedData
    }

    // 恢复展开的节点状态
    vueNextTick(() => {
      restoreExpandedState()
    })
  } catch (error) {
    console.error('获取分类数据失败', error)
    ElMessage.error('获取分类数据失败')
  }
}

// 展开所有节点
const expandAll = () => {
  if (treeRef.value) {
    // Element Plus的树组件没有expandAll方法，需要手动遍历所有节点展开
    const allNodes = Object.values(treeRef.value.store.nodesMap) as TreeNode[];
    allNodes.forEach(node => {
      node.expand();
      if (node.data && node.data.id && !expandedKeys.value.includes(node.data.id)) {
        expandedKeys.value.push(node.data.id);
      }
    });
  }
}

// 收起所有节点
const collapseAll = () => {
  if (treeRef.value) {
    // Element Plus的树组件没有collapseAll方法，需要手动遍历所有节点收起
    const allNodes = Object.values(treeRef.value.store.nodesMap) as TreeNode[];
    allNodes.forEach(node => {
      if (node.expanded) {
        node.collapse();
      }
    });
    expandedKeys.value = [];
  }
}

// 记录展开的节点
const handleNodeExpand = (data: CourseCategory) => {
  if (!expandedKeys.value.includes(data.id)) {
    expandedKeys.value.push(data.id)
  }
}

// 恢复展开的节点状态
const restoreExpandedState = () => {
  if (treeRef.value) {
    // 延迟执行以确保树节点已经渲染完成
    delayExecution(() => {
      // 先确保nodesMap已经初始化
      if (!treeRef.value.store.nodesMap) {
        console.error('Tree nodes map not initialized');
        return;
      }
      
      // 展开之前保存的节点
      expandedKeys.value.forEach(key => {
        const node = treeRef.value.store.nodesMap[key] as TreeNode | undefined;
        if (node) {
          node.expand();
        }
      });
      
      // 如果有目标节点，则定位到目标节点
      if (targetNodeId.value !== null) {
        const targetNode = treeRef.value.store.nodesMap[targetNodeId.value] as TreeNode | undefined;
        if (targetNode) {
          // 展开目标节点的父节点路径
          let parent = targetNode.parent;
          while (parent && parent.level > 0) {
            parent.expand();
            if (!expandedKeys.value.includes(parent.data.id)) {
              expandedKeys.value.push(parent.data.id);
            }
            parent = parent.parent;
          }
          
          // 滚动到目标节点
          vueNextTick(() => {
            const nodeElement = document.querySelector(`.el-tree-node[data-key="${targetNodeId.value}"]`);
            if (nodeElement) {
              nodeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          });
        }
        
        // 清除目标节点
        targetNodeId.value = null;
      }
    });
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
    // 添加到展开的节点中，确保父节点保持展开
    if (!expandedKeys.value.includes(row.id)) {
      expandedKeys.value.push(row.id)
    }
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
        let newCategoryId: number
        
        if (dialogType.value === 'add') {
          const response = await addCategory(categoryForm)
          newCategoryId = response.id
          ElMessage.success('分类添加成功')
          dialogVisible.value = false
          
          // 设置目标节点为新创建的节点
          targetNodeId.value = newCategoryId
          
          // 如果是子分类，确保父节点在展开列表中
          if (categoryForm.parentId > 0 && !expandedKeys.value.includes(categoryForm.parentId)) {
            expandedKeys.value.push(categoryForm.parentId)
          }
        } else {
          await updateCategory(categoryForm.id, categoryForm)
          newCategoryId = categoryForm.id
          ElMessage.success('分类更新成功')
          dialogVisible.value = false
          
          // 设置目标节点为更新的节点
          targetNodeId.value = newCategoryId
        }
        
        await loadCategoryData()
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

// 自定义延迟执行函数，用于Dom更新后的操作
const delayExecution = (callback: () => void) => {
  setTimeout(callback, 300);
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
  margin-bottom: 10px;
}

.card-header span {
  font-size: 18px;
  font-weight: bold;
}

/* 树形结构样式优化 */
:deep(.el-tree) {
  font-size: 15px;
  background-color: transparent;
}

:deep(.el-tree-node) {
  margin-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 15px;
}

:deep(.el-tree-node__content) {
  height: auto;
  min-height: 40px;
  padding: 10px 0;
}

:deep(.el-tree-node__expand-icon) {
  font-size: 18px;
  padding: 7px;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 15px;
  width: 100%;
}

.node-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 70%;
}

.label {
  font-weight: bold;
  font-size: 17px;
  margin-bottom: 5px;
  color: #303133;
}

.node-info {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.info-item {
  font-size: 14px;
  color: #606266;
  margin-bottom: 5px;
  display: inline-flex;
  align-items: center;
}

.info-item strong {
  margin-right: 5px;
}

.node-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

/* 自定义标签样式 */
:deep(.el-tag) {
  font-size: 12px;
  height: 24px;
  line-height: 24px;
  padding: 0 10px;
}

/* 自定义按钮样式 */
:deep(.el-button.el-button--small) {
  font-size: 13px;
  height: 32px;
  padding: 0 12px;
}
</style> 
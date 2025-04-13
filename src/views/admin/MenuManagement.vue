<template>
  <div class="menu-management-container">
    <el-card class="menu-card">
      <template #header>
        <div class="card-header">
          <h2>菜单管理</h2>
          <el-button type="primary" @click="handleAddMenu(null)">添加顶级菜单</el-button>
        </div>
      </template>
      
      <!-- 菜单树形表格 -->
      <el-table
        :data="menuTableData"
        row-key="id"
        border
        default-expand-all
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column prop="menuName" label="菜单名称" min-width="180" />
        <el-table-column prop="path" label="路由路径" min-width="180" />
        <el-table-column prop="perms" label="权限标识" min-width="180" />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.type === '1'">菜单</el-tag>
            <el-tag v-else-if="scope.row.type === '2'" type="success">按钮</el-tag>
            <el-tag v-else-if="scope.row.type === '3'" type="info">API</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderNum" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="0"
              :inactive-value="1"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="scope">
            <el-button 
              v-if="scope.row.type === '1'" 
              type="primary" 
              link 
              @click="handleAddMenu(scope.row.id)"
            >
              添加子菜单
            </el-button>
            <el-button type="primary" link @click="handleEditMenu(scope.row)">
              编辑
            </el-button>
            <el-popconfirm
              title="确定删除此菜单吗？"
              @confirm="handleDeleteMenu(scope.row)"
            >
              <template #reference>
                <el-button type="danger" link>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 菜单编辑对话框 -->
    <el-dialog
      v-model="menuDialogVisible"
      :title="dialogType === 'add' ? '添加菜单' : '编辑菜单'"
      width="600px"
      destroy-on-close
    >
      <el-form 
        ref="menuFormRef"
        :model="menuForm"
        :rules="menuFormRules"
        label-width="100px"
      >
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="menuForm.parentId"
            :data="menuTreeData"
            check-strictly
            default-expand-all
            node-key="id"
            :render-after-expand="false"
            :props="{ label: 'menuName', children: 'children' }"
            placeholder="请选择上级菜单"
            filterable
            clearable
          />
        </el-form-item>
        
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="menuForm.type">
            <el-radio label="1">菜单</el-radio>
            <el-radio label="2">按钮</el-radio>
            <el-radio label="3">API</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="菜单名称" prop="menuName">
          <el-input v-model="menuForm.menuName" placeholder="请输入菜单名称" />
        </el-form-item>
        
        <el-form-item label="路由路径" prop="path" v-if="menuForm.type === '1'">
          <el-input v-model="menuForm.path" placeholder="请输入路由路径" />
        </el-form-item>
        
        <el-form-item label="权限标识" prop="perms" v-if="menuForm.type !== '1'">
          <el-input 
            v-model="menuForm.perms" 
            placeholder="请输入权限标识，如：user:read" 
          />
        </el-form-item>
        
        <el-form-item label="显示顺序" prop="orderNum">
          <el-input-number 
            v-model="menuForm.orderNum" 
            :min="0" 
            :max="999" 
            controls-position="right" 
          />
        </el-form-item>
        
        <el-form-item label="菜单状态" prop="status">
          <el-radio-group v-model="menuForm.status">
            <el-radio :label="0">正常</el-radio>
            <el-radio :label="1">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="menuDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitMenuForm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMenuList, addMenu, updateMenu, deleteMenu, toggleMenuStatus } from '@/api/admin/menu'

interface MenuItem {
  id: number
  parentId: number
  menuName: string
  path: string
  perms: string
  type: string
  orderNum: number
  status: number
  children?: MenuItem[]
}

// 菜单列表数据
const menuList = ref<MenuItem[]>([])

// 菜单表格数据（已转为树形结构）
const menuTableData = ref<MenuItem[]>([])

// 表单引用
const menuFormRef = ref<FormInstance>()

// 对话框类型：添加/编辑
const dialogType = ref<'add' | 'edit'>('add')

// 对话框显示状态
const menuDialogVisible = ref(false)

// 菜单表单数据
const menuForm = reactive({
  id: 0,
  parentId: 0,
  menuName: '',
  path: '',
  perms: '',
  type: '1',
  orderNum: 0,
  status: 0
})

// 菜单表单验证规则
const menuFormRules = reactive<FormRules>({
  type: [
    { required: true, message: '请选择菜单类型', trigger: 'change' }
  ],
  menuName: [
    { required: true, message: '请输入菜单名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  path: [
    { required: true, message: '请输入路由路径', trigger: 'blur' }
  ],
  perms: [
    { required: true, message: '请输入权限标识', trigger: 'blur' }
  ],
  orderNum: [
    { required: true, message: '请输入显示顺序', trigger: 'blur' }
  ]
})

// 菜单树形数据（用于上级菜单选择）
const menuTreeData = computed(() => {
  // 顶级菜单项
  const root: MenuItem = {
    id: 0,
    parentId: -1,
    menuName: '顶级菜单',
    path: '',
    perms: '',
    type: '0',
    orderNum: 0,
    status: 0,
    children: []
  }
  
  // 复制菜单列表构建菜单树
  const treeData = buildMenuTree(JSON.parse(JSON.stringify(menuList.value)))
  
  // 将列表设置为顶级菜单的子菜单
  root.children = treeData
  
  return [root]
})

// 获取菜单列表
const getMenus = async () => {
  try {
    const res = await getMenuList()
    menuList.value = res.data
    
    // 转换为树形结构
    menuTableData.value = buildMenuTree(JSON.parse(JSON.stringify(menuList.value)))
  } catch (error) {
    ElMessage.error('获取菜单列表失败')
    console.error(error)
  }
}

// 构建菜单树形结构
const buildMenuTree = (menus: MenuItem[], parentId = 0): MenuItem[] => {
  const tree: MenuItem[] = []
  
  for (const menu of menus) {
    if (menu.parentId === parentId) {
      // 查找子节点
      const children = buildMenuTree(menus, menu.id)
      if (children.length > 0) {
        menu.children = children
      }
      tree.push(menu)
    }
  }
  
  // 按排序字段排序
  return tree.sort((a, b) => a.orderNum - b.orderNum)
}

// 处理添加菜单
const handleAddMenu = (parentId: number | null) => {
  dialogType.value = 'add'
  resetMenuForm()
  
  if (parentId !== null) {
    menuForm.parentId = parentId
  }
  
  menuDialogVisible.value = true
}

// 处理编辑菜单
const handleEditMenu = (row: MenuItem) => {
  dialogType.value = 'edit'
  resetMenuForm()
  
  // 填充表单数据
  Object.assign(menuForm, row)
  
  menuDialogVisible.value = true
}

// 处理删除菜单
const handleDeleteMenu = async (row: MenuItem) => {
  try {
    // 如果有子菜单，提示先删除子菜单
    const hasChildren = menuList.value.some(item => item.parentId === row.id)
    if (hasChildren) {
      ElMessage.warning('请先删除子菜单')
      return
    }
    
    await deleteMenu(row.id)
    ElMessage.success('删除成功')
    getMenus()
  } catch (error) {
    ElMessage.error('删除失败')
    console.error(error)
  }
}

// 处理状态变更
const handleStatusChange = async (row: MenuItem) => {
  try {
    await toggleMenuStatus(row.id, row.status)
    ElMessage.success(`菜单已${row.status === 0 ? '启用' : '禁用'}`)
  } catch (error) {
    ElMessage.error('操作失败')
    
    // 恢复之前的状态
    row.status = row.status === 0 ? 1 : 0
    console.error(error)
  }
}

// 提交菜单表单
const submitMenuForm = async () => {
  if (!menuFormRef.value) return
  
  await menuFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (dialogType.value === 'add') {
          await addMenu(menuForm)
          ElMessage.success('添加成功')
        } else {
          await updateMenu(menuForm)
          ElMessage.success('更新成功')
        }
        
        menuDialogVisible.value = false
        getMenus()
      } catch (error) {
        ElMessage.error(dialogType.value === 'add' ? '添加失败' : '更新失败')
        console.error(error)
      }
    }
  })
}

// 重置菜单表单
const resetMenuForm = () => {
  if (menuFormRef.value) {
    menuFormRef.value.resetFields()
  }
  
  // 重置表单数据
  Object.assign(menuForm, {
    id: 0,
    parentId: 0,
    menuName: '',
    path: '',
    perms: '',
    type: '1',
    orderNum: 0,
    status: 0
  })
}

onMounted(() => {
  getMenus()
})
</script>

<style scoped>
.menu-management-container {
  padding: 20px;
}

.menu-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-footer {
  padding-top: 20px;
  text-align: right;
}
</style>

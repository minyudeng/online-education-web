<template>
  <div class="menu-manage">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>菜单管理</span>
          <el-button type="primary" @click="handleAdd">新增菜单</el-button>
        </div>
      </template>
      
      <!-- 菜单表格 -->
      <el-table
        :data="menuList"
        row-key="id"
        border
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column prop="id" label="id" width="50" />
        <el-table-column prop="menuName" label="菜单名称" width="100" />
        <el-table-column label="父级菜单" width="100">
          <template #default="scope">
            <span>{{ getParentMenuName(scope.row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="icon" label="图标" width="100">
          <template #default="scope">
            <el-icon v-if="scope.row.icon">
              <component :is="scope.row.icon"></component>
            </el-icon>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由地址" />
        <el-table-column prop="perms" label="权限标识" />
        <el-table-column prop="type" label="菜单类型" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.type === 'M'">目录</el-tag>
            <el-tag type="success" v-else-if="scope.row.type === 'C'">菜单</el-tag>
            <el-tag type="warning" v-else-if="scope.row.type === 'F'">按钮</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="0"
              :inactive-value="1"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="scope">
            <el-button-group>
              <el-button type="primary" link @click="handleEdit(scope.row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
              <el-button type="primary" link @click="handleAddSub(scope.row)">
                <el-icon><Plus /></el-icon>
                新增
              </el-button>
              <el-button type="primary" link @click="handleDelete(scope.row)">
                <el-icon><Delete /></el-icon>
                删除
              </el-button>
            </el-button-group>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 菜单表单对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="上级菜单" prop="parentId">
          <el-cascader
            v-model="selectedParentMenu"
            :options="menuOptions"
            :props="{
              checkStrictly: true,
              expandTrigger: 'hover',
              value: 'id',
              label: 'menuName',
              emitPath: false
            }"
            placeholder="请选择上级菜单"
            clearable
            @change="handleParentMenuChange"
          />
        </el-form-item>
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio label="M">目录</el-radio>
            <el-radio label="C">菜单</el-radio>
            <el-radio label="F">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="menuName">
          <el-input v-model="form.menuName" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="菜单图标" prop="icon" v-if="form.type !== 'F'">
          <el-input v-model="form.icon" placeholder="请选择图标">
            <template #append>
              <el-button @click="showIconPicker = true">
                <el-icon><View /></el-icon>
              </el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="路由地址" prop="path" v-if="form.type !== 'F'">
          <el-input v-model="form.path" placeholder="请输入路由地址" />
        </el-form-item>
        <el-form-item label="权限标识" prop="perms" v-if="form.type !== 'M'">
          <el-input v-model="form.perms" placeholder="请输入权限标识" />
        </el-form-item>
        <el-form-item label="显示排序" prop="orderNum">
          <el-input-number v-model="form.orderNum" :min="0" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="0">正常</el-radio>
            <el-radio :label="1">停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Plus, Delete, View } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { getMenuList, addMenu, updateMenu, deleteMenu, toggleMenuStatus } from '@/api/admin/menu'

// 菜单列表数据
const menuList = ref([])

// 表单相关
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref<FormInstance>()
const isEdit = ref(false)
const showIconPicker = ref(false)

// 菜单表单
const form = reactive({
  id: 0,
  parentId: 0,
  menuName: '',
  icon: '',
  path: '',
  perms: '',
  type: 'M',
  orderNum: 0,
  status: 0
})

// 表单验证规则
const rules = reactive<FormRules>({
  menuName: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择菜单类型', trigger: 'change' }],
  path: [{ required: true, message: '请输入路由地址', trigger: 'blur' }],
  status: [{ required: true, message: '请选择菜单状态', trigger: 'change' }]
})

// 菜单下拉选项
const menuOptions = computed(() => {
  const options = [{ id: 0, menuName: '顶级菜单', children: [] }]
  if (menuList.value && menuList.value.length > 0) {
    options[0].children = [...menuList.value]
  }
  return options
})

const selectedParentMenu = ref(form.parentId)

// 处理父菜单变更
const handleParentMenuChange = (value: number | null) => {
  form.parentId = value || 0
}

// 获取菜单列表
const fetchMenuList = async () => {
  try {
    const res = await getMenuList()
    menuList.value = res || []
  } catch (error) {
    console.error('获取菜单列表失败', error)
    ElMessage.error('获取菜单列表失败')
  }
}

// 新增菜单
const handleAdd = () => {
  resetForm()
  isEdit.value = false
  dialogTitle.value = '新增菜单'
  dialogVisible.value = true
}

// 新增子菜单
const handleAddSub = (row: any) => {
  resetForm()
  isEdit.value = false
  form.parentId = row.id
  dialogTitle.value = '新增菜单'
  dialogVisible.value = true
}

// 编辑菜单
const handleEdit = (row: any) => {
  resetForm()
  isEdit.value = true
  dialogTitle.value = '编辑菜单'
  Object.assign(form, row)
  selectedParentMenu.value = form.parentId
  dialogVisible.value = true
}

// 删除菜单
const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确认删除菜单 "${row.menuName}" 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteMenu(row.id)
      ElMessage.success('删除成功')
      fetchMenuList()
    } catch (error) {
      console.error('删除菜单失败', error)
      ElMessage.error('删除菜单失败')
    }
  }).catch(() => {})
}

// 修改菜单状态
const handleStatusChange = async (row: any) => {
  try {
    await toggleMenuStatus(row.id, row.status)
    ElMessage.success('修改状态成功')
  } catch (error) {
    console.error('修改菜单状态失败', error)
    ElMessage.error('修改菜单状态失败')
    // 恢复原状态
    row.status = row.status === 0 ? 1 : 0
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (isEdit.value) {
          await updateMenu(String(form.id),form)
          ElMessage.success('修改成功')
        } else {
          await addMenu(form)
          ElMessage.success('新增成功')
        }
        dialogVisible.value = false
        fetchMenuList()
      } catch (error) {
        console.error('保存菜单失败', error)
        ElMessage.error('保存菜单失败')
      }
    }
  })
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(form, {
    id: 0,
    parentId: 0,
    menuName: '',
    icon: '',
    path: '',
    perms: '',
    type: 'M',
    orderNum: 0,
    status: 0
  })
  selectedParentMenu.value = 0
}

// 获取父级菜单名称
const getParentMenuName = (row: any) => {
  if (!row.parentId || row.parentId === 0) {
    return '顶级菜单'
  }
  
  // 递归查找父级菜单
  const findParent = (list: any[], parentId: number): string | null => {
    for (const item of list) {
      if (item.id === parentId) {
        return item.menuName
      }
      if (item.children && item.children.length > 0) {
        const found = findParent(item.children, parentId)
        if (found) return found
      }
    }
    return null
  }
  
  const parentName = findParent(menuList.value, row.parentId)
  return parentName || '-'
}

// 页面初始化
onMounted(() => {
  fetchMenuList()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.menu-manage {
  padding: 20px;
}
</style>
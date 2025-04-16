<template>
  <div class="role-menu-manage">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>角色与菜单关联管理</span>
        </div>
      </template>
      
      <el-row :gutter="20">
        <!-- 角色列表 -->
        <el-col :span="6">
          <div class="role-list-container">
            <div class="role-list-header">
              <h3>角色列表</h3>
            </div>
            <el-scrollbar height="calc(100vh - 250px)">
              <ul class="role-list">
                <li 
                  v-for="role in roleList" 
                  :key="role.id" 
                  :class="{ 'active': currentRole.id === role.id }"
                  @click="handleRoleSelect(role)"
                >
                  <span>{{ role.roleName }}</span>
                  <el-tag size="small" :type="role.status === 0 ? 'success' : 'danger'">
                    {{ role.status === 0 ? '正常' : '禁用' }}
                  </el-tag>
                </li>
              </ul>
            </el-scrollbar>
          </div>
        </el-col>
        
        <!-- 菜单树 -->
        <el-col :span="18">
          <div class="menu-tree-container" v-loading="menuLoading">
            <div class="menu-tree-header">
              <h3>菜单权限配置</h3>
              <div class="actions">
                <el-button type="primary" @click="saveRoleMenus" :disabled="!currentRole.id">保存</el-button>
                <el-button @click="resetRoleMenus" :disabled="!currentRole.id">重置</el-button>
              </div>
            </div>
            
            <el-alert
              v-if="!currentRole.id"
              title="请先选择左侧的角色"
              type="info"
              show-icon
            />
            
            <div v-else>
              <p class="role-info">
                当前角色：<el-tag>{{ currentRole.roleName }}</el-tag>
                <span class="role-key">角色标识：{{ currentRole.roleKey }}</span>
              </p>
              
              <el-tree
                ref="menuTreeRef"
                :data="menuTree"
                show-checkbox
                node-key="id"
                :props="defaultProps"
                default-expand-all
                highlight-current
                check-strictly
              />
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, ElTree } from 'element-plus'
import { getRoleList, listRoles } from '@/api/admin/role'
import { getMenuList } from '@/api/admin/menu'
import { getRoleMenus, updateRoleMenus } from '@/api/admin/roleMenu'

// 角色列表
const roleList = ref([])
const currentRole = reactive({
  id: '',
  roleName: '',
  roleKey: '',
  status: 0
})

// 菜单树
const menuTreeRef = ref<InstanceType<typeof ElTree>>()
const menuTree = ref([])
const menuLoading = ref(false)
const defaultProps = {
  children: 'children',
  label: 'menuName'
}

// 选中的菜单ID
const checkedMenuIds = ref([])

// 获取角色列表
const fetchRoleList = async () => {
  try {
    const res = await listRoles()
    roleList.value = res.data || []
  } catch (error) {
    console.error('获取角色列表失败', error)
    ElMessage.error('获取角色列表失败')
  }
}

// 获取菜单树
const fetchMenuTree = async () => {
  try {
    const res = await getMenuList()
    menuTree.value = res.data || []
  } catch (error) {
    console.error('获取菜单树失败', error)
    ElMessage.error('获取菜单树失败')
  }
}

// 选择角色
const handleRoleSelect = async (role: any) => {
  Object.assign(currentRole, role)
  
  // 重置树选中状态
  if (menuTreeRef.value) {
    menuTreeRef.value.setCheckedKeys([])
  }
  
  // 获取角色对应的菜单权限
  await fetchRoleMenus(role.id)
}

// 获取角色菜单权限
const fetchRoleMenus = async (roleId: string) => {
  menuLoading.value = true
  try {
    const res = await getRoleMenus(roleId)
    checkedMenuIds.value = res.data || []
    
    // 设置树选中状态
    if (menuTreeRef.value) {
      menuTreeRef.value.setCheckedKeys(checkedMenuIds.value)
    }
  } catch (error) {
    console.error('获取角色菜单权限失败', error)
    ElMessage.error('获取角色菜单权限失败')
  } finally {
    menuLoading.value = false
  }
}

// 重置角色菜单
const resetRoleMenus = async () => {
  if (currentRole.id) {
    await fetchRoleMenus(currentRole.id)
  }
}

// 保存角色菜单权限
const saveRoleMenus = async () => {
  if (!currentRole.id || !menuTreeRef.value) return
  
  const menuIds = menuTreeRef.value.getCheckedKeys() as number[]
  
  try {
    await updateRoleMenus(currentRole.id, menuIds)
    ElMessage.success('保存成功')
  } catch (error) {
    console.error('保存角色菜单权限失败', error)
    ElMessage.error('保存角色菜单权限失败')
  }
}

// 初始化
onMounted(async () => {
  await fetchRoleList()
  await fetchMenuTree()
})
</script>

<style scoped>
.role-menu-manage {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.role-list-container, .menu-tree-container {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.role-list-header, .menu-tree-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
}

.role-list-header h3, .menu-tree-header h3 {
  margin: 0;
  font-size: 16px;
}

.role-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.role-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  cursor: pointer;
  border-bottom: 1px solid #ebeef5;
}

.role-list li:hover {
  background-color: #f5f7fa;
}

.role-list li.active {
  background-color: #ecf5ff;
  color: #409eff;
}

.menu-tree-container {
  padding-bottom: 20px;
}

.role-info {
  margin: 15px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #ebeef5;
}

.role-key {
  margin-left: 20px;
  color: #909399;
}
</style>
<template>
  <div class="role-menu-manage">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>角色菜单管理</span>
        </div>
      </template>

      <el-row :gutter="20">
        <!-- 角色列表 -->
        <el-col :span="6">
          <el-card class="role-list">
            <template #header>
              <div class="role-header">
                <span>角色列表</span>
              </div>
            </template>
            <div class="role-content">
              <el-radio-group v-model="selectedRoleId" @change="handleRoleChange">
                <el-space direction="vertical" style="width: 100%;">
                  <el-radio
                    v-for="role in roleList"
                    :key="role.id || index"
                    :label="role.id"
                    border
                    style="width: 100%; margin-bottom: 10px;"
                  >
                    {{ role.name }}
                    <span class="role-status">
                      <el-tag v-if="role.status === 0" type="success" size="small">正常</el-tag>
                      <el-tag v-else type="danger" size="small">禁用</el-tag>
                    </span>
                  </el-radio>
                </el-space>
              </el-radio-group>
            </div>
          </el-card>
        </el-col>

        <!-- 菜单分配 -->
        <el-col :span="18">
          <el-card v-loading="menuLoading">
            <template #header>
              <div class="menu-header">
                <span>菜单分配</span>
                <div class="buttons">
                  <el-button 
                    type="primary" 
                    :disabled="!selectedRoleId"
                    @click="saveRoleMenus"
                  >
                    保存分配
                  </el-button>
                  <el-button 
                    @click="resetSelection"
                    :disabled="!selectedRoleId"
                  >
                    重置
                  </el-button>
                </div>
              </div>
            </template>
            
            <div v-if="!selectedRoleId" class="select-hint">
              <el-empty description="请先选择左侧角色"></el-empty>
            </div>
            
            <div v-else>
              <el-tree
                ref="menuTreeRef"
                :data="menuTree"
                :key="selectedRoleId"
                node-key="id"
                show-checkbox
                default-expand-all
                :props="{
                  label: 'menuName',
                  children: 'children'
                }"
                :default-checked-keys="selectedMenuIds"
              >
                <template #default="{ node, data }">
                  <div class="menu-tree-node">
                    <span>{{ data.menuName }}</span>
                    <span class="menu-info">
                      <template v-if="data.type">
                        <el-tag v-if="data.type === 'M'" size="small">目录</el-tag>
                        <el-tag v-else-if="data.type === 'C'" type="success" size="small">菜单</el-tag>
                        <el-tag v-else-if="data.type === 'F'" type="warning" size="small">按钮</el-tag>
                      </template>
                      <span v-if="data.perms" class="perms">{{ data.perms }}</span>
                    </span>
                  </div>
                </template>
              </el-tree>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { getRoleList, getMenuList, getRoleMenuIds, assignRoleMenus } from '@/api/admin/roleMenu'

// 角色列表数据
const roleList = ref([])
const selectedRoleId = ref('')

// 菜单树数据
const menuTree = ref([])
const selectedMenuIds = ref([])
const menuTreeRef = ref()
const menuLoading = ref(false)

// 获取角色列表
const fetchRoleList = async () => {
  try {
    const data = await getRoleList()
    if (data) {
      roleList.value = data
    }
  } catch (error) {
    console.error('获取角色列表失败', error)
    ElMessage.error('获取角色列表失败')
  }
}

// 获取菜单树
const fetchMenuTree = async () => {
  try {
    const data = await getMenuList()
    if (data) {
      menuTree.value = buildMenuTree(data)
    }
  } catch (error) {
    console.error('获取菜单列表失败', error)
    ElMessage.error('获取菜单列表失败')
  }
}

// 根据角色ID获取已分配的菜单ID
const fetchRoleMenuIds = async (roleId) => {
  if (!roleId) return
  
  menuLoading.value = true
  try {
    const data = await getRoleMenuIds(roleId)
    if (data) {
      selectedMenuIds.value = data
      // 更新树的勾选状态
      nextTick(() => {
        if (menuTreeRef.value) {
          // 先清空所有选中状态
          menuTreeRef.value.setCheckedKeys([])
          // 设置新的选中状态
          menuTreeRef.value.setCheckedKeys(selectedMenuIds.value)
        }
      })
    }
  } catch (error) {
    console.error('获取角色菜单失败', error)
    ElMessage.error('获取角色菜单失败')
  } finally {
    menuLoading.value = false
  }
}

// 角色变更处理
const handleRoleChange = (roleId) => {
  fetchRoleMenuIds(roleId)
}

// 重置选择
const resetSelection = () => {
  fetchRoleMenuIds(selectedRoleId.value)
}

// 保存角色菜单分配
const saveRoleMenus = async () => {
  if (!selectedRoleId.value) {
    ElMessage.warning('请先选择角色')
    return
  }
  
  if (!menuTreeRef.value) return
  
  // 重新获取当前树组件的勾选状态
  const checkedKeys = menuTreeRef.value.getCheckedKeys(false)
  
  try {
    const result = await assignRoleMenus(selectedRoleId.value, checkedKeys)
    console.log('保存结果:', result)
    ElMessage.success('菜单分配成功')

    // 保存成功后更新selectedMenuIds，使其与实际勾选状态一致
    selectedMenuIds.value = [...checkedKeys]
  } catch (error) {
    console.error('保存角色菜单失败', error)
    ElMessage.error('保存角色菜单失败')
  }
}

// 构建菜单树
const buildMenuTree = (menuList) => {
  // 复制一份数据，避免修改原始数据
  const menus = JSON.parse(JSON.stringify(menuList))
  
  // 定义结果集
  const result = []
  
  // 定义临时映射表
  const map = {}
  
  // 以id为键，构建映射关系
  menus.forEach(menu => {
    map[menu.id] = menu
    menu.children = []
  })
  
  // 构建树形结构
  menus.forEach(menu => {
    const parent = map[menu.parentId]
    if (parent) {
      // 有父级，作为父级的子节点
      parent.children.push(menu)
    } else {
      // 无父级或父级为0，作为根节点
      result.push(menu)
    }
  })
  
  return result
}

// 初始化
fetchRoleList()
fetchMenuTree()
</script>

<style scoped>
.role-menu-manage {
  margin: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.role-list {
  height: 100%;
}

.role-header {
  font-weight: bold;
}

.role-content {
  max-height: 600px;
  overflow-y: auto;
}

.role-status {
  margin-left: 10px;
}

.menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.menu-tree-node {
  display: flex;
  justify-content: space-between;
  width: 100%;
  align-items: center;
}

.menu-info {
  display: flex;
  gap: 5px;
  align-items: center;
}

.perms {
  color: #999;
  font-size: 12px;
}

.select-hint {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
}
</style>
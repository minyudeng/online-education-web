<template>
  <div class="user-manage">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <el-form :model="queryParams" ref="queryForm" :inline="true" class="search-form">
        <el-form-item label="用户名" prop="userName">
          <el-input v-model="queryParams.userName" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="queryParams.status" placeholder="用户状态" clearable>
            <el-option label="正常" value="0" />
            <el-option label="禁用" value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetQuery">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
      
      <!-- 用户表格 -->
      <el-table v-loading="loading" :data="userList" border>
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="用户ID" prop="id" width="80" />
        <el-table-column label="头像" width="60">
          <template #default="scope">
            <el-avatar :size="40" :src="scope.row.avatar || defaultAvatar" />
          </template>
        </el-table-column>
        <el-table-column label="用户名" prop="userName" />
        <el-table-column label="用户昵称" prop="nickName" />
        <el-table-column label="邮箱" prop="email" />
        <el-table-column label="手机号" prop="phone" />
        <el-table-column label="角色" prop="roles" width="100">
          <template #default="scope">
            <el-tag
              v-if="scope.row.roles && scope.row.roles.includes('ADMIN')"
              type="danger"
            >
              管理员
            </el-tag>
            <el-tag
              v-else-if="scope.row.roles && scope.row.roles.includes('TEACHER')"
              type="warning"
            >
              教师
            </el-tag>
            <el-tag
              v-else-if="scope.row.roles && scope.row.roles.includes('STUDENT')"
              type="success"
            >
              学生
            </el-tag>
            <el-tag
              v-else-if="scope.row.roles && scope.row.roles.includes('GUEST')"
              type="info"
            >
              游客
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" prop="status" width="80">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '0' ? 'success' : 'danger'"
            >
              {{ scope.row.status === '0' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" prop="createTime" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button-group>
              <el-button type="primary" link @click="handleDetail(scope.row.id)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button type="primary" link @click="handleRoleAssign(scope.row.id)">
                <el-icon><UserFilled /></el-icon>
                角色
              </el-button>
            </el-button-group>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <el-pagination
        v-if="total > 0"
        class="pagination"
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :background="true"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>
    
    <!-- 用户详情对话框 -->
    <el-dialog
      v-model="userDetailVisible"
      title="用户详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="用户ID">{{ userDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ userDetail.userName }}</el-descriptions-item>
        <el-descriptions-item label="用户昵称">{{ userDetail.nickName }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ userDetail.email }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ userDetail.phone }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ userDetail.roleName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="userDetail.status === 0 ? 'success' : 'danger'">
            {{ userDetail.status === 0 ? '正常' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ userDetail.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
    
    <!-- 用户角色分配对话框 -->
    <el-dialog
      v-model="roleAssignVisible"
      title="分配角色"
      width="500px"
    >
      <el-form :model="roleForm" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="roleForm.userName" disabled />
        </el-form-item>
        <el-form-item label="角色">
          <el-checkbox-group v-model="roleForm.roleIds">
            <el-checkbox 
              v-for="role in roleOptions" 
              :key="role.id" 
              :label="role.id" 
              :disabled="role.disabled"
            >
              {{ role.roleName }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="roleAssignVisible = false">取消</el-button>
          <el-button type="primary" @click="submitRoleAssign">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, View, UserFilled } from '@element-plus/icons-vue'
import type { UserInfo } from '@/types/user'
import defaultAvatar from '@/assets/imgs/default-avatar.jpg'

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  userName: '',
  status: ''
})

// 表格数据
const loading = ref(false)
const userList = ref<UserInfo[]>([])
const total = ref(0)

// 用户详情
const userDetailVisible = ref(false)
const userDetail = ref<UserInfo>({
  id: '',
  userName: '',
  nickName: '',
  email: '',
  phone: '',
  roleName: '',
  status: 0,
  createTime: '',
  avatar: ''
})

// 角色分配
const roleAssignVisible = ref(false)
const roleOptions = ref<any[]>([])
const roleForm = reactive({
  userId: '',
  userName: '',
  roleIds: [] as string[]
})

// 查询用户列表
const getList = async () => {
  loading.value = true
  try {
    const res = await import('@/api/admin/user').then(m => m.getUserList(queryParams))
    userList.value = res.list || []
    console.log(userList.value)
    total.value = res.total || 0
  } catch (error) {
    console.error('获取用户列表失败', error)
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

// 查询按钮
const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

// 重置查询
const resetQuery = () => {
  queryParams.userName = ''
  queryParams.status = ''
  handleQuery()
}

// 分页大小改变
const handleSizeChange = (size: number) => {
  queryParams.pageSize = size
  getList()
}

// 分页页码改变
const handleCurrentChange = (page: number) => {
  queryParams.pageNum = page
  getList()
}

// 修改用户状态
const handleStatusChange = async (row: UserInfo, newStatus: number) => {
  const originalStatus = row.status
  row.status = newStatus
  
  try {
    await import('@/api/admin/user').then(m => m.changeUserStatus(row.id, { status: newStatus }))
    ElMessage.success('修改用户状态成功')
  } catch (error) {
    console.error('修改用户状态失败', error)
    ElMessage.error('修改用户状态失败')
    // 恢复状态
    row.status = originalStatus
  }
}

// 查看用户详情
const handleDetail = async (id: String) => {
  try {
    const res = await import('@/api/admin/user').then(m => m.getUserDetail(String(id)))
    userDetail.value = res.data
    userDetailVisible.value = true
  } catch (error) {
    console.error('获取用户详情失败', error)
    ElMessage.error('获取用户详情失败')
  }
}

// 分配角色
const handleRoleAssign = async (row: UserInfo) => {
  roleForm.userId = row.id
  roleForm.userName = row.userName
  roleForm.roleIds = []
  
  try {
    // 获取角色列表
    const res = await import('@/api/admin/role').then(m => m.listRoles())
    roleOptions.value = res.data || []
    
    // 获取用户已分配的角色
    const userRes = await import('@/api/admin/user').then(m => m.getUserDetail(row.id))
    if (userRes.data.roles) {
      roleForm.roleIds = userRes.data.roles.map((role: any) => role.id)
    }
    
    roleAssignVisible.value = true
  } catch (error) {
    console.error('获取角色数据失败', error)
    ElMessage.error('获取角色数据失败')
  }
}

// 提交角色分配
const submitRoleAssign = async () => {
  try {
    await import('@/api/admin/user').then(m => m.assignUserRoles(roleForm.userId, roleForm.roleIds))
    ElMessage.success('分配角色成功')
    roleAssignVisible.value = false
    getList()
  } catch (error) {
    console.error('分配角色失败', error)
    ElMessage.error('分配角色失败')
  }
}

// 页面加载
onMounted(() => {
  getList()
})
</script>

<style scoped>
.user-manage {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>
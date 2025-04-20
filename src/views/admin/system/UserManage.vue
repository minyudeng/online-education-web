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
        <el-table-column label="手机号" prop="phonenumber" />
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
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="用户ID">{{ userDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ userDetail.userName }}</el-descriptions-item>
        <el-descriptions-item label="用户昵称">{{ userDetail.nickName }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ userDetail.roles }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ userDetail.email }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ userDetail.phonenumber }}</el-descriptions-item>
        <el-descriptions-item label="真实姓名">{{ userDetail.realName }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ userDetail.gender === 'M' ? '男' : userDetail.gender === 'F' ? '女' : '-'   }}</el-descriptions-item>
        <el-descriptions-item label="生日">{{ userDetail.birthday }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ userDetail.address }}</el-descriptions-item>
        <el-descriptions-item label="教育背景">{{ userDetail.education }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag
              :type="userDetail.status === '0' ? 'success' : 'danger'"
          >
            {{ userDetail.status === '0' ? '正常' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ userDetail.createTime }}</el-descriptions-item>
        <el-descriptions-item label="最后登录时间">{{ userDetail.loginTime }}</el-descriptions-item>
        <el-descriptions-item label="最后登录IP">{{ userDetail.loginIp}}</el-descriptions-item>
        <el-descriptions-item label="个人介绍">{{ userDetail.introduction }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
    
    <!-- 用户角色分配对话框 -->
    <el-dialog
      v-model="roleAssignVisible"
      title="分配角色"
      width="500px"
      destroy-on-close
    >
      <el-form :model="roleForm" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="roleForm.userName" disabled />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="roleForm.roleIds" multiple placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in roleList"
              :key="role.id"
              :label="role.name"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleAssignVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitRoleAssign" :loading="roleSubmitting">确 定</el-button>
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
const userDetail = ref({
  id: '',
  userName: '',
  nickName: '',
  email: '',
  phonenumber: '',
  realName: '',
  gender: '',
  birthday: '',
  address:'',
  education:'',
  introduction:'',
  roles: [],
  status: '',
  createTime: '',
  avatar: '',
  loginTime:'',
  loginIp:''
})

// 角色分配
const roleAssignVisible = ref(false)
const roleList = ref<{id: string, name: string, roleKey: string}[]>([])
const roleSubmitting = ref(false)
const roleForm = reactive({
  userId: '',
  userName: '',
  roleIds: [] as string[]
})

// 查询用户列表
const getList = async () => {
  loading.value = true
  try {
    // 使用动态导入时，请确保API模块存在
    const userApi = await import('@/api/admin/user')
    const res = await userApi.getUserList(queryParams)
    userList.value = res.list || []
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

// 查看用户详情
const handleDetail = async (id: string) => {
  try {
    const userApi = await import('@/api/admin/user')
    const res = await userApi.getUserDetail(id)
    userDetail.value = res
    userDetailVisible.value = true
  } catch (error) {
    console.error('获取用户详情失败', error)
    ElMessage.error('获取用户详情失败')
  }
}

// 加载所有角色
const loadRoles = async () => {
  try {
    const userApi = await import('@/api/admin/role')
    const res = await userApi.getAllRoles()
    roleList.value = res || []
  } catch (error) {
    console.error('获取角色列表失败', error)
    ElMessage.error('获取角色列表失败')
  }
}

// 处理角色分配
const handleRoleAssign = async (id: string) => {
  roleForm.userId = id
  roleForm.roleIds = []
  
  try {
    // 加载角色列表
    await loadRoles()
    
    // 获取用户详情
    const userApi = await import('@/api/admin/user')
    const res = await userApi.getUserDetail(id)
    roleForm.userName = res.userName
    
    // 获取用户当前角色
    const userRolesRes = await userApi.getUserRoles(id)
    if (userRolesRes && userRolesRes.length > 0) {
      // 设置已选择的角色ID
      roleForm.roleIds = userRolesRes.map((role: {id: string}) => role.id)
    }
    
    roleAssignVisible.value = true
  } catch (error) {
    console.error('加载用户角色数据失败', error)
    ElMessage.error('加载用户角色数据失败')
  }
}

// 提交角色分配
const submitRoleAssign = async () => {
  if (!roleForm.userId) {
    ElMessage.warning('用户ID不能为空')
    return
  }
  
  roleSubmitting.value = true
  try {
    const userApi = await import('@/api/admin/user')
    await userApi.assignUserRoles(roleForm.userId, roleForm.roleIds)
    ElMessage.success('角色分配成功')
    roleAssignVisible.value = false
    
    // 刷新用户列表
    getList()
  } catch (error) {
    console.error('角色分配失败', error)
    ElMessage.error('角色分配失败')
  } finally {
    roleSubmitting.value = false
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
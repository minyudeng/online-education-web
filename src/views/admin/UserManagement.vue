<template>
  <div class="user-management-container">
    <el-card class="user-card">
      <template #header>
        <div class="card-header">
          <h2>用户管理</h2>
          
          <el-form :inline="true" :model="searchForm" class="search-form">
            <el-form-item label="用户名">
              <el-input 
                v-model="searchForm.userName" 
                placeholder="请输入用户名" 
                clearable
              />
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="searchForm.status" placeholder="选择状态" clearable>
                <el-option label="正常" value="0" />
                <el-option label="禁用" value="1" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>
        </div>
      </template>
      
      <!-- 用户列表表格 -->
      <el-table 
        :data="userTableData" 
        border 
        style="width: 100%"
        v-loading="tableLoading"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="userName" label="用户名" min-width="120" />
        <el-table-column prop="nickName" label="昵称" min-width="120" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="phonenumber" label="手机号" min-width="120" />
        <el-table-column label="头像" width="80">
          <template #default="scope">
            <el-avatar :src="scope.row.avatar" :size="40" />
          </template>
        </el-table-column>
        <el-table-column prop="roles" label="角色" min-width="120">
          <template #default="scope">
            <el-tag 
              v-for="role in scope.row.roles" 
              :key="role" 
              class="role-tag"
            >
              {{ roleNameMap[role] || role }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="'0'"
              :inactive-value="'1'"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="handleViewUser(scope.row)">
              查看
            </el-button>
            <el-popconfirm
              v-if="scope.row.status === '0'"
              title="确定要禁用此用户吗？"
              @confirm="handleToggleStatus(scope.row)"
            >
              <template #reference>
                <el-button type="danger" link>禁用</el-button>
              </template>
            </el-popconfirm>
            <el-popconfirm
              v-else
              title="确定要启用此用户吗？"
              @confirm="handleToggleStatus(scope.row)"
            >
              <template #reference>
                <el-button type="success" link>启用</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 用户详情对话框 -->
    <el-dialog
      v-model="userDetailVisible"
      title="用户详情"
      width="700px"
      destroy-on-close
    >
      <el-descriptions
        title="基本信息"
        :column="2"
        border
      >
        <el-descriptions-item label="用户ID">{{ userDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="用户名">{{ userDetail.userName }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ userDetail.nickName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="userDetail.status === '0' ? 'success' : 'danger'">
            {{ userDetail.status === '0' ? '正常' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ userDetail.email }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ userDetail.phonenumber || '未设置' }}</el-descriptions-item>
        <el-descriptions-item label="头像" :span="2">
          <el-avatar :size="80" :src="userDetail.avatar" />
        </el-descriptions-item>
        <el-descriptions-item label="角色" :span="2">
          <el-tag 
            v-for="role in userDetail.roles" 
            :key="role" 
            class="role-tag"
          >
            {{ roleNameMap[role] || role }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">
          {{ userDetail.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="最后登录" :span="2">
          {{ userDetail.loginTime || '暂无登录记录' }}
        </el-descriptions-item>
      </el-descriptions>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="userDetailVisible = false">关闭</el-button>
          <el-button 
            :type="userDetail.status === '0' ? 'danger' : 'success'"
            @click="handleToggleStatusInDialog"
          >
            {{ userDetail.status === '0' ? '禁用账号' : '启用账号' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserList, getUserDetail, toggleUserStatus } from '@/api/user/user'

// 角色名称映射
const roleNameMap = {
  'admin': '系统管理员',
  'teacher': '讲师',
  'student': '学生',
  'assistant': '助教'
}

// 表格加载状态
const tableLoading = ref(false)

// 搜索表单
const searchForm = reactive({
  userName: '',
  status: ''
})

// 重置搜索
const resetSearch = () => {
  searchForm.userName = ''
  searchForm.status = ''
  handleSearch()
}

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 用户表格数据
const userTableData = ref([])

// 用户详情对话框
const userDetailVisible = ref(false)

// 当前查看的用户详情
const userDetail = reactive({
  id: '',
  userName: '',
  nickName: '',
  email: '',
  phonenumber: '',
  avatar: '',
  status: '0',
  roles: [],
  createTime: '',
  loginTime: ''
})

// 获取用户列表
const getUserListData = async () => {
  tableLoading.value = true
  try {
    const res = await getUserList({
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      userName: searchForm.userName,
      status: searchForm.status
    })
    
    userTableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    ElMessage.error('获取用户列表失败')
    console.error(error)
  } finally {
    tableLoading.value = false
  }
}

// 处理搜索
const handleSearch = () => {
  pagination.currentPage = 1
  getUserListData()
}

// 处理页面大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  getUserListData()
}

// 处理页码变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  getUserListData()
}

// 查看用户详情
const handleViewUser = async (row: any) => {
  try {
    const res = await getUserDetail(row.id)
    
    // 填充用户详情
    Object.assign(userDetail, res.data)
    
    userDetailVisible.value = true
  } catch (error) {
    ElMessage.error('获取用户详情失败')
    console.error(error)
  }
}

// 切换用户状态
const handleStatusChange = async (row: any) => {
  try {
    await toggleUserStatus(row.id, row.status)
    ElMessage.success(`用户已${row.status === '0' ? '启用' : '禁用'}`)
  } catch (error) {
    // 恢复原来的状态
    row.status = row.status === '0' ? '1' : '0'
    ElMessage.error('操作失败')
    console.error(error)
  }
}

// 通过按钮切换用户状态
const handleToggleStatus = async (row: any) => {
  const newStatus = row.status === '0' ? '1' : '0'
  
  try {
    await toggleUserStatus(row.id, newStatus)
    // 更新状态
    row.status = newStatus
    ElMessage.success(`用户已${newStatus === '0' ? '启用' : '禁用'}`)
  } catch (error) {
    ElMessage.error('操作失败')
    console.error(error)
  }
}

// 通过对话框切换用户状态
const handleToggleStatusInDialog = async () => {
  const newStatus = userDetail.status === '0' ? '1' : '0'
  
  try {
    await toggleUserStatus(userDetail.id, newStatus)
    
    // 更新状态
    userDetail.status = newStatus
    
    // 刷新列表
    getUserListData()
    
    ElMessage.success(`用户已${newStatus === '0' ? '启用' : '禁用'}`)
  } catch (error) {
    ElMessage.error('操作失败')
    console.error(error)
  }
}

onMounted(() => {
  getUserListData()
})
</script>

<style scoped>
.user-management-container {
  padding: 20px;
}

.user-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.search-form {
  margin-top: 10px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.role-tag {
  margin-right: 5px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>
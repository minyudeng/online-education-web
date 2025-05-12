<template>
  <div class="pay-result-container">
    <div class="result-card">
      <template v-if="loading">
        <Spin tip="正在查询支付结果..."></Spin>
      </template>
      
      <template v-else-if="payStatus === 1">
        <div class="result-success">
          <Result
            status="success"
            title="支付成功"
            sub-title="感谢您购买我们的课程，马上开始学习吧！"
          >
            <template #extra>
              <Button type="primary" @click="goToCourse">
                开始学习
              </Button>
              <Button @click="goToHome">
                返回首页
              </Button>
            </template>
          </Result>
        </div>
      </template>
      
      <template v-else-if="payStatus === 2">
        <div class="result-failed">
          <Result
            status="error"
            title="支付失败"
            sub-title="很抱歉，您的支付未能完成。"
          >
            <template #extra>
              <Button type="primary" @click="tryAgain">
                重新支付
              </Button>
              <Button @click="goToHome">
                返回首页
              </Button>
            </template>
          </Result>
        </div>
      </template>
      
      <template v-else>
        <div class="result-unknown">
          <Result
            status="info"
            title="支付结果未知"
            sub-title="系统无法确认您的支付状态，如已完成支付请稍后查看"
          >
            <template #extra>
              <Button type="primary" @click="checkStatus">
                重新查询
              </Button>
              <Button @click="goToHome">
                返回首页
              </Button>
            </template>
          </Result>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message as ElMessage, Spin, Result, Button } from 'ant-design-vue'
import { getPaymentStatus } from '@/api/payment'

const route = useRoute()
const router = useRouter()

const orderNo = ref('')
const courseId = ref('')
const loading = ref(true)
const payStatus = ref(0) // 0-未知，1-成功，2-失败

onMounted(() => {
  console.log('支付结果页面参数:', route.query)
  
  // 从URL参数中获取订单号
  orderNo.value = route.query.out_trade_no || route.query.orderNo
  
  if (!orderNo.value) {
    ElMessage.error('订单号不能为空')
    router.push('/')
    return
  }
  
  checkStatus()
})

const checkStatus = async () => {
  loading.value = true
  try {
    const res = await getPaymentStatus(orderNo.value)

    // 检查数据类型并转换为数字
    if (res && res.status !== undefined) {
      payStatus.value = Number(res.status)
      courseId.value = Number(res.courseId)
      console.log('处理后的支付状态:', payStatus.value, '课程ID:', courseId.value)
    }
  } catch (error) {
    ElMessage.error('查询支付状态失败')
    console.error('查询支付状态错误:', error)
  } finally {
    loading.value = false
  }
}

const goToCourse = () => {
  router.push(`/learn/${courseId.value}`)
}

const goToHome = () => {
  router.push('/')
}

const tryAgain = () => {
  router.push(`/payment/pay?courseId=${courseId.value}`)
}
</script>

<style scoped>
.pay-result-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 70vh;
  padding: 20px;
}

.result-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 600px;
  text-align: center;
}
</style> 
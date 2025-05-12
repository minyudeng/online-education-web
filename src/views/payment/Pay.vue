<template>
  <div class="payment-container">
    <div class="payment-header">
      <h2>课程支付</h2>
    </div>
    
    <div class="payment-info">
      <div class="course-info">
        <div class="course-title">{{ course.title }}</div>
        <div class="course-price">￥{{ course.price }}</div>
      </div>
      
      <div class="payment-methods">
        <h3>选择支付方式</h3>
        <div class="methods-list">
          <div 
            class="method-item" 
            :class="{ active: paymentMethod === 'ALIPAY' }"
            @click="paymentMethod = 'ALIPAY'"
          >
            <img src="@/assets/imgs/alipay-logo.jpg" alt="支付宝支付">
            <span>支付宝支付</span>
          </div>
          <div 
            class="method-item disabled"
            title="暂不支持微信支付"
          >
            <img src="@/assets/imgs/wechat-logo.jpg" alt="微信支付">
            <span>微信支付</span>
          </div>
        </div>
      </div>
      
      <div class="payment-action">
        <Button type="primary" size="large" @click="handlePayment" :loading="loading">
          确认支付 ￥{{ course.price }}
        </Button>
      </div>
    </div>
    
    <!-- 支付表单容器，不可见 -->
    <div ref="payFormContainer" style="display: none;"></div>
  </div>
</template>

<script setup>
import {computed, onMounted, onUnmounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {message as ElMessage, Button} from 'ant-design-vue'
import {createPayment, getPaymentStatus} from '@/api/payment'
import {getCourse} from "@/api/course.js";
import useUserStore from '@/stores/user';

const userStore = useUserStore();
const route = useRoute()
const router = useRouter()
const courseId = computed(() => route.query.courseId)

const course = ref({})
const paymentMethod = ref('ALIPAY')
const loading = ref(false)
const payFormContainer = ref(null)
const orderNo = ref('')
const checkInterval = ref(null)

onMounted(async () => {
  if (!courseId.value) {
    ElMessage.error('课程ID不能为空')
    await router.push('/')
    return
  }
  
  if (!userStore.isLoggedIn) {
    ElMessage.error('请先登录')
    await router.push('/')
    return
  }
  
  try {
    course.value = await getCourse(courseId.value)
  } catch (error) {
    ElMessage.error('获取课程信息失败')
    console.error(error)
  }
})

const handlePayment = async () => {
  if (!paymentMethod.value) {
    ElMessage.warning('请选择支付方式')
    return
  }
  
  loading.value = true
  try {
    const payData = {
      userId: userStore.userInfo.id,
      courseId: courseId.value,
      amount: course.value.price,
      courseTitle: course.value.title,
      paymentMethod: paymentMethod.value
    }
    
    console.log('提交支付请求：', payData);
    
    const res = await createPayment(payData)
    console.log('支付响应：', res);
    
    // 如果返回的是HTML表单，在新窗口中打开并自动提交
    if (res.orderNo && res.payUrl) {
      console.log('创建支付订单成功，订单号：', res.orderNo);
      
      // 保存订单号，用于后续查询支付状态
      localStorage.setItem('currentOrderNo', res.orderNo);
      
      // 打开新窗口并将 HTML 表单写入
      const newWindow = window.open('', '_blank');
      if (!newWindow) {
        ElMessage.error('支付窗口打开失败，请检查是否开启了浏览器的弹窗拦截');
        loading.value = false;
        return;
      }
      
      newWindow.document.write(res.payUrl);
      newWindow.document.close();
      
      // 添加轮询检查支付状态
      checkPaymentStatus(res.orderNo);
    } else {
      ElMessage.error('创建支付订单失败，请重试');
    }
  } catch (error) {
    console.error('支付请求错误:', error);
    ElMessage.error('支付请求失败，请重试');
  } finally {
    loading.value = false;
  }
}

// 轮询检查支付状态
const checkPaymentStatus = (orderNo) => {
  console.log('开始检查支付状态，订单号:', orderNo);
  
  // 创建轮询间隔，每3秒检查一次支付状态
  const checkInterval = setInterval(async () => {
    try {
      const res = await getPaymentStatus(orderNo);
      console.log('支付状态查询结果:', res);
      
      // 支付成功
      if (res && res.status === 1) {
        clearInterval(checkInterval);
        console.log('支付成功，跳转到支付结果页面');
        // 支付成功，跳转到支付结果页面
        router.push({
          path: '/payment/result',
          query: { orderNo }
        });
      }
      // 支付失败
      else if (res && res.status === 2) {
        clearInterval(checkInterval);
        ElMessage.error('支付失败，请重试');
      }
    } catch (error) {
      console.error('查询支付状态错误:', error);
    }
  }, 3000);
  
  // 设置超时，15分钟后停止轮询
  setTimeout(() => {
    clearInterval(checkInterval);
    console.log('支付状态查询超时，停止轮询');
  }, 15 * 60 * 1000);
  
  return checkInterval;
};

// 组件销毁时清除定时器
onUnmounted(() => {
  if (checkInterval.value) {
    clearInterval(checkInterval.value)
  }
})
</script>

<style scoped>
.payment-container {
  max-width: 800px;
  margin: 20px auto;
  padding: 60px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.payment-header {
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 20px;
}

.course-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background-color: #f6f6f6;
  border-radius: 6px;
  margin-bottom: 20px;
}

.course-title {
  font-size: 18px;
  font-weight: bold;
}

.course-price {
  font-size: 22px;
  color: #ff4d4f;
  font-weight: bold;
}

.payment-methods {
  margin-bottom: 30px;
}

.methods-list {
  display: flex;
  gap: 15px;
  margin-top: 15px;
}

.method-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.method-item:hover {
  border-color: #1890ff;
}

.method-item.active {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.method-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.method-item img {
  width: 24px;
  height: 24px;
}

.payment-action {
  text-align: center;
  margin-top: 30px;
}
</style> 
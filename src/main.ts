import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'

// 创建应用实例
const app = createApp(App)

// 创建Pinia实例
const pinia = createPinia()

// 添加插件：Pinia状态持久化
pinia.use(({ store }) => {
  // 从本地存储恢复状态
  const storedState = localStorage.getItem(`store-${store.$id}`)
  if (storedState) {
    store.$patch(JSON.parse(storedState))
  }

  // 订阅状态变化
  store.$subscribe(
    (mutation, state) => {
      // 将状态保存到本地存储
      localStorage.setItem(`store-${store.$id}`, JSON.stringify(state))
    },
    { detached: true } // 组件卸载后仍然保持订阅
  )
})

// 使用插件
app.use(pinia)
app.use(router)
app.use(ElementPlus)

// 挂载应用
app.mount('#app')

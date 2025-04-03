import { defineStore } from 'pinia'
import { ref } from 'vue'

const useAppStore = defineStore('app', () => {
    // 状态
    const sidebarCollapsed = ref<boolean>(false)
    const theme = ref<string>(localStorage.getItem('theme') || 'light')
    const device = ref<string>('desktop')

    // 折叠侧边栏
    const toggleSidebar = () => {
        sidebarCollapsed.value = !sidebarCollapsed.value
    }

    // 设置主题
    const setTheme = (newTheme: string) => {
        theme.value = newTheme
        localStorage.setItem('theme', newTheme)
        document.documentElement.setAttribute('data-theme', newTheme)
    }

    // 设置设备类型
    const setDevice = (newDevice: string) => {
        device.value = newDevice
    }

    return {
        sidebarCollapsed,
        theme,
        device,
        toggleSidebar,
        setTheme,
        setDevice
    }
})

export default useAppStore
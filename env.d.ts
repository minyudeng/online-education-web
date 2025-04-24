/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 添加Vue编译器宏全局声明
declare function defineProps<T>(props: T): T
declare function defineEmits<T extends string[]>(emits: T): (event: T[number], ...args: any[]) => void
declare function defineExpose<T extends object>(exposed: T): void
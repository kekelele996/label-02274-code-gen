<template>
  <div id="app">
    <!-- 带布局的页面 -->
    <AppLayout v-if="needsLayout">
      <component :is="currentComponent" />
    </AppLayout>
    <!-- 不带布局的页面（如登录页） -->
    <component :is="currentComponent" v-else />
    <GMessage ref="messageRef" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineAsyncComponent } from 'vue'
import router from '@/router'
import GMessage from '@/components/ui/GMessage.vue'
import AppLayout from '@/components/layout/AppLayout.vue'

// 懒加载视图组件
const views = {
  Login: defineAsyncComponent(() => import('@/views/Login.vue')),
  Dashboard: defineAsyncComponent(() => import('@/views/Dashboard.vue')),
  GanttChart: defineAsyncComponent(() => import('@/views/GanttChart.vue')),
  WorkHours: defineAsyncComponent(() => import('@/views/WorkHours.vue'))
}

const messageRef = ref(null)

// 当前组件
const currentComponent = computed(() => {
  const route = router.currentRoute.value
  if (route && route.component) {
    return views[route.component]
  }
  return views.Login
})

// 是否需要布局
const needsLayout = computed(() => router.needsLayout.value)

// 初始化路由
onMounted(() => {
  router.init()
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  width: 100%;
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 14px;
  color: #303133;
  background: #f5f7fa;
}

/* 滚动条 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c0c4cc;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #909399;
}
</style>

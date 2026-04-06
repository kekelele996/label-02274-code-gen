/**
 * 纯 Vue 实现的简单路由系统
 * 不依赖 vue-router
 */
import { ref, computed, watch } from 'vue'

// 当前路径
const currentPath = ref(window.location.pathname || '/')
const currentParams = ref({})

// 路由配置
const routes = [
  { path: '/login', name: 'Login', component: 'Login' },
  { path: '/dashboard', name: 'Dashboard', component: 'Dashboard', layout: true },
  { path: '/gantt', name: 'Gantt', component: 'GanttChart', layout: true },
  { path: '/gantt/:projectId', name: 'GanttProject', component: 'GanttChart', layout: true },
  { path: '/work-hours', name: 'WorkHours', component: 'WorkHours', layout: true }
]

// 解析路径，提取参数
const parsePath = (path) => {
  for (const route of routes) {
    const routeParts = route.path.split('/')
    const pathParts = path.split('/')

    if (routeParts.length !== pathParts.length && !route.path.includes(':')) continue

    const params = {}
    let match = true

    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(':')) {
        // 动态参数
        const paramName = routeParts[i].slice(1)
        params[paramName] = pathParts[i] || ''
      } else if (routeParts[i] !== pathParts[i]) {
        // 检查是否是带参数的路由前缀匹配
        if (route.path.includes(':') && i < routeParts.length - 1) {
          match = false
          break
        } else if (!route.path.includes(':')) {
          match = false
          break
        }
      }
    }

    // 特殊处理 /gantt/:projectId 路由
    if (route.path === '/gantt/:projectId' && path.startsWith('/gantt/') && pathParts.length === 3) {
      return { route, params: { projectId: pathParts[2] } }
    }

    if (route.path === '/gantt' && path === '/gantt') {
      return { route, params: {} }
    }

    if (match && !route.path.includes(':')) {
      return { route, params }
    }
  }

  return null
}

// 当前匹配的路由
const currentRoute = computed(() => {
  const result = parsePath(currentPath.value)
  if (result) {
    return result.route
  }
  // 默认重定向到 dashboard
  if (currentPath.value === '/') {
    return routes.find(r => r.path === '/dashboard')
  }
  return null
})

// 路由参数
const routeParams = computed(() => {
  const result = parsePath(currentPath.value)
  return result?.params || {}
})

// 是否需要布局
const needsLayout = computed(() => currentRoute.value?.layout || false)

// 导航方法
const push = (path) => {
  // 路由守卫：检查登录状态
  const user = localStorage.getItem('user')
  if (path !== '/login' && !user) {
    path = '/login'
  } else if (path === '/login' && user) {
    path = '/dashboard'
  }

  window.history.pushState({}, '', path)
  currentPath.value = path
}

const replace = (path) => {
  window.history.replaceState({}, '', path)
  currentPath.value = path
}

// 监听浏览器前进后退
window.addEventListener('popstate', () => {
  currentPath.value = window.location.pathname || '/'
})

// 初始化时检查登录状态
const initRouter = () => {
  const user = localStorage.getItem('user')
  let path = window.location.pathname || '/'

  if (path === '/') {
    path = '/dashboard'
  }

  if (path !== '/login' && !user) {
    replace('/login')
  } else if (path === '/login' && user) {
    replace('/dashboard')
  } else {
    currentPath.value = path
  }
}

// 导出路由对象
export const router = {
  currentPath,
  currentRoute,
  routeParams,
  needsLayout,
  push,
  replace,
  init: initRouter
}

// 提供类似 useRouter 的 hook
export const useRouter = () => ({
  push,
  replace,
  currentRoute,
  params: routeParams
})

// 提供类似 useRoute 的 hook
export const useRoute = () => ({
  path: currentPath,
  params: routeParams,
  name: computed(() => currentRoute.value?.name || '')
})

export default router

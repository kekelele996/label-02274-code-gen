<template>
  <div class="app-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar">
      <div class="logo">
        <span class="logo-icon">📊</span>
        <span class="logo-text">甘特图</span>
      </div>

      <nav class="nav-menu">
        <a
          class="nav-item"
          :class="{ active: currentPath === '/dashboard' }"
          @click="navigate('/dashboard')"
        >
          <span class="nav-icon">🏠</span>
          <span>仪表盘</span>
        </a>
        <a
          class="nav-item"
          :class="{ active: currentPath.startsWith('/gantt') }"
          @click="navigate('/gantt')"
        >
          <span class="nav-icon">📈</span>
          <span>甘特图</span>
        </a>
        <a
          class="nav-item"
          :class="{ active: currentPath === '/work-hours' }"
          @click="navigate('/work-hours')"
        >
          <span class="nav-icon">⏱️</span>
          <span>工时汇总</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="user-info">
          <span class="avatar">👤</span>
          <span class="username">{{ username }}</span>
        </div>
        <button class="logout-btn" @click="logout">
          退出
        </button>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="main-content">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from '@/router'

const router = useRouter()
const route = useRoute()

const currentPath = computed(() => route.path.value)

const username = computed(() => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    return user.username || '用户'
  } catch {
    return '用户'
  }
})

const navigate = (path) => {
  router.push(path)
}

const logout = () => {
  localStorage.removeItem('user')
  router.push('/login')
}
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
}

/* 侧边栏 */
.sidebar {
  width: 220px;
  background: linear-gradient(180deg, #2c3e50 0%, #1a252f 100%);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.logo {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-icon {
  font-size: 28px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.nav-menu {
  flex: 1;
  padding: 16px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: all 0.2s;
  cursor: pointer;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.nav-item.active {
  background: rgba(64, 158, 255, 0.2);
  color: #409eff;
  border-left: 3px solid #409eff;
}

.nav-icon {
  font-size: 18px;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.avatar {
  font-size: 20px;
}

.username {
  color: #fff;
  font-size: 14px;
}

.logout-btn {
  width: 100%;
  padding: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: all 0.2s;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

/* 主内容区 */
.main-content {
  flex: 1;
  padding: 24px;
  overflow: auto;
  background: #f5f7fa;
}

@media (max-width: 768px) {
  .sidebar {
    width: 60px;
  }

  .logo-text,
  .nav-item span:not(.nav-icon),
  .username {
    display: none;
  }

  .nav-item {
    justify-content: center;
    padding: 14px;
  }

  .main-content {
    padding: 16px;
  }
}
</style>
